import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { RecentPayment } from "@/types/dashboard";

interface RecentPaymentsCardProps {
  payments: RecentPayment[];
}

const columns: DataTableColumn<RecentPayment>[] = [
  {
    id: "member",
    header: "Member",
    cell: (row) => (
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{row.memberName}</p>
        <p className="truncate font-mono text-[11px] text-muted-foreground">
          {row.invoiceNumber}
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
      <span className="font-medium tabular-nums text-foreground">
        {formatCurrency(row.amount)}
      </span>
    ),
  },
  {
    id: "paidAt",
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

export function RecentPaymentsCard({ payments }: RecentPaymentsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Payments</CardTitle>
        <CardDescription>
          Latest membership invoices and settlement status
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          data={payments}
          columns={columns}
          keyExtractor={(row) => row.id}
          emptyTitle="No recent payments"
          emptyDescription="Settled and pending invoices will appear here."
        />
      </CardContent>
    </Card>
  );
}
