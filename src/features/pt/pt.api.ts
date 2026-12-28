import { apiClient } from "@/lib/api-client";

export interface PtPackageDto {
  id: string;
  tenantId: string;
  name: string;
  description: string | null;
  sessionCount: number;
  validityDays: number;
  priceBdt: string | number;
  isActive: boolean;
}

export interface TrainerDto {
  id: string;
  tenantId: string;
  userId: string | null;
  fullName: string;
  phone: string;
  email: string | null;
  specializations: string[];
  bio: string | null;
  photoUrl: string | null;
  status: string;
  compensationModel: string;
  baseSalaryBdt: string | number;
  ptCommissionPercent: number;
  ptEnabled: boolean;
}

export interface PtEnrollmentDto {
  id: string;
  tenantId: string;
  memberId: string;
  packageId: string;
  trainerId: string | null;
  status: "PENDING_PAYMENT" | "ACTIVE" | "COMPLETED" | "SUSPENDED" | "CANCELLED";
  totalSessions: number;
  usedSessions: number;
  remainingSessions: number;
  priceBdt: string | number;
  paidAmountBdt: string | number;
  dueAmountBdt: string | number;
  startDate: string;
  endDate: string;
  member?: {
    id: string;
    memberCode: string;
    fullName: string;
    phone: string;
  };
  package?: PtPackageDto;
  trainer?: TrainerDto | null;
}

export interface WorkoutPlanDto {
  id: string;
  tenantId: string;
  memberId: string;
  trainerId: string;
  title: string;
  goal: string | null;
  language: "EN" | "BN" | "MIXED";
  version: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  daysJson: unknown;
  notes: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

export interface DietPlanDto {
  id: string;
  tenantId: string;
  memberId: string;
  trainerId: string;
  title: string;
  goal: string | null;
  language: "EN" | "BN" | "MIXED";
  version: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  mealsJson: unknown;
  dailyCaloriesTarget: number | null;
  notes: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

export interface ProgressEntryDto {
  id: string;
  memberId: string;
  recordedAt: string;
  weightKg: number | null;
  bodyFatPercent: number | null;
  chestCm: number | null;
  waistCm: number | null;
  notes: string | null;
}

export const ptApi = {
  listPackages: (signal?: AbortSignal) =>
    apiClient.get<PtPackageDto[]>("/personal-training/packages", { signal }),

  listTrainers: (signal?: AbortSignal) =>
    apiClient.getWithMeta<TrainerDto[]>("/trainers", { signal }),

  listEnrollments: (signal?: AbortSignal) =>
    apiClient.get<PtEnrollmentDto[]>("/personal-training/enrollments", { signal }),

  createEnrollment: (payload: {
    memberId?: string;
    packageId: string;
    trainerId?: string;
    notes?: string;
  }) => apiClient.post<PtEnrollmentDto>("/personal-training/enrollments", payload),

  assignTrainer: (enrollmentId: string, trainerId: string) =>
    apiClient.post<PtEnrollmentDto>(
      `/personal-training/enrollments/${enrollmentId}/assign-trainer`,
      { trainerId }
    ),

  useSession: (enrollmentId: string) =>
    apiClient.post<PtEnrollmentDto>(
      `/personal-training/enrollments/${enrollmentId}/use-session`
    ),

  listWorkoutPlans: (memberId: string, signal?: AbortSignal) =>
    apiClient.get<WorkoutPlanDto[]>(`/workout-plans/${memberId}`, { signal }),

  createWorkoutPlan: (payload: {
    memberId: string;
    title: string;
    goal?: string;
    language?: "EN" | "BN" | "MIXED";
    daysJson: unknown;
    notes?: string;
  }) => apiClient.post<WorkoutPlanDto>("/workout-plans", payload),

  publishWorkoutPlan: (planId: string) =>
    apiClient.post<WorkoutPlanDto>(`/workout-plans/${planId}/publish`),

  listDietPlans: (memberId: string, signal?: AbortSignal) =>
    apiClient.get<DietPlanDto[]>(`/diet-plans/${memberId}`, { signal }),

  createDietPlan: (payload: {
    memberId: string;
    title: string;
    goal?: string;
    language?: "EN" | "BN" | "MIXED";
    mealsJson: unknown;
    dailyCaloriesTarget?: number;
    notes?: string;
  }) => apiClient.post<DietPlanDto>("/diet-plans", payload),

  publishDietPlan: (planId: string) =>
    apiClient.post<DietPlanDto>(`/diet-plans/${planId}/publish`),

  listProgress: (memberId: string, signal?: AbortSignal) =>
    apiClient.get<ProgressEntryDto[]>(`/progress/${memberId}`, { signal }),

  createProgress: (payload: {
    memberId?: string;
    weightKg?: number;
    bodyFatPercent?: number;
    chestCm?: number;
    waistCm?: number;
    notes?: string;
  }) => apiClient.post<ProgressEntryDto>("/progress", payload),
};
