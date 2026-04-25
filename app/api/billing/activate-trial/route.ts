// app/api/billing/activate-trial/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId);
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const business = await Business.findById(user.businessId);
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    // Set trial end date to 14 days from now
    const trialEndsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    // Update business: set trial end, and optionally a flag
    business.trialEndsAt = trialEndsAt;
    // If you want to mark that trial is active even without Stripe customer
    // you could also set a boolean, but trialEndsAt is enough.
    await business.save();

    return NextResponse.json({ success: true, trialEndsAt });
  } catch (error) {
    console.error("Activate trial error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}