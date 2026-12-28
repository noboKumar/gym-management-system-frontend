"use client";

import * as React from "react";
import {
  computeElapsedMinutes,
  formatDurationMinutes,
} from "@/lib/attendance-utils";

// Shared 15-second tick store so all live timers derive elapsed time from checkInAt
// without synchronous setState in useEffect.
let currentTick = 0;
const listeners = new Set<() => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;

function subscribeToClock(callback: () => void): () => void {
  listeners.add(callback);
  if (listeners.size === 1 && intervalId === null) {
    intervalId = setInterval(() => {
      currentTick = Date.now();
      for (const listener of listeners) {
        listener();
      }
    }, 15_000);
  }
  return () => {
    listeners.delete(callback);
    if (listeners.size === 0 && intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientClockSnapshot(): number {
  if (currentTick === 0) {
    currentTick = Date.now();
  }
  return currentTick;
}

function getServerClockSnapshot(): number {
  return 0;
}

interface LiveVisitTimerProps {
  checkInAt: string;
}

export function LiveVisitTimer({ checkInAt }: LiveVisitTimerProps) {
  const nowMs = React.useSyncExternalStore(
    subscribeToClock,
    getClientClockSnapshot,
    getServerClockSnapshot
  );

  if (nowMs === 0) {
    return <span className="font-mono tabular-nums">--</span>;
  }

  const elapsed = computeElapsedMinutes(checkInAt, nowMs);
  return (
    <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
      {formatDurationMinutes(elapsed)}
    </span>
  );
}
