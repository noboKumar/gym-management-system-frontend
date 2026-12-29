"use client";

import * as React from "react";
import { CheckCircle2, FileText, Loader2 } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMembershipPlansQuery } from "@/features/members/members.queries";
import type {
  InvoiceDto,
  MembershipFeeMemberRowDto,
  RenewAndPayResultDto,
} from "@/features/membership-fees/membership-fees.api";
import { useRenewAndPayMutation } from "@/features/membership-fees/membership-fees.queries";
import { formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";

const PAYMENT_METHODS = [
  { label: "Cash", value: "CASH" },
  { label: "bKash", value: "BKASH" },
  { label: "Nagad", value: "NAGAD" },
  { label: "Rocket", value: "ROCKET" },
  { label: "Bank Transfer", value: "BANK_TRANSFER" },
  { label: "Card", value: "CARD" },
] as const;

type AllowedMethod = (typeof PAYMENT_METHODS)[number]["value"];

function mapStatusVariant(status: string): StatusVariant {
  const s = status.toLowerCase();
  if (s === "active") return "active";
  if (s === "frozen") return "frozen";
  if (s === "expired") return "expired";
  if (s === "suspended") return "suspended";
  return "pending";
}

function toDateInputValue(isoOrDate: Date | string): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export function RenewAndPayModal({
  open,
  onOpenChange,
  row,
  onViewInvoice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: MembershipFeeMemberRowDto | null;
  onViewInvoice: (invoice: InvoiceDto) => void;
}) {
  const { data: plans = [] } = useMembershipPlansQuery(false, open);
  const renewMutation = useRenewAndPayMutation();

  const [planId, setPlanId] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [includeRegFee, setIncludeRegFee] = React.useState<boolean | null>(null);
  const [discountBdt, setDiscountBdt] = React.useState("0");
  const [amountReceivedInput, setAmountReceivedInput] = React.useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = React.useState<AllowedMethod>("CASH");
  const [transactionRef, setTransactionRef] = React.useState("");
  const [senderMobile, setSenderMobile] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [idempotencyKey, setIdempotencyKey] = React.useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `renew-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<RenewAndPayResultDto | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setPlanId("");
      setStartDate("");
      setIncludeRegFee(null);
      setDiscountBdt("0");
      setAmountReceivedInput(null);
      setPaymentMethod("CASH");
      setTransactionRef("");
      setSenderMobile("");
      setNotes("");
      setErrorMessage(null);
      setResult(null);
      setIdempotencyKey(
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `renew-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      );
    }
    onOpenChange(nextOpen);
  };

  const effectivePlanId =
    planId || row?.currentMembership?.planId || plans[0]?.id || "";
  const selectedPlan = React.useMemo(
    () => plans.find((p) => p.id === effectivePlanId) ?? plans[0] ?? null,
    [plans, effectivePlanId]
  );

  const effectiveStartDate = React.useMemo(() => {
    if (startDate) return startDate;
    const now = new Date();
    const currentEnd = row?.currentMembership?.endDate
      ? new Date(row.currentMembership.endDate)
      : null;
    const defaultStart = currentEnd && currentEnd > now ? currentEnd : now;
    return toDateInputValue(defaultStart);
  }, [startDate, row]);

  const effectiveIncludeRegFee =
    includeRegFee !== null ? includeRegFee : !row?.currentMembership;

  const packagePrice = selectedPlan ? Number(selectedPlan.priceBdt) : 0;
  const regFee =
    effectiveIncludeRegFee && selectedPlan
      ? Number(selectedPlan.registrationFeeBdt)
      : 0;
  const discountNum = Math.max(0, Number(discountBdt) || 0);
  const previousDues = row?.previousOutstandingDueBdt ?? 0;
  const totalPayable = Math.max(
    0,
    packagePrice + regFee - discountNum + previousDues
  );

  const amountReceivedBdt =
    amountReceivedInput !== null ? amountReceivedInput : String(totalPayable);
  const receivedNum = Math.max(0, Number(amountReceivedBdt) || 0);
  const remainingDue = Math.max(0, totalPayable - receivedNum);

  const calculatedExpiry = React.useMemo(() => {
    if (!effectiveStartDate || !selectedPlan) return null;
    const d = new Date(effectiveStartDate);
    if (Number.isNaN(d.getTime())) return null;
    return new Date(d.getTime() + selectedPlan.durationDays * 86_400_000);
  }, [effectiveStartDate, selectedPlan]);

  const isMfs =
    paymentMethod === "BKASH" ||
    paymentMethod === "NAGAD" ||
    paymentMethod === "ROCKET";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!row || !selectedPlan) return;

    try {
      const res = await renewMutation.mutateAsync({
        memberId: row.member.id,
        payload: {
          planId: selectedPlan.id,
          startDate: effectiveStartDate || undefined,
          includeRegistrationFee: effectiveIncludeRegFee,
          discountBdt: discountNum,
          amountReceivedBdt: receivedNum,
          paymentMethod,
          transactionRef: transactionRef.trim() || undefined,
          senderMobile: senderMobile.trim() || undefined,
          notes: notes.trim() || undefined,
          idempotencyKey,
        },
      });
      setResult(res);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to record renewal payment"
      );
    }
  };

  if (!row) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        {result ? (
          <div className="space-y-5 py-2">
            <div className="flex flex-col items-center text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <DialogTitle className="text-xl">Payment Successful</DialogTitle>
              <DialogDescription className="mt-1">
                Membership renewed and payment safely recorded.
              </DialogDescription>
            </div>

            <div className="space-y-2 rounded-lg border bg-muted/30 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Member</span>
                <span className="font-medium text-foreground">
                  {row.member.fullName} ({row.member.memberCode})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Invoice Number</span>
                <span className="font-mono font-semibold text-foreground">
                  {result.invoice.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount Received</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatBDT(result.amountReceivedBdt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium text-foreground">
                  {result.invoice.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-muted-foreground">Remaining Dues</span>
                <span
                  className={`font-mono font-semibold ${
                    result.remainingDueBdt > 0
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-foreground"
                  }`}
                >
                  {formatBDT(result.remainingDueBdt)}
                </span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onViewInvoice(result.invoice);
                  onOpenChange(false);
                }}
              >
                <FileText className="mr-1.5 h-4 w-4" />
                Generate / View Invoice
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Renew Membership & Receive Payment</DialogTitle>
              <DialogDescription>
                Collect membership fee and update validity in one step.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Member Info Summary */}
              <div className="grid gap-2 rounded-lg border bg-muted/30 p-3 text-xs sm:grid-cols-3">
                <div>
                  <p className="text-muted-foreground">Member</p>
                  <p className="font-semibold text-foreground">
                    {row.member.fullName}
                  </p>
                  <p className="font-mono text-muted-foreground">
                    {row.member.memberCode} · {row.member.phone}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Current Package</p>
                  <p className="font-medium text-foreground">
                    {row.currentMembership?.planName ?? "No active package"}
                  </p>
                  {row.currentMembership ? (
                    <p className="text-muted-foreground">
                      Expires: {formatDate(row.currentMembership.endDate)}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col items-start sm:items-end">
                  <p className="mb-1 text-muted-foreground">Status</p>
                  <StatusBadge status={mapStatusVariant(row.member.status)} />
                </div>
              </div>

              {/* Renewal Package & Dates */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="renew-plan">Select Membership Package</Label>
                  <select
                    id="renew-plan"
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                    value={selectedPlan?.id ?? ""}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setPlanId(nextId);
                      const nextPlan = plans.find((p) => p.id === nextId);
                      if (nextPlan) {
                        const nextTotal = Math.max(
                          0,
                          Number(nextPlan.priceBdt) +
                            (effectiveIncludeRegFee ? Number(nextPlan.registrationFeeBdt) : 0) -
                            discountNum +
                            previousDues
                        );
                        setAmountReceivedInput(String(nextTotal));
                      }
                    }}
                    required
                  >
                    {plans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} ({plan.durationDays} days) —{" "}
                        {formatBDT(Number(plan.priceBdt))}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="renew-start">Start Date</Label>
                  <Input
                    id="renew-start"
                    type="date"
                    value={effectiveStartDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Calculated Expiry Date</Label>
                  <div className="flex h-9 items-center rounded-md border bg-muted/40 px-3 text-sm text-foreground">
                    {calculatedExpiry ? formatDate(calculatedExpiry.toISOString()) : "—"}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="renew-discount">Discount (৳)</Label>
                  <Input
                    id="renew-discount"
                    type="number"
                    min="0"
                    step="1"
                    value={discountBdt}
                    onChange={(e) => setDiscountBdt(e.target.value)}
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={effectiveIncludeRegFee}
                      onChange={(e) => setIncludeRegFee(e.target.checked)}
                      className="h-4 w-4 rounded border-input"
                    />
                    Include registration fee (
                    {formatBDT(Number(selectedPlan?.registrationFeeBdt ?? 0))})
                  </label>
                </div>
              </div>

              {/* Payment Collection */}
              <div className="grid gap-3 border-t pt-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="renew-received">Amount Received (৳)</Label>
                    <button
                      type="button"
                      onClick={() => setAmountReceivedInput(String(totalPayable))}
                      className="text-[11px] font-medium text-orange-600 hover:underline dark:text-orange-400"
                    >
                      Pay Full ({formatBDT(totalPayable)})
                    </button>
                  </div>
                  <Input
                    id="renew-received"
                    type="number"
                    min="0"
                    step="1"
                    value={amountReceivedBdt}
                    onChange={(e) => setAmountReceivedInput(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="renew-method">Payment Method</Label>
                  <select
                    id="renew-method"
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as AllowedMethod)
                    }
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                {isMfs ? (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="renew-ref">
                        {paymentMethod} Transaction ID (Optional)
                      </Label>
                      <Input
                        id="renew-ref"
                        placeholder="e.g. 9G7H2K1L"
                        value={transactionRef}
                        onChange={(e) => setTransactionRef(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="renew-sender">
                        Sender Mobile (Optional)
                      </Label>
                      <Input
                        id="renew-sender"
                        placeholder="01XXXXXXXXX"
                        value={senderMobile}
                        onChange={(e) => setSenderMobile(e.target.value)}
                      />
                    </div>
                  </>
                ) : (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="renew-notes">Notes (Optional)</Label>
                    <Input
                      id="renew-notes"
                      placeholder="Receipt note or payment reference..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Live Calculation Breakdown */}
              <div className="space-y-1.5 rounded-lg border bg-muted/40 p-3 text-sm">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Package price</span>
                  <span className="font-mono">{formatBDT(packagePrice)}</span>
                </div>
                {regFee > 0 ? (
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Registration fee</span>
                    <span className="font-mono">{formatBDT(regFee)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Discount</span>
                  <span className="font-mono">-{formatBDT(discountNum)}</span>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Previous dues</span>
                  <span className="font-mono">{formatBDT(previousDues)}</span>
                </div>
                <div className="flex justify-between border-t pt-1.5 font-semibold text-foreground">
                  <span>Total payable</span>
                  <span className="font-mono">{formatBDT(totalPayable)}</span>
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Amount received</span>
                  <span className="font-mono font-semibold">
                    {formatBDT(receivedNum)}
                  </span>
                </div>
                <div
                  className={`flex justify-between rounded px-2 py-1 font-semibold ${
                    remainingDue > 0
                      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  }`}
                >
                  <span>Remaining due</span>
                  <span className="font-mono">{formatBDT(remainingDue)}</span>
                </div>
              </div>

              {errorMessage ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {errorMessage}
                </div>
              ) : null}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={renewMutation.isPending || !selectedPlan}
                >
                  {renewMutation.isPending ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : null}
                  Confirm & Receive Payment
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
