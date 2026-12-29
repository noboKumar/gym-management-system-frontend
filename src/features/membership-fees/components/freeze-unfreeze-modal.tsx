"use client";

import * as React from "react";
import { Loader2, Play, Snowflake } from "lucide-react";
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
import type { MembershipFeeMemberRowDto } from "@/features/membership-fees/membership-fees.api";
import {
  useFreezeMemberFeeMutation,
  useUnfreezeMemberFeeMutation,
} from "@/features/membership-fees/membership-fees.queries";
import { formatDate } from "@/lib/utils";

export function FreezeUnfreezeModal({
  open,
  onOpenChange,
  row,
  mode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row: MembershipFeeMemberRowDto | null;
  mode: "freeze" | "unfreeze";
}) {
  const [reason, setReason] = React.useState("");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const freezeMutation = useFreezeMemberFeeMutation();
  const unfreezeMutation = useUnfreezeMemberFeeMutation();

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setReason("");
      setErrorMessage(null);
    }
    onOpenChange(nextOpen);
  };

  if (!row) return null;

  const isPending = freezeMutation.isPending || unfreezeMutation.isPending;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (mode === "freeze") {
        await freezeMutation.mutateAsync({
          memberId: row.member.id,
          reason: reason.trim() || undefined,
        });
      } else {
        await unfreezeMutation.mutateAsync({
          memberId: row.member.id,
          notes: reason.trim() || undefined,
        });
      }
      onOpenChange(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : `Failed to ${mode} membership`
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === "freeze" ? (
              <Snowflake className="h-5 w-5 text-sky-500" />
            ) : (
              <Play className="h-5 w-5 text-emerald-500" />
            )}
            {mode === "freeze" ? "Freeze Membership" : "Unfreeze Membership"}
          </DialogTitle>
          <DialogDescription>
            {mode === "freeze"
              ? `Temporarily pause ${row.member.fullName}'s membership. Check-in will be blocked while frozen, and all payment history will be preserved.`
              : `Reactivate ${row.member.fullName}'s frozen membership. Validity will extend by whole frozen days; outstanding dues remain unchanged.`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-4">
          {mode === "unfreeze" && row.currentMembership?.frozenAt ? (
            <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
              Frozen since:{" "}
              <span className="font-medium text-foreground">
                {formatDate(row.currentMembership.frozenAt)}
              </span>
              {row.currentMembership.freezeReason ? (
                <p className="mt-1">Reason: {row.currentMembership.freezeReason}</p>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="freeze-reason">
              {mode === "freeze"
                ? "Freeze Reason (Optional)"
                : "Unfreeze Note (Optional)"}
            </Label>
            <Input
              id="freeze-reason"
              placeholder={
                mode === "freeze"
                  ? "e.g. Travelling out of Dhaka for 2 weeks"
                  : "e.g. Member returned to gym"
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          {errorMessage ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errorMessage}
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : null}
              {mode === "freeze" ? "Confirm Freeze" : "Confirm Unfreeze"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
