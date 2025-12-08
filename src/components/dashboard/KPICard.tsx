import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  status?: "normal" | "warning" | "critical";
  className?: string;
}

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  status,
  className,
}: KPICardProps) {
  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.value > 0) return TrendingUp;
    if (trend.value < 0) return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();

  return (
    <div
      className={cn(
        "kpi-card group hover:shadow-card-hover transition-all duration-200",
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className={cn(
            "p-2.5 rounded-lg",
            status === "critical"
              ? "bg-status-critical/10"
              : status === "warning"
              ? "bg-status-warning/10"
              : "bg-accent/10"
          )}
        >
          <Icon
            className={cn(
              "w-5 h-5",
              status === "critical"
                ? "text-status-critical"
                : status === "warning"
                ? "text-status-warning"
                : "text-accent"
            )}
          />
        </div>
        {trend && TrendIcon && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              trend.value > 0
                ? "bg-status-critical/10 text-status-critical"
                : trend.value < 0
                ? "bg-status-normal/10 text-status-normal"
                : "bg-muted text-muted-foreground"
            )}
          >
            <TrendIcon className="w-3 h-3" />
            <span>{Math.abs(trend.value)}%</span>
          </div>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        <p className="text-2xl font-bold text-foreground animate-count-up">
          {value}
        </p>
        {(subtitle || trend) && (
          <p className="text-xs text-muted-foreground">
            {subtitle || trend?.label}
          </p>
        )}
      </div>
    </div>
  );
}
