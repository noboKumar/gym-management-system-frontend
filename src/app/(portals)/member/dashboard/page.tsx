import {
  Calendar,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  Flame,
  ShieldCheck,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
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
import { AttendanceCheckInSection } from "@/features/portals/member/attendance-checkin-section";
import { MemberDigitalCardAndPay } from "@/features/portals/member/member-digital-card";
import { formatBDT, formatDate } from "@/lib/utils";
import { MOCK_MEMBER_ATTENDANCE_SUMMARY } from "@/mocks/attendance";
import {
  MOCK_MEMBER_PAYMENTS,
  MOCK_MEMBER_PORTAL,
  type MemberPaymentRecord,
} from "@/mocks/members";

const paymentColumns: DataTableColumn<MemberPaymentRecord>[] = [
  {
    id: "invoice",
    header: "Receipt",
    cell: (row) => (
      <div>
        <p className="text-xs font-medium text-foreground">{row.description}</p>
        <p className="font-mono text-[11px] text-muted-foreground">
          {row.invoiceNumber}
          {row.transactionRef ? ` · TrxID: ${row.transactionRef}` : ""}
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
        {formatBDT(row.amount)}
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
    cell: (row) => <StatusBadge status={row.status} />,
  },
];

export default function MemberDashboardPage() {
  const member = MOCK_MEMBER_PORTAL;
  const attendance = MOCK_MEMBER_ATTENDANCE_SUMMARY;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${member.name}`}
        description={`${member.memberId} · ${member.phone} · ${member.planName}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={member.membershipStatus} />
            <StatusBadge status={member.paymentStatus} />
          </div>
        }
      />

      <section
        aria-label="Member KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Membership Plan"
          value={member.planName}
          description={`Valid until ${formatDate(member.expiryDate)}`}
          icon={ShieldCheck}
        />
        <StatCard
          label="Outstanding Due"
          value={formatBDT(member.outstandingBalance)}
          description={`Paid ${formatBDT(member.paidAmount)} of ${formatBDT(member.packagePrice)}`}
          icon={CreditCard}
        />
        <StatCard
          label="Visits This Month"
          value={`${attendance.visitsThisMonth} / ${attendance.monthlyGoal}`}
          description={`Remaining PT sessions: ${member.remainingPtSessions}`}
          icon={ClipboardCheck}
        />
        <StatCard
          label="Active Streak"
          value={`${attendance.currentStreakDays} days`}
          description={`Avg session: ${attendance.averageDurationMinutes} min`}
          icon={Flame}
        />
      </section>

      {/* Digital QR Card, Online Payment UI & Class Booking */}
      <MemberDigitalCardAndPay member={member} />

      {/* Membership & Assigned Trainer */}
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
              <StatusBadge status={member.membershipStatus} />
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Payment Status</span>
              <StatusBadge status={member.paymentStatus} />
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Member Since</span>
              <span className="font-medium text-foreground">
                {formatDate(member.memberSince)}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Valid Until</span>
              <span className="font-medium text-foreground">
                {formatDate(member.expiryDate)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card id="trainer">
          <CardHeader>
            <CardTitle>Assigned Trainer &amp; PT Sessions</CardTitle>
            <CardDescription>
              {member.remainingPtSessions} personal training sessions remaining
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3 rounded-md border border-border bg-background/60 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {member.assignedTrainer.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {member.assignedTrainer.specialty}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {member.assignedTrainer.phone}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5 text-foreground" />
              <span>
                Next PT session:{" "}
                <strong className="font-medium text-foreground">
                  {member.assignedTrainer.nextSession}
                </strong>
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Attendance Check-in & History */}
      <AttendanceCheckInSection />

      {/* Payment History & Profile */}
      <section id="payments" className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>
              Cash, bKash, and Nagad receipts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={MOCK_MEMBER_PAYMENTS}
              columns={paymentColumns}
              keyExtractor={(row) => row.id}
            />
          </CardContent>
        </Card>

        <Card id="profile">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>
              Member identification &amp; mobile number
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Full Name</span>
              <span className="font-medium text-foreground">{member.name}</span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Mobile</span>
              <span className="font-mono font-medium text-foreground">
                {member.phone}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Member ID</span>
              <span className="font-mono font-medium text-foreground">
                {member.memberId}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
