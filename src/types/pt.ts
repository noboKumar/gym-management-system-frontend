import type { BDMethod } from "./index";

export type PlanLanguage = "en" | "bn" | "mixed";
export type PlanVersionStatus = "draft" | "published" | "archived";
export type PTEnrollmentStatus =
  | "pending_approval"
  | "active"
  | "completed"
  | "expired"
  | "suspended";
export type PTPaymentStatus = "pending_verification" | "partially_paid" | "paid";

export interface PTPackage {
  id: string;
  name: string;
  durationMonths: number;
  sessionsPerWeek: number;
  totalSessions: number;
  priceBDT: number;
  requiredAdvanceBDT: number;
  description: string;
  isCustom?: boolean;
}

export interface PTAuditEntry {
  id: string;
  actor: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface PTEnrollment {
  id: string;
  memberId: string;
  memberName: string;
  memberPhoto?: string;
  memberInitials: string;
  phone: string;
  packageId: string;
  packageName: string;
  durationMonths: number;
  sessionsPerWeek: number;
  totalSessions: number;
  completedSessions: number;
  priceBDT: number;
  requiredAdvanceBDT: number;
  paidAmountBDT: number;
  dueAmountBDT: number;
  paymentStatus: PTPaymentStatus;
  ptStatus: PTEnrollmentStatus;
  paymentMethod: BDMethod;
  transactionRef?: string;
  senderMobile?: string;
  assignedTrainerId?: string;
  assignedTrainerName?: string;
  assignedTrainerSpecialty?: string;
  assignedTrainerPhoto?: string;
  preferredTrainerNote?: string;
  startDate: string;
  expiryDate: string;
  coachingSchedule: string;
  trainerNotes: string;
  progressStatus: "On Track" | "Needs Review" | "Exceeding";
  lastSessionDate?: string;
  auditHistory: PTAuditEntry[];
}

export interface WorkoutExercise {
  id: string;
  name: string;
  muscleGroup: string;
  category: string;
  sets: string;
  repsOrDuration: string;
  targetWeight: string;
  restSeconds: string;
  tempo?: string;
  instructions: string;
  mediaUrl?: string;
}

export interface WorkoutDay {
  id: string;
  dayName: string;
  focus: string;
  isRestDay: boolean;
  warmup?: string;
  cooldown?: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutPlanVersion {
  id: string;
  memberId: string;
  trainerId: string;
  trainerName: string;
  trainerSpecialty: string;
  trainerPhoto?: string;
  title: string;
  version: string;
  language: PlanLanguage;
  status: PlanVersionStatus;
  startDate: string;
  endDate: string;
  publishedAt?: string;
  trainerNotes: string;
  days: WorkoutDay[];
}

export interface DietFoodItem {
  id: string;
  foodItem: string;
  quantity: string;
  unit: string;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}

export interface DietMeal {
  id: string;
  mealName: string;
  recommendedTime: string;
  preparationInstructions: string;
  notes?: string;
  items: DietMealItem;
}

type DietMealItem = DietFoodItem[];

export interface MemberPlanningInfo {
  age?: number;
  height?: string;
  weight?: string;
  fitnessGoal?: string;
  activityLevel?: string;
  dietaryPreferences?: string;
  allergies?: string;
  mealTimingPreference?: string;
}

export interface DietPlanVersion {
  id: string;
  memberId: string;
  trainerId: string;
  trainerName: string;
  trainerSpecialty: string;
  trainerPhoto?: string;
  title: string;
  version: string;
  language: PlanLanguage;
  status: PlanVersionStatus;
  effectiveDate: string;
  nextReviewDate?: string;
  publishedAt?: string;
  trainerNotes: string;
  memberInfo: MemberPlanningInfo;
  meals: DietMeal[];
}

export interface WorkoutExerciseLog {
  id: string;
  memberId: string;
  planId: string;
  dayId: string;
  exerciseId: string;
  exerciseName: string;
  actualWeight: string;
  actualReps: string;
  notes?: string;
  completedAt: string;
}

export interface ProgressMeasurement {
  id: string;
  memberId: string;
  date: string;
  weightKg: number;
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  hipCm?: number;
  notes?: string;
}

export interface CoachingFeedback {
  id: string;
  memberId: string;
  authorRole: "TRAINER" | "MEMBER";
  authorName: string;
  topic: "General" | "Workout" | "Diet";
  message: string;
  createdAt: string;
}
