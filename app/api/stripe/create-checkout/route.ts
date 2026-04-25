// app/api/stripe/create-checkout/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  console.log("[Stripe Checkout] Request received");

  try {
    // 1. Session check
    const session = await getServerSession();
    if (!session?.userId) {
      console.log("[Stripe Checkout] Unauthorized - no session");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.log("[Stripe Checkout] User ID:", session.userId);

    // 2. Parse request body
    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.log("[Stripe Checkout] Invalid JSON body");
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    const { plan = "starter", successUrl, cancelUrl } = body;
    console.log("[Stripe Checkout] Body:", { plan, successUrl, cancelUrl });

    if (!successUrl || !cancelUrl) {
      console.log("[Stripe Checkout] Missing URLs");
      return NextResponse.json({ error: "successUrl and cancelUrl are required" }, { status: 400 });
    }

    // 3. Database connection
    await dbConnect();
    console.log("[Stripe Checkout] DB connected");

    const user = await User.findById(session.userId);
    if (!user) {
      console.log("[Stripe Checkout] User not found in DB");
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    console.log("[Stripe Checkout] User found, businessId:", user.businessId);

    if (!user.businessId) {
      console.log("[Stripe Checkout] User has no businessId");
      return NextResponse.json({ error: "No business associated" }, { status: 400 });
    }

    const business = await Business.findById(user.businessId);
    if (!business) {
      console.log("[Stripe Checkout] Business not found");
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }
    console.log("[Stripe Checkout] Business found:", business.name);

    // 4. Stripe configuration
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
    const priceId = process.env.STRIPE_PRICE_STARTER;

    if (!stripeSecretKey) {
      console.error("[Stripe Checkout] STRIPE_SECRET_KEY missing");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }
    if (!priceId) {
      console.error("[Stripe Checkout] STRIPE_PRICE_STARTER missing");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }
    console.log("[Stripe Checkout] Stripe config valid");

    const stripe = new Stripe(stripeSecretKey);

    // 5. Build session parameters
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: business._id.toString(),
    };

    if (!business.stripeCustomerId) {
      sessionParams.subscription_data = { trial_period_days: 14 };
    }

    if (business.stripeCustomerId) {
      sessionParams.customer = business.stripeCustomerId;
    } else if (user.email) {
      sessionParams.customer_email = user.email;
    }

    console.log("[Stripe Checkout] Creating session with params:", {
      mode: sessionParams.mode,
      success_url: sessionParams.success_url,
      customer: sessionParams.customer || sessionParams.customer_email,
      trial: sessionParams.subscription_data?.trial_period_days,
    });

    // 6. Create checkout session
    const checkoutSession = await stripe.checkout.sessions.create(sessionParams);
    console.log("[Stripe Checkout] Session created:", checkoutSession.id);

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error: any) {
    console.error("[Stripe Checkout] ERROR:", error);
    // Log the full error object
    if (error.raw) {
      console.error("[Stripe Checkout] Raw error:", error.raw);
    }
    return NextResponse.json(
      { error: error.message || "Checkout creation failed" },
      { status: 500 }
    );
  }
}