"use client";

import { useState, useEffect } from "react";
import { Menu, LogOut, Bell, MapPin } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface UserData {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  subscriptionPlan?: string | null;
  subscriptionStatus?: string | null;
  subscriptionActive?: boolean;
  stripeSubscriptionId?: string | null;
  trialEndsAt?: string | null;
}

function isProUser(user?: UserData | null) {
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

function formatPlanLabel(user?: UserData | null) {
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

export default function Topbar({ onMenuClick }: TopbarProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [business, setBusiness] = useState<BusinessData | null>(null);
  const [activeAlertCount, setActiveAlertCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetchTopbarData() {
      try {
        const [userRes, businessRes, alertsRes] = await Promise.all([
          fetch("/api/auth/me", { cache: "no-store" }),
          fetch("/api/businesses", { cache: "no-store" }),
          fetch("/api/alerts", { cache: "no-store" }),
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          if (mounted) setUser(userData.user || null);
        } else if (mounted) {
          setUser(null);
        }

        if (businessRes.ok) {
          const businessData = await businessRes.json();
          const nextBusiness = businessData.business || businessData;
          if (mounted) {
            setBusiness({
              city: nextBusiness?.city || "",
              state: nextBusiness?.state || "",
            });
          }
        } else if (mounted) {
          setBusiness(null);
        }

        if (alertsRes.ok) {
          const alertsData = await alertsRes.json();
          const alerts = (alertsData.alerts || []) as AlertData[];
          if (mounted) setActiveAlertCount(alerts.length);
        } else if (mounted) {
          setActiveAlertCount(0);
        }
      } catch {
        if (mounted) {
          setUser(null);
          setBusiness(null);
          setActiveAlertCount(0);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchTopbarData();

    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        toast.success("Logged out successfully");
        router.push("/login");
        router.refresh();
      }
    } catch {
      toast.error("Logout failed");
    }
  };

  const isPro = isProUser(user);
  const planLabel = formatPlanLabel(user);

  const displayName = loading ? "Loading..." : user?.fullName || "Guest";
  const displayEmail = loading ? "" : user?.email || "";
  const avatarFallback = loading
    ? "..."
    : user?.fullName
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) || "U";

  const locationLabel =
    business?.city && business?.state
      ? `${business.city}, ${business.state}`
      : "Location unavailable";

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-gray-200 bg-white shadow-sm">
      <div className="flex h-full items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMenuClick}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="hidden items-center gap-2 px-2 sm:flex">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="text-sm text-gray-600">{locationLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            onClick={() => router.push("/dashboard/alerts")}
            aria-label="Open alerts"
          >
            <Bell className="h-5 w-5 text-gray-500" />
            {activeAlertCount > 0 && (
              <Badge className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center border-2 border-white bg-danger-600 px-1 text-[10px] text-white">
                {activeAlertCount > 99 ? "99+" : activeAlertCount}
              </Badge>
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "group flex items-center gap-3 px-2 transition-all hover:bg-slate-50",
              )}
              id="user-menu-trigger"
            >
              <div className="relative">
                {isPro && (
                  <div className="absolute -inset-1 animate-pulse rounded-full bg-gradient-to-tr from-cyan-400 via-fuchsia-500 to-amber-400 opacity-75 blur-[2px]" />
                )}
                <Avatar className="relative h-9 w-9 border-2 border-white shadow-sm">
                  <AvatarFallback className="bg-gradient-to-br from-brand-100 to-brand-200 font-bold text-brand-700">
                    {avatarFallback}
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
                  {displayName}
                </p>
                {planLabel && (
                  <p className="text-[10px] font-black tracking-widest text-brand-600 opacity-80">
                    {planLabel} MEMBER
                  </p>
                )}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
              <div className="px-3 py-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-brand-50 text-lg font-black text-brand-700">
                      {avatarFallback}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {displayEmail}
                    </p>
                  </div>
                </div>
                {isPro && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violet-600 p-2.5 text-white shadow-lg">
                    <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/20">
                      <span className="text-[10px] font-black">PRO</span>
                    </div>
                    <p className="text-[11px] font-bold">Premium subscription active</p>
                  </div>
                )}
              </div>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem
                asChild
                className="rounded-xl cursor-pointer py-2.5"
              >
                <Link href="/dashboard/settings/profile">Profile Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="rounded-xl cursor-pointer py-2.5"
              >
                <Link href="/dashboard/settings/billing">Billing & Plan</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="my-2" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="rounded-xl cursor-pointer py-2.5 font-semibold text-danger-600 hover:bg-danger-50"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}