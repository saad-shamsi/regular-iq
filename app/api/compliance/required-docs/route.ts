import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ items: [] });
    }

    const items = await BusinessComplianceItem.find({
      businessId: user.businessId,
    }).lean();

    return NextResponse.json({ items: items.map((item: any) => ({ ...item, _id: item._id.toString() })) });
  } catch (error) {
    console.error("GET /api/compliance/required-docs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
