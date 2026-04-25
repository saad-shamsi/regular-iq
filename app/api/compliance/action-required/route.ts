import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

type ActionItem = {
  _id: string;
  name: string;
  deadline: string;
  daysLeft: number;
  urgency: "overdue" | "expiring" | "action";
  action: "upload" | "complete";
};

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
      return NextResponse.json({ items: [] });
    }

    const items = await BusinessComplianceItem.find({
      businessId: currentUser.businessId,
    })
      .sort({ dueDate: 1, createdAt: -1 })
      .lean();

    const now = new Date();

    const mapped: ActionItem[] = items
      .map((item: any) => {
        const status = String(item.status || "pending");
        const dueDate = item.dueDate ? new Date(item.dueDate) : null;
        const daysLeft = dueDate
          ? Math.ceil((dueDate.getTime() - now.getTime()) / MS_PER_DAY)
          : 9999;

        const isOverdue = status === "expired" || (dueDate ? daysLeft < 0 : false);
        const isExpiringSoon = status === "expiring_soon" || (dueDate ? daysLeft <= 30 : false);
        const isActionable = isOverdue || isExpiringSoon || status === "pending";

        if (!isActionable) {
          return null;
        }

        const urgency: ActionItem["urgency"] = isOverdue
          ? "overdue"
          : isExpiringSoon
            ? "expiring"
            : "action";

        return {
          _id: String(item._id),
          name: String(item.title || "Compliance item"),
          deadline: dueDate ? dueDate.toLocaleDateString() : "No due date",
          daysLeft,
          urgency,
          action: item.documentId ? "complete" : "upload",
        };
      })
      .filter((item: ActionItem | null): item is ActionItem => item !== null)
      .sort((a, b) => {
        const urgencyOrder = { overdue: 0, expiring: 1, action: 2 };
        if (urgencyOrder[a.urgency] !== urgencyOrder[b.urgency]) {
          return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
        }
        return a.daysLeft - b.daysLeft;
      })
      .slice(0, 8);

    return NextResponse.json({ items: mapped });
  } catch (error) {
    console.error("GET /api/compliance/action-required error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
