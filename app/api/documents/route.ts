import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Document from "@/lib/models/Document";
import { Employee } from "@/lib/models/Employee";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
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
    if (!user?.businessId) {
      return NextResponse.json({ documents: [] });
    }

    const documents = await Document.find({ businessId: user.businessId })
      .sort({ uploadedAt: -1 })
      .lean();

    const populatedDocs = await Promise.all(
      documents.map(async (doc: any) => {
        const result: any = { ...doc, _id: doc._id.toString() };
        if (doc.entityType === "employee") {
          const employee = await Employee.findById(doc.entityId).lean();
          const employeeDoc = Array.isArray(employee) ? employee[0] : employee;
          if (employeeDoc) {
            result.entityName = employeeDoc.name;
            result.entityRole = employeeDoc.roleTitle;
            if (doc.documentType) {
              const cert = employeeDoc.certifications?.find(
                (c: any) => c._id.toString() === doc.documentType
              );
              if (cert) result.certificationName = cert.certificationName;
            }
          }
        } else if (doc.entityType === "business") {
          const item = await BusinessComplianceItem.findById(doc.entityId).lean();
          const complianceItem = Array.isArray(item) ? item[0] : item;
          if (complianceItem) {
            result.entityName = complianceItem.title;
          }
        }
        return result;
      })
    );

    return NextResponse.json({ documents: populatedDocs });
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
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 400 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const entityType = formData.get("entityType") as string;
    const entityId = formData.get("entityId") as string;
    const documentType = formData.get("documentType") as string;
    const certificationId = formData.get("certificationId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (!entityType || !entityId) {
      return NextResponse.json({ error: "Missing entity information" }, { status: 400 });
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 10MB)" }, { status: 400 });
    }
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({
        error: "Invalid file type. Allowed: PDF, JPEG, PNG, WebP, DOC, DOCX, XLS, XLSX",
      }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const fileExt = path.extname(file.name);
    const fileName = `${uuidv4()}${fileExt}`;
    const absoluteFilePath = path.join(uploadDir, fileName);
    const relativeFilePath = path.join("/uploads", fileName);

    await writeFile(absoluteFilePath, buffer);

    const document = await Document.create({
      businessId: user.businessId,
      name: file.name,
      fileName,
      filePath: relativeFilePath,
      size: file.size,
      mimeType: file.type,
      status: "active",
      uploadedAt: new Date(),
      entityType,
      entityId,
      documentType: certificationId || documentType || null,
    });

    return NextResponse.json({ success: true, document });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}