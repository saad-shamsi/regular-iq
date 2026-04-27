"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutDashboard, Loader2, Shield } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface PublicUserData {
  _id: string;
  fullName?: string;
  email?: string;
  role?: string;
  subscriptionPlan?: string | null;
  subscriptionStatus?: string | null;
  subscriptionActive?: boolean;
  stripeSubscriptionId?: string | null;
  trialEndsAt?: string | null;
}

interface PublicNavbarProps {
  onAuthStateChange?: (state: {
    user: PublicUserData | null;
    loading: boolean;
    isLoggedIn: boolean;
    isPro: boolean;
    hasActiveTrialOrSubscription: boolean;
  }) => void;
}

export function isProUser(user?: PublicUserData | null) {
  if (!user) return false;

  const plan = String(user.subscriptionPlan || "").toLowerCase();
  const status = String(user.subscriptionStatus || "").toLowerCase();

  const hasRealSubscription =
    Boolean(user.stripeSubscriptionId) ||
    user.subscriptionActive === true ||
    status === "active" ||
    status === "trialing";

  if (!hasRealSubscription) return false;

  return ["starter", "business", "professional", "pro"].includes(plan);
}

export function formatPlanLabel(user?: PublicUserData | null) {
  if (!isProUser(user)) return null;

  const plan = String(user?.subscriptionPlan || "").toLowerCase();
  const status = String(user?.subscriptionStatus || "").toLowerCase();

  if (status === "trialing") return "TRIAL";
  if (plan === "starter") return "STARTER";
  if (plan === "business") return "BUSINESS";
  if (plan === "professional") return "PRO";
  if (plan === "pro") return "PRO";

  return "PRO";
}

export function hasActiveTrialOrSubscription(user?: PublicUserData | null) {
  if (!user) return false;

  const status = String(user.subscriptionStatus || "").toLowerCase();
  const plan = String(user.subscriptionPlan || "").toLowerCase();

  if (user.subscriptionActive === true) return true;

  if (["active", "trialing"].includes(status)) {
    return true;
  }

  if (
    plan &&
    plan !== "free" &&
    plan !== "null" &&
    plan !== "undefined" &&
    ["starter", "business", "professional", "pro"].includes(plan)
  ) {
    return true;
  }

  return false;
}

function getInitials(name?: string, email?: string) {
  const source = name || email || "User";

  if (source.includes("@")) {
    return source.slice(0, 2).toUpperCase();
  }

  return source
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function PremiumRainbowAvatar({
  user,
  isPro,
}: {
  user: PublicUserData;
  isPro: boolean;
}) {
  const initials = getInitials(user.fullName, user.email);
  const label = formatPlanLabel(user);

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-2.5 py-1.5 shadow-sm backdrop-blur-xl">
      <div className="relative">
        {isPro && (
          <div className="absolute -inset-1 animate-pulse rounded-full bg-gradient-to-tr from-cyan-400 via-fuchsia-500 to-amber-400 opacity-80 blur-[2px]" />
        )}

        <Avatar className="relative h-9 w-9 border-2 border-white shadow-sm">
          <AvatarFallback className="bg-gradient-to-br from-blue-500 via-violet-500 to-fuchsia-500 text-xs font-black text-white">
            {initials}
          </AvatarFallback>
        </Avatar>

        {isPro && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 shadow-sm">
            <span className="h-1 w-1 rounded-full bg-white" />
          </span>
        )}
      </div>

      <div className="hidden text-left sm:block">
        <p className="max-w-[120px] truncate text-sm font-bold text-slate-900">
          {user.fullName || "User"}
        </p>

        {label && (
          <p className="text-[10px] font-black tracking-widest text-brand-600 opacity-80">
            {label} MEMBER
          </p>
        )}
      </div>
    </div>
  );
}

export default function PublicNavbar({ onAuthStateChange }: PublicNavbarProps) {
  const [user, setUser] = useState<PublicUserData | null>(null);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = Boolean(user);
  const isPro = isProUser(user);
  const activeTrialOrSubscription = hasActiveTrialOrSubscription(user);

  useEffect(() => {
    let mounted = true;

    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        if (!mounted) return;

        if (res.ok) {
          const data = await res.json();
          setUser(data.user || null);
        } else {
          setUser(null);
        }
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchUser();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    onAuthStateChange?.({
      user,
      loading,
      isLoggedIn,
      isPro,
      hasActiveTrialOrSubscription: activeTrialOrSubscription,
    });
  }, [
    user,
    loading,
    isLoggedIn,
    isPro,
    activeTrialOrSubscription,
    onAuthStateChange,
  ]);

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">RegularIQ</span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {!activeTrialOrSubscription && (
              <Link
                href="/#pricing"
                className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                Pricing
              </Link>
            )}

            <Link
              href="/about"
              className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
            >
              About
            </Link>

            <Link
              href="/blog"
              className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
            >
              Blog
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {loading ? (
              <div className="flex h-9 items-center gap-2 rounded-xl border border-gray-200 px-3 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking
              </div>
            ) : isLoggedIn && user ? (
              <>
                <PremiumRainbowAvatar user={user} isPro={isPro} />

                <Link href="/dashboard">
                  <Button
                    size="sm"
                    className={cn(
                      "text-white shadow-lg",
                      isPro
                        ? "bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-600 shadow-violet-600/25 hover:opacity-95"
                        : "bg-brand-600 hover:bg-brand-700",
                    )}
                  >
                    <LayoutDashboard className="mr-1.5 h-4 w-4" />
                    Go to Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>

                <Link href="/signup">
                  <Button
                    size="sm"
                    className="bg-brand-600 text-white hover:bg-brand-700"
                  >
                    Start Free Trial
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
