import { create } from "zustand";
import { computeDurationMinutes } from "@/lib/attendance-utils";
import {
  MOCK_ATTENDANCE_SESSIONS,
  MOCK_SCANNER_TERMINALS,
} from "@/mocks/bd-attendance-sessions";
import type { BDMemberRecord } from "@/mocks/bd-members";
import type {
  AttendanceMethod,
  AttendanceSession,
  ScannerTerminal,
  TerminalStatus,
} from "@/types/attendance";

export interface ScanResult {
  tone: "success" | "warning" | "error";
  action?: "CHECK_IN" | "CHECK_OUT";
  memberName?: string;
  memberId?: string;
  memberPhoto?: string;
  message: string;
}

interface AttendanceActionInput {
  member: BDMemberRecord;
  method: AttendanceMethod;
  terminalId?: string;
  terminalName?: string;
}

interface ManualAttendanceInput {
  member: BDMemberRecord;
  staffName: string;
  reason: string;
}

interface AttendanceState {
  sessions: AttendanceSession[];
  terminals: ScannerTerminal[];
  lastScanByMember: Record<string, number>;
  allowDueCheckIn: boolean;
  cooldownSeconds: number;
  setAllowDueCheckIn: (allow: boolean) => void;
  processAttendanceAction: (input: AttendanceActionInput) => ScanResult;
  processQrOrMemberScan: (member: BDMemberRecord) => ScanResult;
  recordManualAttendance: (input: ManualAttendanceInput) => ScanResult;
  manualCheckOut: (
    sessionId: string,
    staffName?: string,
    reason?: string
  ) => void;
  registerTerminal: (input: {
    name: string;
    location: string;
    type: ScannerTerminal["type"];
  }) => void;
  setTerminalStatus: (terminalId: string, status: TerminalStatus) => void;
}

