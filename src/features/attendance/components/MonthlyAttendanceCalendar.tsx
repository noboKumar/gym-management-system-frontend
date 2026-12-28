"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import {
  formatDhakaTime,
  formatDurationMinutes,
  getDhakaDateKey,
} from "@/lib/attendance-utils";
import { cn } from "@/lib/utils";
import type { AttendanceSession } from "@/types/attendance";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

interface MonthlyAttendanceCalendarProps {
  sessions: AttendanceSession[];
  defaultYear?: number;
  defaultMonthIndex?: number; // 0-indexed (11 = December)
}

export function MonthlyAttendanceCalendar({
  sessions,
  defaultYear = 2026,
  defaultMonthIndex = 11,
}: MonthlyAttendanceCalendarProps) {
  const [year, setYear] = React.useState(defaultYear);
  const [monthIndex, setMonthIndex] = React.useState(defaultMonthIndex);
  const [selectedDateKey, setSelectedDateKey] = React.useState<string>("2026-12-28");

  const todayKey = "2026-12-28";

  // Group valid (non-rejected) sessions by Asia/Dhaka date key
  const sessionsByDate = React.useMemo(() => {
    const map = new Map<string, AttendanceSession[]>();
    for (const session of sessions) {
      if (session.status === "REJECTED") continue;
      const key = getDhakaDateKey(session.checkInAt);
      const list = map.get(key) ?? [];
      list.push(session);
      map.set(key, list);
    }
    return map;
  }, [sessions]);

  const firstDayOfMonth = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const handlePrevMonth = () => {
    if (monthIndex === 0) {
      setMonthIndex(11);
      setYear((y) => y - 1);
    } else {
      setMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthIndex === 11) {
      setMonthIndex(0);
      setYear((y) => y + 1);
    } else {
      setMonthIndex((m) => m + 1);
    }
  };

  const selectedDaySessions = sessionsByDate.get(selectedDateKey) ?? [];
  const selectedDayTotalMinutes = selectedDaySessions.reduce(
    (sum, s) => sum + (s.durationMinutes ?? 0),
    0
  );

  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-3.5">
      {/* Month Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-foreground">
          {MONTH_NAMES[monthIndex]} {year}
        </h4>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-6 w-6 items-center justify-center rounded border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-6 w-6 items-center justify-center rounded border border-border text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="py-1 text-[10px] font-medium text-muted-foreground"
          >
            {day}
          </span>
        ))}

        {/* Leading empty cells */}
        {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
          <span key={`empty-${idx}`} />
        ))}

        {/* Calendar Days */}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const dayNum = idx + 1;
          const dateKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
          const daySessions = sessionsByDate.get(dateKey);
          const hasVisit = daySessions !== undefined && daySessions.length > 0;
          const isToday = dateKey === todayKey;
          const isSelected = dateKey === selectedDateKey;

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDateKey(dateKey)}
              aria-label={`${dateKey}${hasVisit ? `, ${daySessions.length} visit(s)` : ""}`}
              className={cn(
                "relative flex h-8 flex-col items-center justify-center rounded-md text-xs tabular-nums transition-colors",
                isSelected
                  ? "bg-primary font-semibold text-primary-foreground"
                  : isToday
                    ? "border border-orange-500/70 font-semibold text-foreground"
                    : "text-foreground hover:bg-muted"
              )}
            >
              <span>{dayNum}</span>
              {hasVisit ? (
                <span
                  className={cn(
                    "mt-0.5 h-1 w-1 rounded-full",
                    isSelected ? "bg-orange-400" : "bg-orange-500"
                  )}
                  aria-hidden="true"
                />
              ) : (
                <span className="mt-0.5 h-1 w-1" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Date Session Breakdown */}
      <div className="space-y-2 border-t border-border pt-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-foreground">
            {selectedDateKey}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {selectedDaySessions.length}{" "}
            {selectedDaySessions.length === 1 ? "visit" : "visits"}
            {selectedDayTotalMinutes > 0
              ? ` · Total ${formatDurationMinutes(selectedDayTotalMinutes)}`
              : ""}
          </span>
        </div>

        {selectedDaySessions.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">
            No gym visits recorded on this date.
          </p>
        ) : (
          <div className="space-y-1.5">
            {selectedDaySessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded border border-border bg-background/60 px-2.5 py-1.5 text-[11px]"
              >
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  {formatDhakaTime(s.checkInAt)} –{" "}
                  {s.checkOutAt ? formatDhakaTime(s.checkOutAt) : "Inside Gym"}
                </span>
                <span className="font-mono text-muted-foreground">
                  {s.durationMinutes !== undefined
                    ? formatDurationMinutes(s.durationMinutes)
                    : "Active"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
