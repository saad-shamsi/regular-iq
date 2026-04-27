// app/api/stripe/create-checkout/route.ts

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";

export const dynamic = "force-dynamic";

type PlanKey = "starter" | "business" | "professional";

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  return new Stripe(secretKey);
}

function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

function getPriceId(plan: PlanKey) {
  const priceMap: Record<PlanKey, string | undefined> = {
    starter: process.env.STRIPE_PRICE_STARTER,
    business: process.env.STRIPE_PRICE_BUSINESS,
    professional: process.env.STRIPE_PRICE_PROFESSIONAL,
  };

  const priceId = priceMap[plan];

  if (!priceId) {
    throw new Error(`Stripe price ID is not configured for plan: ${plan}`);
  }

  return priceId;
}

function normalizePlan(plan: unknown): PlanKey {
  if (plan === "business") return "business";
  if (plan === "professional") return "professional";
  return "starter";
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const plan = normalizePlan(body?.plan);

    await dbConnect();

    const user = await User.findById(session.userId);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.businessId) {
      return NextResponse.json(
        { error: "No business associated with this user" },
        { status: 400 },
      );
    }

    const business = await Business.findById(user.businessId);

    if (!business) {
      return NextResponse.json(
        { error: "Business not found" },
        { status: 404 },
      );
    }

    const stripe = getStripeClient();
    const appUrl = getAppUrl();
    const priceId = getPriceId(plan);

    const successUrl = `${appUrl}/dashboard?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${appUrl}/pricing?checkout=cancelled`;

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],

      success_url: successUrl,
      cancel_url: cancelUrl,

      client_reference_id: String(business._id),

      metadata: {
        userId: String(user._id),
        businessId: String(business._id),
        plan,
      },

      subscription_data: {
        metadata: {
          userId: String(user._id),
          businessId: String(business._id),
          plan,
        },
      },

      allow_promotion_codes: true,
    };

    if (business.stripeCustomerId) {
      sessionParams.customer = String(business.stripeCustomerId);
    } else if (user.email) {
      sessionParams.customer_email = user.email;
    }

    // Keep this only if your product intentionally has a 14-day trial.
    if (!business.stripeCustomerId) {
      sessionParams.subscription_data = {
        ...sessionParams.subscription_data,
        trial_period_days: 14,
      };
    }

    const checkoutSession =
      await stripe.checkout.sessions.create(sessionParams);

    return NextResponse.json({
      success: true,
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (error) {
    console.error("[Stripe Checkout] Error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Checkout creation failed",
      },
      { status: 500 },
    );
  }
}
