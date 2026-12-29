"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  Flame,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  operationsApi,
  type MemberDashboardDto,
} from "@/features/operations/operations.api";
import { useMemberDashboardQuery } from "@/features/operations/operations.queries";
import { AttendanceCheckInSection } from "@/features/portals/member/attendance-checkin-section";
import { MemberDigitalCardAndPay } from "@/features/portals/member/member-digital-card";
import { MemberWelcomeModal } from "@/features/portals/member/member-welcome-modal";
import { ApiError } from "@/lib/api-client";
import { formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";

type RecentPaymentRow = MemberDashboardDto["recentPayments"][number];

function mapStatus(s: string | undefined): StatusVariant {
  const lower = (s ?? "pending").toLowerCase();
  if (lower === "active" || lower === "verified") return "active";
  if (lower === "expired" || lower === "rejected") return "expired";
  if (lower === "frozen") return "frozen";
  if (lower === "pending_verification" || lower === "pending") return "pending";
  return "pending";
}

function getErrorDescription(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Please sign in again.";
    }
    if (error.status === 403) {
      return "Access denied. Only approved Member accounts can view the Member Dashboard.";
    }
    if (error.status === 404) {
      return "Your Member profile was not found. Please contact gym reception to link your account.";
    }
    if (error.status >= 500) {
      return "The server encountered an error while loading your dashboard. Please try again shortly.";
    }
    return error.message;
  }
  return error instanceof Error
    ? error.message
    : "Please refresh or contact the front desk.";
}

const paymentColumns: DataTableColumn<RecentPaymentRow>[] = [
  {
    id: "invoice",
    header: "Receipt",
    cell: (row) => (
      <div>
        <p className="text-xs font-medium text-foreground">{row.purpose}</p>
        <p className="font-mono text-[11px] text-muted-foreground">
          {row.receiptNo}
        </p>
      </div>
    ),
  },
  {
    id: "method",
    header: "Method",
    cell: (row) => (
      <span className="text-xs text-muted-foreground">{row.method}</span>
    ),
  },
  {
    id: "amount",
    header: "Amount",
    cell: (row) => (
      <span className="text-xs font-medium tabular-nums text-foreground">
        {formatBDT(Number(row.amountBdt))}
      </span>
    ),
  },
  {
    id: "date",
    header: "Date",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatDate(row.paidAt)}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    headerClassName: "text-right",
    cellClassName: "text-right",
    cell: (row) => <StatusBadge status={mapStatus(row.verificationStatus)} />,
  },
];

