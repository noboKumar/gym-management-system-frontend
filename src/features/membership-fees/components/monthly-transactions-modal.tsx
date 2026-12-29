"use client";

import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MonthlyFeeSlotDto } from "@/features/membership-fees/membership-fees.api";
import { formatBDT, formatDate } from "@/lib/utils";

export function MonthlyTransactionsModal({
  open,
  onOpenChange,
  memberName,
  year,
  slot,
  onViewInvoiceById,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberName: string;
  year: number;
  slot: MonthlyFeeSlotDto | null;
  onViewInvoiceById: (paymentId: string) => void;
}) {
  if (!slot) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {memberName} — {slot.label} {year}
          </DialogTitle>
          <DialogDescription>
            Recorded fee transactions and billing status for this month.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2 rounded-lg border bg-muted/30 p-3 text-xs">
          <div>
            <p className="text-muted-foreground">Expected</p>
            <p className="font-mono font-semibold text-foreground">
              {formatBDT(slot.expectedBdt)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Total Paid</p>
            <p className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
              {formatBDT(slot.paidBdt)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Remaining Due</p>
            <p className="font-mono font-semibold text-amber-600 dark:text-amber-400">
              {formatBDT(slot.dueBdt)}
            </p>
          </div>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto">
          {slot.transactions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No payment transactions recorded in {slot.label} {year}.
            </p>
          ) : (
            slot.transactions.map((txn) => (
              <div
                key={txn.id}
                className="flex items-center justify-between gap-3 rounded-md border p-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-mono font-semibold text-foreground">
                    {txn.receiptNumber}
                  </p>
                  <p className="text-muted-foreground">
                    {formatDate(txn.paidAt)} · {txn.method}
                    {txn.transactionRef ? ` · Ref: ${txn.transactionRef}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-foreground">
                    {formatBDT(txn.amountBdt)}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onViewInvoiceById(txn.id);
                      onOpenChange(false);
                    }}
                  >
                    <FileText className="mr-1 h-3.5 w-3.5" />
                    Invoice
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
