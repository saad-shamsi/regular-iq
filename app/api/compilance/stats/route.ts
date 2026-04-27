import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Document from "@/lib/models/Document";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function toId(value: any) {
  return value ? String(value) : null;
}

function isUsableDocument(doc: any) {
  if (!doc) return false;
  if (doc.status === "deleted") return false;
  if (doc.validationStatus === "invalid") return false;

  return true;
}

function isSelfReported(item: any) {
  return item.status === "self_reported" || item.isSelfReported === true;
}

function isCompletedStatus(status: string) {
  return ["uploaded", "active", "completed", "expiring_soon"].includes(status);
}

function getDaysLeft(dueDateValue: any) {
  if (!dueDateValue) return null;

  const dueDate = new Date(dueDateValue);

  if (Number.isNaN(dueDate.getTime())) {
    return null;
  }

  const now = new Date();

  return Math.ceil((dueDate.getTime() - now.getTime()) / MS_PER_DAY);
}

export async function GET() {
  try {
    const session = await getServerSession();

    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const user = await User.findById(session.userId).lean();
    const currentUser = Array.isArray(user) ? user[0] : user;

    if (!currentUser?.businessId) {
      return NextResponse.json({
        totalItems: 0,
        totalUploaded: 0,
        completed: 0,
        expiring: 0,
        overdue: 0,
        pending: 0,
        complianceScore: 0,
      });
    }

    const businessId = currentUser.businessId;

    const [items, documents] = await Promise.all([
      BusinessComplianceItem.find({ businessId }).lean(),
      Document.find({
        businessId,
        status: { $ne: "deleted" },
      }).lean(),
    ]);

    const documentMap = new Map<string, any>();

    for (const doc of documents as any[]) {
      documentMap.set(String(doc._id), doc);
    }

    const staleLinkedItems: any[] = [];

    for (const item of items as any[]) {
      const linkedDocumentId = toId(item.documentId);
      const linkedDocument = linkedDocumentId
        ? documentMap.get(linkedDocumentId)
        : null;

      const hasBrokenDocumentLink =
        linkedDocumentId && !isUsableDocument(linkedDocument);

      if (
        hasBrokenDocumentLink &&
        !isSelfReported(item) &&
        [
          "uploaded",
          "active",
          "completed",
          "expiring_soon",
          "expired",
        ].includes(item.status)
      ) {
        staleLinkedItems.push(item._id);

        item.status = "pending";
        item.documentId = null;
        item.completedAt = null;
      }
    }

    if (staleLinkedItems.length > 0) {
      await BusinessComplianceItem.updateMany(
        {
          _id: { $in: staleLinkedItems },
          businessId,
        },
        {
          $set: {
            status: "pending",
            documentId: null,
            completedAt: null,
          },
        },
      );
    }

    let completed = 0;
    let expiring = 0;
    let overdue = 0;
    let pending = 0;

    for (const item of items as any[]) {
      const linkedDocumentId = toId(item.documentId);
      const linkedDocument = linkedDocumentId
        ? documentMap.get(linkedDocumentId)
        : null;

      const validLinkedDocument = isUsableDocument(linkedDocument);

      const daysLeft = getDaysLeft(item.dueDate);

      const isOverdue =
        item.status === "expired" || (daysLeft !== null && daysLeft <= 0);

      const isExpiringSoon =
        !isOverdue &&
        (item.status === "expiring_soon" ||
          (daysLeft !== null && daysLeft > 0 && daysLeft <= 30));

      const isCompleted =
        !isOverdue &&
        (isSelfReported(item) ||
          (validLinkedDocument && isCompletedStatus(item.status)));

      if (isOverdue) {
        overdue += 1;
      } else if (isExpiringSoon) {
        expiring += 1;
      }

      if (isCompleted) {
        completed += 1;
      } else {
        pending += 1;
      }
    }

    const totalItems = items.length;
    const totalUploaded = documents.length;

    const complianceScore =
      totalItems > 0 ? Math.round((completed / totalItems) * 100) : 0;

    return NextResponse.json(
      {
        totalItems,
        totalUploaded,
        completed,
        expiring,
        overdue,
        pending,
        complianceScore,
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      },
    );
  } catch (error) {
    console.error("GET /api/compliance/stats error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
