"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, Printer, Receipt, X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useLanguage } from "@/components/providers/language-provider";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import type { StatusVariant } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { useMembersQuery } from "@/features/members/members.queries";
import type {
  PaymentDto,
  PaymentMethod,
  PaymentPurpose,
} from "@/features/payments/payments.api";
import {
  useCreatePaymentMutation,
  usePaymentsQuery,
  useVerifyPaymentMutation,
} from "@/features/payments/payments.queries";
import { cn, formatBDT, formatDate } from "@/lib/utils";

const PAYMENT_METHODS: Array<{ label: string; value: PaymentMethod }> = [
  { label: "Cash", value: "CASH" },
  { label: "bKash", value: "BKASH" },
  { label: "Nagad", value: "NAGAD" },
  { label: "Rocket", value: "ROCKET" },
  { label: "Bank Transfer", value: "BANK_TRANSFER" },
  { label: "Card", value: "CARD" },
];

const MFS_METHODS: PaymentMethod[] = ["BKASH", "NAGAD", "ROCKET"];

const collectPaymentSchema = z.object({
  memberId: z.string().min(1, "Select a member."),
  purpose: z.enum(["MEMBERSHIP", "PT", "REGISTRATION", "SUPPLEMENT", "OTHER"]),
  method: z.enum(["CASH", "BKASH", "NAGAD", "ROCKET", "BANK_TRANSFER", "CARD"]),
  amountBdt: z.number().min(1, "Amount must be at least ৳1."),
  transactionRef: z.string().trim().optional(),
  senderMobile: z.string().trim().optional(),
  verifyImmediately: z.boolean(),
});

type CollectPaymentValues = z.infer<typeof collectPaymentSchema>;

function mapVerificationToStatus(status: string): StatusVariant {
  if (status === "VERIFIED") return "paid";
  if (status === "REJECTED") return "expired";
  if (status === "REFUNDED") return "refunded";
  return "pending";
}

