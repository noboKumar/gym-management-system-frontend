import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  trendIntent?: "positive" | "negative" | "neutral";
  description?: string;
  icon?: LucideIcon;
  className?: string;
}

export function StatCard({
  label,
  value,
  delta,
  trend = "neutral",
  trendIntent = "neutral",
  description,
  icon: Icon,
  className,
}: StatCardProps) {
  const TrendIcon =
    trend === "up" ? ArrowUpRight : trend === "down" ? ArrowDownRight : Minus;

  const deltaToneClass =
    trendIntent === "positive"
      ? "text-emerald-600 dark:text-emerald-400"
      : trendIntent === "negative"
        ? "text-red-600 dark:text-red-400"
        : "text-muted-foreground";

  return (
    <Card className={cn("transition-colors hover:border-foreground/20", className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {label}
          </span>
          {Icon ? (
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-muted/50 text-muted-foreground">
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <div className="mt-2.5 flex items-baseline justify-between gap-2">
          <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
            {value}
          </span>
          {delta ? (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
                deltaToneClass
              )}
            >
              <TrendIcon className="h-3 w-3" aria-hidden="true" />
              {delta}
            </span>
          ) : null}
        </div>

        {description ? (
          <p className="mt-1.5 text-xs text-muted-foreground">{description}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
