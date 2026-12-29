"use client";

import * as React from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Focus,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Maximize2,
  RefreshCw,
  ScanBarcode,
  ScanLine,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  normalizeGymQrPayload,
  ScanLockController,
  type ScannerStatus,
} from "@/features/attendance/utils/qr-scanner-logic";
import { playAttendanceBeep } from "@/features/attendance/utils/sound";
import type { QrScanResultDto } from "@/features/operations/operations.api";
import {
  useAttendanceStatsQuery,
  useQrScanMutation,
  useVerifyKioskExitMutation,
} from "@/features/operations/operations.queries";
import { formatDhakaDate, formatDhakaTime, formatDurationMinutes } from "@/lib/attendance-utils";

const SUPPORTED_FORMATS = [
  BarcodeFormat.QR_CODE,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.DATA_MATRIX,
];

interface KioskResultState {
  kind: "checked_in" | "checked_out" | "duplicate" | "cooldown_2h" | "error";
  heading: string;
  subtext: string;
  member?: QrScanResultDto["member"];
  checkInAt?: string;
  checkOutAt?: string | null;
  durationMinutes?: number | null;
  remainingMinutes?: number;
}

export function AttendanceKioskOverlay({
  open,
  onExited,
  scannerMode = "camera",
  initialDeviceId,
}: {
  open: boolean;
  onExited: () => void;
  scannerMode?: "camera" | "hid";
  initialDeviceId?: string;
}) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const hidInputRef = React.useRef<HTMLInputElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const controlsRef = React.useRef<IScannerControls | null>(null);
  const wakeLockRef = React.useRef<WakeLockSentinel | null>(null);
  const lockRef = React.useRef<ScanLockController>(
    new ScanLockController({ sameTokenCooldownMs: 3500, globalCooldownMs: 600 })
  );
  const mountedRef = React.useRef(true);
  const resultTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [clock, setClock] = React.useState(() => new Date());
  const [status, setStatus] = React.useState<ScannerStatus>("starting");
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [hidValue, setHidValue] = React.useState("");
  const [hidFocused, setHidFocused] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [fullscreenLostWarning, setFullscreenLostWarning] = React.useState(false);
  const [result, setResult] = React.useState<KioskResultState | null>(null);

  const [exitModalOpen, setExitModalOpen] = React.useState(false);
  const [exitPassword, setExitPassword] = React.useState("");
  const [exitError, setExitError] = React.useState<string | null>(null);

  const { data: stats } = useAttendanceStatsQuery(open);
  const qrScanMutation = useQrScanMutation();
  const verifyExitMutation = useVerifyKioskExitMutation();
  const mutateScanRef = React.useRef(qrScanMutation.mutateAsync);
  React.useEffect(() => {
    mutateScanRef.current = qrScanMutation.mutateAsync;
  }, [qrScanMutation.mutateAsync]);

  // Live clock
  React.useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, [open]);

  const requestWakeLock = React.useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    try {
      wakeLockRef.current = await navigator.wakeLock.request("screen");
    } catch {
      // Unsupported or blocked by browser battery/permission policy
    }
  }, []);

  const releaseWakeLock = React.useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // Ignore
      }
      wakeLockRef.current = null;
    }
  }, []);

  const enterFullscreen = React.useCallback(async () => {
    if (typeof document === "undefined") return;
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Browser may block fullscreen if not direct user gesture
    }
  }, []);

  const stopCamera = React.useCallback(() => {
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // Ignore
      }
      controlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    lockRef.current.reset();
  }, []);

  const showTimedResult = React.useCallback((next: KioskResultState) => {
    if (resultTimerRef.current) {
      clearTimeout(resultTimerRef.current);
    }
    setResult(next);
    resultTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setResult(null);
    }, 4500);
  }, []);

  const handleDecoded = React.useCallback(
    async (rawText: string) => {
      const token = rawText.trim();
      if (!token) return;
      if (!lockRef.current.tryAcquire(token)) return;

      try {
        const normalized = normalizeGymQrPayload(token);
        if (!normalized) {
          playAttendanceBeep("error");
          showTimedResult({
            kind: "error",
            heading: "UNRECOGNIZED QR CODE",
            subtext: "This code is not a valid Iron House Fitness member QR.",
          });
          return;
        }

        if (mountedRef.current) setStatus("processing");
        const res = await mutateScanRef.current({ qrToken: normalized });
        if (!mountedRef.current) return;

        if (res.action === "CHECK_IN") {
          playAttendanceBeep("success");
          showTimedResult({
            kind: "checked_in",
            heading: "CHECKED IN",
            subtext: "Welcome to Iron House Fitness!",
            member: res.member,
            checkInAt: res.session?.checkInAt,
          });
        } else if (res.action === "CHECK_OUT") {
          playAttendanceBeep("success");
          showTimedResult({
            kind: "checked_out",
            heading: "CHECKED OUT",
            subtext: "Visit completed. See you next session!",
            member: res.member,
            checkInAt: res.session?.checkInAt,
            checkOutAt: res.session?.checkOutAt,
            durationMinutes: res.session?.durationMinutes,
          });
        } else if (res.action === "DUPLICATE_SCAN_IGNORED") {
          playAttendanceBeep("error");
          lockRef.current.suppressTokenFor(normalized, 10_000);
          showTimedResult({
            kind: "duplicate",
            heading: "ALREADY CHECKED IN",
            subtext:
              res.reason ??
              `Already checked in · Checkout available after ${res.minCheckoutCooldownMinutes ?? 10} minutes`,
            member: res.member,
            checkInAt: res.session?.checkInAt,
            remainingMinutes: res.remainingCooldownMinutes,
          });
        } else if (res.action === "CHECK_IN_COOLDOWN") {
          playAttendanceBeep("error");
          lockRef.current.suppressTokenFor(normalized, 10_000);
          showTimedResult({
            kind: "cooldown_2h",
            heading: "Already Checked Out",
            subtext: "You can check in again after your 2-hour cooldown.",
            member: res.member,
            checkOutAt: res.lastCheckOutAt,
            remainingMinutes: res.remainingCooldownMinutes,
          });
        } else {
          playAttendanceBeep("error");
          showTimedResult({
            kind: "error",
            heading: "ACCESS DENIED",
            subtext: res.reason ?? "Membership is not eligible for check-in.",
            member: res.member,
          });
        }
      } catch (err) {
        playAttendanceBeep("error");
        showTimedResult({
          kind: "error",
          heading: "UNRECOGNIZED QR CODE",
          subtext:
            err instanceof Error ? err.message : "Could not process QR scan.",
        });
      } finally {
        lockRef.current.release(token);
        if (mountedRef.current) {
          if (scannerMode === "camera" && streamRef.current) {
            const alive = streamRef.current
              .getVideoTracks()
              .some((t) => t.readyState === "live");
            setStatus(alive ? "scanning" : "error");
          } else if (scannerMode === "hid") {
            setStatus("scanning");
            setTimeout(() => hidInputRef.current?.focus(), 30);
          }
        }
      }
    },
    [scannerMode, showTimedResult]
  );

  const startKioskCamera = React.useCallback(async () => {
    setCameraError(null);
    stopCamera();
    setStatus("starting");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera API unavailable in this browser.");
      setStatus("error");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          ...(initialDeviceId
            ? { deviceId: { exact: initialDeviceId } }
            : { facingMode: "environment" }),
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      stream.getVideoTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          if (mountedRef.current && streamRef.current === stream) {
            stopCamera();
            setCameraError("Camera disconnected or interrupted.");
            setStatus("error");
          }
        });
      });

      const videoEl = videoRef.current;
      if (!videoEl) {
        stopCamera();
        setStatus("error");
        return;
      }

      const hints = new Map<DecodeHintType, unknown>();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, SUPPORTED_FORMATS);
      hints.set(DecodeHintType.TRY_HARDER, true);

      const reader = new BrowserMultiFormatReader(hints, {
        delayBetweenScanAttempts: 150,
        delayBetweenScanSuccess: 300,
      });

      const controls = await reader.decodeFromStream(stream, videoEl, (res) => {
        if (res) void handleDecoded(res.getText());
      });

      if (!mountedRef.current) {
        controls.stop();
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      controlsRef.current = controls;
      setStatus("scanning");
    } catch (err) {
      stopCamera();
      setCameraError(
        err instanceof Error
          ? `Camera permission denied or unavailable: ${err.message}`
          : "Camera permission denied or unavailable."
      );
      setStatus("error");
    }
  }, [handleDecoded, initialDeviceId, stopCamera]);

  React.useEffect(() => {
    if (!open) return;
    mountedRef.current = true;
    void requestWakeLock();
    const timer = setTimeout(() => {
      if (scannerMode === "camera") {
        void startKioskCamera();
      } else {
        setStatus("scanning");
        hidInputRef.current?.focus();
      }
    }, 0);

    const onFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (!fs && open) {
        setFullscreenLostWarning(true);
      } else {
        setFullscreenLostWarning(false);
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && open) {
        void requestWakeLock();
        if (scannerMode === "camera") {
          const alive = streamRef.current
            ?.getVideoTracks()
            .some((t) => t.readyState === "live");
          if (!alive) {
            setCameraError("Camera stream stopped while device slept or tab hid.");
            setStatus("error");
          }
        } else if (!exitModalOpen) {
          hidInputRef.current?.focus();
        }
      }
    };

    const onWindowFocus = () => {
      if (open && scannerMode === "hid" && !exitModalOpen) {
        hidInputRef.current?.focus();
      }
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", onWindowFocus);

    return () => {
      mountedRef.current = false;
      clearTimeout(timer);
      if (resultTimerRef.current) clearTimeout(resultTimerRef.current);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", onWindowFocus);
      stopCamera();
      void releaseWakeLock();
    };
  }, [exitModalOpen, open, releaseWakeLock, requestWakeLock, scannerMode, startKioskCamera, stopCamera]);

  const handleVerifyExit = async (e: React.FormEvent) => {
    e.preventDefault();
    setExitError(null);
    try {
      const res = await verifyExitMutation.mutateAsync(exitPassword);
      setExitPassword("");
      if (res.verified) {
        stopCamera();
        await releaseWakeLock();
        if (document.fullscreenElement) {
          try {
            await document.exitFullscreen();
          } catch {
            // Ignore
          }
        }
        setExitModalOpen(false);
        onExited();
      }
    } catch (err) {
      setExitPassword("");
      setExitError(
        err instanceof Error ? err.message : "Invalid administrator credentials"
      );
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950 text-zinc-100">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-zinc-900/80 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500 font-heading text-lg font-bold text-zinc-950">
            IH
          </div>
          <div>
            <h1 className="font-heading text-xl font-bold tracking-wider text-white uppercase">
              IRON HOUSE FITNESS
            </h1>
            <p className="text-xs text-zinc-400">Reception Attendance Kiosk</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="font-mono text-xl font-bold text-white">
              {formatDhakaTime(clock.toISOString())}
            </p>
            <p className="text-xs text-zinc-400">
              {formatDhakaDate(clock.toISOString())}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-zinc-400 hover:bg-zinc-800 hover:text-white"
            onClick={() => {
              setExitError(null);
              setExitPassword("");
              setExitModalOpen(true);
            }}
          >
            <Lock className="mr-1.5 h-3.5 w-3.5" />
            Exit Kiosk
          </Button>
        </div>
      </header>

      {/* Discreet Fullscreen-Exited Warning */}
      {fullscreenLostWarning && !isFullscreen ? (
        <div className="flex items-center justify-between bg-amber-950/70 px-6 py-2 text-xs text-amber-200 border-b border-amber-800/50">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Full-screen mode was exited. Kiosk remains locked — admin password is required to return to dashboard.
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-7 border-amber-700 bg-transparent text-amber-100 hover:bg-amber-900"
            onClick={() => void enterFullscreen()}
          >
            <Maximize2 className="mr-1.5 h-3 w-3" />
            Re-enter Full Screen
          </Button>
        </div>
      ) : null}

      {/* Main Content */}
      <main className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
        {/* Left: Continuous Scanner Area (Camera or HID) */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  scannerMode === "hid"
                    ? status === "processing"
                      ? "bg-orange-500 animate-ping"
                      : hidFocused
                        ? "bg-emerald-500 animate-pulse"
                        : "bg-amber-500"
                    : status === "scanning"
                      ? "bg-emerald-500 animate-pulse"
                      : status === "processing"
                        ? "bg-orange-500 animate-ping"
                        : "bg-red-500"
                }`}
              />
              <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                {scannerMode === "hid"
                  ? status === "processing"
                    ? "PROCESSING"
                    : hidFocused
                      ? "HID SCANNER READY"
                      : "SCANNER NOT READY"
                  : status === "scanning"
                    ? "SCANNING"
                    : status === "processing"
                      ? "PROCESSING"
                      : status === "starting"
                        ? "STARTING"
                        : "ERROR"}
              </span>
            </div>
            {scannerMode === "camera" && status === "error" ? (
              <Button
                type="button"
                size="sm"
                onClick={() => void startKioskCamera()}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Restart Camera
              </Button>
            ) : null}
            {scannerMode === "hid" && !hidFocused ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-amber-700 bg-transparent text-amber-200 hover:bg-amber-950"
                onClick={() => hidInputRef.current?.focus()}
              >
                <Focus className="mr-1.5 h-3.5 w-3.5" />
                Click to Reconnect
              </Button>
            ) : null}
          </div>

          {scannerMode === "camera" ? (
            <div className="relative flex min-h-[380px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 bg-black">
              <video
                ref={videoRef}
                muted
                playsInline
                className="h-full w-full object-cover"
              />

              {status === "scanning" || status === "processing" ? (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <div className="relative h-60 w-60">
                    <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-lg border-l-4 border-t-4 border-orange-500" />
                    <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-lg border-r-4 border-t-4 border-orange-500" />
                    <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-orange-500" />
                    <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-lg border-b-4 border-r-4 border-orange-500" />
                    {status === "scanning" ? (
                      <div className="ihf-scan-line-anim absolute left-3 right-3 h-0.5 bg-orange-500 shadow-[0_0_10px_#f97316]" />
                    ) : null}
                  </div>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-zinc-950/80 px-4 py-1.5 text-xs font-medium text-zinc-200">
                    {status === "processing" ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
                        Processing scan...
                      </>
                    ) : (
                      <>
                        <ScanLine className="h-3.5 w-3.5 text-orange-400" />
                        Present Member QR Card
                      </>
                    )}
                  </div>
                </div>
              ) : null}

              {cameraError ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/90 p-6 text-center">
                  <Camera className="mb-3 h-10 w-10 text-red-400" />
                  <p className="text-sm font-semibold text-red-300">
                    {cameraError}
                  </p>
                  <Button
                    type="button"
                    className="mt-4"
                    onClick={() => void startKioskCamera()}
                  >
                    <RefreshCw className="mr-1.5 h-4 w-4" />
                    Restart Camera
                  </Button>
                </div>
              ) : null}
            </div>
          ) : (
            <div
              onClick={() => {
                if (!exitModalOpen) hidInputRef.current?.focus();
              }}
              className="flex min-h-[380px] flex-1 cursor-pointer flex-col items-center justify-center gap-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-8 text-center"
            >
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-2xl border-2 ${
                  hidFocused
                    ? "border-orange-500/60 bg-orange-500/10 text-orange-400"
                    : "border-amber-500/60 bg-amber-500/10 text-amber-400"
                }`}
              >
                <ScanBarcode className="h-12 w-12" />
              </div>

              <div className="max-w-md space-y-2">
                <h2 className="font-heading text-2xl font-bold tracking-wide text-white">
                  {hidFocused
                    ? "QR Scanner Machine Ready"
                    : "Scanner not ready — click to reconnect"}
                </h2>
                <p className="text-sm text-zinc-400">
                  {hidFocused
                    ? "Scan any member's QR ID card using the USB or Bluetooth 2D scanner. Check-in and check-out will be recorded automatically."
                    : "Input focus was lost. Click anywhere inside this area to resume capturing scanner input."}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = hidValue.trim();
                  setHidValue("");
                  if (val.length >= 6) {
                    void handleDecoded(val);
                  }
                }}
                className="w-full max-w-sm"
              >
                <Input
                  ref={hidInputRef}
                  value={hidValue}
                  onFocus={() => setHidFocused(true)}
                  onBlur={() => setHidFocused(false)}
                  onChange={(e) => setHidValue(e.target.value)}
                  placeholder="Listening for HID QR scanner..."
                  aria-label="HID Kiosk Scanner Input"
                  className="border-zinc-700 bg-zinc-950 text-center font-mono text-xs text-zinc-200"
                />
              </form>
            </div>
          )}
        </div>

        {/* Right: Live Stats + Scan Result */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Currently Inside</span>
                <Users className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 font-heading text-3xl font-bold text-emerald-400">
                {stats?.currentlyInside ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Today&apos;s Check-ins</span>
                <LogIn className="h-4 w-4 text-orange-400" />
              </div>
              <p className="mt-2 font-heading text-3xl font-bold text-white">
                {stats?.todaysCheckIns ?? 0}
              </p>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-center rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            {result ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {result.kind === "checked_in" ? (
                    <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                  ) : result.kind === "checked_out" ? (
                    <LogOut className="h-8 w-8 text-orange-400" />
                  ) : result.kind === "duplicate" || result.kind === "cooldown_2h" ? (
                    <Clock className="h-8 w-8 text-amber-400" />
                  ) : (
                    <XCircle className="h-8 w-8 text-red-400" />
                  )}
                  <h2
                    className={`font-heading text-2xl font-bold tracking-wide ${
                      result.kind === "checked_in"
                        ? "text-emerald-400"
                        : result.kind === "checked_out"
                          ? "text-orange-400"
                          : result.kind === "duplicate" || result.kind === "cooldown_2h"
                            ? "text-amber-300"
                            : "text-red-400"
                    }`}
                  >
                    {result.heading}
                  </h2>
                </div>

                {result.member ? (
                  <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950 p-4">
                    {result.member.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={result.member.photoUrl}
                        alt={result.member.fullName}
                        className="h-14 w-14 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/20 font-heading text-lg font-bold text-orange-400">
                        {result.member.fullName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-lg font-semibold text-white">
                        {result.member.fullName}
                      </p>
                      <p className="font-mono text-sm text-zinc-400">
                        {result.member.memberCode}
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="space-y-1 text-sm text-zinc-300">
                  <p>{result.subtext}</p>
                  {result.checkInAt ? (
                    <p className="font-mono text-xs text-zinc-400">
                      Check-in: {formatDhakaTime(result.checkInAt)}
                    </p>
                  ) : null}
                  {result.checkOutAt ? (
                    <p className="font-mono text-xs text-zinc-400">
                      Last Check-out: {formatDhakaTime(result.checkOutAt)}
                    </p>
                  ) : null}
                  {typeof result.durationMinutes === "number" ? (
                    <p className="font-mono text-sm font-semibold text-orange-400">
                      Duration: {formatDurationMinutes(result.durationMinutes)}
                    </p>
                  ) : null}
                  {typeof result.remainingMinutes === "number" ? (
                    <p className="font-mono text-xs text-amber-300">
                      Remaining cooldown: {result.remainingMinutes} min
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-center text-zinc-400">
                <ScanLine className="mx-auto h-10 w-10 text-orange-500/70" />
                <p className="text-base font-medium text-zinc-200">
                  Ready for Member Check-In / Check-Out
                </p>
                <p className="text-xs text-zinc-500">
                  Hold your Iron House Fitness QR card in front of the camera.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Admin Password Exit Verification Modal */}
      <Dialog
        open={exitModalOpen}
        onOpenChange={(next) => {
          if (!next) {
            setExitModalOpen(false);
            setExitPassword("");
            setExitError(null);
          }
        }}
      >
        <DialogContent className="max-w-md border-zinc-800 bg-zinc-900 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-white">
              <Lock className="h-4 w-4 text-orange-500" />
              Administrator Password Required
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Enter your admin password to exit Attendance Kiosk Mode and return
              to the dashboard.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleVerifyExit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="kiosk-exit-password" className="text-zinc-200">
                Admin Password
              </Label>
              <Input
                id="kiosk-exit-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter admin password"
                value={exitPassword}
                onChange={(e) => setExitPassword(e.target.value)}
                className="border-zinc-700 bg-zinc-950 text-white"
                required
              />
            </div>

            {exitError ? (
              <div className="rounded-md border border-red-800/60 bg-red-950/60 px-3 py-2 text-xs text-red-300">
                {exitError}
              </div>
            ) : null}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className="border-zinc-700 bg-transparent text-zinc-200 hover:bg-zinc-800"
                onClick={() => setExitModalOpen(false)}
              >
                Stay in Kiosk
              </Button>
              <Button type="submit" disabled={verifyExitMutation.isPending}>
                {verifyExitMutation.isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : null}
                Verify &amp; Exit Kiosk
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
