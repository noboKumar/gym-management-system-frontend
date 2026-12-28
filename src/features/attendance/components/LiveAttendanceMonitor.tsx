"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Calendar,
  Clock,
  LogIn,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAttendanceStore } from "@/hooks/use-attendance-store";
import {
  formatDhakaTime,
  formatDurationMinutes,
  getDhakaDateKey,
} from "@/lib/attendance-utils";
import { ROUTES } from "@/lib/constants";
import { LiveVisitTimer } from "./LiveVisitTimer";
import { MemberAttendanceDrawer } from "./MemberAttendanceDrawer";

export function LiveAttendanceMonitor() {
  const sessions = useAttendanceStore((state) => state.sessions);
  const [selectedMemberId, setSelectedMemberId] = React.useState<string | null>(
    null
  );

  const sortedSessions = React.useMemo(() => {
    return [...sessions]
      .filter((s) => s.status !== "REJECTED")
      .sort(
        (a, b) =>
          new Date(b.checkInAt).getTime() - new Date(a.checkInAt).getTime()
      );
  }, [sessions]);

  const stats = React.useMemo(() => {
    const todayKey = "2026-12-28";
    const monthPrefix = "2026-12";

    const insideCount = sortedSessions.filter(
      (s) => s.status === "INSIDE_GYM"
    ).length;

    const todaySessions = sortedSessions.filter(
      (s) => getDhakaDateKey(s.checkInAt) === todayKey
    );
    const uniqueToday = new Set(todaySessions.map((s) => s.memberId)).size;

    const monthSessions = sortedSessions.filter((s) =>
      getDhakaDateKey(s.checkInAt).startsWith(monthPrefix)
    );

    const completed = sortedSessions.filter(
      (s) => s.status === "CHECKED_OUT" && s.durationMinutes !== undefined
    );
    const avgDuration =
      completed.length > 0
        ? Math.round(
            completed.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0) /
              completed.length
          )
        : 0;

    return {
      insideCount,
      totalVisitsToday: todaySessions.length,
      totalVisitsMonth: monthSessions.length,
      avgDuration,
      uniqueToday,
    };
  }, [sortedSessions]);

  return (
    <>
      <section aria-label="Live attendance monitoring" className="space-y-4">
        {/* Compact Attendance Statistics (separate from membership KPIs) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            label="Currently Inside Gym"
            value={String(stats.insideCount)}
            description="Active live sessions"
            icon={Activity}
          />
          <StatCard
            label="Total Visits Today"
            value={String(stats.totalVisitsToday)}
            description="Check-ins (Asia/Dhaka)"
            icon={LogIn}
          />
          <StatCard
            label="Total Visits This Month"
            value={String(stats.totalVisitsMonth)}
            description="December 2026"
            icon={Calendar}
          />
          <StatCard
            label="Avg Visit Duration"
            value={
              stats.avgDuration > 0
                ? formatDurationMinutes(stats.avgDuration)
                : "—"
            }
            description="Completed sessions"
            icon={Clock}
          />
          <StatCard
            label="Members Visited Today"
            value={String(stats.uniqueToday)}
            description="Unique members"
            icon={Users}
          />
        </div>

        {/* Recent Gym Activity / Live Attendance */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Recent Gym Activity &amp; Live Attendance</CardTitle>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  {stats.insideCount} Inside Now
                </span>
              </div>
              <CardDescription className="mt-1">
                Click any member row to view quick profile details and monthly
                attendance calendar.
              </CardDescription>
            </div>

            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <Link href={ROUTES.admin.attendance}>
                QR Check-In &amp; Full History
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="space-y-2.5">
            {sortedSessions.slice(0, 6).map((session) => {
              const isInside = session.status === "INSIDE_GYM";
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setSelectedMemberId(session.memberId)}
                  className="flex w-full flex-col justify-between gap-3 rounded-lg border border-border bg-background/60 p-3.5 text-left transition-colors hover:border-foreground/25 hover:bg-muted/40 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-bold">
                      {session.memberPhoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={session.memberPhoto}
                          alt={session.memberName}
                          className="h-full w-full object-cover grayscale"
                        />
                      ) : (
                        session.memberInitials
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-foreground">
                          {session.memberName}
                        </p>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {session.memberId}
                        </span>
                        <StatusBadge status={session.membershipStatus} />
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {session.packageName} · {session.phone} ·{" "}
                        <span className="font-mono text-[11px]">
                          In: {session.checkInMethod.replace("_", " ")}
                          {session.checkOutMethod
                            ? ` / Out: ${session.checkOutMethod.replace("_", " ")}`
                            : ""}
                        </span>
                        {session.terminalName
                          ? ` · ${session.terminalName}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="tabular-nums text-foreground">
                        In: {formatDhakaTime(session.checkInAt)}
                        {session.checkOutAt
                          ? ` · Out: ${formatDhakaTime(session.checkOutAt)}`
                          : ""}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Duration:{" "}
                        {isInside ? (
                          <LiveVisitTimer checkInAt={session.checkInAt} />
                        ) : session.durationMinutes !== undefined ? (
                          <span className="font-mono font-medium text-foreground">
                            {formatDurationMinutes(session.durationMinutes)}
                          </span>
                        ) : (
                          "—"
                        )}
                      </p>
                    </div>

                    <span
                      className={
                        isInside
                          ? "inline-flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
                          : "inline-flex items-center rounded-md border border-border bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
                      }
                    >
                      {isInside ? (
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      ) : null}
                      {isInside ? "INSIDE GYM" : "CHECKED OUT"}
                    </span>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </section>

      <MemberAttendanceDrawer
        memberId={selectedMemberId}
        sessions={sessions}
        onClose={() => setSelectedMemberId(null)}
      />
    </>
  );
}
