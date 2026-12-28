import type { MembershipStatus, PaymentStatus } from "./index";

export type CardGenerationStatus = "generated" | "not_generated";
export type MemberApprovalStatus = "approved" | "pending" | "rejected";

export interface GymCardBranding {
  gymName: string;
  gymSubtitle: string;
  gymLogoUrl?: string;
  accentColor: string;
}

export interface MemberCardData {
  id: string;
  memberId: string;
  memberName: string;
  memberPhoto?: string;
  memberInitials: string;
  phone: string;
  packageName: string;
  validUntil: string;
  dueAmount: number;
  approvalStatus: MemberApprovalStatus;
  membershipStatus: MembershipStatus;
  paymentStatus: PaymentStatus;
  gymName: string;
  gymSubtitle: string;
  gymLogo?: string;
  accentColor: string;
  qrToken: string;
  cardGeneratedAt?: string;
  cardStatus: CardGenerationStatus;
}

export type AttendanceSessionStatus =
  | "checked_in"
  | "checked_out"
  | "rejected";

export interface AttendanceSessionRecord {
  id: string;
  memberId: string;
  memberName: string;
  phone: string;
  attendanceDate: string;
  checkInTime: string;
  checkOutTime?: string;
  duration?: string;
  attendanceStatus: AttendanceSessionStatus;
  note?: string;
  lastScanTimestamp: number;
}

export interface GymAccessPolicy {
  allowDueCheckIn: boolean;
  maxAllowedDueBDT: number;
  duplicateScanCooldownSeconds: number;
}
