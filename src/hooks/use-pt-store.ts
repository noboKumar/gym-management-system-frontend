import { create } from "zustand";
import {
  MOCK_COACHING_FEEDBACK,
  MOCK_DIET_PLANS,
  MOCK_PROGRESS_MEASUREMENTS,
  MOCK_PT_ENROLLMENTS,
  MOCK_PT_PACKAGES,
  MOCK_PT_TRAINERS,
  MOCK_WORKOUT_LOGS,
  MOCK_WORKOUT_PLANS,
} from "@/mocks/pt-data";
import type { BDMethod } from "@/types";
import type {
  CoachingFeedback,
  DietPlanVersion,
  ProgressMeasurement,
  PTEnrollment,
  PTPackage,
  WorkoutExerciseLog,
  WorkoutPlanVersion,
} from "@/types/pt";

interface PTState {
  packages: PTPackage[];
  enrollments: PTEnrollment[];
  workoutPlans: WorkoutPlanVersion[];
  dietPlans: DietPlanVersion[];
  workoutLogs: WorkoutExerciseLog[];
  measurements: ProgressMeasurement[];
  feedback: CoachingFeedback[];

  // Member PT purchase / request
  requestPTPackage: (input: {
    memberId: string;
    memberName: string;
    memberInitials: string;
    phone: string;
    memberPhoto?: string;
    packageId: string;
    paymentMethod: BDMethod;
    paidAdvanceBDT: number;
    transactionRef?: string;
    senderMobile?: string;
    preferredTrainerNote?: string;
  }) => void;

  // Admin actions
  createPTPackage: (pkg: Omit<PTPackage, "id">) => void;
  verifyPaymentAndActivate: (
    enrollmentId: string,
    adminName: string,
    trainerId: string
  ) => void;
  reassignTrainer: (
    enrollmentId: string,
    trainerId: string,
    adminName: string,
    reason: string
  ) => void;
  suspendOrTerminatePT: (
    enrollmentId: string,
    adminName: string,
    reason: string
  ) => void;

  // Trainer Workout & Diet Plan actions
  saveWorkoutPlan: (
    plan: WorkoutPlanVersion,
    publish: boolean
  ) => WorkoutPlanVersion;
  saveDietPlan: (plan: DietPlanVersion, publish: boolean) => DietPlanVersion;

  // Progress & Feedback
  addMeasurement: (entry: Omit<ProgressMeasurement, "id">) => void;
  logExerciseCompletion: (entry: Omit<WorkoutExerciseLog, "id" | "completedAt">) => void;
  addFeedback: (entry: Omit<CoachingFeedback, "id" | "createdAt">) => void;
}

