"use client";

import * as React from "react";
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
import type { AttendanceDataPoint } from "@/types/dashboard";

interface AttendanceChartProps {
  data: AttendanceDataPoint[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: AttendanceDataPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;

  return (
    <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      <p className="text-muted-foreground">
        Check-ins:{" "}
        <span className="font-medium tabular-nums text-foreground">
          {item?.checkIns ?? 0}
        </span>
      </p>
      <p className="text-muted-foreground">
        Daily capacity:{" "}
        <span className="font-medium tabular-nums text-foreground">
          {item?.capacity ?? 0}
        </span>
      </p>
    </div>
  );
}

const emptySubscribe = () => () => {};

export function AttendanceChart({ data }: AttendanceChartProps) {
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <Card className="lg:col-span-3">
      <CardHeader>
        <CardTitle>Attendance Trends</CardTitle>
        <CardDescription className="mt-1">
          Daily member check-ins across the current week
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-[260px] w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={data}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                  content={<CustomTooltip />}
                />
                <Bar
                  dataKey="checkIns"
                  name="Check-ins"
                  fill="var(--chart-1)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full animate-pulse rounded-md bg-muted/40" />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
