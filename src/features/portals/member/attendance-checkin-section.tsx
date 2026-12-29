"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, LogIn, LogOut, ShieldAlert } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LiveVisitTimer } from "@/features/attendance/components/LiveVisitTimer";
import {
  operationsApi,
  type AttendanceSessionDto,
} from "@/features/operations/operations.api";
import {
  useMemberDashboardQuery,
  useSelfCheckInMutation,
  useSelfCheckOutMutation,
} from "@/features/operations/operations.queries";
import {
  formatDhakaDate,
  formatDhakaTime,
  formatDurationMinutes,
} from "@/lib/attendance-utils";

const METHOD_LABELS: Record<string, string> = {
  QR_SCANNER: "QR Scan",
  QR_SCAN: "QR Scan",
  SELF_SERVICE: "Self Check-In",
  SELF_CHECKIN: "Self Check-In",
  ADMIN_MANUAL: "Manual",
  MANUAL: "Manual",
};

function formatAttendanceMethod(method?: string | null): string {
  if (!method || typeof method !== "string") return "Unknown";
  const upper = method.trim().toUpperCase();
  if (!upper) return "Unknown";
  return METHOD_LABELS[upper] ?? upper.replace(/_/g, " ");
}

export function AttendanceCheckInSection() {
  const { data: dashboard } = useMemberDashboardQuery();
  const memberId = dashboard?.member.id;

  const { data: summary, isLoading, isError: summaryError } = useQuery({
    queryKey: ["attendance", "member", memberId],
    queryFn: ({ signal }) =>
      operationsApi.getMemberAttendanceSummary(memberId!, signal),
    enabled: Boolean(memberId),
  });

  const checkInMutation = useSelfCheckInMutation();
  const checkOutMutation = useSelfCheckOutMutation();

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const sessions = React.useMemo(
    () =>
      (summary?.sessions ?? summary?.history ?? [])
        .filter((s) => s.state !== "REJECTED")
        .sort(
          (a, b) =>
            new Date(b.checkInAt).getTime() - new Date(a.checkInAt).getTime()
        ),
    [summary?.sessions, summary?.history]
  );

  const activeSession =
    sessions.find((s) => s.state === "INSIDE_GYM") ??
    (dashboard?.activeAttendance
      ? {
          id: dashboard.activeAttendance.id,
          memberId: memberId ?? "",
          method: "SELF_SERVICE" as const,
          state: "INSIDE_GYM" as const,
          checkInAt: dashboard.activeAttendance.checkInAt,
          checkOutAt: null,
          durationMinutes: null,
          notes: null,
        }
      : undefined);

  const lastCompleted = sessions.find((s) => s.state === "CHECKED_OUT");
  const isInside = activeSession !== undefined;

  const handleConfirmAction = async () => {
    setFeedback(null);
    try {
      if (isInside) {
        await checkOutMutation.mutateAsync({});
        setFeedback({
          tone: "success",
          message: "Checked out successfully. Visit duration recorded.",
        });
      } else {
        await checkInMutation.mutateAsync({});
        setFeedback({
          tone: "success",
          message: "Checked in successfully! Enjoy your workout.",
        });
      }
    } catch (err) {
      setFeedback({
        tone: "error",
        message:
          err instanceof Error
            ? err.message
            : "Unable to update attendance status.",
      });
    } finally {
      setConfirmOpen(false);
    }
  };

  const columns: DataTableColumn<AttendanceSessionDto>[] = [
    {
      id: "date",
      header: "Date",
      cell: (row) => (
        <span className="text-xs font-medium tabular-nums text-foreground">
          {row.checkInAt ? formatDhakaDate(row.checkInAt) : "—"}
        </span>
      ),
    },
    {
      id: "times",
      header: "In / Out",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {row.checkInAt ? formatDhakaTime(row.checkInAt) : "—"}
          {row.checkOutAt
            ? ` – ${formatDhakaTime(row.checkOutAt)}`
            : row.state === "INSIDE_GYM"
              ? " – Now"
              : ""}
        </span>
      ),
    },
    {
      id: "duration",
      header: "Duration",
      cell: (row) =>
        row.state === "INSIDE_GYM" && row.checkInAt ? (
          <LiveVisitTimer checkInAt={row.checkInAt} />
        ) : typeof row.durationMinutes === "number" ? (
          <span className="font-mono text-xs tabular-nums text-foreground">
            {formatDurationMinutes(row.durationMinutes)}
          </span>
        ) : (
          "—"
        ),
    },
    {
      id: "methods",
      header: "Method",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => {
        const inMethod = row.checkInMethod ?? row.method;
        const outMethod = row.checkOutMethod;
        return (
          <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            {formatAttendanceMethod(inMethod)}
            {outMethod && outMethod !== inMethod
              ? ` → ${formatAttendanceMethod(outMethod)}`
              : ""}
          </span>
        );
      },
    },
  ];

  const isMutating = checkInMutation.isPending || checkOutMutation.isPending;

  return (
    <section id="attendance" className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Self Check-In &amp; Attendance</CardTitle>
              <CardDescription className="mt-1">
                Check in or check out directly from your authenticated member
                account. Synced with front-desk QR attendance.
              </CardDescription>
            </div>
            <span
              className={
                isInside
                  ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                  : "inline-flex items-center rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground"
              }
            >
              {isInside ? (
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              ) : null}
              {isInside ? "CURRENTLY INSIDE GYM" : "OUTSIDE GYM"}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {feedback ? (
            <div
              role="status"
              className={
                feedback.tone === "error"
                  ? "flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
                  : "flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
              }
            >
              {feedback.tone === "error" ? (
                <ShieldAlert className="h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          ) : null}

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/60 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              {isInside && activeSession ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    Checked in at{" "}
                    <strong className="text-foreground">
                      {formatDhakaTime(activeSession.checkInAt)}
                    </strong>
                  </p>
                  <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Clock className="h-4 w-4 text-emerald-500" />
                    <span>Current Visit Duration:</span>
                    <LiveVisitTimer checkInAt={activeSession.checkInAt} />
                  </p>
                </>
              ) : lastCompleted ? (
                <>
                  <p className="text-xs font-medium text-foreground">
                    Last Visit: {formatDhakaDate(lastCompleted.checkInAt)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDhakaTime(lastCompleted.checkInAt)} –{" "}
                    {lastCompleted.checkOutAt
                      ? formatDhakaTime(lastCompleted.checkOutAt)
                      : ""}{" "}
                    (
                    {lastCompleted.durationMinutes !== null &&
                    lastCompleted.durationMinutes !== undefined
                      ? formatDurationMinutes(lastCompleted.durationMinutes)
                      : "—"}
                    )
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {isLoading
                    ? "Loading attendance history..."
                    : "No recent visits recorded yet."}
                </p>
              )}
            </div>

            <Button
              type="button"
              size="lg"
              disabled={isMutating}
              variant={isInside ? "destructive" : "default"}
              onClick={() => setConfirmOpen(true)}
              className="h-12 gap-2 px-7 text-sm font-semibold"
            >
              {isInside ? (
                <>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Check Out Now
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Check In Now
                </>
              )}
            </Button>
          </div>

          {summaryError ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Unable to load attendance history right now.</span>
            </div>
          ) : null}

          <DataTable
            data={sessions}
            columns={columns}
            keyExtractor={(row) => row.id}
            emptyTitle="No attendance history"
            emptyDescription="Your check-in records will appear here."
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={isInside ? "Confirm Check-Out?" : "Confirm Gym Check-In?"}
        description={
          isInside
            ? `This will close your active session for ${dashboard?.member.fullName ?? "your account"} and record your visit duration.`
            : `This will start an active attendance session for ${dashboard?.member.fullName ?? "your account"}.`
        }
        confirmLabel={isInside ? "Confirm Check-Out" : "Confirm Check-In"}
        variant={isInside ? "destructive" : "default"}
        onConfirm={handleConfirmAction}
      />
    </section>
  );
}
