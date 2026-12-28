import type { MembershipStatus } from "./index";

export type AttendanceSessionState =
  | "INSIDE_GYM"
  | "CHECKED_OUT"
  | "REJECTED";

export type AttendanceMethod =
  | "SELF_SERVICE"
  | "QR_SCANNER"
  | "ADMIN_MANUAL";

export interface AttendanceAuditEntry {
  id: string;
  staffName: string;
  action: "MANUAL_CHECK_IN" | "MANUAL_CHECK_OUT" | "CORRECTION";
  reason: string;
  originalValues?: string;
  updatedValues: string;
  timestamp: string;
}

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
  checkInMethod: AttendanceMethod;
  checkOutMethod?: AttendanceMethod;
  terminalId?: string;
  terminalName?: string;
  note?: string;
  auditTrail?: AttendanceAuditEntry[];
}

export type TerminalStatus = "enabled" | "disabled" | "revoked";

export interface ScannerTerminal {
  id: string;
  name: string;
  location: string;
  type: "HID_SCANNER" | "NETWORK_SCANNER" | "TABLET_KIOSK";
  status: TerminalStatus;
  lastActivityAt?: string;
  totalScans: number;
  tokenPrefix: string;
}

export interface AttendanceStatsSummary {
  currentlyInsideCount: number;
  totalVisitsToday: number;
  totalVisitsThisMonth: number;
  averageDurationMinutes: number;
  uniqueMembersToday: number;
}
