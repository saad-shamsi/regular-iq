import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

type DeadlineItem = {
  _id: string;
  name: string;
  date: string;
  daysLeft: number;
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
      return NextResponse.json({ deadlines: [] });
    }

    const items = await BusinessComplianceItem.find({
      businessId: currentUser.businessId,
      dueDate: { $ne: null },
    })
      .sort({ dueDate: 1 })
      .lean();

    const now = new Date();

    const deadlines: DeadlineItem[] = items
      .map((item: any) => {
        const dueDate = item.dueDate ? new Date(item.dueDate) : null;
        if (!dueDate) return null;

        const daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / MS_PER_DAY);
        if (daysLeft > 90) return null;

        return {
          _id: String(item._id),
          name: String(item.title || "Compliance item"),
          date: dueDate.toLocaleDateString(),
          daysLeft,
        };
      })
      .filter((item: DeadlineItem | null): item is DeadlineItem => item !== null)
      .slice(0, 10);

    return NextResponse.json({ deadlines });
  } catch (error) {
    console.error("GET /api/compliance/upcoming-deadlines error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
