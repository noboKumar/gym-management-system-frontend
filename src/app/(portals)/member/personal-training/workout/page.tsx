"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { PrintableWorkoutDocument } from "@/features/pt/components/PrintableWorkoutDocument";
import { WorkoutPlanView } from "@/features/pt/components/WorkoutPlanView";
import { usePTStore } from "@/hooks/use-pt-store";
import { ROUTES } from "@/lib/constants";

export default function MemberWorkoutPlanPage() {
  const { getEffectiveUserForRole } = useAuth();
  const activeUser = getEffectiveUserForRole("MEMBER");
  const enrollments = usePTStore((s) => s.enrollments);
  const workoutPlans = usePTStore((s) => s.workoutPlans);

  const enrollment = enrollments.find((e) => e.memberId === activeUser.id);
  const plan = workoutPlans.find(
    (w) => w.memberId === activeUser.id && w.status === "published"
  );

  if (!enrollment || enrollment.ptStatus !== "active" || !plan) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href={ROUTES.member.personalTraining}>
            ← Back to My Personal Training
          </Link>
        </Button>
        <p className="text-sm text-muted-foreground">
          No active published workout plan found for your account.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4 print:hidden">
        <div className="flex items-center justify-between">
          <Button asChild variant="ghost" size="sm" className="gap-1.5 px-0">
            <Link href={ROUTES.member.personalTraining}>
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to My Personal Training
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => window.print()}
            className="gap-1.5"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Download PDF
          </Button>
        </div>
        <WorkoutPlanView plan={plan} />
      </div>
      <PrintableWorkoutDocument plan={plan} enrollment={enrollment} />
    </>
  );
}
