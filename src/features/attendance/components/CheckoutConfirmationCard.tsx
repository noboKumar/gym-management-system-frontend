"use client";

import { Clock, Loader2, LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDhakaTime, formatDurationMinutes } from "@/lib/attendance-utils";

export interface PendingCheckoutConfirmation {
  qrToken: string;
  memberName: string;
  memberCode: string;
  phone?: string;
  photoUrl?: string | null;
  checkInAt: string;
  elapsedMinutes: number;
  minCheckoutCooldownMinutes: number;
}

export function CheckoutConfirmationCard({
  pending,
  isConfirming,
  onConfirm,
  onCancel,
}: {
  pending: PendingCheckoutConfirmation;
  isConfirming: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-3 rounded-lg border border-orange-500/40 bg-orange-500/5 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Member already checked in
          </p>
          <p className="text-xs text-muted-foreground">
            Confirm checkout to close this attendance session (minimum{" "}
            {pending.minCheckoutCooldownMinutes} min cooldown met).
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={isConfirming}
          onClick={onCancel}
          aria-label="Cancel checkout"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-md border bg-background p-3">
        {pending.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pending.photoUrl}
            alt={pending.memberName}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-xs font-bold text-orange-600 dark:text-orange-400">
            {pending.memberName.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1 text-xs">
          <p className="truncate font-semibold text-foreground">
            {pending.memberName}
          </p>
          <p className="font-mono text-muted-foreground">
            {pending.memberCode}
            {pending.phone ? ` · ${pending.phone}` : ""}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-muted-foreground">
            <span>Check-in: {formatDhakaTime(pending.checkInAt)}</span>
            <span className="inline-flex items-center gap-1 font-mono text-foreground">
              <Clock className="h-3 w-3 text-orange-500" />
              Elapsed: {formatDurationMinutes(pending.elapsedMinutes)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isConfirming}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={isConfirming}
          onClick={onConfirm}
        >
          {isConfirming ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
          )}
          Confirm Checkout
        </Button>
      </div>
    </div>
  );
}