export default function AdminPaymentsPage() {
  const { locale } = useLanguage();
  const { data: paymentsRes, isLoading } = usePaymentsQuery({ page: 1, limit: 50 });
  const { data: membersRes } = useMembersQuery({ page: 1, limit: 100 });
  const createPayment = useCreatePaymentMutation();
  const verifyPayment = useVerifyPaymentMutation();

  const payments = paymentsRes?.data ?? [];
  const members = membersRes?.data ?? [];

  const [activeReceipt, setActiveReceipt] = React.useState<PaymentDto | null>(null);
  const [receiptLayout, setReceiptLayout] = React.useState<"a4" | "compact">("a4");
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CollectPaymentValues>({
    resolver: zodResolver(collectPaymentSchema),
    defaultValues: {
      memberId: "",
      purpose: "MEMBERSHIP",
      method: "BKASH",
      amountBdt: 1000,
      transactionRef: "",
      senderMobile: "",
      verifyImmediately: true,
    },
  });

  React.useEffect(() => {
    if (members.length > 0) {
      setValue("memberId", members[0].id);
    }
  }, [members, setValue]);

  const selectedMethod = useWatch({ control, name: "method" });
  const isMfs = MFS_METHODS.includes(selectedMethod);

  const onSubmit = async (values: CollectPaymentValues) => {
    setSubmitError(null);
    try {
      const created = await createPayment.mutateAsync({
        memberId: values.memberId,
        purpose: values.purpose as PaymentPurpose,
        method: values.method,
        amountBdt: values.amountBdt,
        transactionRef: values.transactionRef || undefined,
        senderMobile: values.senderMobile || undefined,
        verifyImmediately: values.verifyImmediately,
      });
      setActiveReceipt(created);
      reset({
        ...values,
        transactionRef: "",
        senderMobile: "",
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to record payment."
      );
    }
  };

  const columns: DataTableColumn<PaymentDto>[] = [
    {
      id: "receipt",
      header: locale === "bn" ? "রসিদ ও সদস্য" : "Receipt & Member",
      cell: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-foreground">
            {row.receiptNo}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {row.member?.fullName ?? "Member"}{" "}
            {row.member?.phone ? `(${row.member.phone})` : ""}
          </p>
        </div>
      ),
    },
    {
      id: "method",
      header: locale === "bn" ? "মাধ্যম" : "Method & Ref",
      cell: (row) => (
        <div className="text-xs">
          <p className="font-medium text-foreground">
            {row.method} · {row.purpose}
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
      id: "amount",
      header: locale === "bn" ? "পরিমাণ" : "Amount",
      cell: (row) => (
        <div className="text-xs tabular-nums">
          <p className="font-semibold text-foreground">
            {formatBDT(Number(row.amountBdt), locale)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {formatDate(row.paidAt, locale)}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: locale === "bn" ? "অবস্থা" : "Status",
      cell: (row) => (
        <StatusBadge
          status={mapVerificationToStatus(row.verificationStatus)}
          locale={locale}
        />
      ),
    },
    {
      id: "actions",
      header: locale === "bn" ? "রসিদ" : "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="inline-flex items-center gap-1.5">
          {row.verificationStatus === "PENDING_VERIFICATION" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={verifyPayment.isPending}
              onClick={() =>
                verifyPayment.mutate({ id: row.id, decision: "VERIFIED" })
              }
              className="h-7 gap-1 text-xs"
            >
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              Verify
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setActiveReceipt(row)}
            className="h-7 gap-1 text-xs"
          >
            <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
            Print
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "পেমেন্ট সংগ্রহ ও রসিদ"
            : "Payment Collection & Receipts"
        }
        description="Record Cash, manually received bKash/Nagad/Rocket MFS, Bank Transfer, or Card payments in BDT and issue printable receipts."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Collect Fee / Record MFS</CardTitle>
              <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Manual MFS Entry
              </span>
            </div>
            <CardDescription>
              Selecting bKash/Nagad/Rocket records a manually received transfer
              (no auto-gateway charge).
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitError ? (
              <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {submitError}
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <FormField
                id="pay-member"
                label="Select Member"
                required
                error={errors.memberId?.message}
              >
                <select
                  id="pay-member"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("memberId")}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.phone}) — {m.memberCode}
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField id="pay-type" label="Fee Purpose" required>
                  <select
                    id="pay-type"
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                    {...register("purpose")}
                  >
                    <option value="MEMBERSHIP">Membership</option>
                    <option value="REGISTRATION">Registration</option>
                    <option value="PT">Personal Training</option>
                    <option value="SUPPLEMENT">Supplement</option>
                    <option value="OTHER">Other</option>
                  </select>
                </FormField>

                <FormField id="pay-method" label="Payment Method" required>
                  <select
                    id="pay-method"
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                    {...register("method")}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FormField
                id="pay-amount"
                label="Amount (৳ BDT)"
                required
                error={errors.amountBdt?.message}
              >
                <Input
                  id="pay-amount"
                  type="number"
                  {...register("amountBdt", { valueAsNumber: true })}
                />
              </FormField>

              {isMfs ? (
                <div className="space-y-3 rounded-md border border-border bg-muted/40 p-3">
                  <p className="text-xs font-semibold text-foreground">
                    {selectedMethod} Manual Transaction Details
                  </p>
                  <FormField id="pay-trx" label="Transaction ID (TrxID)">
                    <Input
                      id="pay-trx"
                      placeholder="e.g., BKX9A28L41"
                      {...register("transactionRef")}
                    />
                  </FormField>
                  <FormField id="pay-sender" label="Sender Mobile (Optional)">
                    <Input
                      id="pay-sender"
                      placeholder="017XXXXXXXX"
                      {...register("senderMobile")}
                    />
                  </FormField>
                </div>
              ) : null}

              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  className="h-3.5 w-3.5 rounded border-border accent-orange-500"
                  {...register("verifyImmediately")}
                />
                <span>Verify payment immediately upon recording</span>
              </label>

              <Button
                type="submit"
                disabled={createPayment.isPending}
                className="w-full"
              >
                {createPayment.isPending ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Recording...
                  </>
                ) : (
                  "Record Payment & Generate Receipt"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Recent Collections &amp; Receipts</CardTitle>
            <CardDescription>
              Click Print on any row to preview A4 or compact thermal receipt.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                <span>Loading payments...</span>
              </div>
            ) : (
              <DataTable
                data={payments}
                columns={columns}
                keyExtractor={(row) => row.id}
                emptyTitle="No payments recorded"
                emptyDescription="Recorded payments will appear here."
              />
            )}
          </CardContent>
        </Card>
      </div>

      {activeReceipt ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment receipt preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            className={cn(
              "w-full rounded-lg border border-border bg-white p-6 text-zinc-900 shadow-2xl",
              receiptLayout === "compact" ? "max-w-xs" : "max-w-lg"
            )}
          >
            <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3 print:hidden">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReceiptLayout("a4")}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium",
                    receiptLayout === "a4"
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-700"
                  )}
                >
                  A4 Layout
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptLayout("compact")}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium",
                    receiptLayout === "compact"
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-700"
                  )}
                >
                  Compact 80mm
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => window.print()}
                  className="h-7 gap-1 bg-zinc-900 text-xs text-white hover:bg-zinc-800"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print
                </Button>
                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  aria-label="Close receipt"
                  className="rounded p-1 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="text-center">
                <p className="text-base font-bold tracking-wider uppercase">
                  {siteConfig.brandName}
                </p>
                <p className="text-[11px] text-zinc-600">
                  {siteConfig.contact.address}, {siteConfig.contact.cityStateZip}
                </p>
                <p className="text-[11px] text-zinc-600">
                  Mobile: {siteConfig.contact.phone}
                </p>
              </div>

              <div className="flex justify-between border-y border-dashed border-zinc-300 py-2">
                <span>
                  Receipt: <strong>{activeReceipt.receiptNo}</strong>
                </span>
                <span>Date: {formatDate(activeReceipt.paidAt)}</span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-zinc-600">Member:</span>
                  <span className="font-semibold">
                    {activeReceipt.member?.fullName ?? "Member"} (
                    {activeReceipt.member?.memberCode ?? activeReceipt.memberId})
                  </span>
                </div>
                {activeReceipt.member?.phone ? (
                  <div className="flex justify-between">
                    <span className="text-zinc-600">Mobile:</span>
                    <span>{activeReceipt.member.phone}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-zinc-600">Purpose:</span>
                  <span>{activeReceipt.purpose}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">Payment Method:</span>
                  <span className="font-medium">{activeReceipt.method}</span>
                </div>
                {activeReceipt.transactionRef ? (
                  <div className="flex justify-between">
                    <span className="text-zinc-600">Transaction Ref:</span>
                    <span className="font-mono">
                      {activeReceipt.transactionRef}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="space-y-1 border-t border-dashed border-zinc-300 pt-2">
                <div className="flex justify-between text-sm font-bold">
                  <span>Amount Paid:</span>
                  <span>{formatBDT(Number(activeReceipt.amountBdt))}</span>
                </div>
                <div className="flex justify-between text-zinc-700">
                  <span>Status:</span>
                  <span className="font-semibold">
                    {activeReceipt.verificationStatus}
                  </span>
                </div>
              </div>

              <div className="flex items-end justify-between pt-6 text-[11px] text-zinc-500">
                <span>Iron House Fitness</span>
                <span className="border-t border-zinc-400 px-3 pt-1">
                  Authorized Signature
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
