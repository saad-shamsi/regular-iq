"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AlertHistory from "@/components/alerts/AlertHistory";
import AlertPreferences from "@/components/alerts/AlertPreferences";
import { Loader2 } from "lucide-react";
import { useRole } from "@/hooks/useRole"; // ✅ import

export default function AlertsPage() {
  const { isOwner } = useRole(); // ✅ owner only can see preferences
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetch("/api/alerts")
      .then((res) => res.json())
      .then((data) => setAlerts(data.alerts || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Alerts & Notifications</h1>
        <p className="text-gray-500 mt-1">
          View your alert history and manage notification preferences.
        </p>
      </div>

      <Tabs defaultValue="history" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="history">Alert History</TabsTrigger>
          {isOwner && <TabsTrigger value="preferences">Preferences</TabsTrigger>}
        </TabsList>
        <TabsContent value="history">
          <AlertHistory alerts={alerts} />
        </TabsContent>
        {isOwner && (
          <TabsContent value="preferences">
            <AlertPreferences />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}