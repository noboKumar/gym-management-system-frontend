"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  FileText,
  Loader2,
  Play,
  RefreshCw,
  Snowflake,
} from "lucide-react";
import { InvoiceModal } from "@/components/shared/invoice-modal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FreezeUnfreezeModal } from "@/features/membership-fees/components/freeze-unfreeze-modal";
import { MonthlyTransactionsModal } from "@/features/membership-fees/components/monthly-transactions-modal";
import { RenewAndPayModal } from "@/features/membership-fees/components/renew-pay-modal";
import type {
  InvoiceDto,
  MembershipFeeMemberRowDto,
  MonthlyFeeSlotDto,
} from "@/features/membership-fees/membership-fees.api";
import { useMemberFeeDetailQuery } from "@/features/membership-fees/membership-fees.queries";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";

function mapStatusVariant(status: string): StatusVariant {
  const s = status.toLowerCase();
  if (s === "active" || s === "verified" || s === "paid") return "active";
  if (s === "frozen") return "frozen";
  if (s === "expired" || s === "rejected") return "expired";
  if (s === "suspended") return "suspended";
  return "pending";
}

export default function AdminMemberFeesDetailPage() {
  const params = useParams<{ memberId: string }>();
  const memberId = String(params?.memberId ?? "");
  const currentYear = new Date().getFullYear();
  const [year, setYear] = React.useState(currentYear);

  const { data, isLoading, isError, error } = useMemberFeeDetailQuery(
    memberId,
    year
  );

  const [renewOpen, setRenewOpen] = React.useState(false);
  const [freezeMode, setFreezeMode] = React.useState<
    "freeze" | "unfreeze" | null
  >(null);
  const [selectedSlot, setSelectedSlot] =
    React.useState<MonthlyFeeSlotDto | null>(null);
  const [invoiceState, setInvoiceState] = React.useState<{
    open: boolean;
    paymentId: string | null;
    initialInvoice: InvoiceDto | null;
  }>({ open: false, paymentId: null, initialInvoice: null });

  const syntheticRow: MembershipFeeMemberRowDto | null = React.useMemo(() => {
    if (!data) return null;
    const latest = data.memberships[0] ?? null;
    return {
      member: data.member,
      currentMembership: latest,
      previousOutstandingDueBdt: data.financialSummary.outstandingDuesBdt,
      months: data.monthlyHistory,
    };
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading member financial profile...
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline" size="sm">
          <Link href={ROUTES.admin.membershipFees}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to Membership Fees
          </Link>
        </Button>
        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error instanceof Error
            ? error.message
            : "Failed to load member fee details"}
        </div>
      </div>
    );
  }

  const latestMembership = data.memberships[0] ?? null;
  const isFrozen = data.member.status === "FROZEN";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${data.member.fullName} — Fees & Membership`}
        description={`Member ID: ${data.member.memberCode} · ${data.member.phone}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={ROUTES.admin.membershipFees}>
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                Back
              </Link>
            </Button>
            <Button type="button" size="sm" onClick={() => setRenewOpen(true)}>
              <RefreshCw className="mr-1.5 h-4 w-4" />
              Renew & Collect Fee
            </Button>
            {latestMembership ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setFreezeMode(isFrozen ? "unfreeze" : "freeze")}
              >
                {isFrozen ? (
                  <>
                    <Play className="mr-1.5 h-4 w-4" />
                    Unfreeze
                  </>
                ) : (
                  <>
                    <Snowflake className="mr-1.5 h-4 w-4" />
                    Freeze
                  </>
                )}
              </Button>
            ) : null}
          </div>
        }
      />

      {/* Member Overview + Financial Summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Member Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <StatusBadge status={mapStatusVariant(data.member.status)} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Member ID</span>
              <span className="font-mono">{data.member.memberCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mobile</span>
              <span>{data.member.phone}</span>
            </div>
            {data.member.email ? (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="truncate">{data.member.email}</span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Current Package</span>
              <span className="font-medium">
                {latestMembership?.planName ?? "None"}
              </span>
            </div>
            {latestMembership ? (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Validity</span>
                <span className="text-xs">
                  {formatDate(latestMembership.startDate)} –{" "}
                  {formatDate(latestMembership.endDate)}
                </span>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Financial Summary</CardTitle>
            <CardDescription>
              Cumulative charges, collected amounts, and remaining dues
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Total Charges</p>
              <p className="mt-1 font-mono text-lg font-bold">
                {formatBDT(data.financialSummary.totalPackageChargesBdt)}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {formatBDT(data.financialSummary.totalPaidBdt)}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Outstanding Dues</p>
              <p className="mt-1 font-mono text-lg font-bold text-amber-600 dark:text-amber-400">
                {formatBDT(data.financialSummary.outstandingDuesBdt)}
              </p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">Total Discounts</p>
              <p className="mt-1 font-mono text-lg font-bold">
                {formatBDT(data.financialSummary.totalDiscountsBdt)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Last paid:{" "}
                {data.financialSummary.lastPaymentDate
                  ? formatDate(data.financialSummary.lastPaymentDate)
                  : "Never"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Payment History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base">
              Monthly Payment History ({year})
            </CardTitle>
            <CardDescription>
              Click any month to inspect individual payment transactions
            </CardDescription>
          </div>
          <select
            aria-label="Year"
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {data.monthlyHistory.map((slot) => (
              <button
                key={slot.month}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={cn(
                  "rounded-lg border p-3 text-left transition-colors hover:ring-1 hover:ring-orange-500",
                  slot.status === "PAID" &&
                    "border-emerald-500/30 bg-emerald-500/10",
                  slot.status === "PARTIAL" &&
                    "border-amber-500/30 bg-amber-500/10",
                  slot.status === "DUE" && "border-red-500/30 bg-red-500/10",
                  slot.status === "NA" && "bg-muted/30"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    {slot.label}
                  </span>
                  <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                    {slot.status}
                  </span>
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-foreground">
                  {slot.paidBdt > 0
                    ? formatBDT(slot.paidBdt)
                    : slot.status === "DUE"
                      ? `Due ${formatBDT(slot.dueBdt)}`
                      : "N/A"}
                </p>
                {slot.invoiceNumbers.length > 0 ? (
                  <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground">
                    {slot.invoiceNumbers.join(", ")}
                  </p>
                ) : null}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Membership & Freeze History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Membership & Freeze History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-muted/40 uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Package</th>
                  <th className="px-3 py-2.5">Period</th>
                  <th className="px-3 py-2.5">Payable / Paid / Due</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Freeze / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.memberships.map((ms) => (
                  <tr key={ms.id}>
                    <td className="px-4 py-2.5 font-medium text-foreground">
                      {ms.planName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                      {formatDate(ms.startDate)} – {formatDate(ms.endDate)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono">
                      {formatBDT(ms.totalPayableBdt)} /{" "}
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {formatBDT(ms.paidAmountBdt)}
                      </span>{" "}
                      /{" "}
                      <span className="text-amber-600 dark:text-amber-400">
                        {formatBDT(ms.dueAmountBdt)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={mapStatusVariant(ms.status)} />
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {ms.autoFrozenAt
                        ? `Auto-frozen (${formatDate(ms.autoFrozenAt)})`
                        : ms.frozenAt
                          ? `Frozen (${formatDate(ms.frozenAt)})`
                          : ms.unfrozenAt
                            ? `Unfrozen (${formatDate(ms.unfrozenAt)})`
                            : ms.freezeReason ?? ms.notes ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Payment Transactions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Payment History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {data.payments.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No payments recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/40 uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5">Invoice No</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Method</th>
                    <th className="px-3 py-2.5">Package / Purpose</th>
                    <th className="px-3 py-2.5">Amount</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-2.5 font-mono font-semibold text-foreground">
                        {p.receiptNumber}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                        {formatDate(p.paidAt)}
                      </td>
                      <td className="px-3 py-2.5">{p.method}</td>
                      <td className="px-3 py-2.5">
                        {p.planName ?? p.purpose}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold">
                        {formatBDT(p.amountBdt)}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge
                          status={mapStatusVariant(p.verificationStatus)}
                        />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setInvoiceState({
                              open: true,
                              paymentId: p.id,
                              initialInvoice: null,
                            })
                          }
                        >
                          <FileText className="mr-1 h-3.5 w-3.5" />
                          View Invoice
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <RenewAndPayModal
        open={renewOpen}
        onOpenChange={setRenewOpen}
        row={syntheticRow}
        onViewInvoice={(invoice) =>
          setInvoiceState({
            open: true,
            paymentId: invoice.paymentId,
            initialInvoice: invoice,
          })
        }
      />

      <FreezeUnfreezeModal
        open={Boolean(freezeMode)}
        onOpenChange={(open) => {
          if (!open) setFreezeMode(null);
        }}
        row={syntheticRow}
        mode={freezeMode ?? "freeze"}
      />

      <MonthlyTransactionsModal
        open={Boolean(selectedSlot)}
        onOpenChange={(open) => {
          if (!open) setSelectedSlot(null);
        }}
        memberName={data.member.fullName}
        year={year}
        slot={selectedSlot}
        onViewInvoiceById={(paymentId) =>
          setInvoiceState({ open: true, paymentId, initialInvoice: null })
        }
      />

      <InvoiceModal
        open={invoiceState.open}
        onOpenChange={(open) =>
          setInvoiceState((prev) => ({ ...prev, open }))
        }
        paymentId={invoiceState.paymentId}
        initialInvoice={invoiceState.initialInvoice}
      />
    </div>
  );
}
