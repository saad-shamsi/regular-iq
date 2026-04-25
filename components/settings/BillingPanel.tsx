// components/settings/BillingPanel.tsx
"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface BillingData {
  plan: string;
  trialEndsAt: string | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  daysRemaining: number | null;
  isTrialActive: boolean;
  billingActive: boolean;
}

export default function BillingPanel() {
  const [data, setData] = useState<BillingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentPlan = useMemo(() => (data?.plan || "starter").toLowerCase(), [data?.plan]);
  const isTrialing = !!data?.isTrialActive;
  const hasBilling = !!data?.stripeCustomerId;
  const isActive = !!data?.billingActive;

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    fetchBillingData();
  }, []);

  const fetchBillingData = async () => {
    try {
      const res = await fetch("/api/business/billing");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (error) {
      console.error("Failed to load billing data", error);
    } finally {
      setLoading(false);
    }
  };

  const activateTrialInBackground = () => {
    timeoutRef.current = setTimeout(async () => {
      try {
        await fetch("/api/billing/activate-trial", { method: "POST" });
        // Refresh data if user is already back on the page
        fetchBillingData();
      } catch (error) {
        console.error("Background trial activation failed", error);
      }
    }, 5000); // 5 seconds delay
  };

  const handleStartTrial = async () => {
    setActivating(true);
    try {
      // 1. Schedule background activation (5 seconds later)
      activateTrialInBackground();

      // 2. Immediately redirect to Stripe Checkout
      const checkoutRes = await fetch("/api/stripe/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: "starter",
          successUrl: `${window.location.origin}/dashboard/settings/billing?trial=success`,
          cancelUrl: `${window.location.origin}/dashboard/settings/billing?trial=canceled`,
        }),
      });
      const checkoutData = await checkoutRes.json();
      if (checkoutData.url) {
        window.location.href = checkoutData.url;
      } else {
        toast.error("Failed to start checkout");
      }
    } catch (error: any) {
      toast.error(error.message || "Activation failed");
    } finally {
      setActivating(false);
    }
  };

  const handleManageBilling = async () => {
    try {
      const res = await fetch("/api/stripe/create-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error("Could not open billing portal");
      }
    } catch {
      toast.error("Network error");
    }
  };

  if (loading) {
    return (
      <Card className="border-gray-200">
        <CardContent className="flex justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle>Billing & Subscription</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-sm text-gray-500">Current Plan</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900 capitalize">
                {currentPlan}
              </span>
              {isActive && (
                <Badge className="bg-success-50 text-success-700">Active</Badge>
              )}
            </div>
          </div>

          {isTrialing && data?.daysRemaining !== null && (
            <div className="space-y-1">
              <p className="text-sm text-gray-500">Trial Period</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.daysRemaining} days left
              </p>
              <p className="text-xs text-gray-400">
                Ends {data.trialEndsAt ? new Date(data.trialEndsAt).toLocaleDateString() : ""}
              </p>
            </div>
          )}
        </div>

        {!hasBilling ? (
          <div className="bg-brand-50 rounded-lg p-4 border border-brand-100">
            <p className="text-sm text-brand-800 mb-3">
              You haven't activated your free trial yet. Click below to start your 14‑day trial.
            </p>
            <Button onClick={handleStartTrial} disabled={activating}>
              {activating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Start Free Trial (Test Mode)
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              You will be redirected to Stripe. Use test card 4242 4242 4242 4242.
            </p>
          </div>
        ) : (
          <div className="border-t pt-4">
            <Button variant="outline" onClick={handleManageBilling} className="gap-2">
              <ExternalLink className="w-4 h-4" />
              Manage Billing
            </Button>
            <p className="text-xs text-gray-400 mt-2">
              Update payment method, view invoices, or cancel your subscription.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}