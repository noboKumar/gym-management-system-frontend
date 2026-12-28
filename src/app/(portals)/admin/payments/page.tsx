"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Printer, Receipt, X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useLanguage } from "@/components/providers/language-provider";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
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
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";
import {
  MOCK_BD_PAYMENTS,
  type BDPaymentRecord,
} from "@/mocks/bd-payments";
import type { BDMethod } from "@/types";

const PAYMENT_METHODS: BDMethod[] = [
  "Cash",
  "bKash",
  "Nagad",
  "Rocket",
  "Bank Transfer",
  "Card",
];

const MFS_METHODS: BDMethod[] = ["bKash", "Nagad", "Rocket"];

const collectPaymentSchema = z.object({
  memberId: z.string().min(1, "Select a member."),
  feeType: z.enum(["Membership", "Admission", "Renewal", "Advance", "Refund"]),
  method: z.enum(["Cash", "bKash", "Nagad", "Rocket", "Bank Transfer", "Card"]),
  amount: z.number().min(1, "Amount must be at least ৳1."),
  transactionRef: z.string().trim().optional(),
  senderMobile: z.string().trim().optional(),
  verificationStatus: z.enum(["Verified", "Pending Verification"]),
});

type CollectPaymentValues = z.infer<typeof collectPaymentSchema>;

