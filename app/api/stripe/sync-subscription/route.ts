import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import Stripe from "stripe";

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  return new Stripe(secretKey);
}

function getPlanFromPriceId(priceId: string): "starter" | "business" | "professional" {
  if (priceId === process.env.STRIPE_PRICE_BUSINESS) return "business";
  if (priceId === process.env.STRIPE_PRICE_PROFESSIONAL) return "professional";
  return "starter";
}

export async function POST(req: NextRequest) {
  try {
    console.log("[API][stripe/sync-subscription] POST start");
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await req.json();
    console.log("[API][stripe/sync-subscription] received sessionId", { sessionId });
    if (!sessionId) {
      return NextResponse.json({ error: "Missing session ID" }, { status: 400 });
    }

    const stripe = getStripeClient();

    await dbConnect();
    const user = await User.findById(session.userId);
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    if (!checkoutSession || checkoutSession.payment_status !== "paid") {
      console.error("[API][stripe/sync-subscription] payment not completed", {
        sessionId,
        paymentStatus: checkoutSession?.payment_status,
      });
      return NextResponse.json({ error: "Payment not completed" }, { status: 400 });
    }

    let plan = "starter";
    
    // If subscription exists, retrieve it to detect the plan from the price ID
    if (checkoutSession.subscription) {
      try {
        const subscription = await stripe.subscriptions.retrieve(checkoutSession.subscription as string);
        if (subscription.items.data.length > 0) {
          const priceId = subscription.items.data[0].price.id;
          plan = getPlanFromPriceId(priceId);
        }
      } catch (error) {
        console.warn("Could not retrieve subscription details, defaulting to starter plan:", error);
      }
    }

    // Only set Stripe fields and trial period. Do NOT set onboardingCompleted here.
    // Onboarding is completed only after user saves all business details in the onboarding API.
    await Business.findByIdAndUpdate(user.businessId, {
      stripeCustomerId: checkoutSession.customer,
      stripeSubscriptionId: checkoutSession.subscription,
      plan,
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    console.log("[API][stripe/sync-subscription] updated stripe fields only", {
      businessId: String(user.businessId),
      stripeCustomerId: checkoutSession.customer,
      stripeSubscriptionId: checkoutSession.subscription,
      plan,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Sync subscription error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}