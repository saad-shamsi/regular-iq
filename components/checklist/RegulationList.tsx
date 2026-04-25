"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Upload, Eye, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRole } from "@/hooks/useRole";

interface Regulation {
  _id: string;
  title: string;
  summary: string;
  category: string;
  jurisdiction: string;
  status: "pending" | "active" | "expiring_soon" | "expired";
  expiryDate?: string;
  documentId?: string;
}

interface RegulationListProps {
  search: string;
  category: string;
  jurisdiction: string;
  status: string;
  canEdit: boolean;
}

export default function RegulationList({ search, category, jurisdiction, status, canEdit }: RegulationListProps) {
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (category !== "all-categories") params.append("category", category);
    if (jurisdiction !== "all-jurisdictions") params.append("jurisdiction", jurisdiction);
    if (status !== "all-statuses") params.append("status", status);

    fetch(`/api/regulations?${params}`)
      .then((res) => res.json())
      .then((data) => setRegulations(data.regulations))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, category, jurisdiction, status]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (regulations.length === 0) {
    return (
      <Card className="border-gray-200">
        <CardContent className="p-8 text-center text-gray-500">
          No regulations found matching your filters.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {regulations.map((reg) => (
        <Card key={reg._id} className="border-gray-200 hover:shadow-sm transition-shadow">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-gray-900">{reg.title}</h3>
                <Badge variant="secondary">{reg.category}</Badge>
                <Badge className={
                  reg.status === "active" ? "bg-success-50 text-success-700" :
                  reg.status === "expiring_soon" ? "bg-warning-50 text-warning-700" :
                  reg.status === "expired" ? "bg-danger-50 text-danger-700" :
                  "bg-gray-50 text-gray-700"
                }>
                  {reg.status.replace("_", " ")}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 line-clamp-2">{reg.summary}</p>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <Link href={`/dashboard/checklist/${reg._id}`}>
                <Button variant="ghost" size="sm">
                  <Eye className="w-4 h-4 mr-1" /> Details
                </Button>
              </Link>
              {canEdit && (
                <Link href={`/dashboard/checklist/${reg._id}?upload=true`}>
                  <Button variant="outline" size="sm">
                    <Upload className="w-4 h-4 mr-1" /> Upload
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}