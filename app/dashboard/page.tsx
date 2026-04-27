"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import ComplianceScoreRing from "@/components/dashboard/ComplianceScoreRing";
import StatCard from "@/components/dashboard/StatCard";
import RequiredDocsPanel from "@/components/dashboard/RequiredDocsPanel";
import DeadlineTimeline from "@/components/dashboard/DeadlineTimeline";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface DashboardStats {
  totalItems: number;
  totalUploaded: number;
  completed: number;
  expiring: number;
  overdue: number;
  pending: number;
  complianceScore: number;
}

const emptyStats: DashboardStats = {
  totalItems: 0,
  totalUploaded: 0,
  completed: 0,
  expiring: 0,
  overdue: 0,
  pending: 0,
  complianceScore: 0,
};

function normalizeStats(data: Partial<DashboardStats>): DashboardStats {
  return {
    totalItems: Number(data.totalItems || 0),
    totalUploaded: Number(data.totalUploaded || 0),
    completed: Number(data.completed || 0),
    expiring: Number(data.expiring || 0),
    overdue: Number(data.overdue || 0),
    pending: Number(data.pending || 0),
    complianceScore: Number(data.complianceScore || 0),
  };
}

function getInitials(name: string, email?: string) {
  const source = name && name !== "User" ? name : email || "User";

  return source
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function isProUser(plan: string | null, active: boolean) {
  // If explicitly active, it's pro
  if (active === true) return true;

  const p = String(plan || "").toLowerCase();
  
  // If plan is anything other than empty/null/free, it's pro
  if (p && p !== "null" && p !== "undefined" && p !== "free") return true;

  return false;
}

function formatPlanLabel(plan: string | null) {
  const value = String(plan || "").toLowerCase();

  if (["professional", "business", "pro", "starter", "trialing"].includes(value)) {
    return "PRO";
  }

  // If we have any plan string at all, label it PRO for premium feel
  if (value && value !== "null" && value !== "undefined" && value !== "free") {
    return "PRO";
  }

  return "FREE";
}


export default function DashboardPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("");
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [loading, setLoading] = useState(true);
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof Audio !== "undefined") {
      audioRef.current = new Audio("/sounds/overdue-alert.mp3");
      audioRef.current.volume = 0.45;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const playOverdueSound = useCallback(() => {
    if (!audioRef.current || stats.overdue <= 0) return;

    try {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // Browser may block audio until user interacts with the page.
      });
    } catch {
      // Ignore audio errors.
    }
  }, [stats.overdue]);

  const fetchUser = useCallback(async () => {
    try {
      const userRes = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
      });

      if (!userRes.ok) {
        setUserName("User");
        return;
      }

      const userData = await userRes.json();
      const user = userData?.user;

      const firstName =
        user?.fullName?.split(" ")?.[0] ||
        user?.name?.split(" ")?.[0] ||
        "User";

      setUserName(firstName);
      setUserEmail(user?.email || "");
      setSubscriptionPlan(user?.subscriptionPlan || user?.plan || null);
      setSubscriptionActive(Boolean(user?.subscriptionActive));
    } catch (error) {
      console.error("Failed to load user:", error);
      setUserName("User");
    }
  }, []);

  const refreshDashboardStats = useCallback(async () => {
    try {
      setRefreshingStats(true);

      const statsRes = await fetch("/api/compliance/stats", {
        method: "GET",
        cache: "no-store",
      });

      if (!statsRes.ok) {
        throw new Error("Failed to fetch dashboard stats");
      }

      const statsData = await statsRes.json();
      setStats(normalizeStats(statsData));
      setLastSyncedAt(new Date());
    } catch (error) {
      console.error("Failed to refresh dashboard stats:", error);
      setStats((current) => current || emptyStats);
      toast.error("Could not refresh dashboard stats.");
    } finally {
      setRefreshingStats(false);
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);

      const [userRes, statsRes, deadlinesRes] = await Promise.all([
        fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        }),
        fetch("/api/compliance/stats", {
          method: "GET",
          cache: "no-store",
        }),
        fetch("/api/compliance/upcoming-deadlines", {
          method: "GET",
          cache: "no-store",
        }),
      ]);

      if (userRes.ok) {
        const userData = await userRes.json();
        const user = userData?.user;

        const firstName =
          user?.fullName?.split(" ")?.[0] ||
          user?.name?.split(" ")?.[0] ||
          "User";

        setUserName(firstName);
        setUserEmail(user?.email || "");
        setSubscriptionPlan(user?.subscriptionPlan || user?.plan || null);
        setSubscriptionActive(Boolean(user?.subscriptionActive));
      } else {
        setUserName("User");
      }

      let statsData: any = {};
      let deadlinesData: any = {};

      if (statsRes.ok) {
        statsData = await statsRes.json();
      }

      if (deadlinesRes.ok) {
        deadlinesData = await deadlinesRes.json();
      }

      const deadlines = Array.isArray(deadlinesData.deadlines)
        ? deadlinesData.deadlines
        : [];

      const overdueFromDeadlines = deadlines.filter(
        (item: any) => Number(item.daysLeft) <= 0,
      ).length;

      const expiringFromDeadlines = deadlines.filter(
        (item: any) => Number(item.daysLeft) > 0 && Number(item.daysLeft) <= 30,
      ).length;

      setStats({
        totalItems: Number(statsData.totalItems || 0),
        totalUploaded: Number(statsData.totalUploaded || 0),
        completed: Number(statsData.completed || 0),

        // Important fix:
        // Use the same source as the visible Upcoming Deadlines panel.
        expiring: expiringFromDeadlines,
        overdue: overdueFromDeadlines,

        pending: Number(statsData.pending || 0),
        complianceScore: Number(statsData.complianceScore || 0),
      });

      setLastSyncedAt(new Date());
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      setStats(emptyStats);
      setUserName("User");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    async function syncSubscription() {
      try {
        const res = await fetch("/api/stripe/sync-subscription", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
          body: JSON.stringify({ sessionId }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to activate subscription");
        }

        if (!cancelled) {
          toast.success("Payment successful. Your subscription is active.");
          await refreshDashboardStats?.();

          const url = new URL(window.location.href);
          url.searchParams.delete("session_id");
          window.history.replaceState({}, "", url.toString());
        }
      } catch (error) {
        if (!cancelled) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not activate subscription"
          );
        }
      }
    }

    syncSubscription();

    return () => {
      cancelled = true;
    };
  }, [sessionId, refreshDashboardStats]);

  const handleComplianceDataChanged = useCallback(async () => {
    await refreshDashboardStats();
    setRefreshKey((value) => value + 1);
  }, [refreshDashboardStats]);

  const completionText = useMemo(() => {
    if (stats.totalItems === 0) return "0% completion";
    return `${Math.round((stats.completed / stats.totalItems) * 100)}% completion`;
  }, [stats.completed, stats.totalItems]);

  const lastSyncedText = lastSyncedAt
    ? `Last synced ${lastSyncedAt.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "Syncing live data";

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-card">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.12),transparent_30%)]" />
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-brand-100/60 blur-3xl" />
          <div className="absolute -bottom-16 left-16 h-52 w-52 rounded-full bg-warning-100/50 blur-3xl" />

          <div className="relative z-10 flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[2rem] bg-gradient-to-br from-brand-400 via-blue-500 to-violet-600 text-3xl font-black text-white shadow-2xl ring-4 ring-white/10 transition-transform hover:scale-105 duration-300">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="max-w-3xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50/10 px-3 py-1 text-xs font-semibold text-brand-200 backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  Live compliance command center
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                    Welcome back, {userName}
                  </h1>
                </div>

                <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                  Your compliance dashboard is synced with uploaded documents,
                  pending requirements, upcoming expiries, and overdue actions.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm backdrop-blur sm:min-w-[260px]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                    Compliance Score
                  </p>
                  <p className="mt-1 text-3xl font-bold text-slate-950">
                    {loading ? "..." : `${stats.complianceScore}%`}
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                </div>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-brand-500 transition-all duration-1000 ease-out"
                  style={{ width: `${stats.complianceScore}%` }}
                />
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">
                  {completionText}
                </p>
                <p className="text-xs font-medium text-slate-400">
                  {lastSyncedText}
                </p>
              </div>
            </div>
          </div>
        </section>

        {stats.totalItems === 0 && !loading && (
          <Card className="overflow-hidden border-brand-200 bg-brand-50 shadow-sm">
            <CardContent className="flex flex-col items-start justify-between gap-5 p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-xl font-bold text-brand-950">
                  Set up your compliance profile
                </h3>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-brand-700">
                  Add your business details so RegularIQ can generate your
                  customized compliance checklist and required document list.
                </p>
              </div>

              <Button
                size="lg"
                className="shrink-0 bg-brand-600 text-white shadow-brand-soft hover:bg-brand-700"
                onClick={() => {
                  window.location.href = "/onboarding";
                }}
              >
                Complete Onboarding
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        <section className="grid gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
          <Card className="border-slate-200 bg-white shadow-card">
            <CardContent className="flex h-full min-h-[260px] items-center justify-center p-6">
              <ComplianceScoreRing score={stats.complianceScore} />
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Items"
              value={loading ? "..." : stats.totalItems}
              icon={ClipboardCheck}
              trend={{
                value: loading
                  ? "Loading checklist"
                  : `${stats.totalItems} compliance items`,
                positive: true,
              }}
            />

            <StatCard
              title="Completed"
              value={loading ? "..." : stats.completed}
              icon={CheckCircle2}
              trend={{
                value: loading ? "Checking status" : completionText,
                positive: true,
              }}
            />

            <StatCard
              title="Expiring Soon"
              value={loading ? "..." : stats.expiring}
              icon={AlertTriangle}
              trend={{
                value:
                  stats.expiring > 0
                    ? "Review within 30 days"
                    : "No near deadlines",
                positive: stats.expiring === 0,
              }}
              variant={stats.expiring > 0 ? "warning" : "default"}
            />

            <StatCard
              title="Overdue"
              value={loading ? "..." : stats.overdue}
              icon={XCircle}
              trend={{
                value:
                  stats.overdue > 0
                    ? "Immediate action required"
                    : "Nothing overdue",
                positive: stats.overdue === 0,
              }}
              variant={stats.overdue > 0 ? "danger" : "default"}
              onMouseEnter={playOverdueSound}
            />
          </div>
        </section>

        <section className="grid min-h-0 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(360px,1fr)]">
          <RequiredDocsPanel
            onSuccess={handleComplianceDataChanged}
            refreshKey={refreshKey}
          />

          <DeadlineTimeline />
        </section>

        <section className="min-h-0">
          <ActivityFeed />
        </section>
      </div>
    </div>
  );
}
