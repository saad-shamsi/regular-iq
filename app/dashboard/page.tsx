"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ComplianceScoreRing from "@/components/dashboard/ComplianceScoreRing";
import StatCard from "@/components/dashboard/StatCard";
import ActionRequiredPanel from "@/components/dashboard/ActionRequiredPanel";
import DeadlineTimeline from "@/components/dashboard/DeadlineTimeline";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardCheck, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { toast } from "sonner";

interface DashboardStats {
  totalItems: number;
  completed: number;
  expiring: number;
  overdue: number;
  complianceScore: number;
}

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [userName, setUserName] = useState<string>("");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      fetch("/api/stripe/sync-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            toast.success("Subscription activated! Welcome to RegularIQ.");
            const url = new URL(window.location.href);
            url.searchParams.delete("session_id");
            window.history.replaceState({}, "", url.toString());
          } else {
            toast.error(data.error || "Failed to sync subscription");
          }
        })
        .catch(() => toast.error("Network error"));
    }
  }, [sessionId]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const userRes = await fetch("/api/auth/me");
        if (userRes.ok) {
          const userData = await userRes.json();
          const firstName = userData?.user?.fullName?.split(" ")[0] || "User";
          setUserName(firstName);
        } else {
          setUserName("User");
        }

        const statsRes = await fetch("/api/compliance/stats");
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats({
            totalItems: Number(statsData.totalItems || 0),
            completed: Number(statsData.completed || 0),
            expiring: Number(statsData.expiring || 0),
            overdue: Number(statsData.overdue || 0),
            complianceScore: Number(statsData.complianceScore || 0),
          });
        } else {
          setStats({ totalItems: 0, completed: 0, expiring: 0, overdue: 0, complianceScore: 0 });
        }
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
        setStats({ totalItems: 0, completed: 0, expiring: 0, overdue: 0, complianceScore: 0 });
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const totalItems = stats?.totalItems ?? 0;
  const completed = stats?.completed ?? 0;
  const expiring = stats?.expiring ?? 0;
  const overdue = stats?.overdue ?? 0;
  const complianceScore = stats?.complianceScore ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Welcome back, {userName}. Here&apos;s your compliance overview.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-1 border-gray-200">
          <CardContent className="p-6 flex items-center justify-center">
            <ComplianceScoreRing score={complianceScore} />
          </CardContent>
        </Card>

        <div className="lg:col-span-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Items"
            value={totalItems}
            icon={ClipboardCheck}
            trend={{ value: loading ? "Loading..." : `${totalItems} total`, positive: true }}
          />
          <StatCard
            title="Completed"
            value={completed}
            icon={CheckCircle2}
            trend={{
              value: totalItems ? `${Math.round((completed / totalItems) * 100)}% completion` : "0%",
              positive: true,
            }}
          />
          <StatCard
            title="Expiring (30 days)"
            value={expiring}
            icon={AlertTriangle}
            trend={{ value: expiring > 0 ? "Needs attention" : "On track", positive: expiring === 0 }}
          />
          <StatCard
            title="Overdue"
            value={overdue}
            icon={XCircle}
            trend={{ value: overdue > 0 ? "Action required" : "Clear", positive: overdue === 0 }}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ActionRequiredPanel />
        <DeadlineTimeline />
      </div>

      <ActivityFeed />
    </div>
  );
}