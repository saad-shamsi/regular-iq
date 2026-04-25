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
      return NextResponse.json({ regulations: [] });
    }

    const url = new URL(req.url);
    const search = url.searchParams.get("search") || "";
    const category = url.searchParams.get("category");
    const jurisdiction = url.searchParams.get("jurisdiction");
    const status = url.searchParams.get("status");

    const query: any = { businessId: user.businessId };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (category && category !== "all-categories") {
      query.category = category;
    }
    if (jurisdiction && jurisdiction !== "all-jurisdictions") {
      query.jurisdiction = jurisdiction;
    }
    if (status && status !== "all-statuses") {
      query.status = status;
    }

    const items = await BusinessComplianceItem.find(query).lean();

    const regulations = items.map((item: any) => ({
      _id: item._id.toString(),
      title: item.title,
      summary: item.description || "",
      category: item.category,
      jurisdiction: item.jurisdiction,
      status: item.status || "pending",
      expiryDate: item.dueDate || null,
      daysLeft: null, // can be calculated if dueDate exists
    }));

    return NextResponse.json({ regulations });
  } catch (error) {
    console.error("GET /api/regulations error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}