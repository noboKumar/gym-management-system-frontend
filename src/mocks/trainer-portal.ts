import type { StatusVariant } from "@/types";

export type TrainerCompensationModel =
  | "Monthly Salary"
  | "Per-Session"
  | "Commission-Based";

export interface TrainerAssignedMember {
  id: string;
  memberId: string;
  name: string;
  phone: string;
  plan: string;
  primaryGoal: string;
  sessionsCompleted: number;
  remainingPtSessions: number;
  lastSessionDate: string;
  status: Extract<StatusVariant, "active" | "expiring">;
}

export interface TrainingSession {
  id: string;
  memberName: string;
  focus: string;
  dateLabel: string;
  timeSlot: string;
  location: string;
  bucket: "today" | "upcoming" | "completed";
}

export interface TrainerPayoutRecord {
  id: string;
  period: string;
  compensationModel: TrainerCompensationModel;
  sessionsCount: number;
  baseSalary: number;
  sessionCommission: number;
  totalAmount: number;
  paidAt: string;
  status: Extract<StatusVariant, "paid" | "pending">;
}

export const MOCK_TRAINER_OVERVIEW = {
  assignedMembersCount: 14,
  todaysSessionsCount: 4,
  upcomingSessionsCount: 9,
  completedThisMonth: 38,
  compensationModel: "Monthly Salary + Commission" as const,
  monthlyCompensation: 32500,
  nextPayoutDate: "2027-01-05",
};

export const MOCK_TRAINER_ASSIGNED_MEMBERS: TrainerAssignedMember[] = [
  {
    id: "tm_01",
    memberId: "MEM-000124",
    name: "Arif Rahman",
    phone: "01712345678",
    plan: "Quarterly Standard",
    primaryGoal: "Fat loss & strength base",
    sessionsCompleted: 10,
    remainingPtSessions: 2,
    lastSessionDate: "2026-12-27",
    status: "active",
  },
  {
    id: "tm_02",
    memberId: "MEM-000125",
    name: "Nusrat Jahan",
    phone: "01819876543",
    plan: "6-Month Pro + PT",
    primaryGoal: "Core strength & mobility",
    sessionsCompleted: 8,
    remainingPtSessions: 4,
    lastSessionDate: "2026-12-28",
    status: "active",
  },
  {
    id: "tm_03",
    memberId: "MEM-000126",
    name: "Tanvir Hasan",
    phone: "01911224455",
    plan: "Monthly Basic",
    primaryGoal: "Muscle hypertrophy",
    sessionsCompleted: 6,
    remainingPtSessions: 0,
    lastSessionDate: "2026-12-26",
    status: "expiring",
  },
];

export const MOCK_TRAINER_SESSIONS: TrainingSession[] = [
  {
    id: "ses_01",
    memberName: "Arif Rahman (01712345678)",
    focus: "Upper Body Push / Bench Progression",
    dateLabel: "Today",
    timeSlot: "6:30 PM – 7:30 PM",
    location: "Strength Floor",
    bucket: "today",
  },
  {
    id: "ses_02",
    memberName: "Nusrat Jahan (01819876543)",
    focus: "Deadlift Form & Core Stability",
    dateLabel: "Today",
    timeSlot: "8:00 PM – 9:00 PM",
    location: "Coaching Bay 1",
    bucket: "today",
  },
  {
    id: "ses_03",
    memberName: "Tanvir Hasan (01911224455)",
    focus: "Lower Body Squat Block",
    dateLabel: "Tue, Dec 29",
    timeSlot: "7:00 PM – 8:00 PM",
    location: "Platform 2",
    bucket: "upcoming",
  },
  {
    id: "ses_04",
    memberName: "Nusrat Jahan (01819876543)",
    focus: "Barbell Technique Check-In",
    dateLabel: "Sun, Dec 27",
    timeSlot: "8:10 AM – 9:10 AM",
    location: "Coaching Bay 1",
    bucket: "completed",
  },
];

export const MOCK_TRAINER_PAYOUTS: TrainerPayoutRecord[] = [
  {
    id: "tp_01",
    period: "December 2026",
    compensationModel: "Monthly Salary",
    sessionsCount: 38,
    baseSalary: 20000,
    sessionCommission: 12500,
    totalAmount: 32500,
    paidAt: "2027-01-05",
    status: "pending",
  },
  {
    id: "tp_02",
    period: "November 2026",
    compensationModel: "Monthly Salary",
    sessionsCount: 34,
    baseSalary: 20000,
    sessionCommission: 10800,
    totalAmount: 30800,
    paidAt: "2026-12-05",
    status: "paid",
  },
  {
    id: "tp_03",
    period: "October 2026",
    compensationModel: "Per-Session",
    sessionsCount: 40,
    baseSalary: 18000,
    sessionCommission: 12000,
    totalAmount: 30000,
    paidAt: "2026-11-05",
    status: "paid",
  },
];
