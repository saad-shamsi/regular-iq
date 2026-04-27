import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Document from "@/lib/models/Document";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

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
      return NextResponse.json({ activities: [] });
    }

    const [recentDocs, recentItems] = await Promise.all([
      Document.find({ businessId })
        .sort({ uploadedAt: -1 })
        .limit(5)
        .lean(),
      BusinessComplianceItem.find({ businessId, status: { $ne: "pending" } })
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const activities: any[] = [];

    recentDocs.forEach((doc: any) => {
      activities.push({
        id: `doc-${doc._id}`,
        type: "upload",
        message: `Uploaded: ${doc.name}`,
        time: doc.uploadedAt,
        timestamp: new Date(doc.uploadedAt).getTime(),
      });
    });

    recentItems.forEach((item: any) => {
      activities.push({
        id: `item-${item._id}`,
        type: "status",
        message: `${item.name} is now ${item.status.replace("_", " ")}`,
        time: item.updatedAt || new Date(),
        timestamp: new Date(item.updatedAt || new Date()).getTime(),
      });
    });

    activities.sort((a, b) => b.timestamp - a.timestamp);

    return NextResponse.json({ activities: activities.slice(0, 10) });
  } catch (error) {
    console.error("Activity API Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
