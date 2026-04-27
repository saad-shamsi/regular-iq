"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Upload,
  CheckCircle2,
  Bell,
  Activity,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type ActivityType = "upload" | "status" | "alert";

type ActivityItem = {
  id: string;
  type: ActivityType;
  message: string;
  time: string;
};

const iconMap: Record<ActivityType, any> = {
  upload: Upload,
  status: CheckCircle2,
  alert: Bell,
};

const iconColors: Record<ActivityType, string> = {
  upload: "text-blue-700 bg-blue-50 ring-blue-100",
  status: "text-emerald-700 bg-emerald-50 ring-emerald-100",
  alert: "text-amber-700 bg-amber-50 ring-amber-100",
};

function formatRelativeTime(time: string) {
  const date = new Date(time);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();
  const diffInSeconds = Math.max(
    0,
    Math.floor((now.getTime() - date.getTime()) / 1000),
  );

  if (diffInSeconds < 10) return "Just now";
  if (diffInSeconds < 60) return `${diffInSeconds}s ago`;

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export default function ActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchActivity = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);

      const res = await fetch("/api/activity", {
        method: "GET",
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Failed to load activity");
      }

      const data = await res.json();
      setActivities(Array.isArray(data.activities) ? data.activities : []);
    } catch (error) {
      console.error("Failed to load activity feed:", error);
      setActivities([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchActivity();

    const interval = window.setInterval(() => {
      fetchActivity(false);
    }, 15000);

    return () => window.clearInterval(interval);
  }, [fetchActivity]);

  return (
    <Card className="h-full border border-gray-200 bg-white shadow-sm">
      <CardContent className="flex h-full min-h-[360px] flex-col p-0">
        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-gray-900">
              Recent Activity
            </h3>
            <p className="mt-0.5 text-xs text-gray-500">
              Live updates from your compliance workspace
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchActivity(true)}
            disabled={refreshing}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:bg-gray-50 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Refresh activity"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="flex h-full min-h-[220px] items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
            </div>
          ) : activities.length === 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-5 py-8 text-center">
              <Activity className="mb-3 h-9 w-9 text-gray-300" />
              <p className="text-sm font-medium text-gray-700">
                No recent activity
              </p>
              <p className="mt-1 max-w-[260px] text-xs leading-5 text-gray-500">
                Uploads and compliance status changes will appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity) => {
                const Icon = iconMap[activity.type] || Activity;

                return (
                  <div
                    key={activity.id}
                    className="flex gap-3 rounded-xl border border-gray-100 bg-white p-3 transition hover:bg-gray-50"
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${iconColors[activity.type]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm leading-5 text-gray-800">
                        {activity.message}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {formatRelativeTime(activity.time)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
