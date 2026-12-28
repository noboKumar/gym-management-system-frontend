"use client";

import * as React from "react";
import { Calendar, Clock, MapPin } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  MOCK_TRAINER_SESSIONS,
  type TrainingSession,
} from "@/mocks/trainer-portal";

type SessionBucket = TrainingSession["bucket"];

const TAB_LABELS: Record<SessionBucket, string> = {
  today: "Today's Sessions",
  upcoming: "Upcoming",
  completed: "Completed",
};

export function TrainerScheduleSection() {
  const [activeTab, setActiveTab] = React.useState<SessionBucket>("today");

  const filteredSessions = React.useMemo(
    () => MOCK_TRAINER_SESSIONS.filter((s) => s.bucket === activeTab),
    [activeTab]
  );

  return (
    <Card id="schedule">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Training Schedule</CardTitle>
          <CardDescription>
            View today&apos;s, upcoming, and recently completed coaching sessions
          </CardDescription>
        </div>

        <div
          role="tablist"
          aria-label="Session schedule filter"
          className="inline-flex rounded-md border border-border bg-muted/50 p-0.5"
        >
          {(Object.keys(TAB_LABELS) as SessionBucket[]).map((bucket) => (
            <button
              key={bucket}
              type="button"
              role="tab"
              aria-selected={activeTab === bucket}
              onClick={() => setActiveTab(bucket)}
              className={cn(
                "rounded-sm px-2.5 py-1 text-xs font-medium transition-colors",
                activeTab === bucket
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {TAB_LABELS[bucket]}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {filteredSessions.map((session) => (
          <div
            key={session.id}
            className="flex flex-col justify-between gap-2 rounded-md border border-border bg-background/60 p-3.5 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                {session.memberName}
              </p>
              <p className="text-xs text-muted-foreground">{session.focus}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {session.dateLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {session.timeSlot}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {session.location}
              </span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
