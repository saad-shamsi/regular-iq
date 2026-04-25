import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import AlertSent from "@/lib/models/AlertSent";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ alerts: [] });
    }

    const alerts = await AlertSent.find({ businessId: user.businessId })
      .sort({ sentAt: -1 })
      .limit(50)
      .lean();

    // Transform for frontend display
    const transformed = alerts.map((alert: any) => ({
      _id: alert._id.toString(),
      title: alert.title || (
        alert.certificationName
          ? `${alert.certificationName} requires attention`
          : "Compliance action required"
      ),
      message: alert.message || (
        alert.daysBeforeExpiry <= 0
          ? "A compliance item is missing or overdue"
          : `A compliance item is due in ${alert.daysBeforeExpiry} days`
      ),
      type:
        alert.daysBeforeExpiry <= 0
          ? "action"
          : alert.daysBeforeExpiry <= 7
            ? "expiring"
            : "info",
      sentAt: alert.sentAt,
      channel: alert.channel,
      read: false,
      active: alert.status === "sent",
    }));

    return NextResponse.json({ alerts: transformed });
  } catch (error) {
    console.error("GET /api/alerts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}