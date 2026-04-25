"use client";

import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Platform-wide metrics and insights.</p>
      </div>
      <AnalyticsDashboard />
    </div>
  );
}
