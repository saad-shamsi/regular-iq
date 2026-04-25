"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckCircle2, AlertTriangle, Clock, Loader2 } from "lucide-react";

interface ActionItem {
  _id: string;
  name: string;
  deadline: string;
  daysLeft: number;
  urgency: "overdue" | "expiring" | "action";
  action: "upload" | "complete";
}

export default function ActionRequiredPanel() {
  const [items, setItems] = useState<ActionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/compliance/action-required")
      .then((res) => res.json())
      .then((data) => setItems(data.items || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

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
          <h3 className="font-semibold text-gray-900">Action Required</h3>
          <Badge variant="secondary" className="bg-danger-50 text-danger-700">
            {items.length} items
          </Badge>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No action items</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item._id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  item.urgency === "overdue"
                    ? "urgency-overdue border-danger-100 bg-danger-50/30"
                    : item.urgency === "expiring"
                    ? "urgency-expiring border-warning-100 bg-warning-50/30"
                    : "urgency-action border-gray-200"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.urgency === "overdue" ? (
                    <AlertTriangle className="w-4 h-4 text-danger-600 flex-shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-warning-600 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.daysLeft <= 0
                        ? "Overdue"
                        : `${item.daysLeft} days remaining`}{" "}
                      · Due {item.deadline}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="flex-shrink-0 ml-3 text-xs h-8">
                  {item.action === "upload" ? (
                    <>
                      <Upload className="w-3 h-3 mr-1" /> Upload
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}