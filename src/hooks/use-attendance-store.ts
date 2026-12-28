import { create } from "zustand";
import { computeDurationMinutes } from "@/lib/attendance-utils";
import { MOCK_ATTENDANCE_SESSIONS } from "@/mocks/bd-attendance-sessions";
import type { BDMemberRecord } from "@/mocks/bd-members";
import type { AttendanceSession } from "@/types/attendance";

export interface ScanResult {
  tone: "success" | "warning" | "error";
  message: string;
}

interface AttendanceState {
  sessions: AttendanceSession[];
  lastScanByMember: Record<string, number>;
  allowDueCheckIn: boolean;
  cooldownSeconds: number;
  setAllowDueCheckIn: (allow: boolean) => void;
  processQrOrMemberScan: (member: BDMemberRecord) => ScanResult;
  manualCheckOut: (sessionId: string) => void;
}

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  sessions: MOCK_ATTENDANCE_SESSIONS,
  lastScanByMember: {},
  allowDueCheckIn: true,
  cooldownSeconds: 5,

  setAllowDueCheckIn: (allowDueCheckIn) => set({ allowDueCheckIn }),

  processQrOrMemberScan: (member) => {
    const state = get();
    const nowMs = Date.now();
    const lastScan = state.lastScanByMember[member.memberId] ?? 0;

    if (nowMs - lastScan < state.cooldownSeconds * 1000) {
      return {
        tone: "warning",
        message: `Duplicate scan ignored for ${member.name}. Wait ${state.cooldownSeconds}s between scans.`,
      };
    }

    // Membership eligibility checks
    if (member.membershipStatus !== "active") {
      const reasonMap: Record<string, string> = {
        expired: `Expiry warning: ${member.name}'s membership expired on ${member.validUntil}.`,
        frozen: `Frozen membership warning: ${member.name}'s account is frozen.`,
        suspended: `Rejected: ${member.name}'s membership is suspended.`,
        pending: `Rejected: ${member.name}'s application is pending approval.`,
      };
      const message =
        reasonMap[member.membershipStatus] ??
        `Check-in rejected (${member.membershipStatus}).`;

      const nowIso = new Date(nowMs).toISOString();
      set((prev) => ({
        lastScanByMember: { ...prev.lastScanByMember, [member.memberId]: nowMs },
        sessions: [
          {
            id: `att_${prev.sessions.length + 200}`,
            memberId: member.memberId,
            memberName: member.name,
            memberPhoto: member.photoUrl,
            memberInitials: member.photoInitials,
            phone: member.phone,
            packageName: member.packageName,
            membershipStatus: member.membershipStatus,
            checkInAt: nowIso,
            status: "REJECTED",
            note: message,
          },
          ...prev.sessions,
        ],
      }));

      return { tone: "error", message };
    }

    if (!state.allowDueCheckIn && member.dueAmount > 0) {
      return {
        tone: "error",
        message: `Blocked by due policy: ${member.name} has ৳${member.dueAmount.toLocaleString("en-IN")} due.`,
      };
    }

    const activeSession = state.sessions.find(
      (s) => s.memberId === member.memberId && s.status === "INSIDE_GYM"
    );

    const nowIso = new Date(nowMs).toISOString();

    if (activeSession) {
      const durationMinutes = computeDurationMinutes(
        activeSession.checkInAt,
        nowIso
      );
      set((prev) => ({
        lastScanByMember: { ...prev.lastScanByMember, [member.memberId]: nowMs },
        sessions: prev.sessions.map((s) =>
          s.id === activeSession.id
            ? {
                ...s,
                checkOutAt: nowIso,
                durationMinutes,
                status: "CHECKED_OUT",
              }
            : s
        ),
      }));

      return {
        tone: "success",
        message: `Checked OUT: ${member.name} (${member.memberId}). Session completed.`,
      };
    }

    // Start a brand-new session
    set((prev) => ({
      lastScanByMember: { ...prev.lastScanByMember, [member.memberId]: nowMs },
      sessions: [
        {
          id: `att_${prev.sessions.length + 200}`,
          memberId: member.memberId,
          memberName: member.name,
          memberPhoto: member.photoUrl,
          memberInitials: member.photoInitials,
          phone: member.phone,
          packageName: member.packageName,
          membershipStatus: member.membershipStatus,
          checkInAt: nowIso,
          status: "INSIDE_GYM",
          note:
            member.dueAmount > 0
              ? `Allowed with ৳${member.dueAmount.toLocaleString("en-IN")} due`
              : undefined,
        },
        ...prev.sessions,
      ],
    }));

    return {
      tone: member.dueAmount > 0 ? "warning" : "success",
      message:
        member.dueAmount > 0
          ? `Checked IN: ${member.name} (Due reminder: ৳${member.dueAmount.toLocaleString("en-IN")}).`
          : `Checked IN: ${member.name} (${member.memberId}). Live timer started.`,
    };
  },

  manualCheckOut: (sessionId) => {
    const nowIso = new Date().toISOString();
    set((prev) => ({
      sessions: prev.sessions.map((s) => {
        if (s.id !== sessionId || s.status !== "INSIDE_GYM") return s;
        return {
          ...s,
          checkOutAt: nowIso,
          durationMinutes: computeDurationMinutes(s.checkInAt, nowIso),
          status: "CHECKED_OUT",
          note: "Manual reception check-out",
        };
      }),
    }));
  },
}));
