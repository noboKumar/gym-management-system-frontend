"use client";

import * as React from "react";
import { Loader2, Lock, LogIn, LogOut, Search } from "lucide-react";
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
import type { AttendanceLookupMemberDto } from "@/features/operations/operations.api";
import {
  useAttendanceLookupQuery,
  useSelfCheckInMutation,
  useSelfCheckOutMutation,
} from "@/features/operations/operations.queries";
import { formatBDT } from "@/lib/utils";
import type { StatusVariant } from "@/types";

function mapStatusVariant(status: string): StatusVariant {
  const s = status.toLowerCase();
  if (s === "active") return "active";
  if (s === "frozen") return "frozen";
  if (s === "expired") return "expired";
  if (s === "suspended") return "suspended";
  return "pending";
}

export function ManualAttendancePanel() {
  const [searchText, setSearchText] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [checkInTarget, setCheckInTarget] =
    React.useState<AttendanceLookupMemberDto | null>(null);
  const [checkOutTarget, setCheckOutTarget] =
    React.useState<AttendanceLookupMemberDto | null>(null);
  const [adminPassword, setAdminPassword] = React.useState("");
  const [modalError, setModalError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchText.trim()), 250);
    return () => clearTimeout(t);
  }, [searchText]);

  const { data: results = [], isLoading } = useAttendanceLookupQuery(
    debouncedQuery,
    debouncedQuery.length > 0
  );

  const checkInMutation = useSelfCheckInMutation();
  const checkOutMutation = useSelfCheckOutMutation();

  const handleConfirmCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkInTarget) return;
    setModalError(null);

    try {
      const res = (await checkInMutation.mutateAsync({
        memberId: checkInTarget.id,
        adminPassword,
      })) as unknown as { action?: string; reason?: string | null };

      setAdminPassword("");
      if (res?.action === "REJECTED") {
        setModalError(res.reason ?? "Member is not eligible for check-in");
        return;
      }

      setFeedback({
        type: "success",
        text: `${checkInTarget.fullName} (${checkInTarget.memberCode}) checked in successfully.`,
      });
      setCheckInTarget(null);
    } catch (err) {
      setAdminPassword("");
      setModalError(
        err instanceof Error ? err.message : "Password verification or check-in failed"
      );
    }
  };

  const handleConfirmCheckOut = async () => {
    if (!checkOutTarget) return;
    setModalError(null);
    try {
      await checkOutMutation.mutateAsync({ memberId: checkOutTarget.id });
      setFeedback({
        type: "success",
        text: `${checkOutTarget.fullName} (${checkOutTarget.memberCode}) checked out successfully.`,
      });
      setCheckOutTarget(null);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Failed to check out member"
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search member by Member ID (MEM-000124), mobile (017...), or name..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="h-10 pl-9"
        />
      </div>

      {feedback ? (
        <div
          className={`rounded-md border px-3 py-2 text-xs ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {isLoading ? (
        <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Searching members...
        </div>
      ) : debouncedQuery.length === 0 ? (
        <p className="py-4 text-center text-xs text-muted-foreground">
          Type a Member ID, mobile number, or name to check a member in or out.
        </p>
      ) : results.length === 0 ? (
        <p className="py-4 text-center text-xs text-muted-foreground">
          No approved members matched &ldquo;{debouncedQuery}&rdquo;.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((m) => {
            const isInside = Boolean(m.activeSession);
            return (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {m.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.photoUrl}
                      alt={m.fullName}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-xs font-bold text-orange-600 dark:text-orange-400">
                      {m.fullName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {m.fullName}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {m.memberCode} · {m.phone}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <StatusBadge status={mapStatusVariant(m.membershipStatus)} />
                      {m.outstandingDueBdt > 0 ? (
                        <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          Due {formatBDT(m.outstandingDueBdt)}
                        </span>
                      ) : null}
                      {isInside ? (
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          Inside Gym
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {isInside ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setModalError(null);
                      setCheckOutTarget(m);
                    }}
                  >
                    <LogOut className="mr-1.5 h-3.5 w-3.5" />
                    Check Out
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setModalError(null);
                      setAdminPassword("");
                      setCheckInTarget(m);
                    }}
                  >
                    <LogIn className="mr-1.5 h-3.5 w-3.5" />
                    Check In
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Password Confirmation Dialog for Manual Check-In */}
      <Dialog
        open={Boolean(checkInTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setCheckInTarget(null);
            setAdminPassword("");
            setModalError(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-orange-500" />
              Confirm Admin Password
            </DialogTitle>
            <DialogDescription>
              Manual check-in for{" "}
              <span className="font-semibold text-foreground">
                {checkInTarget?.fullName} ({checkInTarget?.memberCode})
              </span>{" "}
              requires your admin password.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmCheckIn} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="manual-admin-password">Admin Password</Label>
              <Input
                id="manual-admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your admin password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
            </div>

            {modalError ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {modalError}
              </div>
            ) : null}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCheckInTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={checkInMutation.isPending}>
                {checkInMutation.isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : null}
                Verify & Check In
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Checkout Confirmation Dialog */}
      <Dialog
        open={Boolean(checkOutTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setCheckOutTarget(null);
            setModalError(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Check Out</DialogTitle>
            <DialogDescription>
              Check out{" "}
              <span className="font-semibold text-foreground">
                {checkOutTarget?.fullName} ({checkOutTarget?.memberCode})
              </span>{" "}
              from the gym?
            </DialogDescription>
          </DialogHeader>

          {modalError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {modalError}
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCheckOutTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={checkOutMutation.isPending}
              onClick={handleConfirmCheckOut}
            >
              {checkOutMutation.isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : null}
              Confirm Check Out
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
