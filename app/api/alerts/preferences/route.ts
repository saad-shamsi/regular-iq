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
    if (!user?.businessId) {
      // Return defaults matching schema
      return NextResponse.json({ alertDays: [90, 60, 30, 14, 7, 1], emailEnabled: true });
    }

    const business = await Business.findById(user.businessId).lean();
    const alertPreferences = business?.alertPreferences || { alertDays: [90, 60, 30, 14, 7, 1], emailEnabled: true };
    return NextResponse.json(alertPreferences);
  } catch (error) {
    console.error("GET preferences error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { alertDays, emailEnabled } = body;

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const update: any = {};
    if (Array.isArray(alertDays)) {
      update["alertPreferences.alertDays"] = alertDays;
    }
    if (typeof emailEnabled === "boolean") {
      update["alertPreferences.emailEnabled"] = emailEnabled;
    }

    await Business.findByIdAndUpdate(user.businessId, { $set: update });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PUT preferences error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}