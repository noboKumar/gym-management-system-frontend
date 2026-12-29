"use client";

import * as React from "react";
import {
  Activity,
  Camera,
  Loader2,
  LogIn,
  LogOut,
  ScanBarcode,
  Search,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CameraQrScannerPanel } from "@/features/attendance/components/CameraQrScannerPanel";
import { HidScannerPanel } from "@/features/attendance/components/HidScannerPanel";
import { LiveVisitTimer } from "@/features/attendance/components/LiveVisitTimer";
import { ManualAttendancePanel } from "@/features/attendance/components/ManualAttendancePanel";
import type { AttendanceSessionDto } from "@/features/operations/operations.api";
import {
  useAttendanceHistoryQuery,
  useAttendanceStatsQuery,
  useLiveAttendanceQuery,
  useSelfCheckOutMutation,
} from "@/features/operations/operations.queries";
import { formatDhakaTime, formatDurationMinutes } from "@/lib/attendance-utils";

type MethodTab = "manual" | "camera" | "hid";

function formatMethodLabel(method?: string | null): string {
  if (!method) return "Unknown";
  if (method === "QR_SCANNER") return "QR Scanner";
  if (method === "ADMIN_MANUAL") return "Manual";
  if (method === "SELF_SERVICE") return "Self Check-In";
  return method.replace(/_/g, " ");
}

