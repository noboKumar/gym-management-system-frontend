"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Eye,
  Loader2,
  Printer,
  Receipt,
  Search,
} from "lucide-react";
import { InvoiceModal } from "@/components/shared/invoice-modal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type {
  PaymentDto,
  PaymentMethod,
  PaymentVerificationStatus,
} from "@/features/payments/payments.api";
import { usePaymentsQuery } from "@/features/payments/payments.queries";
import { ROUTES } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";

function mapVerificationToStatus(status: string): StatusVariant {
  if (status === "VERIFIED") return "paid";
  if (status === "REJECTED") return "expired";
  if (status === "REFUNDED") return "refunded";
  return "pending";
}

export default function AdminPaymentsHistoryPage() {
  const [search, setSearch] = React.useState("");
  const [method, setMethod] = React.useState<PaymentMethod | "ALL">("ALL");
  const [verificationStatus, setVerificationStatus] = React.useState<
    PaymentVerificationStatus | "ALL"
  >("ALL");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState<"desc" | "asc">("desc");
  const [page, setPage] = React.useState(1);

  const [invoicePaymentId, setInvoicePaymentId] = React.useState<string | null>(
    null
  );

  const { data, isLoading, isError, error } = usePaymentsQuery({
    page,
    limit: 15,
    search: search.trim() || undefined,
    method: method === "ALL" ? undefined : method,
    verificationStatus:
      verificationStatus === "ALL" ? undefined : verificationStatus,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    sortOrder,
  });

  const items: PaymentDto[] = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Receipts"
        description="View all collected payments, track transactions and print member invoices."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={ROUTES.admin.membershipFees}>
              <Receipt className="mr-1.5 h-4 w-4" />
              Go to Membership Fees
            </Link>
          </Button>
        }
      />

      {/* History-Only Filters */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search member name, mobile, ID, or invoice..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8"
            />
          </div>

          <Input
            type="date"
            aria-label="From date"
            className="w-auto"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
          />
          <Input
            type="date"
            aria-label="To date"
            className="w-auto"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
          />

          <select
            aria-label="Payment method filter"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={method}
            onChange={(e) => {
              setMethod(e.target.value as PaymentMethod | "ALL");
              setPage(1);
            }}
          >
            <option value="ALL">All Methods</option>
            <option value="CASH">Cash</option>
            <option value="BKASH">bKash</option>
            <option value="NAGAD">Nagad</option>
            <option value="ROCKET">Rocket</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="CARD">Card</option>
          </select>

          <select
            aria-label="Payment status filter"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={verificationStatus}
            onChange={(e) => {
              setVerificationStatus(
                e.target.value as PaymentVerificationStatus | "ALL"
              );
              setPage(1);
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="VERIFIED">Verified / Paid</option>
            <option value="PENDING_VERIFICATION">Pending</option>
            <option value="REJECTED">Rejected</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <select
            aria-label="Sort order"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as "desc" | "asc")}
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </CardContent>
      </Card>

      {/* Historical Payments Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading payment history...
            </div>
          ) : isError ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error instanceof Error
                ? error.message
                : "Failed to load payment history"}
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No payment transactions found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Invoice / Receipt</th>
                    <th className="px-3 py-3">Member</th>
                    <th className="px-3 py-3">Member ID</th>
                    <th className="px-3 py-3">Payment Date</th>
                    <th className="px-3 py-3">Amount Received</th>
                    <th className="px-3 py-3">Method</th>
                    <th className="px-3 py-3">Related Membership</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((p) => (
                    <tr key={p.id} className="hover:bg-muted/30">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-foreground">
                        {p.receiptNumber ?? p.receiptNo ?? "—"}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-foreground">
                          {p.member?.fullName ?? "Walk-In / Guest"}
                        </p>
                        {p.member?.phone ? (
                          <p className="text-xs text-muted-foreground">
                            {p.member.phone}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs">
                        {p.member?.memberCode ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {formatDate(p.paidAt)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono font-semibold text-foreground">
                        {formatBDT(Number(p.amountBdt))}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs">
                        {p.method}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {p.planName ?? p.purpose}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <StatusBadge
                          status={mapVerificationToStatus(p.verificationStatus)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setInvoicePaymentId(p.id)}
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" />
                            View Invoice
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setInvoicePaymentId(p.id)}
                            aria-label="Print Invoice"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages} ({meta?.total ?? 0} transactions)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <InvoiceModal
        open={Boolean(invoicePaymentId)}
        onOpenChange={(open) => {
          if (!open) setInvoicePaymentId(null);
        }}
        paymentId={invoicePaymentId}
      />
    </div>
  );
}