export function MemberDashboardClient() {
  const {
    data: dashboard,
    isLoading,
    isError,
    error,
  } = useMemberDashboardQuery();
  const memberId = dashboard?.member.id;

  const {
    data: attendanceSummary,
    isLoading: attendanceLoading,
    isError: attendanceError,
  } = useQuery({
    queryKey: ["attendance", "member", memberId],
    queryFn: ({ signal }) =>
      operationsApi.getMemberAttendanceSummary(memberId!, signal),
    enabled: Boolean(memberId),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
          <span>Loading member dashboard...</span>
        </div>
      </div>
    );
  }

  if (isError || !dashboard) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load member dashboard</CardTitle>
          <CardDescription>{getErrorDescription(error)}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { member, currentMembership, recentPayments, ptEnrollments } =
    dashboard;
  const dueAmount = Number(currentMembership?.dueAmountBdt ?? 0);
  const paidAmount = Number(currentMembership?.paidAmountBdt ?? 0);
  const totalPayable = Number(currentMembership?.totalPayableBdt ?? 0);
  const paymentStatus: StatusVariant =
    dueAmount > 0 ? "partially_paid" : "paid";
  const remainingPt = (ptEnrollments ?? []).reduce(
    (sum, e) =>
      sum +
      Number((e as { remainingSessions?: number }).remainingSessions ?? 0),
    0,
  );
  const visitsCount =
    attendanceSummary?.sessions?.length ??
    attendanceSummary?.totalVisits ??
    0;

  return (
    <div className="space-y-6">
      <MemberWelcomeModal
        open={Boolean(dashboard.showWelcome)}
        gymName={dashboard.gymName || "IRON HOUSE FITNESS"}
      />
      <PageHeader
        title={`Welcome back, ${member.fullName}`}
        description={`${member.memberCode} · ${currentMembership?.plan?.name ?? "No active plan"}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge
              status={mapStatus(currentMembership?.status ?? member.status)}
            />
            <StatusBadge status={paymentStatus} />
          </div>
        }
      />

      <section
        aria-label="Member KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Membership Plan"
          value={currentMembership?.plan?.name ?? "None"}
          description={
            currentMembership
              ? `Valid until ${formatDate(currentMembership.endDate)}`
              : "No active membership"
          }
          icon={ShieldCheck}
        />
        <StatCard
          label="Outstanding Due"
          value={formatBDT(dueAmount)}
          description={`Paid ${formatBDT(paidAmount)} of ${formatBDT(totalPayable)}`}
          icon={CreditCard}
        />
        <StatCard
          label="Recorded Visits"
          value={
            attendanceLoading
              ? "..."
              : attendanceError
                ? "Unavailable"
                : `${visitsCount}`
          }
          description={`Remaining PT sessions: ${remainingPt}`}
          icon={ClipboardCheck}
        />

        <StatCard
          label="Check-In Status"
          value={dashboard.isCheckedIn ? "Inside Gym" : "Outside"}
          description={`Published plans: ${dashboard.publishedWorkoutPlansCount} workout · ${dashboard.publishedDietPlansCount} diet`}
          icon={Flame}
        />
      </section>

      <MemberDigitalCardAndPay
        member={{
          memberId: member.memberCode,
          name: member.fullName,
          phone: "",
          planName: currentMembership?.plan?.name ?? "Club Membership",
          membershipStatus: mapStatus(
            currentMembership?.status ?? member.status,
          ) as "active" | "expired" | "pending" | "frozen",
          paymentStatus: dueAmount > 0 ? "partially_paid" : "paid",
          packagePrice: totalPayable,
          paidAmount,
          outstandingBalance: dueAmount,
          expiryDate: currentMembership?.endDate ?? new Date().toISOString(),
          memberSince: currentMembership?.startDate ?? new Date().toISOString(),
          remainingPtSessions: remainingPt,
          qrCodeValue: member.memberCode,
          assignedTrainer: {
            name: member.assignedTrainer?.fullName ?? "Not assigned",
            specialty:
              member.assignedTrainer?.specializations?.[0] ??
              "Strength & Conditioning",
            phone: "",
            nextSession: "Scheduled with coach",
          },
        }}
        membershipId={currentMembership?.id}
      />

      <section
        id="membership"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <Card>
          <CardHeader>
            <CardTitle>Membership Overview</CardTitle>
            <CardDescription>
              Validity, fee breakdown, and payment status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Membership Status</span>
              <StatusBadge
                status={mapStatus(currentMembership?.status ?? member.status)}
              />
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Payment Status</span>
              <StatusBadge status={paymentStatus} />
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Start Date</span>
              <span className="font-medium text-foreground">
                {currentMembership
                  ? formatDate(currentMembership.startDate)
                  : "—"}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Valid Until</span>
              <span className="font-medium text-foreground">
                {currentMembership
                  ? formatDate(currentMembership.endDate)
                  : "—"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card id="trainer">
          <CardHeader>
            <CardTitle>Assigned Trainer &amp; PT Sessions</CardTitle>
            <CardDescription>
              {remainingPt} personal training sessions remaining
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3 rounded-md border border-border bg-background/60 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {member.assignedTrainer?.fullName ??
                    "No trainer assigned yet"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {member.assignedTrainer?.specializations?.join(" · ") ||
                    "Contact reception to enroll in Personal Training"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-foreground" />
              <span>
                Active PT Enrollments:{" "}
                <strong className="font-medium text-foreground">
                  {ptEnrollments.length}
                </strong>
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      <AttendanceCheckInSection />

      <section id="payments" className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>Cash, bKash, and Nagad receipts</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={recentPayments}
              columns={paymentColumns}
              keyExtractor={(row) => row.id}
              emptyTitle="No payments yet"
              emptyDescription="Your recorded payments will appear here."
            />
          </CardContent>
        </Card>

        <Card id="profile">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>
              Member identification &amp; status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Full Name</span>
              <span className="font-medium text-foreground">
                {member.fullName}
              </span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Approval Status</span>
              <StatusBadge status={mapStatus(member.approvalStatus)} />
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Member ID</span>
              <span className="font-mono font-medium text-foreground">
                {member.memberCode}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
