import type { AttendanceSession } from "@/types/attendance";

const DHAKA_TIMEZONE = "Asia/Dhaka";

/** Formats an ISO timestamp into Asia/Dhaka local time (e.g., "07:15 AM"). */
export function formatDhakaTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/** Formats an ISO timestamp into Asia/Dhaka local date (e.g., "28 Dec 2026"). */
export function formatDhakaDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Returns YYYY-MM-DD key in Asia/Dhaka timezone for calendar grouping & filtering. */
export function getDhakaDateKey(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "12";
  const day = parts.find((p) => p.type === "day")?.value ?? "28";
  return `${year}-${month}-${day}`;
}

/** Formats total minutes into compact "01h 24m" or "45m" format. */
export function formatDurationMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins}m`;
  return `${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m`;
}

/** Computes elapsed minutes from a server-recorded checkInAt ISO timestamp. */
export function computeElapsedMinutes(
  checkInAt: string,
  referenceNowMs: number
): number {
  const startMs = new Date(checkInAt).getTime();
  if (Number.isNaN(startMs)) return 0;
  return Math.max(0, Math.floor((referenceNowMs - startMs) / 60_000));
}

/** Computes final duration in minutes between check-in and check-out timestamps. */
export function computeDurationMinutes(
  checkInAt: string,
  checkOutAt: string
): number {
  const startMs = new Date(checkInAt).getTime();
  const endMs = new Date(checkOutAt).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0;
  return Math.max(1, Math.round((endMs - startMs) / 60_000));
}

/** Exports filtered attendance sessions to a downloadable CSV file. */
export function exportAttendanceToCsv(sessions: AttendanceSession[]): void {
  const headers = [
    "Member ID",
    "Member Name",
    "Phone",
    "Package",
    "Date (Asia/Dhaka)",
    "Check-In",
    "Check-Out",
    "Duration",
    "Status",
  ];

  const rows = sessions.map((s) => [
    s.memberId,
    `"${s.memberName.replaceAll('"', '""')}"`,
    s.phone,
    `"${s.packageName}"`,
    getDhakaDateKey(s.checkInAt),
    formatDhakaTime(s.checkInAt),
    s.checkOutAt ? formatDhakaTime(s.checkOutAt) : "",
    s.durationMinutes !== undefined ? formatDurationMinutes(s.durationMinutes) : "Active",
    s.status,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `iron-house-attendance-${getDhakaDateKey(new Date().toISOString())}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
