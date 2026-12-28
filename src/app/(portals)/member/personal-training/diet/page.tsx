"use client";

import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { DietPlanView } from "@/features/pt/components/DietPlanView";
import { PrintableDietDocument } from "@/features/pt/components/PrintableDietDocument";
import { usePTStore } from "@/hooks/use-pt-store";
import { ROUTES } from "@/lib/constants";

export default function MemberDietPlanPage() {
  const { getEffectiveUserForRole } = useAuth();
  const activeUser = getEffectiveUserForRole("MEMBER");
  const enrollments = usePTStore((s) => s.enrollments);
  const dietPlans = usePTStore((s) => s.dietPlans);

  const enrollment = enrollments.find((e) => e.memberId === activeUser.id);
  const plan = dietPlans.find(
    (d) => d.memberId === activeUser.id && d.status === "published"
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
          No active published diet plan found for your account.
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
        <DietPlanView plan={plan} />
      </div>
      <PrintableDietDocument plan={plan} enrollment={enrollment} />
    </>
  );
}
