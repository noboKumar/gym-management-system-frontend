"use client";

import * as React from "react";
import { CheckCircle2, ClipboardCheck } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import {
  MOCK_MEMBER_ATTENDANCE_HISTORY,
  type AttendanceRecord,
} from "@/mocks/attendance";

const columns: DataTableColumn<AttendanceRecord>[] = [
  {
    id: "date",
    header: "Date",
    cell: (row) => (
      <span className="text-xs font-medium tabular-nums text-foreground">
        {formatDate(row.date)}
      </span>
    ),
  },
  {
    id: "time",
    header: "Check-In",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {row.checkInTime}
      </span>
    ),
  },
  {
    id: "zone",
    header: "Zone",
    cell: (row) => (
      <span className="text-xs text-muted-foreground">{row.zone}</span>
    ),
  },
  {
    id: "duration",
    header: "Duration",
    cell: (row) => (
      <span className="text-xs tabular-nums text-muted-foreground">
        {row.durationMinutes} min
      </span>
    ),
  },
  {
    id: "source",
    header: "Source",
    headerClassName: "text-right",
    cellClassName: "text-right",
    cell: (row) => (
      <span className="rounded bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
        {row.source}
      </span>
    ),
  },
];

export function AttendanceCheckInSection() {
  const [history, setHistory] = React.useState<AttendanceRecord[]>(
    MOCK_MEMBER_ATTENDANCE_HISTORY
  );
  const [checkedInToday, setCheckedInToday] = React.useState(false);

  const handleDemoCheckIn = () => {
    const newRecord: AttendanceRecord = {
      id: `att_demo_${history.length + 10}`,
      date: "2026-12-28",
      checkInTime: "Just now",
      zone: "Strength Floor",
      durationMinutes: 60,
      source: "Demo Check-In",
    };
    setHistory((prev) => [newRecord, ...prev]);
    setCheckedInToday(true);
  };

  return (
    <section id="attendance" className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>Attendance & Check-In</CardTitle>
              <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                Frontend Demo Only
              </span>
            </div>
            <CardDescription className="mt-1">
              Manual check-in is a frontend demo interaction until backend QR /
              kiosk verification is implemented.
            </CardDescription>
          </div>

          <Button
            type="button"
            onClick={handleDemoCheckIn}
            disabled={checkedInToday}
            size="sm"
          >
            {checkedInToday ? (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Checked In (Demo)
              </>
            ) : (
              <>
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Manual Check-In (Demo)
              </>
            )}
          </Button>
        </CardHeader>

        <CardContent>
          <DataTable
            data={history}
            columns={columns}
            keyExtractor={(row) => row.id}
            emptyTitle="No attendance history"
            emptyDescription="Your check-in records will appear here."
          />
        </CardContent>
      </Card>
    </section>
  );
}
