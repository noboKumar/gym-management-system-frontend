import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  ClipboardCheck,
  DollarSign,
  TrendingDown,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import type { DashboardStat } from "@/types/dashboard";

const ICON_MAP: Record<DashboardStat["iconKey"], LucideIcon> = {
  users: Users,
  userCheck: UserCheck,
  clipboardCheck: ClipboardCheck,
  dollarSign: DollarSign,
  alertCircle: AlertCircle,
  trendingDown: TrendingDown,
  userPlus: UserPlus,
  wrench: Wrench,
};

interface OverviewStatsProps {
  stats: DashboardStat[];
}

export function OverviewStats({ stats }: OverviewStatsProps) {
  return (
    <section aria-label="Key performance metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            delta={stat.delta}
            trend={stat.trend}
            trendIntent={stat.trendIntent}
            description={stat.description}
            icon={ICON_MAP[stat.iconKey]}
          />
        ))}
      </div>
    </section>
  );
}
