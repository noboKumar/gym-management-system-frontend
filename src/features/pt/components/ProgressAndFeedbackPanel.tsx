"use client";

import * as React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MessageSquare, Plus, TrendingUp } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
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
import { formatDate } from "@/lib/utils";

interface ProgressAndFeedbackPanelProps {
  memberId: string;
  authorRole: "TRAINER" | "MEMBER";
  authorName: string;
  canRecordMeasurements?: boolean;
}

export function ProgressAndFeedbackPanel({
  memberId,
  authorRole,
  authorName,
  canRecordMeasurements = false,
}: ProgressAndFeedbackPanelProps) {
  const measurements = usePTStore((s) => s.measurements);
  const feedback = usePTStore((s) => s.feedback);
  const addMeasurement = usePTStore((s) => s.addMeasurement);
  const addFeedback = usePTStore((s) => s.addFeedback);

  const memberMeasurements = React.useMemo(
    () => measurements.filter((m) => m.memberId === memberId),
    [measurements, memberId]
  );

  const memberFeedback = React.useMemo(
    () => feedback.filter((f) => f.memberId === memberId),
    [feedback, memberId]
  );

  const [weightKg, setWeightKg] = React.useState("77.5");
  const [waistCm, setWaistCm] = React.useState("86");
  const [chestCm, setChestCm] = React.useState("102");
  const [notes, setNotes] = React.useState("");

  const [topic, setTopic] = React.useState<"General" | "Workout" | "Diet">(
    "Workout"
  );
  const [message, setMessage] = React.useState("");

  const handleAddMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weightKg);
    if (!w || w <= 0) return;
    addMeasurement({
      memberId,
      date: "2026-12-28",
      weightKg: w,
      waistCm: waistCm ? Number(waistCm) : undefined,
      chestCm: chestCm ? Number(chestCm) : undefined,
      notes: notes.trim() || undefined,
    });
    setNotes("");
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    addFeedback({
      memberId,
      authorRole,
      authorName,
      topic,
      message: message.trim(),
    });
    setMessage("");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Progress Measurements & Chart */}
      <Card className="lg:col-span-7">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-orange-500" />
            <CardTitle>Body Measurements &amp; Progress</CardTitle>
          </div>
          <CardDescription>
            Historical weight and measurement tracking over the coaching block.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {memberMeasurements.length > 0 ? (
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={memberMeasurements}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    name="Weight (kg)"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              No measurements recorded yet.
            </p>
          )}

          {canRecordMeasurements ? (
            <form
              onSubmit={handleAddMeasurement}
              className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/30 p-3.5 sm:grid-cols-4"
            >
              <FormField id="pm-w" label="Weight (kg)" required>
                <Input
                  id="pm-w"
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
              </FormField>
              <FormField id="pm-waist" label="Waist (cm)">
                <Input
                  id="pm-waist"
                  type="number"
                  step="0.5"
                  value={waistCm}
                  onChange={(e) => setWaistCm(e.target.value)}
                />
              </FormField>
              <FormField id="pm-chest" label="Chest (cm)">
                <Input
                  id="pm-chest"
                  type="number"
                  step="0.5"
                  value={chestCm}
                  onChange={(e) => setChestCm(e.target.value)}
                />
              </FormField>
              <div className="flex items-end">
                <Button type="submit" size="sm" className="w-full gap-1">
                  <Plus className="h-3.5 w-3.5" />
                  Log
                </Button>
              </div>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Measurement notes..."
                className="col-span-2 text-xs sm:col-span-4"
              />
            </form>
          ) : null}

          <div className="space-y-2 text-xs">
            {memberMeasurements.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-border px-3 py-2"
              >
                <div>
                  <span className="font-medium text-foreground">
                    {formatDate(m.date)}
                  </span>
                  {m.notes ? (
                    <p className="text-[11px] text-muted-foreground">
                      {m.notes}
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-3 font-mono text-foreground">
                  <span>{m.weightKg} kg</span>
                  {m.waistCm ? <span>Waist: {m.waistCm}cm</span> : null}
                  {m.chestCm ? <span>Chest: {m.chestCm}cm</span> : null}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Structured Coaching Feedback */}
      <Card className="lg:col-span-5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-orange-500" />
            <CardTitle>Coaching Feedback &amp; Q&amp;A</CardTitle>
          </div>
          <CardDescription>
            Structured notes, workout feedback, and diet questions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-h-[280px] space-y-2.5 overflow-y-auto pr-1">
            {memberFeedback.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No feedback notes yet.
              </p>
            ) : (
              memberFeedback.map((fb) => (
                <div
                  key={fb.id}
                  className="rounded-lg border border-border bg-background/60 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      {fb.authorName}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({fb.authorRole})
                      </span>
                    </span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium">
                      {fb.topic}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-muted-foreground">
                    {fb.message}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSendFeedback}
            className="space-y-2.5 border-t border-border pt-3"
          >
            <div className="flex gap-2">
              <select
                value={topic}
                onChange={(e) =>
                  setTopic(e.target.value as "General" | "Workout" | "Diet")
                }
                aria-label="Feedback topic"
                className="h-9 rounded-md border border-input bg-card px-2.5 text-xs"
              >
                <option value="Workout">Workout</option>
                <option value="Diet">Diet</option>
                <option value="General">General</option>
              </select>
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write coaching note or question..."
                className="text-xs"
              />
            </div>
            <Button type="submit" size="sm" className="w-full">
              Post Coaching Note
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