export default function AdminAttendancePage() {
  const [methodTab, setMethodTab] = React.useState<MethodTab>("manual");
  const [insideSearch, setInsideSearch] = React.useState("");
  const [insideSort, setInsideSort] = React.useState<"recent" | "oldest" | "name">(
    "recent"
  );
  const [checkoutTarget, setCheckoutTarget] =
    React.useState<AttendanceSessionDto | null>(null);

  const [historySearch, setHistorySearch] = React.useState("");
  const [historyMethod, setHistoryMethod] = React.useState("ALL");
  const [historyStatus, setHistoryStatus] = React.useState("ALL");
  const [historyPage, setHistoryPage] = React.useState(1);

  const { data: stats } = useAttendanceStatsQuery(true);
  const { data: liveData, isLoading: liveLoading } =
    useLiveAttendanceQuery(true);
  const { data: historyData, isLoading: historyLoading } =
    useAttendanceHistoryQuery({
      page: historyPage,
      limit: 10,
      date: "today",
      state: historyStatus === "ALL" ? undefined : historyStatus,
      method: historyMethod === "ALL" ? undefined : historyMethod,
      search: historySearch.trim() || undefined,
    });

  const checkOutMutation = useSelfCheckOutMutation();

  const insideSessions = React.useMemo(() => {
    const raw = liveData?.sessions ?? [];
    const filtered = raw.filter((s) => {
      if (!insideSearch.trim()) return true;
      const q = insideSearch.toLowerCase();
      return (
        (s.member?.fullName.toLowerCase().includes(q) ?? false) ||
        (s.member?.memberCode.toLowerCase().includes(q) ?? false) ||
        (s.member?.phone.includes(q) ?? false)
      );
    });
    return filtered.sort((a, b) => {
      if (insideSort === "name") {
        return (a.member?.fullName ?? "").localeCompare(b.member?.fullName ?? "");
      }
      const ta = new Date(a.checkInAt).getTime();
      const tb = new Date(b.checkInAt).getTime();
      return insideSort === "oldest" ? ta - tb : tb - ta;
    });
  }, [liveData?.sessions, insideSearch, insideSort]);

  const handleConfirmCheckout = async () => {
    if (!checkoutTarget) return;
    await checkOutMutation.mutateAsync({ memberId: checkoutTarget.memberId });
    setCheckoutTarget(null);
  };

  const historyItems = historyData?.data ?? [];
  const historyMeta = historyData?.meta;
  const totalHistoryPages = historyMeta?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description="Manage member check-ins, check-outs, live gym occupancy, and today's attendance."
      />

      {/* Live Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Currently Inside</span>
              <Users className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats?.currentlyInside ?? liveData?.count ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Today&apos;s Check-ins</span>
              <LogIn className="h-4 w-4 text-orange-500" />
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-foreground">
              {stats?.todaysCheckIns ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Today&apos;s Check-outs</span>
              <LogOut className="h-4 w-4 text-sky-500" />
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-foreground">
              {stats?.todaysCheckOuts ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Peak Occupancy</span>
              <TrendingUp className="h-4 w-4 text-orange-500" />
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-foreground">
              {stats?.peakOccupancy ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Three Attendance Methods */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Check-In &amp; Check-Out</CardTitle>
          <CardDescription>
            Choose Manual Attendance, Laptop Camera Scanner, or USB/Bluetooth QR
            Scanner Machine
          </CardDescription>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button
              type="button"
              size="sm"
              variant={methodTab === "manual" ? "default" : "outline"}
              onClick={() => setMethodTab("manual")}
            >
              <UserCheck className="mr-1.5 h-4 w-4" />
              Manual Attendance
            </Button>
            <Button
              type="button"
              size="sm"
              variant={methodTab === "camera" ? "default" : "outline"}
              onClick={() => setMethodTab("camera")}
            >
              <Camera className="mr-1.5 h-4 w-4" />
              Camera Scanner
            </Button>
            <Button
              type="button"
              size="sm"
              variant={methodTab === "hid" ? "default" : "outline"}
              onClick={() => setMethodTab("hid")}
            >
              <ScanBarcode className="mr-1.5 h-4 w-4" />
              QR Scanner Machine
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {methodTab === "manual" ? <ManualAttendancePanel /> : null}
          {methodTab === "camera" ? <CameraQrScannerPanel /> : null}
          {methodTab === "hid" ? <HidScannerPanel /> : null}
        </CardContent>
      </Card>

      {/* Currently Inside Table */}
      <Card>
        <CardHeader className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" />
              Currently Inside ({insideSessions.length})
            </CardTitle>
            <CardDescription>
              Members with an open attendance session right now
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Filter inside members..."
                value={insideSearch}
                onChange={(e) => setInsideSearch(e.target.value)}
                className="h-8 w-48 pl-8 text-xs"
              />
            </div>
            <select
              aria-label="Sort currently inside"
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
              value={insideSort}
              onChange={(e) =>
                setInsideSort(e.target.value as "recent" | "oldest" | "name")
              }
            >
              <option value="recent">Newest Check-In</option>
              <option value="oldest">Longest Inside</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {liveLoading ? (
            <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading live occupancy...
            </div>
          ) : insideSessions.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No members are currently inside the gym.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/40 uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5">Member</th>
                    <th className="px-3 py-2.5">Member ID</th>
                    <th className="px-3 py-2.5">Phone</th>
                    <th className="px-3 py-2.5">Check-in Time</th>
                    <th className="px-3 py-2.5">Time Inside</th>
                    <th className="px-3 py-2.5">Method</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {insideSessions.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-medium text-foreground">
                        {s.member?.fullName ?? s.memberId}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono">
                        {s.member?.memberCode ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                        {s.member?.phone ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {formatDhakaTime(s.checkInAt)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono">
                        <LiveVisitTimer checkInAt={s.checkInAt} />
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {formatMethodLabel(s.checkInMethod)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setCheckoutTarget(s)}
                        >
                          <LogOut className="mr-1 h-3.5 w-3.5" />
                          Checkout
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Today's Attendance History */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Today&apos;s Attendance</CardTitle>
          <CardDescription>
            All check-in and completed sessions recorded today
          </CardDescription>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search name, ID, or mobile..."
                value={historySearch}
                onChange={(e) => {
                  setHistorySearch(e.target.value);
                  setHistoryPage(1);
                }}
                className="h-8 pl-8 text-xs"
              />
            </div>

            <select
              aria-label="Filter by method"
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
              value={historyMethod}
              onChange={(e) => {
                setHistoryMethod(e.target.value);
                setHistoryPage(1);
              }}
            >
              <option value="ALL">All Methods</option>
              <option value="QR_SCANNER">QR Scanner</option>
              <option value="ADMIN_MANUAL">Manual</option>
              <option value="SELF_SERVICE">Self Check-In</option>
            </select>

            <select
              aria-label="Filter by status"
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
              value={historyStatus}
              onChange={(e) => {
                setHistoryStatus(e.target.value);
                setHistoryPage(1);
              }}
            >
              <option value="ALL">All Statuses</option>
              <option value="INSIDE_GYM">Inside</option>
              <option value="CHECKED_OUT">Completed</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {historyLoading ? (
            <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading today&apos;s attendance...
            </div>
          ) : historyItems.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No attendance sessions recorded today.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b bg-muted/40 uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5">Member</th>
                    <th className="px-3 py-2.5">Member ID</th>
                    <th className="px-3 py-2.5">Check-in</th>
                    <th className="px-3 py-2.5">Check-out</th>
                    <th className="px-3 py-2.5">Duration</th>
                    <th className="px-3 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {historyItems.map((s) => (
                    <tr key={s.id} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-medium text-foreground">
                        {s.member?.fullName ?? s.memberId}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono">
                        {s.member?.memberCode ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {formatDhakaTime(s.checkInAt)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {s.checkOutAt ? formatDhakaTime(s.checkOutAt) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono">
                        {s.durationMinutes !== null
                          ? formatDurationMinutes(s.durationMinutes)
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {formatMethodLabel(s.checkInMethod)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <StatusBadge
                          status={
                            s.state === "INSIDE_GYM"
                              ? "active"
                              : s.state === "CHECKED_OUT"
                                ? "paid"
                                : "expired"
                          }
                          label={
                            s.state === "INSIDE_GYM"
                              ? "Inside"
                              : s.state === "CHECKED_OUT"
                                ? "Completed"
                                : "Rejected"
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalHistoryPages > 1 ? (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Page {historyPage} of {totalHistoryPages} (
                {historyMeta?.total ?? 0} sessions)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={historyPage <= 1}
                  onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={historyPage >= totalHistoryPages}
                  onClick={() => setHistoryPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Checkout Confirmation Dialog */}
      <Dialog
        open={Boolean(checkoutTarget)}
        onOpenChange={(open) => {
          if (!open) setCheckoutTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Checkout</DialogTitle>
            <DialogDescription>
              Check out{" "}
              <span className="font-semibold text-foreground">
                {checkoutTarget?.member?.fullName}
              </span>{" "}
              (checked in at{" "}
              {checkoutTarget ? formatDhakaTime(checkoutTarget.checkInAt) : ""})?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCheckoutTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={checkOutMutation.isPending}
              onClick={handleConfirmCheckout}
            >
              {checkOutMutation.isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : null}
              Confirm Checkout
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
