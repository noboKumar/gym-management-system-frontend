"use client";

import * as React from "react";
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
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useAttendanceStore, type ScanResult } from "@/hooks/use-attendance-store";
import {
  formatDhakaDate,
  formatDhakaTime,
  formatDurationMinutes,
} from "@/lib/attendance-utils";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";
import type { AttendanceSession } from "@/types/attendance";

export function AttendanceCheckInSection() {
  const { getEffectiveUserForRole } = useAuth();
  const activeUser = getEffectiveUserForRole("MEMBER");

  const sessions = useAttendanceStore((s) => s.sessions);
  const processAttendanceAction = useAttendanceStore(
    (s) => s.processAttendanceAction
  );

  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [feedback, setFeedback] = React.useState<ScanResult | null>(null);

  // Strictly resolve authenticated member record
  const memberRecord = React.useMemo(
    () =>
      MOCK_BD_MEMBERS.find(
        (m) => m.memberId === activeUser.id || m.id === activeUser.id
      ) ?? MOCK_BD_MEMBERS[0],
    [activeUser.id]
  );

  const memberSessions = React.useMemo(
    () =>
      sessions
        .filter(
          (s) =>
            s.memberId === memberRecord.memberId && s.status !== "REJECTED"
        )
        .sort(
          (a, b) =>
            new Date(b.checkInAt).getTime() - new Date(a.checkInAt).getTime()
        ),
    [sessions, memberRecord.memberId]
  );

  const activeSession = memberSessions.find((s) => s.status === "INSIDE_GYM");
  const lastCompleted = memberSessions.find(
    (s) => s.status === "CHECKED_OUT"
  );
  const isInside = activeSession !== undefined;

  const handleConfirmAction = () => {
    const result = processAttendanceAction({
      member: memberRecord,
      method: "SELF_SERVICE",
    });
    setFeedback(result);
    setConfirmOpen(false);
  };

  const columns: DataTableColumn<AttendanceSession>[] = [
    {
      id: "date",
      header: "Date",
      cell: (row) => (
        <span className="text-xs font-medium tabular-nums text-foreground">
          {formatDhakaDate(row.checkInAt)}
        </span>
      ),
    },
    {
      id: "times",
      header: "In / Out",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatDhakaTime(row.checkInAt)}
          {row.checkOutAt ? ` – ${formatDhakaTime(row.checkOutAt)}` : " – Now"}
        </span>
      ),
    },
    {
      id: "duration",
      header: "Duration",
      cell: (row) =>
        row.status === "INSIDE_GYM" ? (
          <LiveVisitTimer checkInAt={row.checkInAt} />
        ) : row.durationMinutes !== undefined ? (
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
      cell: (row) => (
        <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
          {row.checkInMethod.replace("_", " ")}
          {row.checkOutMethod && row.checkOutMethod !== row.checkInMethod
            ? ` → ${row.checkOutMethod.replace("_", " ")}`
            : ""}
        </span>
      ),
    },
  ];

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

          {/* Prominent Self Check-In / Check-Out Action Box */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/60 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              {isInside && activeSession ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    Checked in at{" "}
                    <strong className="text-foreground">
                      {formatDhakaTime(activeSession.checkInAt)}
                    </strong>{" "}
                    ({activeSession.checkInMethod.replace("_", " ")})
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
                    {lastCompleted.durationMinutes !== undefined
                      ? formatDurationMinutes(lastCompleted.durationMinutes)
                      : "—"}
                    )
                  </p>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No recent visits recorded yet.
                </p>
              )}
            </div>

            <Button
              type="button"
              size="lg"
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

          <DataTable
            data={memberSessions}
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
            ? `This will close your active session for ${memberRecord.name} (${memberRecord.memberId}) and record your final visit duration.`
            : `This will start an active attendance session for ${memberRecord.name} (${memberRecord.memberId}).`
        }
        confirmLabel={isInside ? "Confirm Check-Out" : "Confirm Check-In"}
        variant={isInside ? "destructive" : "default"}
        onConfirm={handleConfirmAction}
      />
    </section>
  );
}
