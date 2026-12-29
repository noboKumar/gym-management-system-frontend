"use client";

import * as React from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CreditCard,
  Dumbbell,
  Loader2,
  RefreshCw,
  Snowflake,
  Wallet,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  memberKeys,
  useFreezeMembershipMutation,
  useMemberDetailQuery,
  useMembershipPlansQuery,
  useRenewMembershipMutation,
  useUnfreezeMembershipMutation,
} from "@/features/members/members.queries";
import type { MemberDetailDto, MembershipDto } from "@/features/members/members.api";
import { MembershipCard } from "@/features/membership-cards/components/MembershipCard";
import { getDefaultGymBranding } from "@/features/membership-cards/services/card-service";
import type { PaymentMethod } from "@/features/payments/payments.api";
import { useCreatePaymentMutation } from "@/features/payments/payments.queries";
import {
  formatDhakaDate,
  formatDhakaTime,
  formatDurationMinutes,
} from "@/lib/attendance-utils";
import { ROUTES } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";
import type { MemberCardData } from "@/types/membership-card";

function mapStatus(s: string | undefined): StatusVariant {
  const lower = (s ?? "pending").toLowerCase();
  if (lower === "active" || lower === "verified" || lower === "paid") return "active";
  if (lower === "partially_paid") return "partially_paid";
  if (lower === "frozen") return "frozen";
  if (lower === "expired" || lower === "rejected" || lower === "cancelled") return "expired";
  if (lower === "overdue") return "overdue";
  if (lower === "unpaid") return "unpaid";
  return "pending";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminMemberDetailClient({ memberId }: { memberId: string }) {
  const queryClient = useQueryClient();
  const { data: detail, isLoading, isError, error } = useMemberDetailQuery(memberId);
  const { data: plans = [] } = useMembershipPlansQuery();

  const freezeMutation = useFreezeMembershipMutation();
  const unfreezeMutation = useUnfreezeMembershipMutation();
  const renewMutation = useRenewMembershipMutation();
  const paymentMutation = useCreatePaymentMutation();

  const [notice, setNotice] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // Freeze / Unfreeze modal state
  const [freezeTarget, setFreezeTarget] = React.useState<MembershipDto | null>(null);
  const [freezeReason, setFreezeReason] = React.useState("");
  const [unfreezeTarget, setUnfreezeTarget] = React.useState<MembershipDto | null>(null);

  // Renew modal state
  const [renewOpen, setRenewOpen] = React.useState(false);
  const [renewPlanId, setRenewPlanId] = React.useState("");
  const [renewStartDate, setRenewStartDate] = React.useState(
    new Date().toISOString().slice(0, 10)
  );
  const [renewDiscount, setRenewDiscount] = React.useState(0);
  const [renewPayment, setRenewPayment] = React.useState(0);
  const [renewMethod, setRenewMethod] = React.useState<PaymentMethod>("CASH");
  const [renewTrx, setRenewTrx] = React.useState("");

  // Collect Due modal state
  const [payOpen, setPayOpen] = React.useState(false);
  const [payAmount, setPayAmount] = React.useState(0);
  const [payMethod, setPayMethod] = React.useState<PaymentMethod>("CASH");
  const [payTrx, setPayTrx] = React.useState("");

  const currentMembership = detail?.memberships?.[0] ?? null;

  React.useEffect(() => {
    if (plans.length > 0 && !renewPlanId) {
      setRenewPlanId(currentMembership?.planId ?? plans[0].id);
    }
  }, [plans, renewPlanId, currentMembership?.planId]);

  React.useEffect(() => {
    if (detail?.financialSummary.outstandingDueBdt) {
      setPayAmount(detail.financialSummary.outstandingDueBdt);
    }
  }, [detail?.financialSummary.outstandingDueBdt]);

  const cardData: MemberCardData | null = React.useMemo(() => {
    if (!detail?.card) return null;
    const fallback = getDefaultGymBranding();
    return {
      id: detail.card.id,
      memberId: detail.memberCode,
      memberName: detail.fullName,
      memberPhoto: detail.photoUrl ?? undefined,
      memberInitials: getInitials(detail.fullName),
      phone: detail.phone,
      packageName: currentMembership?.plan?.name ?? "Club Membership",
      validUntil: currentMembership?.endDate ?? new Date().toISOString(),
      dueAmount: detail.financialSummary.outstandingDueBdt,
      approvalStatus: detail.approvalStatus === "APPROVED" ? "approved" : "pending",
      membershipStatus:
        detail.status === "ACTIVE"
          ? "active"
          : detail.status === "FROZEN"
            ? "frozen"
            : detail.status === "EXPIRED"
              ? "expired"
              : "pending",
      paymentStatus:
        detail.financialSummary.outstandingDueBdt > 0 ? "partially_paid" : "paid",
      gymName: detail.card.branding?.gymName ?? fallback.gymName,
      gymSubtitle: detail.card.branding?.tagline ?? fallback.gymSubtitle,
      gymLogo: detail.card.branding?.logoUrl ?? fallback.gymLogoUrl,
      accentColor: fallback.accentColor,
      qrToken: detail.card.qrToken,
      cardGeneratedAt: detail.card.issuedAt,
      cardStatus: detail.card.status === "ACTIVE" ? "generated" : "not_generated",
    };
  }, [detail, currentMembership]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
          <span>Loading member profile...</span>
        </div>
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to load member profile</CardTitle>
          <CardDescription>
            {error instanceof Error ? error.message : "Member not found."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <Link href={ROUTES.admin.members}>Back to Members</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const handleFreezeConfirm = async () => {
    if (!freezeTarget) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      await freezeMutation.mutateAsync({
        membershipId: freezeTarget.id,
        notes: freezeReason.trim() || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: memberKeys.detail(memberId) });
      setNotice("Membership frozen. Check-in access is paused while account history remains intact.");
      setFreezeTarget(null);
      setFreezeReason("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to freeze membership.");
      setFreezeTarget(null);
    }
  };

  const handleUnfreezeConfirm = async () => {
    if (!unfreezeTarget) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      await unfreezeMutation.mutateAsync({ membershipId: unfreezeTarget.id });
      await queryClient.invalidateQueries({ queryKey: memberKeys.detail(memberId) });
      setNotice("Membership unfrozen and expiry extended for the frozen duration.");
      setUnfreezeTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to unfreeze membership.");
      setUnfreezeTarget(null);
    }
  };

  const handleRenewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMembership) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      await renewMutation.mutateAsync({
        membershipId: currentMembership.id,
        payload: {
          planId: renewPlanId || undefined,
          startDate: renewStartDate || undefined,
          discountBdt: renewDiscount,
          initialPaymentBdt: renewPayment,
          paymentMethod: renewMethod,
          transactionRef: renewTrx.trim() || undefined,
          verifyPaymentImmediately: renewMethod === "CASH" || renewMethod === "CARD",
          activateImmediately: true,
        },
      });
      await queryClient.invalidateQueries({ queryKey: memberKeys.detail(memberId) });
      setNotice("Membership renewed and previous membership history preserved.");
      setRenewOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to renew membership.");
    }
  };

  const handleCollectPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (payAmount <= 0) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      await paymentMutation.mutateAsync({
        memberId: detail.id,
        membershipId: currentMembership?.id,
        purpose: "MEMBERSHIP",
        method: payMethod,
        amountBdt: payAmount,
        transactionRef: payTrx.trim() || undefined,
        verifyImmediately: payMethod === "CASH" || payMethod === "CARD",
      });
      await queryClient.invalidateQueries({ queryKey: memberKeys.detail(memberId) });
      setNotice(`Recorded ${formatBDT(payAmount)} payment via ${payMethod}.`);
      setPayOpen(false);
      setPayTrx("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to record payment.");
    }
  };

  const membershipColumns: DataTableColumn<MembershipDto>[] = [
    {
      id: "plan",
      header: "Package",
      cell: (row) => (
        <div>
          <p className="text-xs font-semibold text-foreground">
            {row.plan?.name ?? "Membership"}
          </p>
          {row.notes ? (
            <p className="text-[11px] text-muted-foreground">{row.notes}</p>
          ) : null}
        </div>
      ),
    },
    {
      id: "dates",
      header: "Start / Expiry",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatDate(row.startDate)} → {formatDate(row.endDate)}
        </span>
      ),
    },
    {
      id: "pricing",
      header: "Price / Discount / Final",
      cell: (row) => (
        <span className="text-xs tabular-nums text-foreground">
          {formatBDT(Number(row.packageFeeBdt ?? row.basePriceBdt ?? 0))} −{" "}
          {formatBDT(Number(row.discountBdt))} ={" "}
          <strong>{formatBDT(Number(row.totalPayableBdt))}</strong>
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="inline-flex items-center gap-1.5">
          <StatusBadge status={mapStatus(row.status)} />
          <StatusBadge status={mapStatus(row.paymentStatus)} />
        </div>
      ),
    },
  ];

  const paymentColumns: DataTableColumn<MemberDetailDto["payments"][number]>[] = [
    {
      id: "receipt",
      header: "Receipt & Ref",
      cell: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-foreground">
            {row.receiptNumber ?? row.receiptNo ?? row.id.slice(0, 8)}
          </p>
          {row.transactionRef ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              TrxID: {row.transactionRef}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: "method",
      header: "Method",
      cell: (row) => (
        <span className="text-xs text-muted-foreground">
          {row.method} · {row.purpose}
        </span>
      ),
    },
    {
      id: "amount",
      header: "Amount",
      cell: (row) => (
        <span className="text-xs font-semibold tabular-nums text-foreground">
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

  const attendanceColumns: DataTableColumn<
    MemberDetailDto["attendanceSessions"][number]
  >[] = [
    {
      id: "date",
      header: "Date",
      cell: (row) => (
        <span className="text-xs font-medium text-foreground">
          {formatDhakaDate(row.checkInAt)}
        </span>
      ),
    },
    {
      id: "times",
      header: "Check-In / Out",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatDhakaTime(row.checkInAt)}
          {row.checkOutAt ? ` – ${formatDhakaTime(row.checkOutAt)}` : " – Inside"}
        </span>
      ),
    },
    {
      id: "duration",
      header: "Duration",
      cell: (row) => (
        <span className="font-mono text-xs text-foreground">
          {typeof row.durationMinutes === "number"
            ? formatDurationMinutes(row.durationMinutes)
            : "—"}
        </span>
      ),
    },
    {
      id: "method",
      header: "Method",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {(row.checkInMethod ?? "UNKNOWN").replace(/_/g, " ")}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild size="sm" variant="ghost" className="gap-1.5 px-2 text-xs">
          <Link href={ROUTES.admin.members}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Members
          </Link>
        </Button>
      </div>

      <PageHeader
        title={`${detail.fullName} (${detail.memberCode})`}
        description={`${detail.phone}${detail.email ? ` · ${detail.email}` : ""} · Joined ${formatDate(detail.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {currentMembership?.status === "ACTIVE" ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setFreezeTarget(currentMembership)}
                className="gap-1.5"
              >
                <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                Freeze Membership
              </Button>
            ) : currentMembership?.status === "FROZEN" ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setUnfreezeTarget(currentMembership)}
                className="gap-1.5"
              >
                <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                Unfreeze Membership
              </Button>
            ) : null}

            {currentMembership ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRenewOpen(true)}
                className="gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Renew
              </Button>
            ) : null}

            <Button
              type="button"
              size="sm"
              onClick={() => setPayOpen(true)}
              className="gap-1.5"
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              Record Payment
            </Button>
          </div>
        }
      />

      {notice ? (
        <div
          role="status"
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {notice}
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* Financial & Membership Overview KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current Package"
          value={currentMembership?.plan?.name ?? "None"}
          description={
            currentMembership
              ? `${formatDate(currentMembership.startDate)} → ${formatDate(currentMembership.endDate)}`
              : "No membership assigned"
          }
          icon={Dumbbell}
        />
        <StatCard
          label="Total Charged"
          value={formatBDT(detail.financialSummary.totalChargedBdt)}
          description={`Status: ${currentMembership?.status ?? detail.status}`}
          icon={Wallet}
        />
        <StatCard
          label="Total Paid"
          value={formatBDT(detail.financialSummary.totalPaidBdt)}
          description={
            detail.financialSummary.lastPaymentAt
              ? `Last paid ${formatDate(detail.financialSummary.lastPaymentAt)}`
              : "No payments yet"
          }
          icon={CreditCard}
        />
        <StatCard
          label="Outstanding Balance"
          value={formatBDT(detail.financialSummary.outstandingDueBdt)}
          description={`Payment status: ${detail.financialSummary.paymentStatus}`}
          icon={Wallet}
        />
      </section>

      {/* Membership History & ID Card */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Membership History ({detail.memberships.length})</CardTitle>
            <CardDescription>
              All historical, frozen, renewed, and active memberships
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={detail.memberships}
              columns={membershipColumns}
              keyExtractor={(row) => row.id}
              emptyTitle="No memberships"
              emptyDescription="Assign or renew a membership for this member."
            />
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Digital ID Card</CardTitle>
            <CardDescription>
              Official member card &amp; opaque QR identity
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            {cardData ? (
              <MembershipCard card={cardData} variant="preview" />
            ) : (
              <p className="py-8 text-xs text-muted-foreground">
                No membership card generated yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payments & Attendance */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Payments &amp; Dues ({detail.payments.length})</CardTitle>
            <CardDescription>
              Verified receipts and pending MFS transfers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={detail.payments}
              columns={paymentColumns}
              keyExtractor={(row) => row.id}
              emptyTitle="No payments recorded"
              emptyDescription="Use Record Payment above to collect fees."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance History ({detail.attendanceSessions.length})</CardTitle>
            <CardDescription>
              QR scanner, self check-in, and manual front-desk entries
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={detail.attendanceSessions.slice(0, 15)}
              columns={attendanceColumns}
              keyExtractor={(row) => row.id}
              emptyTitle="No attendance history"
              emptyDescription="Check-ins will appear here."
            />
          </CardContent>
        </Card>
      </div>

      {/* Personal Training */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Training &amp; Assigned Coach</CardTitle>
          <CardDescription>
            {detail.assignedTrainer
              ? `Assigned Coach: ${detail.assignedTrainer.fullName} (${detail.assignedTrainer.phone})`
              : "No primary trainer assigned"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {detail.ptEnrollments.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No personal training enrollments for this member.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {detail.ptEnrollments.map((pt) => (
                <div
                  key={pt.id}
                  className="rounded-md border border-border bg-background/60 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {pt.package?.name ?? "PT Package"}
                    </span>
                    <StatusBadge status={mapStatus(pt.status)} />
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    Coach: {pt.trainer?.fullName ?? "Unassigned"} ·{" "}
                    {pt.usedSessions}/{pt.totalSessions} used ({pt.remainingSessions} left)
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Freeze Dialog */}
      <Dialog
        open={freezeTarget !== null}
        onOpenChange={(open) => !open && setFreezeTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Freeze Membership</DialogTitle>
            <DialogDescription>
              Freezing pauses gym check-in access while keeping the MEMBER
              account and financial history intact.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label htmlFor="freeze-reason" className="text-xs font-medium">
              Freeze Reason (Optional)
            </label>
            <Input
              id="freeze-reason"
              value={freezeReason}
              onChange={(e) => setFreezeReason(e.target.value)}
              placeholder="e.g., Out of town / medical rest"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFreezeTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={freezeMutation.isPending}
              onClick={handleFreezeConfirm}
            >
              {freezeMutation.isPending ? "Freezing..." : "Confirm Freeze"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Unfreeze Confirmation */}
      <ConfirmDialog
        open={unfreezeTarget !== null}
        onOpenChange={(open) => !open && setUnfreezeTarget(null)}
        title="Unfreeze Membership?"
        description="Unfreezing restores ACTIVE status and extends the expiry date by the number of days frozen."
        confirmLabel={
          unfreezeMutation.isPending ? "Unfreezing..." : "Confirm Unfreeze"
        }
        onConfirm={handleUnfreezeConfirm}
      />

      {/* Renew Membership Dialog */}
      <Dialog open={renewOpen} onOpenChange={setRenewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renew Membership</DialogTitle>
            <DialogDescription>
              Creates a new membership term while preserving all previous
              membership and payment records.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRenewSubmit} className="space-y-3">
            <FormField id="renew-plan" label="Membership Package" required>
              <select
                id="renew-plan"
                value={renewPlanId}
                onChange={(e) => setRenewPlanId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatBDT(Number(p.priceBdt))} / {p.durationDays}d)
                  </option>
                ))}
              </select>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField id="renew-start" label="Start Date" required>
                <Input
                  id="renew-start"
                  type="date"
                  value={renewStartDate}
                  onChange={(e) => setRenewStartDate(e.target.value)}
                />
              </FormField>
              <FormField id="renew-disc" label="Discount (৳)">
                <Input
                  id="renew-disc"
                  type="number"
                  min={0}
                  value={renewDiscount}
                  onChange={(e) => setRenewDiscount(Number(e.target.value) || 0)}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField id="renew-pay" label="Initial Payment (৳)">
                <Input
                  id="renew-pay"
                  type="number"
                  min={0}
                  value={renewPayment}
                  onChange={(e) => setRenewPayment(Number(e.target.value) || 0)}
                />
              </FormField>
              <FormField id="renew-method" label="Payment Method">
                <select
                  id="renew-method"
                  value={renewMethod}
                  onChange={(e) => setRenewMethod(e.target.value as PaymentMethod)}
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                >
                  <option value="CASH">Cash</option>
                  <option value="BKASH">bKash</option>
                  <option value="NAGAD">Nagad</option>
                  <option value="ROCKET">Rocket</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CARD">Card</option>
                </select>
              </FormField>
            </div>

            <FormField id="renew-trx" label="Transaction Ref (Optional)">
              <Input
                id="renew-trx"
                value={renewTrx}
                onChange={(e) => setRenewTrx(e.target.value)}
                placeholder="TrxID if applicable"
              />
            </FormField>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenewOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={renewMutation.isPending}>
                {renewMutation.isPending ? "Renewing..." : "Confirm Renewal"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Collect Payment Dialog */}
      <Dialog open={payOpen} onOpenChange={setPayOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment Against Balance</DialogTitle>
            <DialogDescription>
              Current outstanding balance:{" "}
              {formatBDT(detail.financialSummary.outstandingDueBdt)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCollectPayment} className="space-y-3">
            <FormField id="collect-amt" label="Amount (৳ BDT)" required>
              <Input
                id="collect-amt"
                type="number"
                min={1}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
              />
            </FormField>
            <FormField id="collect-method" label="Method" required>
              <select
                id="collect-method"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
              >
                <option value="CASH">Cash</option>
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="ROCKET">Rocket</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CARD">Card</option>
              </select>
            </FormField>
            <FormField id="collect-trx" label="Transaction Reference (Optional)">
              <Input
                id="collect-trx"
                value={payTrx}
                onChange={(e) => setPayTrx(e.target.value)}
                placeholder="TrxID / receipt note"
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPayOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={paymentMutation.isPending}>
                {paymentMutation.isPending ? "Recording..." : "Save Payment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
