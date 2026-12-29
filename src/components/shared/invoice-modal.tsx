"use client";

import * as React from "react";
import { Loader2, Printer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { InvoiceDto } from "@/features/membership-fees/membership-fees.api";
import { useInvoiceQuery } from "@/features/membership-fees/membership-fees.queries";
import { formatBDT, formatDate } from "@/lib/utils";

const METHOD_LABELS: Record<string, string> = {
  CASH: "Cash",
  BKASH: "bKash (Manual MFS)",
  NAGAD: "Nagad (Manual MFS)",
  ROCKET: "Rocket (Manual MFS)",
  BANK_TRANSFER: "Bank Transfer",
  CARD: "Card",
  OTHER: "Other",
};

export function PrintableInvoice({ invoice }: { invoice: InvoiceDto }) {
  const isPartial = invoice.financial.remainingDueBdt > 0;

  return (
    <div className="invoice-print-area mx-auto w-full max-w-[720px] rounded-lg border bg-white p-6 text-zinc-900 shadow-sm">
      {/* Header: Gym branding + Invoice metadata */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          {invoice.gym.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={invoice.gym.logoUrl}
              alt={invoice.gym.name}
              className="h-12 w-12 rounded-md border border-zinc-200 object-contain"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-zinc-900 font-heading text-lg font-bold text-orange-500">
              IH
            </div>
          )}
          <div>
            <h2 className="font-heading text-xl font-bold tracking-wide text-zinc-900 uppercase">
              {invoice.gym.name}
            </h2>
            {invoice.gym.address ? (
              <p className="text-xs text-zinc-600">{invoice.gym.address}</p>
            ) : null}
            <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-zinc-600">
              {invoice.gym.phone ? <span>Tel: {invoice.gym.phone}</span> : null}
              {invoice.gym.email ? <span>{invoice.gym.email}</span> : null}
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-semibold tracking-widest text-orange-600 uppercase">
            Payment Invoice
          </p>
          <p className="font-mono text-base font-bold text-zinc-900">
            {invoice.invoiceNumber}
          </p>
          <p className="text-xs text-zinc-600">
            Date: {formatDate(invoice.invoiceDate)}
          </p>
          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isPartial
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {isPartial ? "Partial Payment" : "Paid in Full"}
          </span>
        </div>
      </div>

      {/* Member & Payment Info */}
      <div className="grid gap-4 border-b border-zinc-200 py-4 text-xs sm:grid-cols-2">
        <div className="space-y-1">
          <p className="font-semibold tracking-wider text-zinc-500 uppercase">
            Billed To
          </p>
          <p className="text-sm font-semibold text-zinc-900">
            {invoice.member.fullName}
          </p>
          <p className="font-mono text-zinc-700">
            Member ID: {invoice.member.memberCode}
          </p>
          <p className="text-zinc-700">Mobile: {invoice.member.phone}</p>
          {invoice.member.email ? (
            <p className="text-zinc-600">{invoice.member.email}</p>
          ) : null}
        </div>

        <div className="space-y-1 sm:text-right">
          <p className="font-semibold tracking-wider text-zinc-500 uppercase">
            Transaction Details
          </p>
          <p className="text-zinc-800">
            Method:{" "}
            <span className="font-semibold">
              {METHOD_LABELS[invoice.paymentMethod] ?? invoice.paymentMethod}
            </span>
          </p>
          {invoice.transactionRef ? (
            <p className="font-mono text-zinc-700">
              Ref: {invoice.transactionRef}
            </p>
          ) : null}
          {invoice.membership ? (
            <>
              <p className="text-zinc-800">
                Package:{" "}
                <span className="font-semibold">
                  {invoice.membership.planName}
                </span>
              </p>
              {invoice.membership.startDate && invoice.membership.endDate ? (
                <p className="text-zinc-600">
                  Period: {formatDate(invoice.membership.startDate)} –{" "}
                  {formatDate(invoice.membership.endDate)}
                </p>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {/* Financial Breakdown */}
      <div className="py-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-left text-xs font-semibold tracking-wider text-zinc-500 uppercase">
              <th className="pb-2">Description</th>
              <th className="pb-2 text-right">Amount (৳)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 text-zinc-800">
            <tr>
              <td className="py-2">
                {invoice.membership
                  ? `${invoice.membership.planName} Package Fee`
                  : `${invoice.purpose} Fee`}
              </td>
              <td className="py-2 text-right font-mono">
                {formatBDT(invoice.financial.packageAmountBdt)}
              </td>
            </tr>
            {invoice.financial.registrationFeeBdt > 0 ? (
              <tr>
                <td className="py-2">Registration Fee</td>
                <td className="py-2 text-right font-mono">
                  {formatBDT(invoice.financial.registrationFeeBdt)}
                </td>
              </tr>
            ) : null}
            {invoice.financial.discountBdt > 0 ? (
              <tr>
                <td className="py-2 text-emerald-700">Discount</td>
                <td className="py-2 text-right font-mono text-emerald-700">
                  -{formatBDT(invoice.financial.discountBdt)}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <div className="mt-4 space-y-2 border-t border-zinc-200 pt-3 text-sm">
          <div className="flex justify-between text-zinc-700">
            <span>Total Payable</span>
            <span className="font-mono font-medium">
              {formatBDT(invoice.financial.totalPayableBdt)}
            </span>
          </div>
          <div className="flex justify-between rounded-md bg-emerald-50 px-3 py-2 font-semibold text-emerald-900">
            <span>Amount Received (This Transaction)</span>
            <span className="font-mono">
              {formatBDT(invoice.financial.amountReceivedBdt)}
            </span>
          </div>
          <div
            className={`flex justify-between rounded-md px-3 py-2 font-semibold ${
              invoice.financial.remainingDueBdt > 0
                ? "bg-amber-50 text-amber-900"
                : "bg-zinc-100 text-zinc-800"
            }`}
          >
            <span>Remaining Balance / Due</span>
            <span className="font-mono">
              {formatBDT(invoice.financial.remainingDueBdt)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-zinc-200 pt-4 text-center text-xs text-zinc-500">
        <p>
          {invoice.gym.receiptFooter ??
            "Thank you for training with Iron House Fitness. Keep this invoice for your records."}
        </p>
      </div>
    </div>
  );
}

export function InvoiceModal({
  open,
  onOpenChange,
  paymentId,
  initialInvoice,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paymentId: string | null;
  initialInvoice?: InvoiceDto | null;
}) {
  const { data: fetchedInvoice, isLoading } = useInvoiceQuery(
    paymentId,
    open && !initialInvoice && Boolean(paymentId)
  );
  const invoice = initialInvoice ?? fetchedInvoice ?? null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
        <DialogHeader className="no-print flex flex-row items-center justify-between gap-2">
          <DialogTitle>Membership Fee Invoice</DialogTitle>
          <div className="flex items-center gap-2">
            {invoice ? (
              <Button type="button" size="sm" onClick={handlePrint}>
                <Printer className="mr-1.5 h-4 w-4" />
                Print Invoice (A4)
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onOpenChange(false)}
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {isLoading && !invoice ? (
          <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading invoice...
          </div>
        ) : invoice ? (
          <>
            <style>{`
              @media print {
                @page {
                  size: A4 portrait;
                  margin: 12mm;
                }
                body * {
                  visibility: hidden !important;
                }
                .invoice-print-area,
                .invoice-print-area * {
                  visibility: visible !important;
                }
                .invoice-print-area {
                  position: fixed !important;
                  left: 0 !important;
                  top: 0 !important;
                  width: 100% !important;
                  max-width: 100% !important;
                  border: none !important;
                  box-shadow: none !important;
                  padding: 0 !important;
                  margin: 0 !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            `}</style>
            <PrintableInvoice invoice={invoice} />
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Invoice could not be loaded.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
