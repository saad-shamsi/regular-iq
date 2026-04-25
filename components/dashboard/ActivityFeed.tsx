"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, CheckCircle2, Bell, Activity, Loader2 } from "lucide-react";

type ActionRequiredItem = {
  _id: string;
  name: string;
  deadline: string;
  daysLeft: number;
  urgency: "overdue" | "expiring" | "action";
  action: "upload" | "complete";
};

type UpcomingDeadlineItem = {
  _id: string;
  name: string;
  date: string;
  daysLeft: number;
};

type ActivityItem = {
  id: string;
  type: "upload" | "status" | "alert";
  message: string;
  time: string;
};

const iconMap = {
  upload: Upload,
  status: CheckCircle2,
  alert: Bell,
};

const iconColors: Record<ActivityItem["type"], string> = {
  upload: "text-brand-600 bg-brand-50",
  status: "text-success-600 bg-success-50",
  alert: "text-warning-600 bg-warning-50",
};

export default function ActivityFeed() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchActivity() {
      try {
        const [actionRes, deadlinesRes] = await Promise.all([
          fetch("/api/compliance/action-required"),
          fetch("/api/compliance/upcoming-deadlines"),
        ]);

        const actionPayload = actionRes.ok ? await actionRes.json() : { items: [] };
        const deadlinePayload = deadlinesRes.ok ? await deadlinesRes.json() : { deadlines: [] };

        const actionItems = (actionPayload.items || []) as ActionRequiredItem[];
        const deadlineItems = (deadlinePayload.deadlines || []) as UpcomingDeadlineItem[];

        const mappedActionItems: ActivityItem[] = actionItems.slice(0, 5).map((item) => ({
          id: `action-${item._id}`,
          type: item.action === "upload" ? "upload" : "status",
          message:
            item.action === "upload"
              ? `${item.name}: upload document required`
              : `${item.name}: complete compliance step`,
          time: item.daysLeft <= 0 ? "Overdue" : `${item.daysLeft} day${item.daysLeft === 1 ? "" : "s"} left`,
        }));

        const mappedDeadlineItems: ActivityItem[] = deadlineItems.slice(0, 3).map((deadline) => ({
          id: `deadline-${deadline._id}`,
          type: "alert",
          message: `${deadline.name}: deadline approaching`,
          time: deadline.daysLeft <= 0 ? "Due now" : `${deadline.daysLeft} day${deadline.daysLeft === 1 ? "" : "s"} left`,
        }));

        setActivities([...mappedActionItems, ...mappedDeadlineItems].slice(0, 8));
      } catch (error) {
        console.error("Failed to load activity feed:", error);
        setActivities([]);
      } finally {
        setLoading(false);
      }
    }

    fetchActivity();
  }, []);

  return (
    <Card className="border-gray-200">
      <CardContent className="p-5">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Activity</h3>

        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Activity className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">No recent activity</p>
            <p className="text-xs text-gray-400 mt-1">
              Activities will appear here as your compliance data updates.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              const Icon = iconMap[activity.type];
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconColors[activity.type]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-700">{activity.message}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}