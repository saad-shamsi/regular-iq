"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Upload, Calendar, MapPin } from "lucide-react";

interface RegulationItemProps {
  regulation: {
    _id?: string;
    id?: string;
    title?: string;
    summary?: string;
    category?: string;
    jurisdiction?: string;
    status?: string;
    expiryDate?: string | null;
    daysLeft?: number | null;
  };
  canEdit?: boolean; // ✅ new prop
}

const statusConfig: Record<string, { label: string; class: string }> = {
  active: { label: "Active ✅", class: "status-active" },
  expiring_soon: { label: "Expiring Soon 🔶", class: "status-expiring" },
  expired: { label: "Expired ❌", class: "status-expired" },
  missing: { label: "Missing 🔴", class: "status-missing" },
  not_applicable: { label: "N/A", class: "bg-gray-50 text-gray-500" },
  pending_upload: { label: "Pending Upload", class: "bg-blue-50 text-blue-700" },
};

const categoryLabels: Record<string, string> = {
  health_safety: "Health & Safety",
  licence: "Licences",
  labour: "Labour",
  fire: "Fire Safety",
  tax: "Tax",
  food_safety: "Food Safety",
  other: "Other",
};

export default function RegulationItem({ regulation, canEdit = true }: RegulationItemProps) {
  if (!regulation) return null;

  const id = regulation._id || regulation.id || "";
  const statusKey = regulation.status || "missing";
  const status = statusConfig[statusKey] || statusConfig.missing;
  const title = regulation.title || "Untitled Regulation";
  const summary = regulation.summary || "";
  const category = regulation.category || "other";
  const jurisdiction = regulation.jurisdiction || "Unknown";

  return (
    <Card
      className={`border-gray-200 hover:shadow-md transition-all ${
        statusKey === "expired"
          ? "urgency-overdue"
          : statusKey === "expiring_soon"
          ? "urgency-expiring"
          : ""
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Link
                href={`/dashboard/checklist/${id}`}
                className="text-sm font-semibold text-gray-900 hover:text-brand-600 transition-colors"
              >
                {title}
              </Link>
              <Badge className={`${status.class} text-xs`}>{status.label}</Badge>
            </div>
            {summary && (
              <p className="text-sm text-gray-500 line-clamp-1 mb-2">{summary}</p>
            )}
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Badge variant="secondary" className="text-[10px] h-5">
                  {categoryLabels[category] || category}
                </Badge>
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {jurisdiction}
              </span>
              {regulation.expiryDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {regulation.expiryDate}
                  {regulation.daysLeft !== null &&
                    regulation.daysLeft !== undefined &&
                    regulation.daysLeft > 0 && (
                      <span className="ml-1">({regulation.daysLeft}d left)</span>
                    )}
                  {regulation.daysLeft !== null &&
                    regulation.daysLeft !== undefined &&
                    regulation.daysLeft <= 0 && (
                      <span className="ml-1 text-danger-600">(Overdue)</span>
                    )}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {canEdit && (
              <Button size="sm" variant="outline" className="text-xs h-8">
                <Upload className="w-3 h-3 mr-1" /> Upload
              </Button>
            )}
            <Link href={`/dashboard/checklist/${id}`}>
              <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}