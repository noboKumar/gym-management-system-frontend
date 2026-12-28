"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  GripVertical,
  Plus,
  Printer,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePTStore } from "@/hooks/use-pt-store";
import type {
  PlanLanguage,
  PTEnrollment,
  WorkoutDay,
  WorkoutExercise,
  WorkoutPlanVersion,
} from "@/types/pt";
import { PrintableWorkoutDocument } from "./PrintableWorkoutDocument";
import { WorkoutPlanView } from "./WorkoutPlanView";

interface WorkoutRoutineBuilderProps {
  enrollment: PTEnrollment;
  trainerId: string;
  trainerName: string;
  trainerSpecialty: string;
  trainerPhoto?: string;
}

export function WorkoutRoutineBuilder({
  enrollment,
  trainerId,
  trainerName,
  trainerSpecialty,
  trainerPhoto,
}: WorkoutRoutineBuilderProps) {
  const workoutPlans = usePTStore((s) => s.workoutPlans);
  const saveWorkoutPlan = usePTStore((s) => s.saveWorkoutPlan);

  const memberPlans = React.useMemo(
    () => workoutPlans.filter((p) => p.memberId === enrollment.memberId),
    [workoutPlans, enrollment.memberId]
  );

  const initialPlan: WorkoutPlanVersion = React.useMemo(() => {
    const active =
      memberPlans.find((p) => p.status === "draft") ??
      memberPlans.find((p) => p.status === "published") ??
      memberPlans[0];

    if (active) return active;

    return {
      id: `wp_draft_${enrollment.memberId}`,
      memberId: enrollment.memberId,
      trainerId,
      trainerName,
      trainerSpecialty,
      trainerPhoto,
      title: `${enrollment.memberName} — Custom Strength Routine`,
      version: "v1.0",
      language: "mixed",
      status: "draft",
      startDate: enrollment.startDate,
      endDate: enrollment.expiryDate,
      trainerNotes: "",
      days: [
        {
          id: "day_1",
          dayName: "Monday (সোমবার)",
          focus: "Chest + Triceps",
          isRestDay: false,
          warmup: "5 min incline walk + shoulder mobility",
          exercises: [],
        },
      ],
    };
  }, [enrollment, memberPlans, trainerId, trainerName, trainerPhoto, trainerSpecialty]);

  const [draft, setDraft] = React.useState<WorkoutPlanVersion>(initialPlan);
  const [previewMode, setPreviewMode] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [dragInfo, setDragInfo] = React.useState<{
    dayId: string;
    index: number;
  } | null>(null);

  const updateDay = (dayId: string, updater: (day: WorkoutDay) => WorkoutDay) => {
    setDraft((prev) => ({
      ...prev,
      days: prev.days.map((d) => (d.id === dayId ? updater(d) : d)),
    }));
  };

  const addDay = (isRestDay = false) => {
    const nextNum = draft.days.length + 1;
    setDraft((prev) => ({
      ...prev,
      days: [
        ...prev.days,
        {
          id: `day_${Date.now().toString(36)}`,
          dayName: `Day ${nextNum}`,
          focus: isRestDay ? "Rest / Active Recovery" : "Strength Focus",
          isRestDay,
          exercises: [],
        },
      ],
    }));
  };

  const addExercise = (dayId: string) => {
    const newEx: WorkoutExercise = {
      id: `ex_${Date.now().toString(36)}`,
      name: "",
      muscleGroup: "Chest",
      category: "Compound",
      sets: "3",
      repsOrDuration: "10–12",
      targetWeight: "15 kg",
      restSeconds: "90 sec",
      instructions: "",
    };
    updateDay(dayId, (d) => ({
      ...d,
      isRestDay: false,
      exercises: [...d.exercises, newEx],
    }));
  };

  const duplicateExercise = (dayId: string, ex: WorkoutExercise) => {
    updateDay(dayId, (d) => ({
      ...d,
      exercises: [
        ...d.exercises,
        { ...ex, id: `ex_${Date.now().toString(36)}` },
      ],
    }));
  };

  const moveExercise = (dayId: string, fromIndex: number, toIndex: number) => {
    updateDay(dayId, (d) => {
      if (toIndex < 0 || toIndex >= d.exercises.length) return d;
      const list = [...d.exercises];
      const [item] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, item);
      return { ...d, exercises: list };
    });
  };

  const copyFromPreviousDay = (targetDayId: string, sourceDayId: string) => {
    const source = draft.days.find((d) => d.id === sourceDayId);
    if (!source) return;
    updateDay(targetDayId, (d) => ({
      ...d,
      isRestDay: false,
      exercises: source.exercises.map((ex, i) => ({
        ...ex,
        id: `ex_cp_${Date.now()}_${i}`,
      })),
    }));
  };

  const handleSave = (publish: boolean) => {
    const saved = saveWorkoutPlan(draft, publish);
    setDraft(saved);
    setNotice(
      publish
        ? `Published ${saved.title} (${saved.version}). Member can now view and print it.`
        : `Saved draft (${saved.version}).`
    );
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        {/* Builder Header & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-foreground">
                Workout Routine Builder
              </h3>
              <Badge variant="outline" className="font-mono">
                {draft.version}
              </Badge>
              <Badge
                variant={draft.status === "published" ? "success" : "warning"}
              >
                {draft.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Supports English, বাংলা (Bangla), or Mixed content. Preserves
              exact Unicode text.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setPreviewMode((p) => !p)}
              className="gap-1.5"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {previewMode ? "Back to Editor" : "Preview as Member"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => window.print()}
              className="gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / PDF
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => handleSave(false)}
              className="gap-1.5"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Draft
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleSave(true)}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Publish Plan
            </Button>
          </div>
        </div>

        {notice ? (
          <div
            role="status"
            className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
          >
            {notice}
          </div>
        ) : null}

        {previewMode ? (
          <WorkoutPlanView plan={draft} />
        ) : (
          <div className="space-y-5">
            {/* Plan Metadata */}
            <Card>
              <CardHeader>
                <CardTitle>Plan Configuration</CardTitle>
                <CardDescription>
                  Select language mode and set effective dates &amp; coaching
                  notes.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FormField
                  id="wp-title"
                  label="Plan Title"
                  className="sm:col-span-2"
                >
                  <Input
                    id="wp-title"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g., Strength Block / শক্তিবৃদ্ধি রুটিন"
                  />
                </FormField>

                <FormField id="wp-lang" label="Plan Language">
                  <select
                    id="wp-lang"
                    value={draft.language}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        language: e.target.value as PlanLanguage,
                      }))
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  >
                    <option value="mixed">Mixed (বাংলা + English)</option>
                    <option value="bn">বাংলা (Bangla)</option>
                    <option value="en">English</option>
                  </select>
                </FormField>

                <FormField id="wp-start" label="Start Date">
                  <Input
                    id="wp-start"
                    type="date"
                    value={draft.startDate}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, startDate: e.target.value }))
                    }
                  />
                </FormField>

                <FormField
                  id="wp-notes"
                  label="Trainer Notes (বাংলা / English)"
                  className="sm:col-span-2 lg:col-span-4"
                >
                  <Input
                    id="wp-notes"
                    value={draft.trainerNotes}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, trainerNotes: e.target.value }))
                    }
                    placeholder="e.g., প্রতিটি সেটে ফর্ম ঠিক রাখুন..."
                  />
                </FormField>
              </CardContent>
            </Card>

            {/* Workout Days */}
            <div className="space-y-4">
              {draft.days.map((day) => (
                <Card key={day.id}>
                  <CardHeader className="border-b border-border pb-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                      <Input
                        value={day.dayName}
                        onChange={(e) =>
                          updateDay(day.id, (d) => ({
                            ...d,
                            dayName: e.target.value,
                          }))
                        }
                        placeholder="Day Name (e.g., Monday / সোমবার)"
                        className="sm:col-span-4"
                      />
                      <Input
                        value={day.focus}
                        onChange={(e) =>
                          updateDay(day.id, (d) => ({
                            ...d,
                            focus: e.target.value,
                          }))
                        }
                        placeholder="Focus (e.g., Chest + Triceps)"
                        className="sm:col-span-4"
                      />
                      <div className="flex flex-wrap items-center justify-end gap-2 sm:col-span-4">
                        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            checked={day.isRestDay}
                            onChange={(e) =>
                              updateDay(day.id, (d) => ({
                                ...d,
                                isRestDay: e.target.checked,
                              }))
                            }
                            className="h-3.5 w-3.5 accent-orange-500"
                          />
                          Rest Day
                        </label>
                        {draft.days.length > 1 ? (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) {
                                copyFromPreviousDay(day.id, e.target.value);
                                e.target.value = "";
                              }
                            }}
                            aria-label="Copy workout from another day"
                            className="h-8 rounded-md border border-input bg-card px-2 text-xs"
                          >
                            <option value="">Copy from day...</option>
                            {draft.days
                              .filter((other) => other.id !== day.id)
                              .map((other) => (
                                <option key={other.id} value={other.id}>
                                  {other.dayName}
                                </option>
                              ))}
                          </select>
                        ) : null}
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              days: p.days.filter((d) => d.id !== day.id),
                            }))
                          }
                          aria-label={`Remove ${day.dayName}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3 pt-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        value={day.warmup ?? ""}
                        onChange={(e) =>
                          updateDay(day.id, (d) => ({
                            ...d,
                            warmup: e.target.value,
                          }))
                        }
                        placeholder="Warm-up / Recovery instructions..."
                        className="text-xs"
                      />
                      <Input
                        value={day.cooldown ?? ""}
                        onChange={(e) =>
                          updateDay(day.id, (d) => ({
                            ...d,
                            cooldown: e.target.value,
                          }))
                        }
                        placeholder="Cool-down instructions (optional)..."
                        className="text-xs"
                      />
                    </div>

                    {!day.isRestDay ? (
                      <div className="space-y-2.5">
                        {day.exercises.map((ex, idx) => (
                          <div
                            key={ex.id}
                            draggable
                            onDragStart={() =>
                              setDragInfo({ dayId: day.id, index: idx })
                            }
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={() => {
                              if (dragInfo && dragInfo.dayId === day.id) {
                                moveExercise(day.id, dragInfo.index, idx);
                              }
                              setDragInfo(null);
                            }}
                            className="space-y-2.5 rounded-lg border border-border bg-background/60 p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <GripVertical
                                  className="h-4 w-4 cursor-grab"
                                  aria-hidden="true"
                                />
                                <span className="font-mono font-semibold">
                                  #{idx + 1}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() =>
                                    moveExercise(day.id, idx, idx - 1)
                                  }
                                  disabled={idx === 0}
                                  aria-label="Move exercise up"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() =>
                                    moveExercise(day.id, idx, idx + 1)
                                  }
                                  disabled={idx === day.exercises.length - 1}
                                  aria-label="Move exercise down"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() => duplicateExercise(day.id, ex)}
                                  aria-label="Duplicate exercise"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() =>
                                    updateDay(day.id, (d) => ({
                                      ...d,
                                      exercises: d.exercises.filter(
                                        (item) => item.id !== ex.id
                                      ),
                                    }))
                                  }
                                  aria-label="Remove exercise"
                                >
                                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                </Button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                              <Input
                                value={ex.name}
                                onChange={(e) =>
                                  updateDay(day.id, (d) => ({
                                    ...d,
                                    exercises: d.exercises.map((item) =>
                                      item.id === ex.id
                                        ? { ...item, name: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                placeholder="ব্যায়াম / Exercise Name"
                                className="lg:col-span-2"
                              />
                              <Input
                                value={ex.sets}
                                onChange={(e) =>
                                  updateDay(day.id, (d) => ({
                                    ...d,
                                    exercises: d.exercises.map((item) =>
                                      item.id === ex.id
                                        ? { ...item, sets: e.target.value }
                                        : item
                                    ),
                                  }))
                                }
                                placeholder="Sets (৩)"
                              />
                              <Input
                                value={ex.repsOrDuration}
                                onChange={(e) =>
                                  updateDay(day.id, (d) => ({
                                    ...d,
                                    exercises: d.exercises.map((item) =>
                                      item.id === ex.id
                                        ? {
                                            ...item,
                                            repsOrDuration: e.target.value,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                                placeholder="Reps (১০-১২)"
                              />
                              <Input
                                value={ex.targetWeight}
                                onChange={(e) =>
                                  updateDay(day.id, (d) => ({
                                    ...d,
                                    exercises: d.exercises.map((item) =>
                                      item.id === ex.id
                                        ? {
                                            ...item,
                                            targetWeight: e.target.value,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                                placeholder="Load (15 kg)"
                              />
                              <Input
                                value={ex.restSeconds}
                                onChange={(e) =>
                                  updateDay(day.id, (d) => ({
                                    ...d,
                                    exercises: d.exercises.map((item) =>
                                      item.id === ex.id
                                        ? {
                                            ...item,
                                            restSeconds: e.target.value,
                                          }
                                        : item
                                    ),
                                  }))
                                }
                                placeholder="Rest (৯০ সেকেন্ড)"
                              />
                            </div>

                            <Input
                              value={ex.instructions}
                              onChange={(e) =>
                                updateDay(day.id, (d) => ({
                                  ...d,
                                  exercises: d.exercises.map((item) =>
                                    item.id === ex.id
                                      ? { ...item, instructions: e.target.value }
                                      : item
                                  ),
                                }))
                              }
                              placeholder="নির্দেশনা / Trainer instructions..."
                              className="text-xs"
                            />
                          </div>
                        ))}

                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => addExercise(day.id)}
                          className="gap-1.5"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add Exercise
                        </Button>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              ))}

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addDay(false)}
                  className="gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Workout Day
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => addDay(true)}
                  className="gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add Rest Day
                </Button>
              </div>
            </div>

            {/* Version History */}
            {memberPlans.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle>Workout Plan Version History</CardTitle>
                  <CardDescription>
                    Previous versions remain preserved when publishing updates.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {memberPlans.map((ver) => (
                    <div
                      key={ver.id}
                      className="flex items-center justify-between rounded border border-border px-3 py-2"
                    >
                      <div>
                        <span className="font-semibold text-foreground">
                          {ver.title}
                        </span>{" "}
                        <span className="font-mono text-muted-foreground">
                          ({ver.version})
                        </span>
                      </div>
                      <Badge
                        variant={
                          ver.status === "published"
                            ? "success"
                            : ver.status === "draft"
                              ? "warning"
                              : "muted"
                        }
                      >
                        {ver.status.toUpperCase()}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ) : null}
          </div>
        )}
      </div>

      <PrintableWorkoutDocument plan={draft} enrollment={enrollment} />
    </>
  );
}
