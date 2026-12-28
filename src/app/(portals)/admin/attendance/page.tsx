"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QRScanner } from "@/features/membership-cards/components/QRScanner";
import { ROUTES } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS, type BDMemberRecord } from "@/mocks/bd-members";
import type {
  AttendanceSessionRecord,
  GymAccessPolicy,
} from "@/types/membership-card";

const INITIAL_SESSIONS: AttendanceSessionRecord[] = [
  {
    id: "att_s_01",
    memberId: "MEM-000125",
    memberName: "Nusrat Jahan",
    phone: "01819876543",
    attendanceDate: "28 December 2026",
    checkInTime: "08:10 AM",
    attendanceStatus: "checked_in",
    lastScanTimestamp: 0,
  },
  {
    id: "att_s_02",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    phone: "01712345678",
    attendanceDate: "28 December 2026",
    checkInTime: "07:12 AM",
    checkOutTime: "09:05 AM",
    duration: "1 hour 53 minutes",
    attendanceStatus: "checked_out",
    lastScanTimestamp: 0,
  },
];

function formatNowTime(): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

export default function AdminFrontDeskAttendancePage() {
  const { locale } = useLanguage();
  const [query, setQuery] = React.useState("ihf_qr_mem000124_a91f");
  const [sessions, setSessions] =
    React.useState<AttendanceSessionRecord[]>(INITIAL_SESSIONS);
  const [scanFeedback, setScanFeedback] = React.useState<{
    tone: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const [policy, setPolicy] = React.useState<GymAccessPolicy>({
    allowDueCheckIn: true,
    maxAllowedDueBDT: 2000,
    duplicateScanCooldownSeconds: 5,
  });

  const findMember = React.useCallback((input: string): BDMemberRecord | undefined => {
    const q = input.trim().toLowerCase();
    if (!q) return undefined;
    return MOCK_BD_MEMBERS.find(
      (m) =>
        m.qrToken.toLowerCase() === q ||
        m.memberId.toLowerCase() === q ||
        m.phone.includes(q) ||
        m.name.toLowerCase().includes(q)
    );
  }, []);

  const matchedMember = React.useMemo(
    () => findMember(query),
    [findMember, query]
  );

  const activeSessionForMatched = React.useMemo(() => {
    if (!matchedMember) return undefined;
    return sessions.find(
      (s) =>
        s.memberId === matchedMember.memberId &&
        s.attendanceStatus === "checked_in"
    );
  }, [matchedMember, sessions]);

  const handleScan = (rawInput: string) => {
    const member = findMember(rawInput);
    if (!member) {
      setScanFeedback({
        tone: "error",
        message: `Unrecognized QR token or member identifier "${rawInput}".`,
      });
      return;
    }

    const nowMs = Date.now();
    const recentScan = sessions.find(
      (s) =>
        s.memberId === member.memberId &&
        s.lastScanTimestamp > 0 &&
        nowMs - s.lastScanTimestamp <
          policy.duplicateScanCooldownSeconds * 1000
    );

    if (recentScan) {
      setScanFeedback({
        tone: "warning",
        message: `Duplicate scan ignored for ${member.name}. Please wait ${policy.duplicateScanCooldownSeconds}s between scans.`,
      });
      return;
    }

    // Check membership eligibility rules
    if (member.membershipStatus !== "active") {
      const reasonMap: Record<string, string> = {
        expired: `Expiry warning: ${member.name}'s membership expired on ${formatDate(member.validUntil)}.`,
        frozen: `Frozen membership warning: ${member.name}'s account is currently frozen.`,
        suspended: `Rejected: ${member.name}'s membership is suspended.`,
        pending: `Rejected: ${member.name}'s membership is still pending activation.`,
      };

      const msg =
        reasonMap[member.membershipStatus] ??
        `Check-in rejected (${member.membershipStatus}).`;

      setSessions((prev) => [
        {
          id: `att_s_${prev.length + 10}`,
          memberId: member.memberId,
          memberName: member.name,
          phone: member.phone,
          attendanceDate: "28 December 2026",
          checkInTime: formatNowTime(),
          attendanceStatus: "rejected",
          note: msg,
          lastScanTimestamp: nowMs,
        },
        ...prev,
      ]);

      setScanFeedback({ tone: "error", message: msg });
      return;
    }

    if (!policy.allowDueCheckIn && member.dueAmount > 0) {
      const msg = `Blocked by due policy: ${member.name} has ${formatBDT(member.dueAmount)} outstanding due.`;
      setScanFeedback({ tone: "error", message: msg });
      return;
    }

    // Session state machine: Active session -> Check-out; Otherwise -> Check-in
    const openSession = sessions.find(
      (s) =>
        s.memberId === member.memberId && s.attendanceStatus === "checked_in"
    );

    if (openSession) {
      const outTime = formatNowTime();
      setSessions((prev) =>
        prev.map((s) =>
          s.id === openSession.id
            ? {
                ...s,
                checkOutTime: outTime,
                duration: "1 hour 42 minutes",
                attendanceStatus: "checked_out",
                lastScanTimestamp: nowMs,
              }
            : s
        )
      );
      setScanFeedback({
        tone: "success",
        message: `Checked OUT: ${member.name} (${member.memberId}) at ${outTime}.`,
      });
    } else {
      const inTime = formatNowTime();
      setSessions((prev) => [
        {
          id: `att_s_${prev.length + 10}`,
          memberId: member.memberId,
          memberName: member.name,
          phone: member.phone,
          attendanceDate: "28 December 2026",
          checkInTime: inTime,
          attendanceStatus: "checked_in",
          note:
            member.dueAmount > 0
              ? `Allowed with ${formatBDT(member.dueAmount)} due`
              : undefined,
          lastScanTimestamp: nowMs,
        },
        ...prev,
      ]);
      setScanFeedback({
        tone: member.dueAmount > 0 ? "warning" : "success",
        message:
          member.dueAmount > 0
            ? `Checked IN: ${member.name} at ${inTime} (Due reminder: ${formatBDT(member.dueAmount)}).`
            : `Checked IN: ${member.name} (${member.memberId}) at ${inTime}.`,
      });
    }
  };

  const handleManualCheckout = (sessionId: string) => {
    const outTime = formatNowTime();
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              checkOutTime: outTime,
              duration: "Manual check-out",
              attendanceStatus: "checked_out",
              note: "Corrected manually by reception",
            }
          : s
      )
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "ফ্রন্ট ডেস্ক ও QR চেক-ইন/আউট"
            : "Front Desk QR Check-In & Check-Out"
        }
        description="Scan member QR cards, mobile numbers, or Member IDs. Simulated client session state (backend will enforce concurrency)."
      />

      {/* Scanner & Policy Bar */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <QRScanner
            query={query}
            onQueryChange={setQuery}
            onScanToken={handleScan}
            sampleMembers={MOCK_BD_MEMBERS}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-muted-foreground">
              <input
                type="checkbox"
                checked={policy.allowDueCheckIn}
                onChange={(e) =>
                  setPolicy((p) => ({ ...p, allowDueCheckIn: e.target.checked }))
                }
                className="h-3.5 w-3.5 rounded border-border accent-orange-500"
              />
              <span>
                Allow check-in with outstanding dues (displays reception warning)
              </span>
            </label>
            <span className="text-[11px] text-muted-foreground">
              Duplicate-scan cooldown: {policy.duplicateScanCooldownSeconds}s
            </span>
          </div>
        </CardContent>
      </Card>

      {scanFeedback ? (
        <div
          role="status"
          className={
            scanFeedback.tone === "error"
              ? "flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
              : scanFeedback.tone === "warning"
                ? "flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-700 dark:text-amber-300"
                : "flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-400"
          }
        >
          {scanFeedback.tone === "error" ? (
            <ShieldAlert className="h-4 w-4 shrink-0" />
          ) : scanFeedback.tone === "warning" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{scanFeedback.message}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Matched Member Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Member Verification</CardTitle>
            <CardDescription>
              Next scan will{" "}
              {activeSessionForMatched
                ? "record Check-Out for active session"
                : "record Check-In"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {matchedMember ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background/60 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-bold">
                      {matchedMember.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={matchedMember.photoUrl}
                          alt={matchedMember.name}
                          className="h-full w-full object-cover grayscale"
                        />
                      ) : (
                        matchedMember.photoInitials
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {matchedMember.name}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {matchedMember.memberId} · {matchedMember.phone}
                      </p>
                    </div>
                  </div>
                  <StatusBadge
                    status={matchedMember.membershipStatus}
                    locale={locale}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-md border border-border p-3">
                    <p className="text-muted-foreground">Package &amp; Validity</p>
                    <p className="mt-1 font-semibold text-foreground">
                      {matchedMember.packageName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Until {formatDate(matchedMember.validUntil, locale)}
                    </p>
                  </div>
                  <div className="rounded-md border border-border p-3">
                    <p className="text-muted-foreground">Outstanding Due</p>
                    <p
                      className={
                        matchedMember.dueAmount > 0
                          ? "mt-1 text-base font-bold text-destructive"
                          : "mt-1 text-base font-semibold text-emerald-600 dark:text-emerald-400"
                      }
                    >
                      {formatBDT(matchedMember.dueAmount, locale)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    onClick={() => handleScan(matchedMember.qrToken)}
                    className="gap-1.5"
                  >
                    {activeSessionForMatched ? (
                      <>
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Scan Check-Out
                      </>
                    ) : (
                      <>
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        Scan Check-In
                      </>
                    )}
                  </Button>
                  <Button asChild variant="outline">
                    <Link href={ROUTES.admin.payments}>Collect Due</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Scan a QR card or search by mobile number / Member ID.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Attendance Session Log */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Attendance Sessions (Check-In &amp; Check-Out)</CardTitle>
            <CardDescription>
              Tracks check-in time, check-out time, duration, and manual
              reception corrections
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">
                      {session.memberName}
                    </p>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {session.memberId}
                    </span>
                    <span
                      className={
                        session.attendanceStatus === "checked_in"
                          ? "rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"
                          : session.attendanceStatus === "checked_out"
                            ? "rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold text-secondary-foreground"
                            : "rounded bg-destructive/15 px-2 py-0.5 text-[10px] font-semibold text-destructive"
                      }
                    >
                      {session.attendanceStatus.replace("_", " ").toUpperCase()}
                    </span>
                  </div>

                  <p className="flex flex-wrap items-center gap-2 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>In: {session.checkInTime}</span>
                    {session.checkOutTime ? (
                      <span>· Out: {session.checkOutTime}</span>
                    ) : null}
                    {session.duration ? (
                      <span>· Duration: {session.duration}</span>
                    ) : null}
                  </p>

                  {session.note ? (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400">
                      {session.note}
                    </p>
                  ) : null}
                </div>

                {session.attendanceStatus === "checked_in" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleManualCheckout(session.id)}
                    className="h-7 shrink-0 gap-1 text-xs"
                  >
                    <LogOut className="h-3 w-3" aria-hidden="true" />
                    Manual Check-Out
                  </Button>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
