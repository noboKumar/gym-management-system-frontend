"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { DietPlanBuilder } from "@/features/pt/components/DietPlanBuilder";
import { ProgressAndFeedbackPanel } from "@/features/pt/components/ProgressAndFeedbackPanel";
import { WorkoutRoutineBuilder } from "@/features/pt/components/WorkoutRoutineBuilder";
import { usePTStore } from "@/hooks/use-pt-store";
import { ROUTES } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";
import { MOCK_PT_TRAINERS } from "@/mocks/pt-data";

type WorkspaceTab =
  | "overview"
  | "workout"
  | "diet"
  | "schedule"
  | "progress"
  | "history";

export default function TrainerMemberCoachingWorkspacePage() {
  const params = useParams<{ memberId: string }>();
  const memberId = params?.memberId ?? "";
  const { getEffectiveUserForRole } = useAuth();
  const trainer = getEffectiveUserForRole("TRAINER");

  const enrollments = usePTStore((s) => s.enrollments);
  const workoutPlans = usePTStore((s) => s.workoutPlans);
  const dietPlans = usePTStore((s) => s.dietPlans);
  const workoutLogs = usePTStore((s) => s.workoutLogs);

  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>("overview");

  const enrollment = enrollments.find((e) => e.memberId === memberId);
  const trainerProfile =
    MOCK_PT_TRAINERS.find((t) => t.id === trainer.id) ?? MOCK_PT_TRAINERS[0];

  // Permission check: trainer can only access assigned members
  if (!enrollment || enrollment.assignedTrainerId !== trainer.id) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm" className="gap-1.5">
          <Link href={ROUTES.trainer.myMembers}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My PT Members
          </Link>
        </Button>
        <Card className="max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="h-5 w-5" />
              <CardTitle>Access Restricted</CardTitle>
            </div>
            <CardDescription>
              You can only view and manage Personal Training members assigned to
              your coaching account.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const publishedWorkout = workoutPlans.find(
    (w) => w.memberId === memberId && w.status === "published"
  );
  const publishedDiet = dietPlans.find(
    (d) => d.memberId === memberId && d.status === "published"
  );
  const memberLogs = workoutLogs.filter((l) => l.memberId === memberId);

  return (
    <div className="space-y-6">
      <div className="space-y-2 print:hidden">
        <Button asChild variant="ghost" size="sm" className="gap-1.5 px-0">
          <Link href={ROUTES.trainer.myMembers}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My PT Members
          </Link>
        </Button>
        <PageHeader
          title={enrollment.memberName}
          description={`${enrollment.memberId} · ${enrollment.packageName} · ${enrollment.coachingSchedule}`}
          actions={
            <Badge
              variant={enrollment.ptStatus === "active" ? "success" : "warning"}
            >
              {enrollment.ptStatus.toUpperCase()}
            </Badge>
          }
        />
      </div>

      {/* 6-Tab Coaching Workspace */}
      <div
        role="tablist"
        aria-label="Member coaching workspace tabs"
        className="flex flex-wrap gap-2 border-b border-border pb-3 print:hidden"
      >
        {[
          { key: "overview" as const, label: "Overview" },
          { key: "workout" as const, label: "Workout Plan" },
          { key: "diet" as const, label: "Diet Plan" },
          { key: "schedule" as const, label: "Training Schedule" },
          { key: "progress" as const, label: "Progress & Measurements" },
          { key: "history" as const, label: "Coaching History" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
              activeTab === tab.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>PT Package &amp; Coaching Overview</CardTitle>
              <CardDescription>
                Active coaching scope and schedule details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-border py-2">
                <span className="text-muted-foreground">Package</span>
                <span className="font-semibold text-foreground">
                  {enrollment.packageName}
                </span>
              </div>
              <div className="flex justify-between border-b border-border py-2">
                <span className="text-muted-foreground">Start / Expiry</span>
                <span className="text-foreground">
                  {formatDate(enrollment.startDate)} →{" "}
                  {formatDate(enrollment.expiryDate)}
                </span>
              </div>
              <div className="flex justify-between border-b border-border py-2">
                <span className="text-muted-foreground">Frequency</span>
                <span className="text-foreground">
                  {enrollment.sessionsPerWeek} sessions / week (
                  {enrollment.completedSessions}/{enrollment.totalSessions}{" "}
                  completed)
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Progress Status</span>
                <span className="font-semibold text-foreground">
                  {enrollment.progressStatus}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Active Plans &amp; Trainer Notes</CardTitle>
              <CardDescription>
                Quick jump into Workout or Diet builders
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-2">
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Published Workout:</strong>{" "}
                  {publishedWorkout
                    ? `${publishedWorkout.title} (${publishedWorkout.version})`
                    : "None published yet"}
                </p>
                <p className="text-muted-foreground">
                  <strong className="text-foreground">Published Diet:</strong>{" "}
                  {publishedDiet
                    ? `${publishedDiet.title} (${publishedDiet.version})`
                    : "None published yet"}
                </p>
                {enrollment.trainerNotes ? (
                  <p className="rounded-md bg-muted/40 p-3 text-muted-foreground">
                    {enrollment.trainerNotes}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setActiveTab("workout")}
                >
                  Open Workout Builder
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveTab("diet")}
                >
                  Open Diet Builder
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {activeTab === "workout" ? (
        <WorkoutRoutineBuilder
          enrollment={enrollment}
          trainerId={trainerProfile.id}
          trainerName={trainerProfile.name}
          trainerSpecialty={trainerProfile.specialty}
          trainerPhoto={trainerProfile.photo}
        />
      ) : null}

      {activeTab === "diet" ? (
        <DietPlanBuilder
          enrollment={enrollment}
          trainerId={trainerProfile.id}
          trainerName={trainerProfile.name}
          trainerSpecialty={trainerProfile.specialty}
          trainerPhoto={trainerProfile.photo}
        />
      ) : null}

      {activeTab === "schedule" ? (
        <Card>
          <CardHeader>
            <CardTitle>Training Schedule</CardTitle>
            <CardDescription>
              Recurring PT sessions for {enrollment.memberName}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center gap-2 rounded-md border border-border p-3.5">
              <Calendar className="h-4 w-4 text-orange-500" />
              <span className="font-semibold text-foreground">
                {enrollment.coachingSchedule}
              </span>
            </div>
            <p className="text-muted-foreground">
              Completed {enrollment.completedSessions} of{" "}
              {enrollment.totalSessions} total sessions.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {activeTab === "progress" ? (
        <ProgressAndFeedbackPanel
          memberId={enrollment.memberId}
          authorRole="TRAINER"
          authorName={trainerProfile.name}
          canRecordMeasurements
        />
      ) : null}

      {activeTab === "history" ? (
        <Card>
          <CardHeader>
            <CardTitle>Coaching History &amp; Member Workout Logs</CardTitle>
            <CardDescription>
              Logged exercise completions and administrative audit trail
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            {memberLogs.length === 0 ? (
              <p className="text-muted-foreground">
                No completed exercise logs recorded yet.
              </p>
            ) : (
              memberLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded border border-border px-3 py-2"
                >
                  <div>
                    <p className="font-semibold text-foreground">
                      {log.exerciseName}
                    </p>
                    <p className="text-muted-foreground">
                      {log.actualWeight} · Reps: {log.actualReps}
                      {log.notes ? ` · ${log.notes}` : ""}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {log.completedAt.slice(0, 10)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
