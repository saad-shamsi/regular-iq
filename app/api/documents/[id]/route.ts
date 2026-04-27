import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import Document from "@/lib/models/Document";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import { Employee } from "@/lib/models/Employee";
import { unlink } from "fs/promises";
import path from "path";
import mongoose from "mongoose";

type RouteContext = {
  params: {
    id: string;
  };
};

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function safelyDeleteLocalFile(filePath?: string | null) {
  if (!filePath) return;
  try {
    const relativePath = filePath.startsWith("/") ? filePath.slice(1) : filePath;
    const absolutePath = path.join(process.cwd(), "public", relativePath);
    await unlink(absolutePath);
  } catch (error: any) {
    if (error?.code !== "ENOENT") {
      console.warn("[Document Delete] File deletion warning:", error);
    }
  }
}

export async function DELETE(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const documentId = params.id;
    if (!isValidObjectId(documentId)) {
      return NextResponse.json({ error: "Invalid document id" }, { status: 400 });
    }

    await dbConnect();
    const document = await Document.findById(documentId);
    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const complianceItemId = document.complianceItemId;
    const businessId = document.businessId;

    // Delete physical file
    await safelyDeleteLocalFile(document.filePath);

    // Update Employee if linked
    if (document.entityType === "employee") {
      const employee = await Employee.findById(document.entityId);
      if (employee) {
        const cert = employee.certifications.find((c: any) => 
          c?.documentId?.toString() === documentId
        );
        if (cert) {
          cert.documentId = null;
          cert.status = "missing";
          await employee.save();
        }
      }
    }

    // Delete from DB
    await Document.deleteOne({ _id: documentId });

    // Sync Compliance Item(s)
    // First, find any compliance items linked to THIS document ID
    const linkedItems = await BusinessComplianceItem.find({ documentId: documentId });
    
    for (const item of linkedItems) {
      // Look for a replacement document for this specific compliance item
      const replacement = await Document.findOne({
        complianceItemId: item._id,
        businessId,
        _id: { $ne: documentId },
        status: { $ne: "deleted" }
      }).sort({ uploadedAt: -1 }).lean();

      if (replacement) {
        await BusinessComplianceItem.findByIdAndUpdate(item._id, {
          $set: {
            documentId: (replacement as any)._id,
            status: (replacement as any).validationStatus === "valid" ? "active" : "uploaded",
            dueDate: (replacement as any).expiryDate || (replacement as any).extractedData?.expiryDate || null,
          }
        });
      } else {
        await BusinessComplianceItem.findByIdAndUpdate(item._id, {
          $set: {
            status: "pending",
            documentId: null,
            dueDate: null,
          }
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/documents/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const doc = await Document.findById(params.id);
    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const body = await req.json();
    const { issueDate, expiryDate, documentNumber } = body;

    const updateData: any = {};
    if (issueDate !== undefined) {
      updateData.issueDate = issueDate ? new Date(issueDate) : null;
      updateData["extractedData.issueDate"] = updateData.issueDate;
    }
    if (expiryDate !== undefined) {
      updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;
      updateData["extractedData.expiryDate"] = updateData.expiryDate;
    }
    if (documentNumber !== undefined) {
      updateData.documentNumber = documentNumber || null;
      updateData["extractedData.documentNumber"] = updateData.documentNumber;
    }

    if (Object.keys(updateData).length > 0) {
      updateData.validationStatus = "valid";
      updateData.aiValidated = false; // Mark as user verified
      await Document.findByIdAndUpdate(params.id, { $set: updateData });
    }

    if (doc.complianceItemId && expiryDate !== undefined) {
      await BusinessComplianceItem.findByIdAndUpdate(doc.complianceItemId, {
        $set: {
          dueDate: expiryDate ? new Date(expiryDate) : null,
          status: "active",
          documentId: params.id,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT /api/documents/[id] error:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}