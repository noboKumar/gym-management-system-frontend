import type { MembershipStatus } from "./index";

export type AttendanceSessionState =
  | "INSIDE_GYM"
  | "CHECKED_OUT"
  | "REJECTED";

export interface AttendanceSession {
  id: string;
  memberId: string;
  memberName: string;
  memberPhoto?: string;
  memberInitials: string;
  phone: string;
  packageName: string;
  membershipStatus: MembershipStatus;
  /** ISO 8601 UTC timestamp recorded by backend on check-in. */
  checkInAt: string;
  /** ISO 8601 UTC timestamp recorded by backend on check-out. */
  checkOutAt?: string;
  /** Final persisted duration in minutes (computed on check-out). */
  durationMinutes?: number;
  status: AttendanceSessionState;
  note?: string;
}

export interface AttendanceStatsSummary {
  currentlyInsideCount: number;
  totalVisitsToday: number;
  totalVisitsThisMonth: number;
  averageDurationMinutes: number;
  uniqueMembersToday: number;
}
