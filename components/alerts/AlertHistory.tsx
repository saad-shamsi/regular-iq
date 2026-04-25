"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Mail, Clock, AlertTriangle } from "lucide-react";

interface Alert {
  _id: string;
  title: string;
  message: string;
  type: "expiring" | "expired" | "info" | "warning";
  sentAt: string;
  channel: "email";
}

interface AlertHistoryProps {
  alerts: Alert[];
}

export default function AlertHistory({ alerts }: AlertHistoryProps) {
  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-gray-500">
          <Bell className="w-8 h-8 mx-auto text-gray-300 mb-2" />
          <p>No alerts yet.</p>
          <p className="text-sm text-gray-400 mt-1">
            We'll notify you when something needs attention.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "expiring":
        return <Clock className="w-5 h-5 text-warning-600" />;
      case "expired":
        return <AlertTriangle className="w-5 h-5 text-danger-600" />;
      default:
        return <Bell className="w-5 h-5 text-blue-600" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "expiring":
        return "bg-warning-50";
      case "expired":
        return "bg-danger-50";
      default:
        return "bg-blue-50";
    }
  };

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <Card key={alert._id} className="border-gray-200">
          <CardContent className="p-4 flex items-start gap-3">
            <div className={`p-2 rounded-full ${getIconBg(alert.type)}`}>
              {getIcon(alert.type)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="font-semibold text-gray-900">{alert.title}</h3>
                <Badge variant="outline" className="text-xs">
                  <Mail className="w-3 h-3 mr-1" /> Email
                </Badge>
              </div>
              <p className="text-sm text-gray-600">{alert.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(alert.sentAt).toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}