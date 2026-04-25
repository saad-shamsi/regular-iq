import { Card, CardContent } from "@/components/ui/card";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  className?: string;
}

export default function StatCard({ title, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <Card className={cn("border-gray-200", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
            {trend && (
              <p className={cn("text-xs mt-1 font-medium", trend.positive ? "text-success-600" : "text-danger-600")}>
                {trend.value}
              </p>
            )}
          </div>
          <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-brand-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
