// app/api/stripe/sync-subscription/route.ts

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";

import { sendSubscriptionConfirmedEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}

function formatPlanName(plan: string) {
  if (plan === "business") return "Business";
  if (plan === "professional") return "Professional";
  return "Starter";
}

type PlanKey = "starter" | "business" | "professional";

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  return new Stripe(secretKey);
}

function getPlanFromPriceId(priceId?: string | null): PlanKey {
  if (priceId && priceId === process.env.STRIPE_PRICE_BUSINESS) {
    return "business";
  }

  if (priceId && priceId === process.env.STRIPE_PRICE_PROFESSIONAL) {
    return "professional";
  }

  return "starter";
}

function normalizeSubscriptionStatus(status?: string | null) {
  if (!status) return "active";

  if (["active", "trialing"].includes(status)) return status;
  if (status === "past_due") return "past_due";
  if (status === "canceled") return "canceled";
  if (status === "unpaid") return "unpaid";

  return status;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing session ID" },
        { status: 400 },
      );
    }

    const stripe = getStripeClient();

    await dbConnect();

    const user = await User.findById(session.userId);

    if (!user?.businessId) {
      return NextResponse.json(
        { error: "Business not found" },
        { status: 404 },
      );
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["subscription", "line_items.data.price"],
    });

    if (!checkoutSession || checkoutSession.status !== "complete") {
      return NextResponse.json(
        {
          error: "Checkout session is not complete",
          status: checkoutSession?.status,
        },
        { status: 400 },
      );
    }

    const subscription =
      typeof checkoutSession.subscription === "object"
        ? checkoutSession.subscription
        : checkoutSession.subscription
          ? await stripe.subscriptions.retrieve(
              String(checkoutSession.subscription),
            )
          : null;

    const lineItemPriceId =
      checkoutSession.line_items?.data?.[0]?.price?.id ||
      subscription?.items?.data?.[0]?.price?.id ||
      null;

    const plan =
      (checkoutSession.metadata?.plan as PlanKey | undefined) ||
      getPlanFromPriceId(lineItemPriceId);

    const subscriptionStatus = normalizeSubscriptionStatus(
      subscription?.status,
    );

    await Promise.all([
      Business.findByIdAndUpdate(user.businessId, {
        $set: {
          stripeCustomerId: checkoutSession.customer || null,
          stripeSubscriptionId:
            subscription?.id || checkoutSession.subscription || null,
          plan,
          subscriptionStatus,
          trialEndsAt: subscription?.trial_end
            ? new Date(subscription.trial_end * 1000)
            : null,
        },
      }),

      User.findByIdAndUpdate(user._id, {
        $set: {
          stripeCustomerId: checkoutSession.customer || null,
          stripeSubscriptionId:
            subscription?.id || checkoutSession.subscription || null,
          subscriptionPlan: plan,
          subscriptionStatus,
          subscriptionActive: ["active", "trialing"].includes(
            String(subscriptionStatus),
          ),
          stripeCheckoutSessionId: checkoutSession.id,
        },
      }),
    ]);

    // Send confirmation email if not already sent (Backup for webhook)
    const updatedUser = await User.findById(user._id);
    const emailAlreadySent = Boolean(updatedUser?.subscriptionConfirmationEmailSentAt);

    if (!emailAlreadySent && updatedUser?.email) {
      try {
        const business = await Business.findById(user.businessId);
        
        await sendSubscriptionConfirmedEmail({
          to: updatedUser.email,
          fullName: updatedUser.fullName || "there",
          businessName:
            business?.businessName ||
            business?.name ||
            business?.legalName ||
            "Your business",
          planName: formatPlanName(plan),
          dashboardUrl: `${getAppUrl()}/dashboard`,
        });

        await User.findByIdAndUpdate(user._id, {
          $set: {
            subscriptionConfirmationEmailSentAt: new Date(),
          },
        });
      } catch (emailError) {
        console.error("[Stripe Sync] Confirmation email failed:", emailError);
      }
    }

    return NextResponse.json({
      success: true,
      plan,
      subscriptionStatus,
    });
  } catch (error) {
    console.error("[Stripe Sync] Error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
