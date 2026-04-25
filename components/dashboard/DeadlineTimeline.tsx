"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Loader2 } from "lucide-react";

interface DeadlineItem {
  _id: string;
  name: string;
  date: string;
  daysLeft: number;
}

export default function DeadlineTimeline() {
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDeadlines() {
      try {
        const res = await fetch("/api/compliance/upcoming-deadlines");
        if (!res.ok) {
          throw new Error("Failed to load deadlines");
        }

        const data = await res.json();
        setDeadlines(data.deadlines || []);
      } catch (error) {
        console.error("Failed to load deadlines:", error);
        setDeadlines([]);
      } finally {
        setLoading(false);
      }
    }

    fetchDeadlines();
  }, []);

  const getStatusBadge = (daysLeft: number) => {
    if (daysLeft <= 0) return <Badge className="status-expired text-xs">Overdue</Badge>;
    if (daysLeft <= 14) return <Badge className="status-expiring text-xs">{daysLeft}d left</Badge>;
    if (daysLeft <= 30) return <Badge className="status-expiring text-xs">{daysLeft}d left</Badge>;
    return <Badge className="status-active text-xs">{daysLeft}d left</Badge>;
  };

  if (loading) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-5 flex justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gray-200">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Upcoming Deadlines</h3>
          <span className="text-xs text-gray-400">Next 90 days</span>
        </div>
        {deadlines.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No upcoming deadlines</p>
        ) : (
          <div className="space-y-3">
            {deadlines.map((dl) => (
              <div key={dl._id} className="flex items-center gap-3 py-2">
                <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{dl.name}</p>
                  <p className="text-xs text-gray-400">{dl.date}</p>
                </div>
                {getStatusBadge(dl.daysLeft)}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}