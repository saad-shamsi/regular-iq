import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export async function GET(req: NextRequest) {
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
        completed: 0,
        expiring: 0,
        overdue: 0,
        complianceScore: 0,
      });
    }

    const items = await BusinessComplianceItem.find({
      businessId: currentUser.businessId,
    }).lean();

    const now = new Date();

    const totalItems = items.length;

    const completed = items.filter((item: any) => {
      const status = String(item.status || "pending");
      const hasDoc = !!item.documentId;
      const isSelfReported = status === "self_reported" || item.isSelfReported;
      
      // Only count as completed if it's self-reported OR it's one of the valid statuses AND has a document linked
      if (isSelfReported) return true;
      if ((status === "active" || status === "completed" || status === "uploaded") && hasDoc) return true;
      
      return false;
    }).length;

    const overdue = items.filter((item: any) => {
      const status = String(item.status || "pending");
      const dueDate = item.dueDate ? new Date(item.dueDate) : null;
      if (!dueDate) return status === "expired";
      if (status === "active" || status === "completed" || status === "self_reported" || status === "uploaded") return false;
      return dueDate.getTime() < now.getTime();
    }).length;

    const expiring = items.filter((item: any) => {
      const status = String(item.status || "pending");
      const dueDate = item.dueDate ? new Date(item.dueDate) : null;
      if (!dueDate) return status === "expiring_soon";
      if (status === "active" || status === "completed" || status === "self_reported" || status === "uploaded") return false;

      const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / MS_PER_DAY);
      return daysLeft >= 0 && daysLeft <= 30;
    }).length;

    const complianceScore = totalItems > 0 ? Math.round((completed / totalItems) * 100) : 0;

    return NextResponse.json({
      totalItems,
      completed,
      expiring,
      overdue,
      complianceScore,
    });
  } catch (error) {
    console.error("GET /api/compliance/stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
