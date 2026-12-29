"use client";

import * as React from "react";
import { Activity, Clock, Loader2, TrendingUp, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAttendanceAnalyticsQuery } from "@/features/operations/operations.queries";

export function CrowdAnalyticsSection() {
  const [range, setRange] = React.useState<"today" | "yesterday" | "7d" | "30d">(
    "today"
  );
  const { data, isLoading } = useAttendanceAnalyticsQuery(range, true);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Gym Crowd &amp; Attendance</CardTitle>
          <CardDescription>
            Hourly average simultaneous occupancy calculated from overlapping
            check-in and check-out intervals
          </CardDescription>
        </div>

        <select
          aria-label="Crowd analytics date filter"
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          value={range}
          onChange={(e) =>
            setRange(e.target.value as "today" | "yesterday" | "7d" | "30d")
          }
        >
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Today&apos;s Total Check-Ins</span>
              <Activity className="h-3.5 w-3.5 text-orange-500" />
            </div>
            <p className="mt-1 font-heading text-xl font-bold">
              {data?.todaysTotalCheckIns ?? 0}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Current People Inside</span>
              <Users className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <p className="mt-1 font-heading text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {data?.currentPeopleInside ?? 0}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Peak Occupancy</span>
              <TrendingUp className="h-3.5 w-3.5 text-orange-500" />
            </div>
            <p className="mt-1 font-heading text-xl font-bold">
              {data?.peakOccupancy ?? 0}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Busiest Hour</span>
              <Clock className="h-3.5 w-3.5 text-sky-500" />
            </div>
            <p className="mt-1 font-heading text-lg font-bold">
              {data?.busiestHour ?? "—"}
            </p>
          </div>

          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground">Average Occupancy</p>
            <p className="mt-1 font-heading text-xl font-bold">
              {data?.averageOccupancy ?? 0}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Loading hourly occupancy...
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data?.hourly ?? []}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 10 }}
                  interval={2}
                />
                <YAxis allowDecimals tick={{ fontSize: 10 }} />
                <Tooltip
                  formatter={(value) => [
                    `${Number(value ?? 0)} members`,
                    "Avg Occupancy",
                  ]}
                  labelFormatter={(label) => `Hour: ${String(label)}`}
                />
                <Bar
                  dataKey="averageOccupancy"
                  fill="#f97316"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
