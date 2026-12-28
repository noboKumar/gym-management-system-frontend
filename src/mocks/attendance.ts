export interface AttendanceSummary {
  visitsThisMonth: number;
  monthlyGoal: number;
  currentStreakDays: number;
  averageDurationMinutes: number;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  checkInTime: string;
  zone: string;
  durationMinutes: number;
  source: "Front Desk" | "Demo Check-In";
}

export const MOCK_MEMBER_ATTENDANCE_SUMMARY: AttendanceSummary = {
  visitsThisMonth: 16,
  monthlyGoal: 20,
  currentStreakDays: 4,
  averageDurationMinutes: 68,
};

export const MOCK_MEMBER_ATTENDANCE_HISTORY: AttendanceRecord[] = [
  {
    id: "att_01",
    date: "2026-12-27",
    checkInTime: "07:12 AM",
    zone: "Strength Floor",
    durationMinutes: 74,
    source: "Front Desk",
  },
  {
    id: "att_02",
    date: "2026-12-26",
    checkInTime: "06:05 PM",
    zone: "Coaching Bay 2",
    durationMinutes: 60,
    source: "Front Desk",
  },
  {
    id: "att_03",
    date: "2026-12-24",
    checkInTime: "07:30 AM",
    zone: "Strength Floor",
    durationMinutes: 72,
    source: "Front Desk",
  },
  {
    id: "att_04",
    date: "2026-12-22",
    checkInTime: "05:48 PM",
    zone: "Functional Turf",
    durationMinutes: 65,
    source: "Front Desk",
  },
];
