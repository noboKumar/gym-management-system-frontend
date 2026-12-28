import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StatusVariant } from "@/types";

const STATUS_CONFIG: Record<
  StatusVariant,
  { label: string; variant: BadgeProps["variant"] }
> = {
  active: { label: "Active", variant: "success" },
  paid: { label: "Paid", variant: "success" },
  operational: { label: "Operational", variant: "success" },
  pending: { label: "Pending", variant: "warning" },
  expiring: { label: "Expiring Soon", variant: "warning" },
  maintenance: { label: "Maintenance", variant: "warning" },
  overdue: { label: "Overdue", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  inactive: { label: "Inactive", variant: "muted" },
};

interface StatusBadgeProps {
  status: StatusVariant;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <Badge variant={config.variant} className={cn("font-medium", className)}>
      {label ?? config.label}
    </Badge>
  );
}
