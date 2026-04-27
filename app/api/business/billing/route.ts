// app/api/business/billing/route.ts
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
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const business = await Business.findById(user.businessId).lean();
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const trialEndsAt = business.trialEndsAt ? new Date(business.trialEndsAt) : null;
    const now = new Date();
    const isTrialActive = trialEndsAt ? trialEndsAt > now : false;
    const daysRemaining = isTrialActive && trialEndsAt
      ? Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : null;

    const status = String(business.subscriptionStatus || "").toLowerCase();
    const billingActive =
      Boolean(business.stripeSubscriptionId) ||
      ["active", "trialing"].includes(status);

    return NextResponse.json({
      plan: business.plan || "starter",
      trialEndsAt: business.trialEndsAt || null,
      stripeCustomerId: business.stripeCustomerId || null,
      stripeSubscriptionId: business.stripeSubscriptionId || null,
      daysRemaining,
      isTrialActive,
      billingActive,
    });
  } catch (error) {
    console.error("Billing API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}