export const usePTStore = create<PTState>((set, get) => ({
  packages: MOCK_PT_PACKAGES,
  enrollments: MOCK_PT_ENROLLMENTS,
  workoutPlans: MOCK_WORKOUT_PLANS,
  dietPlans: MOCK_DIET_PLANS,
  workoutLogs: MOCK_WORKOUT_LOGS,
  measurements: MOCK_PROGRESS_MEASUREMENTS,
  feedback: MOCK_COACHING_FEEDBACK,

  requestPTPackage: ({
    memberId,
    memberName,
    memberInitials,
    phone,
    memberPhoto,
    packageId,
    paymentMethod,
    paidAdvanceBDT,
    transactionRef,
    senderMobile,
    preferredTrainerNote,
  }) => {
    const pkg = get().packages.find((p) => p.id === packageId);
    if (!pkg) return;

    const nowIso = new Date().toISOString();
    const newEnrollment: PTEnrollment = {
      id: `pte_${Date.now().toString(36)}`,
      memberId,
      memberName,
      memberPhoto,
      memberInitials,
      phone,
      packageId: pkg.id,
      packageName: pkg.name,
      durationMonths: pkg.durationMonths,
      sessionsPerWeek: pkg.sessionsPerWeek,
      totalSessions: pkg.totalSessions,
      completedSessions: 0,
      priceBDT: pkg.priceBDT,
      requiredAdvanceBDT: pkg.requiredAdvanceBDT,
      paidAmountBDT: paidAdvanceBDT,
      dueAmountBDT: Math.max(0, pkg.priceBDT - paidAdvanceBDT),
      paymentStatus: "pending_verification",
      ptStatus: "pending_approval",
      paymentMethod,
      transactionRef,
      senderMobile,
      preferredTrainerNote,
      startDate: "2026-12-28",
      expiryDate: "2027-03-28",
      coachingSchedule: "Pending trainer assignment",
      trainerNotes: "",
      progressStatus: "On Track",
      auditHistory: [
        {
          id: `pa_${Date.now()}`,
          actor: memberName,
          action: "PT_REQUEST_SUBMITTED",
          detail: `Requested ${pkg.name} with ${paymentMethod} advance ৳${paidAdvanceBDT}.`,
          timestamp: nowIso,
        },
      ],
    };

    set((prev) => ({
      enrollments: [newEnrollment, ...prev.enrollments],
    }));
  },

  createPTPackage: (pkg) => {
    set((prev) => ({
      packages: [
        ...prev.packages,
        { ...pkg, id: `pt_${Date.now().toString(36)}` },
      ],
    }));
  },

  verifyPaymentAndActivate: (enrollmentId, adminName, trainerId) => {
    const trainer = MOCK_PT_TRAINERS.find((t) => t.id === trainerId);
    const nowIso = new Date().toISOString();

    set((prev) => ({
      enrollments: prev.enrollments.map((enr) => {
        if (enr.id !== enrollmentId) return enr;
        return {
          ...enr,
          paymentStatus: enr.dueAmountBDT === 0 ? "paid" : "partially_paid",
          ptStatus: "active",
          assignedTrainerId: trainer?.id ?? enr.assignedTrainerId,
          assignedTrainerName: trainer?.name ?? enr.assignedTrainerName,
          assignedTrainerSpecialty:
            trainer?.specialty ?? enr.assignedTrainerSpecialty,
          assignedTrainerPhoto: trainer?.photo ?? enr.assignedTrainerPhoto,
          coachingSchedule:
            enr.coachingSchedule === "Pending trainer assignment"
              ? "Sat, Mon, Wed · 7:00 PM"
              : enr.coachingSchedule,
          auditHistory: [
            ...enr.auditHistory,
            {
              id: `pa_${Date.now()}`,
              actor: adminName,
              action: "PAYMENT_VERIFIED_AND_ACTIVATED",
              detail: `Verified advance ৳${enr.paidAmountBDT} and assigned ${trainer?.name ?? "trainer"}.`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
  },

  reassignTrainer: (enrollmentId, trainerId, adminName, reason) => {
    const trainer = MOCK_PT_TRAINERS.find((t) => t.id === trainerId);
    if (!trainer) return;
    const nowIso = new Date().toISOString();

    set((prev) => ({
      enrollments: prev.enrollments.map((enr) => {
        if (enr.id !== enrollmentId) return enr;
        return {
          ...enr,
          assignedTrainerId: trainer.id,
          assignedTrainerName: trainer.name,
          assignedTrainerSpecialty: trainer.specialty,
          assignedTrainerPhoto: trainer.photo,
          auditHistory: [
            ...enr.auditHistory,
            {
              id: `pa_${Date.now()}`,
              actor: adminName,
              action: "TRAINER_REASSIGNED",
              detail: `Reassigned to ${trainer.name}. Reason: ${reason}`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
  },

  suspendOrTerminatePT: (enrollmentId, adminName, reason) => {
    const nowIso = new Date().toISOString();
    set((prev) => ({
      enrollments: prev.enrollments.map((enr) => {
        if (enr.id !== enrollmentId) return enr;
        return {
          ...enr,
          ptStatus: "suspended",
          auditHistory: [
            ...enr.auditHistory,
            {
              id: `pa_${Date.now()}`,
              actor: adminName,
              action: "PT_SUSPENDED",
              detail: reason,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
  },

  saveWorkoutPlan: (plan, publish) => {
    const nowIso = new Date().toISOString();
    const existingForMember = get().workoutPlans.filter(
      (p) => p.memberId === plan.memberId
    );
    const nextVersionNumber = `v1.${existingForMember.length}`;

    const savedPlan: WorkoutPlanVersion = {
      ...plan,
      id: publish ? `wp_${Date.now().toString(36)}` : plan.id,
      version: publish ? nextVersionNumber : plan.version,
      status: publish ? "published" : "draft",
      publishedAt: publish ? nowIso.slice(0, 10) : plan.publishedAt,
    };

    set((prev) => ({
      workoutPlans: [
        savedPlan,
        ...prev.workoutPlans
          .filter((p) => p.id !== savedPlan.id)
          .map((p) =>
            publish && p.memberId === plan.memberId && p.status === "published"
              ? { ...p, status: "archived" as const }
              : p
          ),
      ],
    }));

    return savedPlan;
  },

  saveDietPlan: (plan, publish) => {
    const nowIso = new Date().toISOString();
    const existingForMember = get().dietPlans.filter(
      (p) => p.memberId === plan.memberId
    );
    const nextVersionNumber = `v1.${existingForMember.length}`;

    const savedPlan: DietPlanVersion = {
      ...plan,
      id: publish ? `dp_${Date.now().toString(36)}` : plan.id,
      version: publish ? nextVersionNumber : plan.version,
      status: publish ? "published" : "draft",
      publishedAt: publish ? nowIso.slice(0, 10) : plan.publishedAt,
    };

    set((prev) => ({
      dietPlans: [
        savedPlan,
        ...prev.dietPlans
          .filter((p) => p.id !== savedPlan.id)
          .map((p) =>
            publish && p.memberId === plan.memberId && p.status === "published"
              ? { ...p, status: "archived" as const }
              : p
          ),
      ],
    }));

    return savedPlan;
  },

  addMeasurement: (entry) => {
    set((prev) => ({
      measurements: [
        ...prev.measurements,
        { ...entry, id: `pm_${Date.now().toString(36)}` },
      ],
    }));
  },

  logExerciseCompletion: (entry) => {
    set((prev) => ({
      workoutLogs: [
        {
          ...entry,
          id: `wl_${Date.now().toString(36)}`,
          completedAt: new Date().toISOString(),
        },
        ...prev.workoutLogs,
      ],
    }));
  },

  addFeedback: (entry) => {
    set((prev) => ({
      feedback: [
        ...prev.feedback,
        {
          ...entry,
          id: `cf_${Date.now().toString(36)}`,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  },
}));