export default function AdminPaymentsPage() {
  const { locale } = useLanguage();
  const [payments, setPayments] =
    React.useState<BDPaymentRecord[]>(MOCK_BD_PAYMENTS);
  const [activeReceipt, setActiveReceipt] =
    React.useState<BDPaymentRecord | null>(null);
  const [receiptLayout, setReceiptLayout] = React.useState<"a4" | "compact">(
    "a4"
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CollectPaymentValues>({
    resolver: zodResolver(collectPaymentSchema),
    defaultValues: {
      memberId: MOCK_BD_MEMBERS[0]?.memberId ?? "MEM-000124",
      feeType: "Membership",
      method: "bKash",
      amount: 1000,
      transactionRef: "",
      senderMobile: "",
      verificationStatus: "Verified",
    },
  });

  const selectedMethod = useWatch({ control, name: "method" });
  const selectedMemberId = useWatch({ control, name: "memberId" });
  const selectedMember = MOCK_BD_MEMBERS.find(
    (m) => m.memberId === selectedMemberId
  );
  const isMfs = MFS_METHODS.includes(selectedMethod);

  const onSubmit = (values: CollectPaymentValues) => {
    const member = MOCK_BD_MEMBERS.find((m) => m.memberId === values.memberId);
    if (!member) return;

    const receiptNumber = `RCP-2026-${1042 + payments.length}`;
    const remainingDue =
      values.feeType === "Refund"
        ? member.dueAmount
        : Math.max(0, member.dueAmount - values.amount);

    const newPayment: BDPaymentRecord = {
      id: `pay_bd_${payments.length + 10}`,
      receiptNumber,
      memberId: member.memberId,
      memberName: member.name,
      phone: member.phone,
      packageName: member.packageName,
      feeType: values.feeType,
      method: values.method,
      amount: values.amount,
      remainingDueAfter: remainingDue,
      transactionRef: values.transactionRef || undefined,
      senderMobile: values.senderMobile || undefined,
      verificationStatus: values.verificationStatus,
      paidAt: "2026-12-28",
      status:
        values.feeType === "Refund"
          ? "refunded"
          : remainingDue > 0
            ? "partially_paid"
            : "paid",
      collectedBy: "Kamrul (Reception)",
    };

    setPayments((prev) => [newPayment, ...prev]);
    setActiveReceipt(newPayment);
    reset({
      ...values,
      transactionRef: "",
      senderMobile: "",
    });
  };

  const columns: DataTableColumn<BDPaymentRecord>[] = [
    {
      id: "receipt",
      header: locale === "bn" ? "রসিদ ও সদস্য" : "Receipt & Member",
      cell: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-foreground">
            {row.receiptNumber}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {row.memberName} ({row.phone})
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
            {row.method} · {row.feeType}
          </p>
          {row.transactionRef ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              TrxID: {row.transactionRef} ({row.verificationStatus})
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
            {formatBDT(row.amount, locale)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            Due after: {formatBDT(row.remainingDueAfter, locale)}
          </p>
        </div>
      ),
    },
    {
      id: "status",
      header: locale === "bn" ? "অবস্থা" : "Status",
      cell: (row) => <StatusBadge status={row.status} locale={locale} />,
    },
    {
      id: "actions",
      header: locale === "bn" ? "রসিদ" : "Receipt",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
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
        {/* Collection Form */}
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
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <FormField
                id="pay-member"
                label="Select Member"
                required
                hint={
                  selectedMember
                    ? `Current Due: ${formatBDT(selectedMember.dueAmount)} · Package: ${selectedMember.packageName}`
                    : undefined
                }
                error={errors.memberId?.message}
              >
                <select
                  id="pay-member"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("memberId")}
                >
                  {MOCK_BD_MEMBERS.map((m) => (
                    <option key={m.memberId} value={m.memberId}>
                      {m.name} ({m.phone}) — Due {formatBDT(m.dueAmount)}
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField id="pay-type" label="Fee Type" required>
                  <select
                    id="pay-type"
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                    {...register("feeType")}
                  >
                    <option value="Membership">Membership</option>
                    <option value="Admission">Admission</option>
                    <option value="Renewal">Renewal</option>
                    <option value="Advance">Advance</option>
                    <option value="Refund">Refund</option>
                  </select>
                </FormField>

                <FormField id="pay-method" label="Payment Method" required>
                  <select
                    id="pay-method"
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                    {...register("method")}
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FormField
                id="pay-amount"
                label="Amount (৳ BDT)"
                required
                error={errors.amount?.message}
              >
                <Input
                  id="pay-amount"
                  type="number"
                  {...register("amount", { valueAsNumber: true })}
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
                  <FormField
                    id="pay-sender"
                    label="Sender Mobile (Optional)"
                  >
                    <Input
                      id="pay-sender"
                      placeholder="017XXXXXXXX"
                      {...register("senderMobile")}
                    />
                  </FormField>
                  <FormField
                    id="pay-verify"
                    label="Verification Status"
                  >
                    <select
                      id="pay-verify"
                      className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                      {...register("verificationStatus")}
                    >
                      <option value="Verified">Verified</option>
                      <option value="Pending Verification">
                        Pending Verification
                      </option>
                    </select>
                  </FormField>
                </div>
              ) : null}

              <Button type="submit" className="w-full">
                Record Payment &amp; Generate Receipt
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Payment History Table */}
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle>Recent Collections &amp; Receipts</CardTitle>
            <CardDescription>
              Click Print on any row to preview A4 or compact thermal receipt.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={payments}
              columns={columns}
              keyExtractor={(row) => row.id}
            />
          </CardContent>
        </Card>
      </div>

      {/* Printable Receipt Modal */}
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

            {/* Receipt Body */}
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
                  Receipt: <strong>{activeReceipt.receiptNumber}</strong>
                </span>
                <span>Date: {formatDate(activeReceipt.paidAt)}</span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-zinc-600">Member:</span>
                  <span className="font-semibold">
                    {activeReceipt.memberName} ({activeReceipt.memberId})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">Mobile:</span>
                  <span>{activeReceipt.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">Package:</span>
                  <span>{activeReceipt.packageName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-600">Fee Type:</span>
                  <span>{activeReceipt.feeType}</span>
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
                  <span>{formatBDT(activeReceipt.amount)}</span>
                </div>
                <div className="flex justify-between text-zinc-700">
                  <span>Remaining Due:</span>
                  <span className="font-semibold">
                    {formatBDT(activeReceipt.remainingDueAfter)}
                  </span>
                </div>
              </div>

              <div className="flex items-end justify-between pt-6 text-[11px] text-zinc-500">
                <span>Collected by: {activeReceipt.collectedBy}</span>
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
