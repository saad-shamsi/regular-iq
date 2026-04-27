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
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let onboardingCompleted = false;
    let subscriptionPlan = user.subscriptionPlan || null;
    let subscriptionStatus = user.subscriptionStatus || null;
    let subscriptionActive = Boolean(user.subscriptionActive);
    let stripeSubscriptionId = user.stripeSubscriptionId || null;
    let trialEndsAt = user.trialEndsAt || null;

    if (user.businessId) {
      const business = await Business.findById(user.businessId).lean();
      if (business) {
        onboardingCompleted = business.onboardingCompleted || false;
        
        // Fallback to business model if user model is empty
        if (!subscriptionPlan) subscriptionPlan = business.plan || null;
        if (!subscriptionStatus) subscriptionStatus = business.subscriptionStatus || null;
        if (!subscriptionActive) {
          subscriptionActive = ["active", "trialing"].includes(String(business.subscriptionStatus));
        }
        if (!stripeSubscriptionId) stripeSubscriptionId = business.stripeSubscriptionId || null;
        if (!trialEndsAt) trialEndsAt = (business as any).trialEndsAt || null;
      }
    }

    return NextResponse.json({
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status,
        phone: user.phone,
        personalAddress: user.personalAddress,
        onboardingCompleted,
        subscriptionPlan,
        subscriptionStatus,
        subscriptionActive,
        stripeSubscriptionId,
        trialEndsAt,
      },
    });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}