import Link from "next/link";
import {
  CreditCard,
  QrCode,
  RefreshCw,
  TrendingDown,
  UserPlus,
} from "lucide-react";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LiveAttendanceMonitor } from "@/features/attendance/components/LiveAttendanceMonitor";
import { AttendanceChart } from "@/features/dashboard/components/attendance-chart";
import { ExpiringMembershipsCard } from "@/features/dashboard/components/expiring-memberships-card";
import { OverviewStats } from "@/features/dashboard/components/overview-stats";
import { RecentActivityCard } from "@/features/dashboard/components/recent-activity-card";
import { RecentPaymentsCard } from "@/features/dashboard/components/recent-payments-card";
import { RecentRegistrationsCard } from "@/features/dashboard/components/recent-registrations-card";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";
import { ROUTES } from "@/lib/constants";
import {
  MOCK_ATTENDANCE_SERIES,
  MOCK_DASHBOARD_STATS,
  MOCK_EXPIRING_MEMBERSHIPS,
  MOCK_RECENT_ACTIVITIES,
  MOCK_RECENT_PAYMENTS,
  MOCK_RECENT_REGISTRATIONS,
  MOCK_REVENUE_SERIES,
} from "@/mocks/dashboard";

const QUICK_ACTIONS = [
  {
    label: "Register Member",
    href: ROUTES.admin.members,
    icon: UserPlus,
  },
  {
    label: "Collect Payment",
    href: ROUTES.admin.payments,
    icon: CreditCard,
  },
  {
    label: "QR Check-In",
    href: ROUTES.admin.attendance,
    icon: QrCode,
  },
  {
    label: "Renew Membership",
    href: ROUTES.admin.memberships,
    icon: RefreshCw,
  },
  {
    label: "Add Expense",
    href: ROUTES.admin.expenses,
    icon: TrendingDown,
  },
] as const;

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard Overview"
        description="Daily collections (৳ BDT), outstanding dues, QR attendance, and renewals for Iron House Fitness."
        actions={<DateRangePicker />}
      />

      {/* Quick Front-Desk Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Quick Front-Desk Actions</CardTitle>
          <CardDescription>
            One-click access to daily Bangladeshi gym reception workflows
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2.5">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Button key={action.label} asChild variant="outline" size="sm">
                <Link href={action.href} className="gap-1.5">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {action.label}
                </Link>
              </Button>
            );
          })}
        </CardContent>
      </Card>

      <OverviewStats stats={MOCK_DASHBOARD_STATS} />

      <LiveAttendanceMonitor />

      <section
        aria-label="Analytics charts"
        className="grid grid-cols-1 gap-4 lg:grid-cols-7"
      >
        <RevenueChart data={MOCK_REVENUE_SERIES} />
        <AttendanceChart data={MOCK_ATTENDANCE_SERIES} />
      </section>

      <section
        aria-label="Registrations and payments"
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        <RecentRegistrationsCard registrations={MOCK_RECENT_REGISTRATIONS} />
        <RecentPaymentsCard payments={MOCK_RECENT_PAYMENTS} />
      </section>

      <section
        aria-label="Expirations and activity feed"
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        <ExpiringMembershipsCard items={MOCK_EXPIRING_MEMBERSHIPS} />
        <RecentActivityCard activities={MOCK_RECENT_ACTIVITIES} />
      </section>
    </div>
  );
}
