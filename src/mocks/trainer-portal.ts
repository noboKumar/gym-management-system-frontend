import type { StatusVariant } from "@/types";

export interface TrainerAssignedMember {
  id: string;
  name: string;
  plan: string;
  primaryGoal: string;
  sessionsCompleted: number;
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
  sessionsCount: number;
  baseRetainer: number;
  sessionBonus: number;
  totalAmount: number;
  paidAt: string;
  status: Extract<StatusVariant, "paid" | "pending">;
}

export const MOCK_TRAINER_OVERVIEW = {
  assignedMembersCount: 14,
  todaysSessionsCount: 4,
  upcomingSessionsCount: 9,
  completedThisMonth: 42,
  monthlyCompensation: 5480,
  nextPayoutDate: "2027-01-01",
};

export const MOCK_TRAINER_ASSIGNED_MEMBERS: TrainerAssignedMember[] = [
  {
    id: "tm_01",
    name: "Elena Rostova",
    plan: "Premium",
    primaryGoal: "Deadlift 315 lb target",
    sessionsCompleted: 18,
    lastSessionDate: "2026-12-26",
    status: "active",
  },
  {
    id: "tm_02",
    name: "Devon Brooks",
    plan: "Premium",
    primaryGoal: "Hypertrophy & upper-body strength",
    sessionsCompleted: 11,
    lastSessionDate: "2026-12-25",
    status: "active",
  },
  {
    id: "tm_03",
    name: "Amara Okafor",
    plan: "Standard + PT",
    primaryGoal: "Athletic conditioning & 5K pace",
    sessionsCompleted: 9,
    lastSessionDate: "2026-12-23",
    status: "expiring",
  },
  {
    id: "tm_04",
    name: "Lucas Meyer",
    plan: "Premium",
    primaryGoal: "Post-rehab squat mechanics",
    sessionsCompleted: 14,
    lastSessionDate: "2026-12-22",
    status: "active",
  },
];

export const MOCK_TRAINER_SESSIONS: TrainingSession[] = [
  {
    id: "ses_01",
    memberName: "Devon Brooks",
    focus: "Upper Body Push / Bench Progression",
    dateLabel: "Today",
    timeSlot: "2:00 PM – 3:00 PM",
    location: "Platform 3",
    bucket: "today",
  },
  {
    id: "ses_02",
    memberName: "Lucas Meyer",
    focus: "Squat Tempo & Hip Mobility",
    dateLabel: "Today",
    timeSlot: "4:30 PM – 5:30 PM",
    location: "Coaching Bay 1",
    bucket: "today",
  },
  {
    id: "ses_03",
    memberName: "Elena Rostova",
    focus: "Deadlift Heavy Singles",
    dateLabel: "Tue, Dec 29",
    timeSlot: "6:00 PM – 7:00 PM",
    location: "Platform 1",
    bucket: "upcoming",
  },
  {
    id: "ses_04",
    memberName: "Amara Okafor",
    focus: "Sled Conditioning & Core",
    dateLabel: "Wed, Dec 30",
    timeSlot: "7:30 AM – 8:30 AM",
    location: "Functional Turf",
    bucket: "upcoming",
  },
  {
    id: "ses_05",
    memberName: "Elena Rostova",
    focus: "Barbell Technique Check-In",
    dateLabel: "Sat, Dec 26",
    timeSlot: "6:00 PM – 7:00 PM",
    location: "Coaching Bay 2",
    bucket: "completed",
  },
  {
    id: "ses_06",
    memberName: "Devon Brooks",
    focus: "Hypertrophy Pull Block",
    dateLabel: "Fri, Dec 25",
    timeSlot: "10:00 AM – 11:00 AM",
    location: "Strength Floor",
    bucket: "completed",
  },
];

export const MOCK_TRAINER_PAYOUTS: TrainerPayoutRecord[] = [
  {
    id: "tp_01",
    period: "Dec 16 – Dec 31, 2026",
    sessionsCount: 22,
    baseRetainer: 1600,
    sessionBonus: 1210,
    totalAmount: 2810,
    paidAt: "2027-01-01",
    status: "pending",
  },
  {
    id: "tp_02",
    period: "Dec 01 – Dec 15, 2026",
    sessionsCount: 20,
    baseRetainer: 1600,
    sessionBonus: 1070,
    totalAmount: 2670,
    paidAt: "2026-12-16",
    status: "paid",
  },
  {
    id: "tp_03",
    period: "Nov 16 – Nov 30, 2026",
    sessionsCount: 21,
    baseRetainer: 1600,
    sessionBonus: 1145,
    totalAmount: 2745,
    paidAt: "2026-12-01",
    status: "paid",
  },
];
