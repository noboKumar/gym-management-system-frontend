"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardEdit,
  Download,
  LogIn,
  LogOut,
  QrCode,
  Server,
  ShieldAlert,
  TabletSmartphone,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { HandsFreeScannerTerminal } from "@/features/attendance/components/HandsFreeScannerTerminal";
import { LiveVisitTimer } from "@/features/attendance/components/LiveVisitTimer";
import { MemberAttendanceDrawer } from "@/features/attendance/components/MemberAttendanceDrawer";
import { MemberSelfServiceKiosk } from "@/features/attendance/components/MemberSelfServiceKiosk";
import { ScannerTerminalManager } from "@/features/attendance/components/ScannerTerminalManager";
import { QRScanner } from "@/features/membership-cards/components/QRScanner";
import { useAttendanceStore, type ScanResult } from "@/hooks/use-attendance-store";
import {
  exportAttendanceToCsv,
  formatDhakaDate,
  formatDhakaTime,
  formatDurationMinutes,
  getDhakaDateKey,
} from "@/lib/attendance-utils";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS, type BDMemberRecord } from "@/mocks/bd-members";
import type { AttendanceMethod } from "@/types/attendance";

type AttendanceTab = "history" | "scanner" | "kiosk" | "terminals";
const PAGE_SIZE = 6;

