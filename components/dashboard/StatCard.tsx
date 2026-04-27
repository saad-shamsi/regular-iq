import { type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  className?: string;
  variant?: "default" | "danger" | "warning";
  onMouseEnter?: () => void;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  className,
  variant = "default",
  onMouseEnter,
}: StatCardProps) {
  const variantStyles = {
    default:
      "border-slate-200 bg-white hover:border-brand-200 hover:shadow-brand-soft",

    danger:
      "border-danger-300 bg-gradient-to-br from-danger-100 via-danger-50 to-white shadow-danger-soft animate-danger-pulse",

    warning:
      "border-warning-300 bg-gradient-to-br from-warning-100 via-warning-50 to-white shadow-warning-soft",
  };

  const iconStyles = {
    default:
      "border-brand-100 bg-gradient-to-br from-brand-50 to-brand-100 text-brand-700",

    danger:
      "border-danger-300 bg-danger-100 text-danger-700 shadow-danger-soft",

    warning:
      "border-warning-300 bg-warning-100 text-warning-700 shadow-warning-soft",
  };
  const titleStyles = {
    default: "text-slate-500",
    danger: "text-danger-700",
    warning: "text-warning-700",
  };

  const valueStyles = {
    default: "text-slate-950",
    danger: "text-danger-950",
    warning: "text-warning-950",
  };

  const trendStyles =
    trend?.positive === false
      ? variant === "warning"
        ? "text-warning-700"
        : "text-danger-700"
      : "text-success-700";

  return (
    <Card
      onMouseEnter={onMouseEnter}
      className={cn(
        "group relative overflow-hidden rounded-2xl border shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card",
        variant === "danger" && "overdue-card-hover cursor-pointer",
        variantStyles[variant],
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-1",
          variant === "danger" && "bg-danger-500",
          variant === "warning" && "bg-warning-500",
          variant === "default" && "bg-brand-500",
        )}
      />

      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "truncate text-sm font-semibold",
                titleStyles[variant],
              )}
            >
              {title}
            </p>

            <p
              className={cn(
                "mt-2 text-3xl font-bold tracking-tight",
                valueStyles[variant],
              )}
            >
              {value}
            </p>

            {trend && (
              <p
                className={cn(
                  "mt-2 truncate text-xs font-semibold",
                  trendStyles,
                )}
              >
                {trend.value}
              </p>
            )}
          </div>

          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-300 group-hover:scale-105",
              iconStyles[variant],
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
