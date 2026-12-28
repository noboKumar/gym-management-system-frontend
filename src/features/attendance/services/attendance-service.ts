import { apiClient } from "@/lib/api-client";
import type {
  AttendanceMethod,
  AttendanceSession,
  ScannerTerminal,
} from "@/types/attendance";

export interface AttendanceCheckRequest {
  qrToken?: string;
  method: AttendanceMethod;
  terminalId?: string;
}

export interface NetworkScannerPayload {
  qrToken: string;
  terminalId: string;
  scannedAt: string;
}

export const NETWORK_SCANNER_API_CONTRACT = {
  endpoint: "POST /api/v1/attendance/scanner-events",
  headers: {
    Authorization: "Bearer <TERMINAL_DEVICE_TOKEN>",
    "X-Terminal-ID": "<TERMINAL_ID>",
    "Content-Type": "application/json",
  },
  note: "Hardware capability varies: standard USB/Bluetooth HID scanners act as keyboard-wedge devices (no two-way audio/LED feedback from server), whereas authenticated network scanners consume this JSON response.",
} as const;

/**
 * Unified backend-ready attendance service.
 * Both SELF_SERVICE and QR_SCANNER methods target the same backend service.
 */
export const attendanceService = {
  async submitAttendance(
    payload: AttendanceCheckRequest
  ): Promise<AttendanceSession> {
    return apiClient.post<AttendanceSession>("/attendance/check", payload);
  },

  async listTerminals(): Promise<ScannerTerminal[]> {
    return apiClient.get<ScannerTerminal[]>("/attendance/terminals");
  },
};
