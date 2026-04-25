import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import Document from "@/lib/models/Document";
import { Employee } from "@/lib/models/Employee";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import { unlink } from "fs/promises";
import path from "path";

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Delete physical file
    if (doc.filePath) {
      const normalizedFilePath = String(doc.filePath).replace(/^[/\\]+/, "");
      const absolutePath = path.join(process.cwd(), "public", normalizedFilePath);
      await unlink(absolutePath).catch(() => {});
    }

    // Update linked entity
    if (doc.entityType === "employee") {
      const employee = await Employee.findById(doc.entityId);
      if (employee) {
        const certificationId = doc.documentType ? String(doc.documentType) : null;
        const cert = employee.certifications.find((c: any) => {
          if (certificationId) {
            return c?._id?.toString() === certificationId;
          }
          return c?.documentId?.toString?.() === doc._id.toString();
        });

        if (cert) {
          cert.documentId = null;
          cert.status = "missing";
          await employee.save();
        }
      }
    } else if (doc.entityType === "business") {
      await BusinessComplianceItem.findByIdAndUpdate(doc.entityId, {
        $set: {
          documentId: null,
          status: "pending",
        },
      });
    }

    await Document.deleteOne({ _id: params.id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}