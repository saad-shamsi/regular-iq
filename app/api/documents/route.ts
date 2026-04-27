import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Document from "@/lib/models/Document";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { extractDocumentData } from "@/lib/document-intelligence";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

// ---------- GET: List all documents for the business ----------
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    const businessId = (user as any)?.businessId;
    
    if (!businessId) {
      return NextResponse.json({ documents: [] });
    }

    const documents = await Document.find({ 
      businessId,
      status: { $ne: "deleted" }
    })
      .sort({ uploadedAt: -1 })
      .lean();

    return NextResponse.json({ documents: documents.map((doc: any) => ({ ...doc, _id: doc._id.toString() })) });
  } catch (error) {
    console.error("GET /api/documents error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ---------- POST: Upload a new document ----------
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    const businessId = (user as any)?.businessId;

    if (!businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const entityType = (formData.get("entityType") as string) || "business";
    const entityId = (formData.get("entityId") as string) || String(businessId);
    const complianceItemId = formData.get("complianceItemId") as string | null;
    const documentCategory = (formData.get("documentCategory") as string) || "other";
    const expectedDocType = (formData.get("expectedDocType") as string) || "";
    const businessNameHint = (formData.get("businessName") as string) || "";

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    if (file.size > 15 * 1024 * 1024) return NextResponse.json({ error: "File too large (max 15MB)" }, { status: 400 });
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Invalid file type. Allowed: PDF, JPEG, PNG, WebP" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const fileExt = path.extname(file.name);
    const fileName = `${randomUUID()}${fileExt}`;
    const absoluteFilePath = path.join(uploadDir, fileName);
    const relativeFilePath = `/uploads/${fileName}`;

    await writeFile(absoluteFilePath, buffer);

    // Create document record immediately
    const document = await Document.create({
      businessId,
      name: file.name,
      fileName,
      filePath: relativeFilePath,
      size: file.size,
      mimeType: file.type,
      status: "active",
      uploadedAt: new Date(),
      entityType,
      entityId,
      documentType: expectedDocType || null,
      complianceItemId: complianceItemId || null,
      documentCategory,
      validationStatus: "validating",
      aiValidated: false,
    });

    // Run AI validation in background
    runAIValidation(
      document._id.toString(),
      absoluteFilePath,
      relativeFilePath,
      file.type,
      expectedDocType,
      businessNameHint,
      complianceItemId
    ).catch((err) => console.error("[Upload] AI validation background error:", err));

    return NextResponse.json({
      success: true,
      document: { ...document.toObject(), _id: document._id.toString() },
      validationStatus: "validating",
      message: "Document uploaded successfully. AI validation in progress...",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

async function runAIValidation(
  documentId: string,
  absoluteFilePath: string,
  relativeFilePath: string,
  mimeType: string,
  expectedDocType: string,
  businessNameHint: string,
  complianceItemId: string | null
) {
  try {
    const result = await extractDocumentData(
      relativeFilePath,
      mimeType,
      expectedDocType || "business document",
      businessNameHint
    );

    const updateData: Record<string, any> = {
      validationStatus: result.validationStatus,
      validationMessage: result.validationMessage,
      aiValidated: true,
      extractedData: result.extractedData,
    };

    if (result.extractedData.expiryDate) {
      updateData.expiryDate = result.extractedData.expiryDate;
    }

    await Document.findByIdAndUpdate(documentId, { $set: updateData });

    // Link and set active ONLY IF valid
    if (complianceItemId && result.validationStatus === "valid") {
      const updateFields: Record<string, any> = { 
        status: "active",
        documentId: documentId
      };
      if (result.extractedData.expiryDate) {
        updateFields.dueDate = result.extractedData.expiryDate;
      }
      await BusinessComplianceItem.findByIdAndUpdate(complianceItemId, { $set: updateFields });
    }

    console.log(`[DocIntelligence] Validation complete for ${documentId}: ${result.validationStatus}`);
  } catch (error) {
    console.error("[DocIntelligence] Background validation failed:", error);
    await Document.findByIdAndUpdate(documentId, {
      $set: {
        validationStatus: "review_needed",
        validationMessage: "AI validation encountered an error. Please review manually.",
      },
    });
  }
}
