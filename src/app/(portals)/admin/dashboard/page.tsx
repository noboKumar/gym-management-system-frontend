import { DateRangePicker } from "@/components/shared/date-range-picker";
import { PageHeader } from "@/components/shared/page-header";
import { AttendanceChart } from "@/features/dashboard/components/attendance-chart";
import { ExpiringMembershipsCard } from "@/features/dashboard/components/expiring-memberships-card";
import { OverviewStats } from "@/features/dashboard/components/overview-stats";
import { RecentActivityCard } from "@/features/dashboard/components/recent-activity-card";
import { RecentPaymentsCard } from "@/features/dashboard/components/recent-payments-card";
import { RecentRegistrationsCard } from "@/features/dashboard/components/recent-registrations-card";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";
import {
  MOCK_ATTENDANCE_SERIES,
  MOCK_DASHBOARD_STATS,
  MOCK_EXPIRING_MEMBERSHIPS,
  MOCK_RECENT_ACTIVITIES,
  MOCK_RECENT_PAYMENTS,
  MOCK_RECENT_REGISTRATIONS,
  MOCK_REVENUE_SERIES,
} from "@/mocks/dashboard";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard Overview"
        description="Club-wide operational metrics across memberships, attendance, facilities, and finances."
        actions={<DateRangePicker />}
      />

      <OverviewStats stats={MOCK_DASHBOARD_STATS} />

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
