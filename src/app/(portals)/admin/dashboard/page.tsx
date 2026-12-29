"use client";

import * as React from "react";
import Link from "next/link";
import {
  BellRing,
  Check,
  CreditCard,
  Loader2,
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
import { CrowdAnalyticsSection } from "@/features/attendance/components/CrowdAnalyticsSection";
import { AttendanceChart } from "@/features/dashboard/components/attendance-chart";
import { ExpiringMembershipsCard } from "@/features/dashboard/components/expiring-memberships-card";
import { OverviewStats } from "@/features/dashboard/components/overview-stats";
import { RecentActivityCard } from "@/features/dashboard/components/recent-activity-card";
import { RecentPaymentsCard } from "@/features/dashboard/components/recent-payments-card";
import { RecentRegistrationsCard } from "@/features/dashboard/components/recent-registrations-card";
import { RevenueChart } from "@/features/dashboard/components/revenue-chart";
import {
  useMembersQuery,
  useMembershipsQuery,
} from "@/features/members/members.queries";
import {
  useAdminDashboardQuery,
  useAttendanceHistoryQuery,
  useMarkMemberRequestsReadMutation,
  useNotificationsWithMetaQuery,
} from "@/features/operations/operations.queries";
import { usePaymentsQuery } from "@/features/payments/payments.queries";
import { ROUTES } from "@/lib/constants";
import { formatBDT } from "@/lib/utils";
import type {
  AttendanceDataPoint,
  DashboardStat,
  ExpiringMembership,
  RecentActivityItem,
  RecentMemberRegistration,
  RecentPayment,
  RevenueDataPoint,
} from "@/types/dashboard";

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
  const { data: dashboard, isLoading } = useAdminDashboardQuery();
  const { data: notificationsData } = useNotificationsWithMetaQuery(true);
  const markMemberRequestsRead = useMarkMemberRequestsReadMutation();
  const { data: membersRes } = useMembersQuery({ page: 1, limit: 5 });
  const { data: paymentsRes } = usePaymentsQuery({ page: 1, limit: 5 });
  const { data: membershipsRes } = useMembershipsQuery({ page: 1, limit: 10 });
  const { data: attendanceRes } = useAttendanceHistoryQuery({ page: 1, limit: 10 });

  const stats: DashboardStat[] = React.useMemo(() => {
    if (!dashboard) return [];
    return [
      {
        id: "total-members",
        label: "Total Members",
        value: String(dashboard.members.total),
        description: `${dashboard.members.pendingApproval} pending approval`,
        iconKey: "users",
      },
      {
        id: "active-members",
        label: "Active Members",
        value: String(dashboard.members.active),
        description: `${dashboard.members.expired} expired`,
        iconKey: "userCheck",
      },
      {
        id: "inside-gym",
        label: "Inside Gym Now",
        value: String(dashboard.currentlyInsideCount),
        description: `${dashboard.attendance.totalSessions} sessions this month`,
        iconKey: "clipboardCheck",
      },
      {
        id: "monthly-collections",
        label: "Verified Collections",
        value: formatBDT(dashboard.financial.totalVerifiedCollectionsBdt),
        description: `${formatBDT(dashboard.financial.pendingVerificationBdt)} pending verification`,
        iconKey: "dollarSign",
      },
      {
        id: "outstanding-dues",
        label: "Outstanding Dues",
        value: formatBDT(dashboard.financial.outstandingMembershipDuesBdt),
        description: "Unpaid membership balances",
        iconKey: "alertCircle",
      },
      {
        id: "monthly-expenses",
        label: "Monthly Expenses",
        value: formatBDT(dashboard.financial.totalExpensesBdt),
        description: `Net cashflow: ${formatBDT(dashboard.financial.netCashflowBdt)}`,
        iconKey: "trendingDown",
      },
    ];
  }, [dashboard]);

  const revenueSeries: RevenueDataPoint[] = React.useMemo(() => {
    if (!dashboard) return [];
    return [
      {
        month: dashboard.financial.month,
        revenue: dashboard.financial.totalVerifiedCollectionsBdt,
        expenses: dashboard.financial.totalExpensesBdt,
      },
    ];
  }, [dashboard]);

  const attendanceSeries: AttendanceDataPoint[] = React.useMemo(() => {
    const sessions = attendanceRes?.data ?? [];
    const byDay = new Map<string, number>();
    for (const s of sessions) {
      const day = s.checkInAt.slice(0, 10);
      byDay.set(day, (byDay.get(day) ?? 0) + 1);
    }
    return Array.from(byDay.entries()).map(([day, checkIns]) => ({
      day: day.slice(5),
      checkIns,
      capacity: 120,
    }));
  }, [attendanceRes?.data]);

  const recentRegistrations: RecentMemberRegistration[] = React.useMemo(
    () =>
      (membersRes?.data ?? []).map((m) => ({
        id: m.id,
        name: m.fullName,
        email: m.email ?? m.phone,
        plan: m.memberCode,
        joinedAt: m.createdAt,
        status: m.approvalStatus === "APPROVED" ? "active" : "pending",
      })),
    [membersRes?.data]
  );

  const recentPayments: RecentPayment[] = React.useMemo(
    () =>
      (paymentsRes?.data ?? []).map((p) => ({
        id: p.id,
        memberName: p.member?.fullName ?? "Member",
        invoiceNumber: p.receiptNo,
        amount: Number(p.amountBdt),
        method: p.method === "CARD" ? "Card" : p.method === "CASH" ? "Cash" : "ACH",
        paidAt: p.paidAt,
        status:
          p.verificationStatus === "VERIFIED"
            ? "paid"
            : p.verificationStatus === "REJECTED"
              ? "overdue"
              : "pending",
      })),
    [paymentsRes?.data]
  );

  const expiringMemberships: ExpiringMembership[] = React.useMemo(() => {
    const now = Date.now();
    return (membershipsRes?.data ?? [])
      .filter((m) => m.status === "ACTIVE" || m.status === "EXPIRED")
      .slice(0, 5)
      .map((m) => {
        const daysRemaining = Math.ceil(
          (new Date(m.endDate).getTime() - now) / (1000 * 60 * 60 * 24)
        );
        return {
          id: m.id,
          memberName: m.member?.fullName ?? m.memberId,
          plan: m.plan?.name ?? "Membership",
          expiresAt: m.endDate,
          daysRemaining,
          autoRenew: false,
          status: daysRemaining <= 0 ? "overdue" : "expiring",
        };
      });
  }, [membershipsRes?.data]);

  const recentActivities: RecentActivityItem[] = React.useMemo(
    () =>
      (paymentsRes?.data ?? []).slice(0, 4).map((p) => ({
        id: p.id,
        title: `${p.purpose} payment (${p.method})`,
        detail: `${p.member?.fullName ?? "Member"} · ${formatBDT(Number(p.amountBdt))}`,
        timestamp: p.paidAt,
        category: "payment",
      })),
    [paymentsRes?.data]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard Overview"
        description="Daily collections (৳ BDT), outstanding dues, QR attendance, and renewals for Iron House Fitness."
        actions={<DateRangePicker />}
      />

      {(dashboard?.pendingMemberRequestsCount ?? 0) > 0 ? (
        <Card className="border-orange-500/30 bg-orange-500/5">
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400">
                <BellRing className="h-5 w-5" aria-hidden="true" />
                {(notificationsData?.meta.unreadMemberRequestCount ?? 0) > 0 ? (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-background"
                    aria-label="Unread member request alert"
                  />
                ) : null}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-heading text-base font-semibold tracking-wide text-foreground">
                    New Member Request
                  </h2>
                  <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-xs font-semibold text-orange-600 dark:text-orange-400">
                    {dashboard?.pendingMemberRequestsCount} pending
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  A new membership application has been submitted and is waiting
                  for your approval.
                </p>
                {dashboard?.latestPendingRequest ? (
                  <p className="text-xs text-muted-foreground">
                    Latest:{" "}
                    <span className="font-medium text-foreground">
                      {dashboard.latestPendingRequest.fullName}
                    </span>{" "}
                    ({dashboard.latestPendingRequest.phone}) ·{" "}
                    {new Date(
                      dashboard.latestPendingRequest.createdAt
                    ).toLocaleString()}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              {(notificationsData?.meta.unreadMemberRequestCount ?? 0) > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={markMemberRequestsRead.isPending}
                  onClick={() => markMemberRequestsRead.mutate()}
                >
                  <Check className="mr-1.5 h-4 w-4" />
                  Mark as Read
                </Button>
              ) : null}
              <Button asChild size="sm">
                <Link href={ROUTES.admin.memberRequests}>View Requests</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <CrowdAnalyticsSection />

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

      {isLoading ? (
        <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
          <span>Loading live dashboard metrics...</span>
        </div>
      ) : (
        <OverviewStats stats={stats} />
      )}

      <LiveAttendanceMonitor />

      <section
        aria-label="Analytics charts"
        className="grid grid-cols-1 gap-4 lg:grid-cols-7"
      >
        <RevenueChart data={revenueSeries} />
        <AttendanceChart data={attendanceSeries} />
      </section>

      <section
        aria-label="Registrations and payments"
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        <RecentRegistrationsCard registrations={recentRegistrations} />
        <RecentPaymentsCard payments={recentPayments} />
      </section>

      <section
        aria-label="Expirations and activity feed"
        className="grid grid-cols-1 gap-4 xl:grid-cols-2"
      >
        <ExpiringMembershipsCard items={expiringMemberships} />
        <RecentActivityCard activities={recentActivities} />
      </section>
    </div>
  );
}
