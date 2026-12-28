import { Calendar, CheckCircle2, Users, Wallet } from "lucide-react";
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
import { TrainerScheduleSection } from "@/features/portals/trainer/schedule-section";
import { DEMO_ACCOUNTS } from "@/lib/auth/auth-config";
import { formatBDT, formatDate } from "@/lib/utils";
import {
  MOCK_TRAINER_ASSIGNED_MEMBERS,
  MOCK_TRAINER_OVERVIEW,
  MOCK_TRAINER_PAYOUTS,
  type TrainerAssignedMember,
  type TrainerPayoutRecord,
} from "@/mocks/trainer-portal";

const memberColumns: DataTableColumn<TrainerAssignedMember>[] = [
  {
    id: "name",
    header: "Member",
    cell: (row) => (
      <div>
        <p className="text-xs font-medium text-foreground">{row.name}</p>
        <p className="font-mono text-[11px] text-muted-foreground">
          {row.memberId} · {row.phone}
        </p>
      </div>
    ),
  },
  {
    id: "goal",
    header: "Goal & Plan",
    cell: (row) => (
      <div>
        <p className="text-xs text-foreground">{row.primaryGoal}</p>
        <p className="text-[11px] text-muted-foreground">{row.plan}</p>
      </div>
    ),
  },
  {
    id: "sessions",
    header: "PT Sessions",
    cell: (row) => (
      <span className="text-xs tabular-nums text-foreground">
        {row.sessionsCompleted} done ·{" "}
        <strong>{row.remainingPtSessions} left</strong>
      </span>
    ),
  },
  {
    id: "lastSession",
    header: "Last Session",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatDate(row.lastSessionDate)}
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

const payoutColumns: DataTableColumn<TrainerPayoutRecord>[] = [
  {
    id: "period",
    header: "Pay Period",
    cell: (row) => (
      <div>
        <p className="text-xs font-medium text-foreground">{row.period}</p>
        <p className="text-[11px] text-muted-foreground">
          {row.compensationModel} · {row.sessionsCount} PT sessions
        </p>
      </div>
    ),
  },
  {
    id: "breakdown",
    header: "Salary + Commission",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatBDT(row.baseSalary)} + {formatBDT(row.sessionCommission)}
      </span>
    ),
  },
  {
    id: "total",
    header: "Total",
    cell: (row) => (
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {formatBDT(row.totalAmount)}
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

export default function TrainerDashboardPage() {
  const trainer = DEMO_ACCOUNTS.TRAINER.user;
  const overview = MOCK_TRAINER_OVERVIEW;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, Coach ${trainer.name}`}
        description={`${overview.compensationModel} · Manage assigned members, PT sessions, and payouts.`}
      />

      <section
        aria-label="Trainer KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Assigned Members"
          value={String(overview.assignedMembersCount)}
          description="Active PT & floor roster"
          icon={Users}
        />
        <StatCard
          label="Today's Sessions"
          value={String(overview.todaysSessionsCount)}
          description="Scheduled on the floor today"
          icon={Calendar}
        />
        <StatCard
          label="Completed This Month"
          value={String(overview.completedThisMonth)}
          description={`${overview.upcomingSessionsCount} upcoming sessions`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Monthly Earnings (BDT)"
          value={formatBDT(overview.monthlyCompensation)}
          description={`Next payout: ${formatDate(overview.nextPayoutDate)}`}
          icon={Wallet}
        />
      </section>

      <TrainerScheduleSection />

      <section id="members">
        <Card>
          <CardHeader>
            <CardTitle>Assigned Members &amp; Remaining PT Sessions</CardTitle>
            <CardDescription>
              Track member goals, completed sessions, and remaining PT credits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={MOCK_TRAINER_ASSIGNED_MEMBERS}
              columns={memberColumns}
              keyExtractor={(row) => row.id}
            />
          </CardContent>
        </Card>
      </section>

      <section
        id="compensation"
        className="grid grid-cols-1 gap-4 xl:grid-cols-3"
      >
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Salary, Per-Session &amp; Commission History</CardTitle>
            <CardDescription>
              Monthly salary plus PT session commissions in BDT
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={MOCK_TRAINER_PAYOUTS}
              columns={payoutColumns}
              keyExtractor={(row) => row.id}
            />
          </CardContent>
        </Card>

        <Card id="profile">
          <CardHeader>
            <CardTitle>Coach Profile Settings</CardTitle>
            <CardDescription>Trainer account summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium text-foreground">{trainer.name}</span>
            </div>
            <div className="flex justify-between border-b border-border py-2">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium text-foreground">
                {trainer.email}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-muted-foreground">Compensation</span>
              <span className="font-medium text-foreground">
                {overview.compensationModel}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
