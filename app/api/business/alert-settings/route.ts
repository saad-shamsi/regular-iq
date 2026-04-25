import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId || user.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const business = await Business.findById(user.businessId).lean();
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    return NextResponse.json({
      companyAlertEmail: business.companyAlertEmail || "",
      alertDays: business.alertPreferences?.alertDays || [90, 60, 30, 14, 7, 1],
    });
  } catch (error) {
    console.error("GET alert settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId || user.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { alertDays } = await req.json();

    const update: any = {};
    if (Array.isArray(alertDays)) {
      update["alertPreferences.alertDays"] = alertDays;
    }

    await Business.findByIdAndUpdate(user.businessId, { $set: update });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT alert settings error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}