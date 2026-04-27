"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  FileWarning,
  Loader2,
  RefreshCw,
  Upload,
} from "lucide-react";

import DocumentUploadModal from "@/components/documents/DocumentUploadModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface RequiredItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  jurisdiction: string;
  status: string;
  dueDate: string | null;
  isMandatory: boolean;
  guideUrl: string | null;
  guideCost?: string | null;
  guideProcess?: string | null;
  penaltyInfo?: string | null;
}

interface RequiredDocsPanelProps {
  onSuccess?: () => void | Promise<void>;
  refreshKey?: number;
}

function isOverdue(item: RequiredItem) {
  if (item.status === "expired") return true;
  if (!item.dueDate) return false;

  const dueDate = new Date(item.dueDate);
  if (Number.isNaN(dueDate.getTime())) return false;

  return dueDate < new Date();
}

function isActionRequired(item: RequiredItem) {
  if (!item.isMandatory) return false;

  return (
    item.status === "pending" ||
    item.status === "expired" ||
    item.status === "expiring_soon" ||
    isOverdue(item)
  );
}

function formatDueDate(value: string | null) {
  if (!value) return "No due date";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No due date";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RequiredDocsPanel({
  onSuccess,
  refreshKey = 0,
}: RequiredDocsPanelProps) {
  const [items, setItems] = useState<RequiredItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<RequiredItem | null>(null);

  const fetchItems = useCallback(async (showRefreshing = false) => {
    try {
      if (showRefreshing) setRefreshing(true);

      const res = await fetch("/api/compliance/required-docs", {
        method: "GET",
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Failed to load required documents");
      }

      const data = await res.json();
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (error) {
      console.error("Failed to load required documents:", error);
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems, refreshKey]);

  const requiredItems = useMemo(
    () => items.filter((item) => item.isMandatory),
    [items],
  );

  const missingItems = useMemo(() => {
    return requiredItems.filter(isActionRequired).sort((a, b) => {
      const aOverdue = isOverdue(a) ? 0 : 1;
      const bOverdue = isOverdue(b) ? 0 : 1;

      if (aOverdue !== bOverdue) return aOverdue - bOverdue;

      const aTime = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
      const bTime = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;

      return aTime - bTime;
    });
  }, [requiredItems]);

  const overdueCount = missingItems.filter(isOverdue).length;
  const expiringCount = missingItems.filter(
    (item) => !isOverdue(item) && item.status === "expiring_soon",
  ).length;

  const handleUploadSuccess = async () => {
    setUploadModalOpen(false);
    setSelectedItem(null);

    await fetchItems(true);

    if (onSuccess) {
      await onSuccess();
    }
  };

  if (loading) {
    return (
      <Card className="min-h-[460px] overflow-hidden border-slate-200 bg-white shadow-card">
        <CardContent className="flex h-full min-h-[460px] items-center justify-center p-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
            <p className="text-sm font-medium text-slate-500">
              Loading required documents...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="min-h-[520px] overflow-hidden border-slate-200 bg-white shadow-card">
      <CardContent className="flex h-full min-h-[520px] flex-col p-0">
        <div className="border-b border-slate-100 bg-gradient-to-br from-white via-slate-50 to-brand-50/40 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
                <FileWarning className="h-3.5 w-3.5" />
                Human review required
              </div>

              <h3 className="text-xl font-bold tracking-tight text-slate-950">
                Mandatory Documents
              </h3>

              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                Upload missing or expiring documents. Once an upload succeeds,
                your dashboard stats refresh instantly.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Badge
                variant="secondary"
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold",
                  missingItems.length > 0
                    ? "bg-danger-50 text-danger-700 ring-1 ring-danger-100"
                    : "bg-success-50 text-success-700 ring-1 ring-success-100",
                )}
              >
                {missingItems.length} missing
              </Badge>

              <button
                type="button"
                onClick={() => fetchItems(true)}
                disabled={refreshing}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                aria-label="Refresh required documents"
              >
                <RefreshCw
                  className={cn("h-4 w-4", refreshing && "animate-spin")}
                />
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Required
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-950">
                {requiredItems.length}
              </p>
            </div>

            <div className="rounded-2xl border border-warning-200 bg-warning-50 p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-warning-700">
                Expiring
              </p>
              <p className="mt-1 text-2xl font-bold text-warning-950">
                {expiringCount}
              </p>
            </div>

            <div className="rounded-2xl border border-danger-200 bg-danger-50 p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-danger-700">
                Overdue
              </p>
              <p className="mt-1 text-2xl font-bold text-danger-950">
                {overdueCount}
              </p>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {missingItems.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-success-100 bg-success-50 px-6 py-10 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-success-700 shadow-sm ring-1 ring-success-100">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <h4 className="text-lg font-bold text-success-900">
                All mandatory documents are clear
              </h4>

              <p className="mt-2 max-w-md text-sm leading-6 text-success-700">
                There are no missing mandatory uploads right now. Any new
                required documents or expiring items will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {missingItems.map((item) => {
                const overdue = isOverdue(item);

                return (
                  <div
                    key={item._id}
                    className={cn(
                      "group rounded-2xl border bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card",
                      overdue
                        ? "border-danger-200 hover:border-danger-300"
                        : "border-warning-200 hover:border-warning-300",
                    )}
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div
                          className={cn(
                            "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1",
                            overdue
                              ? "bg-danger-50 text-danger-700 ring-danger-100"
                              : "bg-warning-50 text-warning-700 ring-warning-100",
                          )}
                        >
                          {overdue ? (
                            <AlertTriangle className="h-5 w-5" />
                          ) : (
                            <Clock className="h-5 w-5" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="break-words text-sm font-bold text-slate-950">
                              {item.title}
                            </h4>

                            <Badge
                              variant="outline"
                              className="h-5 rounded-full border-slate-200 bg-slate-50 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                            >
                              {item.jurisdiction}
                            </Badge>

                            <Badge
                              variant="outline"
                              className={cn(
                                "h-5 rounded-full px-2 text-[10px] font-bold uppercase tracking-wider",
                                overdue
                                  ? "border-danger-200 bg-danger-50 text-danger-700"
                                  : "border-warning-200 bg-warning-50 text-warning-700",
                              )}
                            >
                              {overdue ? "Overdue" : "Action needed"}
                            </Badge>
                          </div>

                          {item.description && (
                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                              {item.description}
                            </p>
                          )}

                          <p
                            className={cn(
                              "mt-2 text-xs font-semibold",
                              overdue ? "text-danger-700" : "text-warning-700",
                            )}
                          >
                            Due: {formatDueDate(item.dueDate)}
                          </p>
                        </div>
                      </div>

                      <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto lg:justify-end">
                        {item.guideUrl && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-10 flex-1 rounded-xl border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:flex-none"
                            onClick={() =>
                              window.open(item.guideUrl!, "_blank")
                            }
                          >
                            <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                            Guide
                          </Button>
                        )}

                        <Button
                          type="button"
                          size="sm"
                          className="h-10 flex-1 rounded-xl bg-brand-600 text-xs font-semibold text-white shadow-brand-soft hover:bg-brand-700 sm:flex-none"
                          onClick={() => {
                            setSelectedItem(item);
                            setUploadModalOpen(true);
                          }}
                        >
                          <Upload className="mr-1.5 h-3.5 w-3.5" />
                          Upload
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>

      {selectedItem && (
        <DocumentUploadModal
          open={uploadModalOpen}
          onOpenChange={setUploadModalOpen}
          complianceItemId={selectedItem._id}
          expectedDocType={selectedItem.title}
          businessNameHint=""
          guideUrl={selectedItem.guideUrl}
          guideCost={selectedItem.guideCost || null}
          guideProcess={selectedItem.guideProcess || null}
          penaltyInfo={selectedItem.penaltyInfo || null}
          onSuccess={handleUploadSuccess}
        />
      )}
    </Card>
  );
}
