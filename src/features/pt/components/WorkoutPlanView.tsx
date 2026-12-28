"use client";

import * as React from "react";
import { CheckCircle2, Clock, Dumbbell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { WorkoutExercise, WorkoutPlanVersion } from "@/types/pt";

interface WorkoutPlanViewProps {
  plan: WorkoutPlanVersion;
  completedExerciseIds?: Set<string>;
  onMarkExerciseComplete?: (dayId: string, exercise: WorkoutExercise) => void;
}

export function WorkoutPlanView({
  plan,
  completedExerciseIds,
  onMarkExerciseComplete,
}: WorkoutPlanViewProps) {
  return (
    <div className="space-y-5">
      {/* Plan Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-foreground">
              {plan.title}
            </h3>
            <Badge variant="outline" className="font-mono text-[11px]">
              {plan.version}
            </Badge>
            <Badge
              variant={plan.status === "published" ? "success" : "warning"}
            >
              {plan.status.toUpperCase()}
            </Badge>
            <Badge variant="secondary" className="text-[10px] uppercase">
              {plan.language === "bn"
                ? "বাংলা"
                : plan.language === "mixed"
                  ? "Bangla + English"
                  : "English"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Effective: {formatDate(plan.startDate)} →{" "}
            {formatDate(plan.endDate)} · Coach: {plan.trainerName}
          </p>
        </div>

        {plan.trainerNotes ? (
          <p className="w-full border-t border-border pt-2.5 text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Trainer Notes:</strong>{" "}
            {plan.trainerNotes}
          </p>
        ) : null}
      </div>

      {/* Day-by-Day Structured Routine */}
      <div className="space-y-4">
        {plan.days.map((day) => (
          <Card key={day.id}>
            <CardHeader className="border-b border-border pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-500/15 text-orange-500">
                    <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <CardTitle className="text-sm">{day.dayName}</CardTitle>
                    <p className="text-xs text-muted-foreground">{day.focus}</p>
                  </div>
                </div>
                {day.isRestDay ? (
                  <Badge variant="secondary">Rest / Recovery</Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {day.exercises.length} exercises
                  </span>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-3 pt-4">
              {day.warmup ? (
                <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                  <strong className="text-foreground">Warm-Up / Recovery:</strong>{" "}
                  {day.warmup}
                </p>
              ) : null}

              {!day.isRestDay && day.exercises.length > 0 ? (
                <>
                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto rounded-md border border-border md:block">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 font-medium">Exercise</th>
                          <th className="px-3 py-2 font-medium">Sets</th>
                          <th className="px-3 py-2 font-medium">Reps</th>
                          <th className="px-3 py-2 font-medium">Target</th>
                          <th className="px-3 py-2 font-medium">Rest</th>
                          {onMarkExerciseComplete ? (
                            <th className="px-3 py-2 text-right font-medium">
                              Log
                            </th>
                          ) : null}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {day.exercises.map((ex) => {
                          const isDone = completedExerciseIds?.has(ex.id);
                          return (
                            <tr key={ex.id} className="align-top">
                              <td className="px-3 py-2.5">
                                <p className="font-semibold text-foreground">
                                  {ex.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {ex.muscleGroup} · {ex.category}
                                  {ex.tempo ? ` · Tempo ${ex.tempo}` : ""}
                                </p>
                                {ex.instructions ? (
                                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                    {ex.instructions}
                                  </p>
                                ) : null}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {ex.sets}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {ex.repsOrDuration}
                              </td>
                              <td className="px-3 py-2.5 font-mono tabular-nums">
                                {ex.targetWeight}
                              </td>
                              <td className="px-3 py-2.5 text-muted-foreground">
                                {ex.restSeconds}
                              </td>
                              {onMarkExerciseComplete ? (
                                <td className="px-3 py-2.5 text-right">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={isDone ? "secondary" : "outline"}
                                    onClick={() =>
                                      onMarkExerciseComplete(day.id, ex)
                                    }
                                    className="h-7 gap-1 px-2 text-[11px]"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    {isDone ? "Logged" : "Complete"}
                                  </Button>
                                </td>
                              ) : null}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile responsive exercise cards */}
                  <div className="space-y-2.5 md:hidden">
                    {day.exercises.map((ex) => {
                      const isDone = completedExerciseIds?.has(ex.id);
                      return (
                        <div
                          key={ex.id}
                          className="space-y-2 rounded-lg border border-border p-3 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-foreground">
                                {ex.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {ex.muscleGroup} · {ex.category}
                              </p>
                            </div>
                            {onMarkExerciseComplete ? (
                              <Button
                                type="button"
                                size="sm"
                                variant={isDone ? "secondary" : "outline"}
                                onClick={() =>
                                  onMarkExerciseComplete(day.id, ex)
                                }
                                className="h-7 px-2 text-[11px]"
                              >
                                {isDone ? "Logged" : "Complete"}
                              </Button>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap gap-3 font-mono text-[11px] text-foreground">
                            <span>Sets: {ex.sets}</span>
                            <span>Reps: {ex.repsOrDuration}</span>
                            <span>Load: {ex.targetWeight}</span>
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {ex.restSeconds}
                            </span>
                          </div>

                          {ex.instructions ? (
                            <p className="text-[11px] leading-relaxed text-muted-foreground">
                              {ex.instructions}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : null}

              {day.cooldown ? (
                <p className="rounded-md bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                  <strong className="text-foreground">Cool-Down:</strong>{" "}
                  {day.cooldown}
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
