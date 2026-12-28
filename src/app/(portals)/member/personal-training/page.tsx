"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Dumbbell,
  Printer,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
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
import { useAuth } from "@/features/auth/hooks/use-auth";
import { DietPlanView } from "@/features/pt/components/DietPlanView";
import { PrintableDietDocument } from "@/features/pt/components/PrintableDietDocument";
import { PrintableWorkoutDocument } from "@/features/pt/components/PrintableWorkoutDocument";
import { ProgressAndFeedbackPanel } from "@/features/pt/components/ProgressAndFeedbackPanel";
import { WorkoutPlanView } from "@/features/pt/components/WorkoutPlanView";
import { usePTStore } from "@/hooks/use-pt-store";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";
import type { BDMethod } from "@/types";
import type { WorkoutExercise } from "@/types/pt";

type MemberPTTab = "workout" | "diet" | "progress" | "purchase";

export default function MemberPersonalTrainingPage() {
  const { getEffectiveUserForRole } = useAuth();
  const activeUser = getEffectiveUserForRole("MEMBER");

  const enrollments = usePTStore((s) => s.enrollments);
  const packages = usePTStore((s) => s.packages);
  const workoutPlans = usePTStore((s) => s.workoutPlans);
  const dietPlans = usePTStore((s) => s.dietPlans);
  const workoutLogs = usePTStore((s) => s.workoutLogs);
  const logExerciseCompletion = usePTStore((s) => s.logExerciseCompletion);
  const requestPTPackage = usePTStore((s) => s.requestPTPackage);

  const memberRecord = React.useMemo(
    () =>
      MOCK_BD_MEMBERS.find(
        (m) => m.memberId === activeUser.id || m.id === activeUser.id
      ) ?? MOCK_BD_MEMBERS[0],
    [activeUser.id]
  );

  const enrollment = React.useMemo(
    () =>
      enrollments.find((e) => e.memberId === memberRecord.memberId),
    [enrollments, memberRecord.memberId]
  );

  const publishedWorkout = React.useMemo(
    () =>
      workoutPlans.find(
        (w) => w.memberId === memberRecord.memberId && w.status === "published"
      ),
    [workoutPlans, memberRecord.memberId]
  );

  const publishedDiet = React.useMemo(
    () =>
      dietPlans.find(
        (d) => d.memberId === memberRecord.memberId && d.status === "published"
      ),
    [dietPlans, memberRecord.memberId]
  );

  const completedIds = React.useMemo(
    () =>
      new Set(
        workoutLogs
          .filter((l) => l.memberId === memberRecord.memberId)
          .map((l) => l.exerciseId)
      ),
    [workoutLogs, memberRecord.memberId]
  );

  const [activeTab, setActiveTab] = React.useState<MemberPTTab>(
    enrollment?.ptStatus === "active" ? "workout" : "purchase"
  );
  const [printTarget, setPrintTarget] = React.useState<"workout" | "diet">(
    "workout"
  );

  // PT Purchase Request state
  const [selectedPkgId, setSelectedPkgId] = React.useState(
    packages[0]?.id ?? "pt_1m"
  );
  const [payMethod, setPayMethod] = React.useState<BDMethod>("bKash");
  const [trxRef, setTrxRef] = React.useState("");
  const [senderMobile, setSenderMobile] = React.useState("");
  const [preferredNote, setPreferredNote] = React.useState("");
  const [purchaseNotice, setPurchaseNotice] = React.useState<string | null>(
    null
  );

  const selectedPkg =
    packages.find((p) => p.id === selectedPkgId) ?? packages[0];

  const handleLogExercise = (dayId: string, exercise: WorkoutExercise) => {
    if (!publishedWorkout) return;
    logExerciseCompletion({
      memberId: memberRecord.memberId,
      planId: publishedWorkout.id,
      dayId,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      actualWeight: exercise.targetWeight,
      actualReps: exercise.repsOrDuration,
      notes: "Completed via Member Portal",
    });
  };

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    requestPTPackage({
      memberId: memberRecord.memberId,
      memberName: memberRecord.name,
      memberInitials: memberRecord.photoInitials,
      phone: memberRecord.phone,
      memberPhoto: memberRecord.photoUrl,
      packageId: selectedPkg.id,
      paymentMethod: payMethod,
      paidAdvanceBDT: selectedPkg.requiredAdvanceBDT,
      transactionRef: trxRef.trim() || undefined,
      senderMobile: senderMobile.trim() || undefined,
      preferredTrainerNote: preferredNote.trim() || undefined,
    });
    setPurchaseNotice(
      `Submitted ${selectedPkg.name} request with ${formatBDT(selectedPkg.requiredAdvanceBDT)} advance reference. PT activates after admin payment verification.`
    );
    setTrxRef("");
  };

  const handlePrint = (target: "workout" | "diet") => {
    setPrintTarget(target);
    requestAnimationFrame(() => {
      window.print();
    });
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        <PageHeader
          title="My Personal Training"
          description="Your assigned coach, published Bangla/English workout & diet plans, and progress."
        />

        {/* Active PT & Assigned Trainer Card */}
        {enrollment ? (
          <Card>
            <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                {enrollment.assignedTrainerPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={enrollment.assignedTrainerPhoto}
                    alt={enrollment.assignedTrainerName ?? "Trainer"}
                    className="h-14 w-14 rounded-full border border-border object-cover grayscale"
                  />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
                    <Dumbbell className="h-6 w-6" />
                  </span>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-foreground">
                      Coach:{" "}
                      {enrollment.assignedTrainerName ?? "Pending Assignment"}
                    </h2>
                    <Badge
                      variant={
                        enrollment.ptStatus === "active" ? "success" : "warning"
                      }
                    >
                      {enrollment.ptStatus.replace("_", " ").toUpperCase()}
                    </Badge>
                    <StatusBadge
                      status={
                        enrollment.paymentStatus === "pending_verification"
                          ? "pending"
                          : enrollment.paymentStatus
                      }
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {enrollment.assignedTrainerSpecialty ??
                      "Admin will assign an available coach after payment verification"}{" "}
                    · {enrollment.packageName}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Valid: {formatDate(enrollment.startDate)} →{" "}
                    {formatDate(enrollment.expiryDate)} · Schedule:{" "}
                    {enrollment.coachingSchedule}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-start gap-1 text-xs sm:items-end">
                <span className="text-muted-foreground">
                  Sessions: {enrollment.completedSessions}/
                  {enrollment.totalSessions}
                </span>
                <span className="font-mono font-semibold text-foreground">
                  Paid: {formatBDT(enrollment.paidAmountBDT)} · Due:{" "}
                  {formatBDT(enrollment.dueAmountBDT)}
                </span>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Personal training sections"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {[
            { key: "workout" as const, label: "My Workout Plan", icon: Dumbbell },
            { key: "diet" as const, label: "My Diet Plan", icon: Utensils },
            {
              key: "progress" as const,
              label: "Progress & Feedback",
              icon: CheckCircle2,
            },
            {
              key: "purchase" as const,
              label: "PT Packages & Renewal",
              icon: ShieldCheck,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Workout Plan Tab */}
        {activeTab === "workout" ? (
          enrollment?.ptStatus !== "active" ? (
            <Card>
              <CardHeader>
                <CardTitle>PT Activation Required</CardTitle>
                <CardDescription>
                  Your Personal Training workout workspace activates once admin
                  verifies your advance payment and assigns your coach.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : publishedWorkout ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href="/member/personal-training/workout"
                  className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Open dedicated Workout View →
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handlePrint("workout")}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print / Download Workout PDF
                </Button>
              </div>
              <WorkoutPlanView
                plan={publishedWorkout}
                completedExerciseIds={completedIds}
                onMarkExerciseComplete={handleLogExercise}
              />
            </div>
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Your coach has not published a workout routine yet.
              </CardContent>
            </Card>
          )
        ) : null}

        {/* Diet Plan Tab */}
        {activeTab === "diet" ? (
          enrollment?.ptStatus !== "active" ? (
            <Card>
              <CardHeader>
                <CardTitle>PT Activation Required</CardTitle>
                <CardDescription>
                  Your personalized diet plan becomes available once your PT
                  package is active.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : publishedDiet ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href="/member/personal-training/diet"
                  className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Open dedicated Diet View →
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handlePrint("diet")}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print / Download Diet PDF
                </Button>
              </div>
              <DietPlanView plan={publishedDiet} />
            </div>
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Your coach has not published a diet plan yet.
              </CardContent>
            </Card>
          )
        ) : null}

        {/* Progress & Feedback Tab */}
        {activeTab === "progress" ? (
          <ProgressAndFeedbackPanel
            memberId={memberRecord.memberId}
            authorRole="MEMBER"
            authorName={memberRecord.name}
          />
        ) : null}

        {/* Purchase / Request PT Package Tab */}
        {activeTab === "purchase" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Available Personal Training Packages</CardTitle>
                <CardDescription>
                  Select a PT package. Advance payment requires admin
                  verification before coaching activates.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {packages.map((pkg) => {
                  const isSelected = pkg.id === selectedPkgId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={cn(
                        "rounded-lg border p-4 text-left transition-colors",
                        isSelected
                          ? "border-orange-500 bg-orange-500/10"
                          : "border-border bg-card hover:border-foreground/30"
                      )}
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {pkg.name}
                      </p>
                      <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                        {formatBDT(pkg.priceBDT)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {pkg.totalSessions} sessions ({pkg.sessionsPerWeek}/wk)
                        · Min advance: {formatBDT(pkg.requiredAdvanceBDT)}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {pkg.description}
                      </p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Submit PT Advance Payment (Demo)</CardTitle>
                <CardDescription>
                  Submitting records a pending verification request—admin must
                  confirm payment to activate PT.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {purchaseNotice ? (
                  <div
                    role="status"
                    className="mb-4 flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300"
                  >
                    <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{purchaseNotice}</span>
                  </div>
                ) : null}

                <form onSubmit={handlePurchaseSubmit} className="space-y-3.5">
                  <div className="rounded-md border border-border bg-muted/40 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Package</span>
                      <span className="font-semibold">{selectedPkg?.name}</span>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span className="text-muted-foreground">
                        Required Advance
                      </span>
                      <span className="font-mono font-bold text-foreground">
                        {formatBDT(selectedPkg?.requiredAdvanceBDT ?? 0)}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span className="text-muted-foreground">
                        Remaining Due
                      </span>
                      <span className="font-mono">
                        {formatBDT(
                          (selectedPkg?.priceBDT ?? 0) -
                            (selectedPkg?.requiredAdvanceBDT ?? 0)
                        )}
                      </span>
                    </div>
                  </div>

                  <FormField id="pt-pay-method" label="Payment Method" required>
                    <select
                      id="pt-pay-method"
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value as BDMethod)}
                      className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                    >
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Rocket">Rocket</option>
                      <option value="Cash">Cash (Pay at Reception)</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Card">Card</option>
                    </select>
                  </FormField>

                  <FormField
                    id="pt-trx"
                    label="Transaction Reference (TrxID)"
                  >
                    <Input
                      id="pt-trx"
                      value={trxRef}
                      onChange={(e) => setTrxRef(e.target.value)}
                      placeholder="e.g., BKX991024"
                    />
                  </FormField>

                  <FormField id="pt-sender" label="Sender Mobile (Optional)">
                    <Input
                      id="pt-sender"
                      value={senderMobile}
                      onChange={(e) => setSenderMobile(e.target.value)}
                      placeholder="017XXXXXXXX"
                    />
                  </FormField>

                  <FormField
                    id="pt-pref"
                    label="Trainer / Schedule Preference"
                  >
                    <Input
                      id="pt-pref"
                      value={preferredNote}
                      onChange={(e) => setPreferredNote(e.target.value)}
                      placeholder="e.g., Evening 7 PM slot"
                    />
                  </FormField>

                  <Button type="submit" className="w-full">
                    Submit PT Request for Verification
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>

      {/* Print-only A4 branded documents */}
      {enrollment && printTarget === "workout" && publishedWorkout ? (
        <PrintableWorkoutDocument
          plan={publishedWorkout}
          enrollment={enrollment}
        />
      ) : null}
      {enrollment && printTarget === "diet" && publishedDiet ? (
        <PrintableDietDocument plan={publishedDiet} enrollment={enrollment} />
      ) : null}
    </>
  );
}
