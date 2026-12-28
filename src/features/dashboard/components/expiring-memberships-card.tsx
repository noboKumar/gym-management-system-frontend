import { CalendarClock, RefreshCw } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { ExpiringMembership } from "@/types/dashboard";

interface ExpiringMembershipsCardProps {
  items: ExpiringMembership[];
}

export function ExpiringMembershipsCard({
  items,
}: ExpiringMembershipsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Membership Expirations</CardTitle>
        <CardDescription>
          Accounts requiring renewal follow-up within 7 days
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-background/60 px-3.5 py-2.5"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-medium text-foreground">
                  {item.memberName}
                </p>
                {item.autoRenew ? (
                  <span
                    className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                    title="Auto-renew enabled"
                  >
                    <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                    Auto
                  </span>
                ) : null}
              </div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {item.plan} ·{" "}
                  {item.daysRemaining >= 0
                    ? `Expires ${formatDate(item.expiresAt)} (${item.daysRemaining}d)`
                    : `Expired ${Math.abs(item.daysRemaining)}d ago`}
                </span>
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
