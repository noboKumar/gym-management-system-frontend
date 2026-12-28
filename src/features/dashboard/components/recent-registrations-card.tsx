import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { RecentMemberRegistration } from "@/types/dashboard";

interface RecentRegistrationsCardProps {
  registrations: RecentMemberRegistration[];
}

const columns: DataTableColumn<RecentMemberRegistration>[] = [
  {
    id: "member",
    header: "Member",
    cell: (row) => (
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{row.name}</p>
        <p className="truncate text-xs text-muted-foreground">{row.email}</p>
      </div>
    ),
  },
  {
    id: "plan",
    header: "Plan",
    cell: (row) => (
      <span className="text-xs text-muted-foreground">{row.plan}</span>
    ),
  },
  {
    id: "joinedAt",
    header: "Joined",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {formatDate(row.joinedAt)}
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

export function RecentRegistrationsCard({
  registrations,
}: RecentRegistrationsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Member Registrations</CardTitle>
        <CardDescription>
          Newest sign-ups and onboarding status
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          data={registrations}
          columns={columns}
          keyExtractor={(row) => row.id}
          emptyTitle="No recent registrations"
          emptyDescription="New member sign-ups will appear here."
        />
      </CardContent>
    </Card>
  );
}