export const useAttendanceStore = create<AttendanceState>((set, get) => ({
  sessions: MOCK_ATTENDANCE_SESSIONS,
  terminals: MOCK_SCANNER_TERMINALS,
  lastScanByMember: {},
  allowDueCheckIn: true,
  cooldownSeconds: 5,

  setAllowDueCheckIn: (allowDueCheckIn) => set({ allowDueCheckIn }),

  processAttendanceAction: ({ member, method, terminalId, terminalName }) => {
    const state = get();
    const nowMs = Date.now();

    if (terminalId) {
      const terminal = state.terminals.find((t) => t.id === terminalId);
      if (terminal && terminal.status !== "enabled") {
        return {
          tone: "error",
          message: `Terminal "${terminal.name}" is ${terminal.status}. Scan rejected.`,
        };
      }
    }

    const lastScan = state.lastScanByMember[member.memberId] ?? 0;
    if (nowMs - lastScan < state.cooldownSeconds * 1000) {
      return {
        tone: "warning",
        memberName: member.name,
        memberId: member.memberId,
        memberPhoto: member.photoUrl,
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
            checkInMethod: method,
            terminalId,
            terminalName,
            note: message,
          },
          ...prev.sessions,
        ],
      }));

      return {
        tone: "error",
        memberName: member.name,
        memberId: member.memberId,
        memberPhoto: member.photoUrl,
        message,
      };
    }

    if (!state.allowDueCheckIn && member.dueAmount > 0) {
      return {
        tone: "error",
        memberName: member.name,
        memberId: member.memberId,
        memberPhoto: member.photoUrl,
        message: `Blocked by due policy: ${member.name} has ৳${member.dueAmount.toLocaleString("en-IN")} due.`,
      };
    }

    const activeSession = state.sessions.find(
      (s) => s.memberId === member.memberId && s.status === "INSIDE_GYM"
    );

    const nowIso = new Date(nowMs).toISOString();

    const updateTerminals = (prevTerminals: ScannerTerminal[]) =>
      terminalId
        ? prevTerminals.map((t) =>
            t.id === terminalId
              ? { ...t, lastActivityAt: nowIso, totalScans: t.totalScans + 1 }
              : t
          )
        : prevTerminals;

    if (activeSession) {
      const durationMinutes = computeDurationMinutes(
        activeSession.checkInAt,
        nowIso
      );
      set((prev) => ({
        lastScanByMember: { ...prev.lastScanByMember, [member.memberId]: nowMs },
        terminals: updateTerminals(prev.terminals),
        sessions: prev.sessions.map((s) =>
          s.id === activeSession.id
            ? {
                ...s,
                checkOutAt: nowIso,
                durationMinutes,
                status: "CHECKED_OUT",
                checkOutMethod: method,
              }
            : s
        ),
      }));

      return {
        tone: "success",
        action: "CHECK_OUT",
        memberName: member.name,
        memberId: member.memberId,
        memberPhoto: member.photoUrl,
        message: `Checked OUT: ${member.name} (${member.memberId}) via ${method.replace("_", " ")}.`,
      };
    }

    set((prev) => ({
      lastScanByMember: { ...prev.lastScanByMember, [member.memberId]: nowMs },
      terminals: updateTerminals(prev.terminals),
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
          checkInMethod: method,
          terminalId,
          terminalName,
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
      action: "CHECK_IN",
      memberName: member.name,
      memberId: member.memberId,
      memberPhoto: member.photoUrl,
      message:
        member.dueAmount > 0
          ? `Checked IN: ${member.name} (Due reminder: ৳${member.dueAmount.toLocaleString("en-IN")}).`
          : `Checked IN: ${member.name} (${member.memberId}) via ${method.replace("_", " ")}.`,
    };
  },

  processQrOrMemberScan: (member) =>
    get().processAttendanceAction({
      member,
      method: "QR_SCANNER",
      terminalId: "term_gate_01",
      terminalName: "Main Entrance HID Gate",
    }),

  recordManualAttendance: ({ member, staffName, reason }) => {
    const state = get();
    const nowIso = new Date().toISOString();
    const activeSession = state.sessions.find(
      (s) => s.memberId === member.memberId && s.status === "INSIDE_GYM"
    );

    if (activeSession) {
      const durationMinutes = computeDurationMinutes(
        activeSession.checkInAt,
        nowIso
      );
      set((prev) => ({
        sessions: prev.sessions.map((s) =>
          s.id === activeSession.id
            ? {
                ...s,
                checkOutAt: nowIso,
                durationMinutes,
                status: "CHECKED_OUT",
                checkOutMethod: "ADMIN_MANUAL",
                note: `Manual check-out: ${reason}`,
                auditTrail: [
                  ...(s.auditTrail ?? []),
                  {
                    id: `aud_${Date.now()}`,
                    staffName,
                    action: "MANUAL_CHECK_OUT",
                    reason,
                    originalValues: "Status: INSIDE_GYM",
                    updatedValues: `Checked out at ${nowIso}`,
                    timestamp: nowIso,
                  },
                ],
              }
            : s
        ),
      }));
      return {
        tone: "success",
        action: "CHECK_OUT",
        memberName: member.name,
        memberId: member.memberId,
        message: `Manual Check-Out recorded for ${member.name} by ${staffName}.`,
      };
    }

    set((prev) => ({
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
          checkInMethod: "ADMIN_MANUAL",
          note: `Manual check-in: ${reason}`,
          auditTrail: [
            {
              id: `aud_${Date.now()}`,
              staffName,
              action: "MANUAL_CHECK_IN",
              reason,
              updatedValues: `Checked in at ${nowIso}`,
              timestamp: nowIso,
            },
          ],
        },
        ...prev.sessions,
      ],
    }));

    return {
      tone: "success",
      action: "CHECK_IN",
      memberName: member.name,
      memberId: member.memberId,
      message: `Manual Check-In recorded for ${member.name} by ${staffName}.`,
    };
  },

  manualCheckOut: (
    sessionId,
    staffName = "Tariq Mahmud (Admin)",
    reason = "Reception manual check-out"
  ) => {
    const nowIso = new Date().toISOString();
    set((prev) => ({
      sessions: prev.sessions.map((s) => {
        if (s.id !== sessionId || s.status !== "INSIDE_GYM") return s;
        return {
          ...s,
          checkOutAt: nowIso,
          durationMinutes: computeDurationMinutes(s.checkInAt, nowIso),
          status: "CHECKED_OUT",
          checkOutMethod: "ADMIN_MANUAL",
          note: reason,
          auditTrail: [
            ...(s.auditTrail ?? []),
            {
              id: `aud_${Date.now()}`,
              staffName,
              action: "CORRECTION",
              reason,
              originalValues: "Status: INSIDE_GYM",
              updatedValues: `Checked out manually at ${nowIso}`,
              timestamp: nowIso,
            },
          ],
        };
      }),
    }));
  },

  registerTerminal: ({ name, location, type }) => {
    const id = `term_${Date.now().toString(36)}`;
    set((prev) => ({
      terminals: [
        {
          id,
          name,
          location,
          type,
          status: "enabled",
          totalScans: 0,
          tokenPrefix: `ihf_${id.slice(0, 8)}_***`,
        },
        ...prev.terminals,
      ],
    }));
  },

  setTerminalStatus: (terminalId, status) => {
    set((prev) => ({
      terminals: prev.terminals.map((t) =>
        t.id === terminalId ? { ...t, status } : t
      ),
    }));
  },
}));
