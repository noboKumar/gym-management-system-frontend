import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StatusVariant } from "@/types";

const STATUS_CONFIG: Record<
  StatusVariant,
  { label: string; labelBn: string; variant: BadgeProps["variant"] }
> = {
  active: { label: "Active", labelBn: "সক্রিয়", variant: "success" },
  paid: { label: "Paid", labelBn: "পরিশোধিত", variant: "success" },
  operational: { label: "Operational", labelBn: "সচল", variant: "success" },
  partially_paid: {
    label: "Partially Paid",
    labelBn: "আংশিক পরিশোধিত",
    variant: "warning",
  },
  pending: { label: "Pending", labelBn: "অপেক্ষমাণ", variant: "warning" },
  expiring: {
    label: "Expiring Soon",
    labelBn: "শীঘ্রই শেষ",
    variant: "warning",
  },
  frozen: { label: "Frozen", labelBn: "স্থগিত", variant: "secondary" },
  maintenance: {
    label: "Maintenance",
    labelBn: "মেরামত",
    variant: "warning",
  },
  unpaid: { label: "Unpaid", labelBn: "অপরিশোধিত", variant: "destructive" },
  overdue: { label: "Overdue", labelBn: "বকেয়া", variant: "destructive" },
  expired: { label: "Expired", labelBn: "মেয়াদোত্তীর্ণ", variant: "destructive" },
  suspended: { label: "Suspended", labelBn: "সাময়িক বন্ধ", variant: "destructive" },
  refunded: { label: "Refunded", labelBn: "ফেরত", variant: "muted" },
  cancelled: { label: "Cancelled", labelBn: "বাতিল", variant: "destructive" },
  inactive: { label: "Inactive", labelBn: "নিষ্ক্রিয়", variant: "muted" },
};

interface StatusBadgeProps {
  status: StatusVariant;
  label?: string;
  locale?: "en" | "bn";
  className?: string;
}

export function StatusBadge({
  status,
  label,
  locale = "en",
  className,
}: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const displayLabel = label ?? (locale === "bn" ? config.labelBn : config.label);
  return (
    <Badge variant={config.variant} className={cn("font-medium", className)}>
      {displayLabel}
    </Badge>
  );
}
