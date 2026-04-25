"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import StatCard from "@/components/dashboard/StatCard";
import { Users, TrendingUp, BarChart3, AlertTriangle, Loader2 } from "lucide-react";

type AnalyticsData = {
  metrics: {
    activeUsers: number;
    monthlyChurn: string;
    avgScore: string;
    overdueItems: number;
  };
  topMissed: Array<{ regulation: string; missedCount: number }>;
};

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch("/api/admin/analytics");
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  if (loading || !data) {
    return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Users" value={data.metrics.activeUsers} icon={Users} trend={{ value: "Total active users", positive: true }} />
        <StatCard title="Monthly Churn" value={data.metrics.monthlyChurn} icon={TrendingUp} trend={{ value: "Est. average", positive: true }} />
        <StatCard title="Avg Compliance Score" value={data.metrics.avgScore} icon={BarChart3} trend={{ value: "Across platform", positive: true }} />
        <StatCard title="Overdue Items (platform)" value={data.metrics.overdueItems} icon={AlertTriangle} trend={{ value: "Total missing/expired", positive: false }} />
      </div>

      <Card className="border-gray-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Most Frequently Missed Regulations</h3>
          <div className="space-y-3">
            {data.topMissed.map((item, index) => (
              <div key={item.regulation} className="flex items-center gap-4">
                <span className="text-sm font-bold text-gray-400 w-6">{index + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{item.regulation}</span>
                    <span className="text-sm text-gray-500">{item.missedCount} items</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-danger-500 h-2 rounded-full transition-all"
                      style={{ 
                        width: data.topMissed[0]?.missedCount > 0 
                          ? `${(item.missedCount / data.topMissed[0].missedCount) * 100}%` 
                          : '0%' 
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {data.topMissed.length === 0 && <p className="text-sm text-gray-500">No missed regulations found.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
