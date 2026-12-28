"use client";

import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  formatDhakaDate,
  formatDhakaTime,
  formatDurationMinutes,
} from "@/lib/attendance-utils";
import { ROUTES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";
import type { AttendanceSession } from "@/types/attendance";
import { LiveVisitTimer } from "./LiveVisitTimer";
import { MonthlyAttendanceCalendar } from "./MonthlyAttendanceCalendar";

interface MemberAttendanceDrawerProps {
  memberId: string | null;
  sessions: AttendanceSession[];
  onClose: () => void;
}

export function MemberAttendanceDrawer({
  memberId,
  sessions,
  onClose,
}: MemberAttendanceDrawerProps) {
  if (!memberId) return null;

  const member = MOCK_BD_MEMBERS.find((m) => m.memberId === memberId);
  const memberSessions = sessions.filter(
    (s) => s.memberId === memberId && s.status !== "REJECTED"
  );

  const activeSession = memberSessions.find((s) => s.status === "INSIDE_GYM");
  const completedSessions = memberSessions.filter(
    (s) => s.status === "CHECKED_OUT" && s.durationMinutes !== undefined
  );

  const totalMinutesThisMonth = completedSessions.reduce(
    (sum, s) => sum + (s.durationMinutes ?? 0),
    0
  );
  const avgMinutes =
    completedSessions.length > 0
      ? Math.round(totalMinutesThisMonth / completedSessions.length)
      : 0;
  const lastVisit = memberSessions[0];

  const displayName = member?.name ?? lastVisit?.memberName ?? memberId;
  const displayPhone = member?.phone ?? lastVisit?.phone ?? "—";
  const displayInitials = member?.photoInitials ?? lastVisit?.memberInitials ?? "IH";
  const displayPhoto = member?.photoUrl ?? lastVisit?.memberPhoto;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Attendance details for ${displayName}`}
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-card p-5 text-card-foreground shadow-2xl animate-in slide-in-from-right duration-200"
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-bold">
              {displayPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={displayPhoto}
                  alt={displayName}
                  className="h-full w-full object-cover grayscale"
                />
              ) : (
                displayInitials
              )}
            </span>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                {displayName}
              </h3>
              <p className="font-mono text-xs text-muted-foreground">
                {memberId} · {displayPhone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member details"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-5">
          {/* Active session banner */}
          {activeSession ? (
            <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <div>
                <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                  INSIDE GYM · Checked in {formatDhakaTime(activeSession.checkInAt)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Live elapsed timer (Asia/Dhaka)
                </p>
              </div>
              <LiveVisitTimer checkInAt={activeSession.checkInAt} />
            </div>
          ) : null}

          {/* Membership summary */}
          {member ? (
            <div className="space-y-2 rounded-lg border border-border p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Package</span>
                <span className="font-semibold text-foreground">
                  {member.packageName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={member.membershipStatus} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Start / Expiry</span>
                <span className="tabular-nums text-foreground">
                  {formatDate(member.joiningDate)} →{" "}
                  {formatDate(member.validUntil)}
                </span>
              </div>
            </div>
          ) : null}

          {/* Monthly Visit Metrics */}
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-md border border-border p-3">
              <p className="text-muted-foreground">Visits This Month</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {memberSessions.length}
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-muted-foreground">Time Spent (Month)</p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {formatDurationMinutes(totalMinutesThisMonth)}
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-muted-foreground">Avg Visit Duration</p>
              <p className="mt-1 font-semibold tabular-nums text-foreground">
                {avgMinutes > 0 ? formatDurationMinutes(avgMinutes) : "—"}
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-muted-foreground">Last Visit</p>
              <p className="mt-1 font-semibold text-foreground">
                {lastVisit ? formatDhakaDate(lastVisit.checkInAt) : "—"}
              </p>
            </div>
          </div>

          {/* Compact Monthly Attendance Calendar */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Monthly Attendance Calendar
            </p>
            <MonthlyAttendanceCalendar sessions={memberSessions} />
          </div>
        </div>

        {/* Footer link to complete profile */}
        <div className="mt-5 border-t border-border pt-4">
          <Button asChild variant="outline" size="sm" className="w-full gap-1.5">
            <Link href={ROUTES.admin.members}>
              View Complete Member Directory
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </aside>
    </div>
  );
}
