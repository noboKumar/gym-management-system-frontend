import type { LucideIcon } from "lucide-react";
import { CreditCard, UserCheck, UserPlus, Wrench } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import type { RecentActivityItem } from "@/types/dashboard";

const CATEGORY_ICON: Record<RecentActivityItem["category"], LucideIcon> = {
  member: UserPlus,
  payment: CreditCard,
  maintenance: Wrench,
  staff: UserCheck,
};

interface RecentActivityCardProps {
  activities: RecentActivityItem[];
}

export function RecentActivityCard({ activities }: RecentActivityCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Operational events across memberships, billing, and equipment
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => {
          const Icon = CATEGORY_ICON[activity.category];
          return (
            <div key={activity.id} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted/60 text-muted-foreground">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium text-foreground">
                    {activity.title}
                  </p>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                    {formatDateTime(activity.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{activity.detail}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
