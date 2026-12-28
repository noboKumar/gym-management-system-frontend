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
import { formatCurrency, formatDate } from "@/lib/utils";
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
        <p className="text-[11px] text-muted-foreground">{row.plan}</p>
      </div>
    ),
  },
  {
    id: "goal",
    header: "Primary Goal",
    cell: (row) => (
      <span className="text-xs text-muted-foreground">{row.primaryGoal}</span>
    ),
  },
  {
    id: "sessions",
    header: "Sessions",
    cell: (row) => (
      <span className="text-xs tabular-nums text-foreground">
        {row.sessionsCompleted}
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
          {row.sessionsCount} completed sessions
        </p>
      </div>
    ),
  },
  {
    id: "breakdown",
    header: "Retainer / Bonus",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatCurrency(row.baseRetainer)} + {formatCurrency(row.sessionBonus)}
      </span>
    ),
  },
  {
    id: "total",
    header: "Total",
    cell: (row) => (
      <span className="text-xs font-semibold tabular-nums text-foreground">
        {formatCurrency(row.totalAmount)}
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
        description="Manage your assigned members, daily coaching schedule, and session payouts."
      />

      <section
        aria-label="Trainer KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Assigned Members"
          value={String(overview.assignedMembersCount)}
          description="Active coaching roster"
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
          label="Monthly Compensation"
          value={formatCurrency(overview.monthlyCompensation)}
          description={`Next payout: ${formatDate(overview.nextPayoutDate)}`}
          icon={Wallet}
        />
      </section>

      <TrainerScheduleSection />

      <section id="members">
        <Card>
          <CardHeader>
            <CardTitle>Assigned Members</CardTitle>
            <CardDescription>
              Roster of members currently under your coaching plan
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
            <CardTitle>Compensation & Payout History</CardTitle>
            <CardDescription>
              Semi-monthly coaching retainer and session bonus settlements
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
            <CardDescription>
              Trainer account summary
            </CardDescription>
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
              <span className="text-muted-foreground">Title</span>
              <span className="font-medium text-foreground">
                {trainer.title}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
