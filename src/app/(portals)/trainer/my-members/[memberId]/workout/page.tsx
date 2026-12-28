"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { WorkoutRoutineBuilder } from "@/features/pt/components/WorkoutRoutineBuilder";
import { usePTStore } from "@/hooks/use-pt-store";
import { MOCK_PT_TRAINERS } from "@/mocks/pt-data";

export default function TrainerMemberWorkoutPage() {
  const params = useParams<{ memberId: string }>();
  const memberId = params?.memberId ?? "";
  const { getEffectiveUserForRole } = useAuth();
  const trainer = getEffectiveUserForRole("TRAINER");
  const enrollments = usePTStore((s) => s.enrollments);

  const enrollment = enrollments.find(
    (e) => e.memberId === memberId && e.assignedTrainerId === trainer.id
  );
  const trainerProfile =
    MOCK_PT_TRAINERS.find((t) => t.id === trainer.id) ?? MOCK_PT_TRAINERS[0];

  if (!enrollment) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/trainer/my-members">← Back to My PT Members</Link>
        </Button>
        <p className="text-sm text-muted-foreground">
          Member not found or not assigned to your account.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="print:hidden">
        <Button asChild variant="ghost" size="sm" className="gap-1.5 px-0">
          <Link href={`/trainer/my-members/${memberId}`}>
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {enrollment.memberName}&apos;s Workspace
          </Link>
        </Button>
      </div>
      <WorkoutRoutineBuilder
        enrollment={enrollment}
        trainerId={trainerProfile.id}
        trainerName={trainerProfile.name}
        trainerSpecialty={trainerProfile.specialty}
        trainerPhoto={trainerProfile.photo}
      />
    </div>
  );
}