export default function AdminFrontDeskAttendancePage() {
  const { locale } = useLanguage();
  const sessions = useAttendanceStore((s) => s.sessions);
  const allowDueCheckIn = useAttendanceStore((s) => s.allowDueCheckIn);
  const cooldownSeconds = useAttendanceStore((s) => s.cooldownSeconds);
  const setAllowDueCheckIn = useAttendanceStore((s) => s.setAllowDueCheckIn);
  const processQrOrMemberScan = useAttendanceStore(
    (s) => s.processQrOrMemberScan
  );
  const recordManualAttendance = useAttendanceStore(
    (s) => s.recordManualAttendance
  );
  const manualCheckOut = useAttendanceStore((s) => s.manualCheckOut);

  const [activeTab, setActiveTab] = React.useState<AttendanceTab>("history");
  const [query, setQuery] = React.useState("ihf_qr_mem000124_a91f");
  const [scanFeedback, setScanFeedback] = React.useState<ScanResult | null>(
    null
  );
  const [selectedMemberId, setSelectedMemberId] = React.useState<string | null>(
    null
  );

  // Manual Admin Attendance modal
  const [manualModalOpen, setManualModalOpen] = React.useState(false);
  const [manualMemberId, setManualMemberId] = React.useState(
    MOCK_BD_MEMBERS[0]?.memberId ?? "MEM-000124"
  );
  const [manualStaffName, setManualStaffName] = React.useState(
    "Kamrul (Reception)"
  );
  const [manualReason, setManualReason] = React.useState(
    "Member forgot physical ID card"
  );

  // History table filters & pagination
  const [historySearch, setHistorySearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "ALL" | "INSIDE_GYM" | "CHECKED_OUT"
  >("ALL");
  const [methodFilter, setMethodFilter] = React.useState<
    "ALL" | AttendanceMethod
  >("ALL");
  const [dateFilter, setDateFilter] = React.useState("");
  const [page, setPage] = React.useState(1);

  const findMember = React.useCallback(
    (input: string): BDMemberRecord | undefined => {
      const q = input.trim().toLowerCase();
      if (!q) return undefined;
      return MOCK_BD_MEMBERS.find(
        (m) =>
          m.qrToken.toLowerCase() === q ||
          m.memberId.toLowerCase() === q ||
          m.phone.includes(q) ||
          m.name.toLowerCase().includes(q)
      );
    },
    []
  );

  const matchedMember = React.useMemo(
    () => findMember(query),
    [findMember, query]
  );

  const activeSessionForMatched = React.useMemo(() => {
    if (!matchedMember) return undefined;
    return sessions.find(
      (s) =>
        s.memberId === matchedMember.memberId && s.status === "INSIDE_GYM"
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
    const result = processQrOrMemberScan(member);
    setScanFeedback(result);
  };

  const handleManualSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const member = MOCK_BD_MEMBERS.find((m) => m.memberId === manualMemberId);
    if (!member || !manualReason.trim() || !manualStaffName.trim()) return;
    const res = recordManualAttendance({
      member,
      staffName: manualStaffName.trim(),
      reason: manualReason.trim(),
    });
    setScanFeedback(res);
    setManualModalOpen(false);
  };

  const filteredHistory = React.useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return [...sessions]
      .sort(
        (a, b) =>
          new Date(b.checkInAt).getTime() - new Date(a.checkInAt).getTime()
      )
      .filter((s) => {
        if (statusFilter !== "ALL" && s.status !== statusFilter) {
          return false;
        }
        if (
          methodFilter !== "ALL" &&
          s.checkInMethod !== methodFilter &&
          s.checkOutMethod !== methodFilter
        ) {
          return false;
        }
        if (dateFilter && getDhakaDateKey(s.checkInAt) !== dateFilter) {
          return false;
        }
        if (!q) return true;
        return (
          s.memberName.toLowerCase().includes(q) ||
          s.memberId.toLowerCase().includes(q) ||
          s.phone.includes(q)
        );
      });
  }, [sessions, historySearch, statusFilter, methodFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedHistory = filteredHistory.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          title={
            locale === "bn"
              ? "উপস্থিতি, QR স্ক্যানার ও কিয়স্ক"
              : "Unified Attendance, QR Scanner & Kiosk"
          }
          description="One unified attendance service across Member Self Check-In, Hands-Free QR Scanners, and Audited Manual Reception Entries."
          actions={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setManualModalOpen(true)}
              className="gap-1.5"
            >
              <ClipboardEdit className="h-3.5 w-3.5" aria-hidden="true" />
              Manual Entry (Audited)
            </Button>
          }
        />

        {/* Workspace Mode Tabs */}
        <div
          role="tablist"
          aria-label="Attendance operation modes"
          className="flex flex-wrap gap-2 border-b border-border pb-3"
        >
          {[
            {
              key: "history" as const,
              label: "Front Desk & History",
              icon: LogIn,
            },
            {
              key: "scanner" as const,
              label: "Hands-Free HID Scanner",
              icon: QrCode,
            },
            {
              key: "kiosk" as const,
              label: "Member Self-Service Kiosk",
              icon: TabletSmartphone,
            },
            {
              key: "terminals" as const,
              label: "Scanner Terminals",
              icon: Server,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "scanner" ? <HandsFreeScannerTerminal /> : null}
        {activeTab === "kiosk" ? <MemberSelfServiceKiosk /> : null}
        {activeTab === "terminals" ? <ScannerTerminalManager /> : null}

        {activeTab === "history" ? (
          <>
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
                      checked={allowDueCheckIn}
                      onChange={(e) => setAllowDueCheckIn(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-border accent-orange-500"
                    />
                    <span>
                      Allow check-in with outstanding dues (displays reception
                      warning)
                    </span>
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    Duplicate-scan cooldown: {cooldownSeconds}s · Asia/Dhaka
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

            {/* Member Verification Quick Card */}
            {matchedMember ? (
              <Card>
                <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3.5">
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
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-foreground">
                          {matchedMember.name}
                        </p>
                        <span className="font-mono text-xs text-muted-foreground">
                          {matchedMember.memberId} · {matchedMember.phone}
                        </span>
                        <StatusBadge
                          status={matchedMember.membershipStatus}
                          locale={locale}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {matchedMember.packageName} · Valid until{" "}
                        {formatDate(matchedMember.validUntil, locale)} · Due:{" "}
                        <strong className="text-foreground">
                          {formatBDT(matchedMember.dueAmount, locale)}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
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
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedMemberId(matchedMember.memberId)}
                    >
                      Visit Calendar
                    </Button>
                    <Button asChild variant="ghost">
                      <Link href={ROUTES.admin.payments}>Collect Due</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : null}

            {/* Unified Attendance History Table & Filters */}
            <Card>
              <CardHeader className="space-y-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <CardTitle>
                      Unified Attendance History ({filteredHistory.length})
                    </CardTitle>
                    <CardDescription>
                      Includes Self Check-In, QR Scanner, and Audited Manual
                      sessions.
                    </CardDescription>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => exportAttendanceToCsv(filteredHistory)}
                    className="gap-1.5"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export CSV
                  </Button>
                </div>

                {/* Filter Toolbar */}
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                  <SearchInput
                    value={historySearch}
                    onChange={(val) => {
                      setHistorySearch(val);
                      setPage(1);
                    }}
                    placeholder="Search name, mobile, or MEM ID..."
                    containerClassName="flex-1"
                  />

                  <Input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => {
                      setDateFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter by date"
                    className="h-8 w-full text-xs lg:w-40"
                  />

                  <select
                    value={methodFilter}
                    onChange={(e) => {
                      setMethodFilter(
                        e.target.value as "ALL" | AttendanceMethod
                      );
                      setPage(1);
                    }}
                    aria-label="Filter by attendance method"
                    className="h-8 rounded-md border border-input bg-card px-2.5 text-xs"
                  >
                    <option value="ALL">All Methods</option>
                    <option value="SELF_SERVICE">Self Check-in</option>
                    <option value="QR_SCANNER">QR Scanner</option>
                    <option value="ADMIN_MANUAL">Admin Manual</option>
                  </select>

                  <div className="flex items-center gap-1">
                    {(["ALL", "INSIDE_GYM", "CHECKED_OUT"] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setStatusFilter(st);
                            setPage(1);
                          }}
                          className={cn(
                            "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                            statusFilter === st
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {st === "ALL"
                            ? "All"
                            : st === "INSIDE_GYM"
                              ? "Inside"
                              : "Out"}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Member</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>In / Out</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Methods &amp; Terminal</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedHistory.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-8 text-center text-sm text-muted-foreground"
                          >
                            No attendance records match your filters.
                          </TableCell>
                        </TableRow>
                      ) : (
                        paginatedHistory.map((session) => {
                          const isInside = session.status === "INSIDE_GYM";
                          return (
                            <TableRow
                              key={session.id}
                              onClick={() =>
                                setSelectedMemberId(session.memberId)
                              }
                              className="cursor-pointer"
                            >
                              <TableCell>
                                <div>
                                  <p className="text-xs font-semibold text-foreground">
                                    {session.memberName}
                                  </p>
                                  <p className="font-mono text-[11px] text-muted-foreground">
                                    {session.memberId} · {session.phone}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell className="text-xs tabular-nums text-muted-foreground">
                                {formatDhakaDate(session.checkInAt)}
                              </TableCell>
                              <TableCell className="text-xs tabular-nums text-foreground">
                                {formatDhakaTime(session.checkInAt)}
                                {session.checkOutAt
                                  ? ` – ${formatDhakaTime(session.checkOutAt)}`
                                  : ""}
                              </TableCell>
                              <TableCell className="text-xs">
                                {isInside ? (
                                  <LiveVisitTimer
                                    checkInAt={session.checkInAt}
                                  />
                                ) : session.durationMinutes !== undefined ? (
                                  <span className="font-mono tabular-nums text-foreground">
                                    {formatDurationMinutes(
                                      session.durationMinutes
                                    )}
                                  </span>
                                ) : (
                                  "—"
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="text-[11px]">
                                  <p className="font-mono text-foreground">
                                    In:{" "}
                                    {session.checkInMethod.replace("_", " ")}
                                    {session.checkOutMethod
                                      ? ` · Out: ${session.checkOutMethod.replace("_", " ")}`
                                      : ""}
                                  </p>
                                  {session.terminalName ? (
                                    <p className="text-muted-foreground">
                                      {session.terminalName}
                                    </p>
                                  ) : null}
                                </div>
                              </TableCell>
                              <TableCell>
                                <span
                                  className={
                                    isInside
                                      ? "inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"
                                      : session.status === "CHECKED_OUT"
                                        ? "rounded bg-secondary px-2 py-0.5 text-[10px] font-semibold text-secondary-foreground"
                                        : "rounded bg-destructive/15 px-2 py-0.5 text-[10px] font-semibold text-destructive"
                                  }
                                >
                                  {session.status.replace("_", " ")}
                                </span>
                              </TableCell>
                              <TableCell
                                className="text-right"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {isInside ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => manualCheckOut(session.id)}
                                    className="h-7 gap-1 px-2 text-xs"
                                  >
                                    <LogOut className="h-3 w-3" />
                                    Check-Out
                                  </Button>
                                ) : (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      setSelectedMemberId(session.memberId)
                                    }
                                    className="h-7 px-2 text-xs"
                                  >
                                    Details
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    Page {safePage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="h-7 px-2.5 text-xs"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="h-7 px-2.5 text-xs"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      {/* Audited Manual Attendance Dialog */}
      <Dialog open={manualModalOpen} onOpenChange={setManualModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manual Reception Attendance (Audited)</DialogTitle>
            <DialogDescription>
              Use when a member forgot their card/phone or a scanner is offline.
              Staff identity and reason are logged in the audit trail.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <FormField id="man-member" label="Select Member" required>
              <select
                id="man-member"
                value={manualMemberId}
                onChange={(e) => setManualMemberId(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
              >
                {MOCK_BD_MEMBERS.map((m) => (
                  <option key={m.memberId} value={m.memberId}>
                    {m.name} ({m.memberId} · {m.phone})
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="man-staff" label="Authorized Staff Name" required>
              <Input
                id="man-staff"
                value={manualStaffName}
                onChange={(e) => setManualStaffName(e.target.value)}
                required
              />
            </FormField>

            <FormField id="man-reason" label="Reason for Manual Entry" required>
              <Input
                id="man-reason"
                value={manualReason}
                onChange={(e) => setManualReason(e.target.value)}
                placeholder="e.g., Forgot physical ID card"
                required
              />
            </FormField>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setManualModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Record Audited Entry</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <MemberAttendanceDrawer
        memberId={selectedMemberId}
        sessions={sessions}
        onClose={() => setSelectedMemberId(null)}
      />
    </>
  );
}
