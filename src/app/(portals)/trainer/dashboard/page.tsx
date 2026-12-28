"use client";

import * as React from "react";
import { Calendar, CheckCircle2, Loader2, Users, Wallet } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import type { StatusVariant } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTrainerDashboardQuery } from "@/features/operations/operations.queries";
import { TrainerScheduleSection } from "@/features/portals/trainer/schedule-section";
import type { PtEnrollmentDto } from "@/features/pt/pt.api";
import { usePtEnrollmentsQuery } from "@/features/pt/pt.queries";
import { formatDate } from "@/lib/utils";

function mapPtStatus(status: string): StatusVariant {
  if (status === "ACTIVE" || status === "COMPLETED") return "active";
  if (status === "SUSPENDED" || status === "CANCELLED") return "expired";
  return "pending";
}

const memberColumns: DataTableColumn<PtEnrollmentDto>[] = [
  {
    id: "name",
    header: "Member",
    cell: (row) => (
      <div>
        <p className="text-xs font-medium text-foreground">
          {row.member?.fullName ?? "Member"}
        </p>
        <p className="font-mono text-[11px] text-muted-foreground">
          {row.member?.memberCode ?? row.memberId}
          {row.member?.phone ? ` · ${row.member.phone}` : ""}
        </p>
      </div>
    ),
  },
  {
    id: "package",
    header: "PT Package",
    cell: (row) => (
      <div>
        <p className="text-xs text-foreground">
          {row.package?.name ?? "Personal Training"}
        </p>
        <p className="text-[11px] text-muted-foreground">
          Ends {formatDate(row.endDate)}
        </p>
      </div>
    ),
  },
  {
    id: "sessions",
    header: "PT Sessions",
    cell: (row) => (
      <span className="text-xs tabular-nums text-foreground">
        {row.usedSessions} done · <strong>{row.remainingSessions} left</strong>
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    headerClassName: "text-right",
    cellClassName: "text-right",
    cell: (row) => <StatusBadge status={mapPtStatus(row.status)} />,
  },
];

export default function TrainerDashboardPage() {
  const { data: dashboard, isLoading } = useTrainerDashboardQuery();
  const { data: enrollments = [] } = usePtEnrollmentsQuery();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
          <span>Loading trainer dashboard...</span>
        </div>
      </div>
    );
  }

  const trainerName = dashboard?.trainer.fullName ?? "Coach";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Coach ${trainerName}`}
        description={`Trainer Portal · ${dashboard?.trainer.compensationModel ?? "Salary + Commission"}`}
      />

      <section
        aria-label="Trainer KPIs"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Active PT Enrollments"
          value={String(dashboard?.activePtEnrollments ?? 0)}
          description={`${enrollments.length} total assigned`}
          icon={Users}
        />
        <StatCard
          label="Workout Plans"
          value={String(dashboard?.workoutPlansCount ?? 0)}
          description="Created for assigned members"
          icon={CheckCircle2}
        />
        <StatCard
          label="Diet Plans"
          value={String(dashboard?.dietPlansCount ?? 0)}
          description="Bangla & English nutrition guides"
          icon={Calendar}
        />
        <StatCard
          label="Assigned Classes"
          value={String(dashboard?.assignedClassesCount ?? 0)}
          description={`Status: ${dashboard?.trainer.status ?? "ACTIVE"}`}
          icon={Wallet}
        />
      </section>

      <TrainerScheduleSection />

      <section id="members">
        <Card>
          <CardHeader>
            <CardTitle>Assigned PT Members</CardTitle>
            <CardDescription>
              Members enrolled in personal training under your supervision
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={enrollments}
              columns={memberColumns}
              keyExtractor={(row) => row.id}
              emptyTitle="No assigned PT members"
              emptyDescription="Assigned PT enrollments will appear here."
            />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
