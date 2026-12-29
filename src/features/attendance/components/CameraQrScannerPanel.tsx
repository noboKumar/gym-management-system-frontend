"use client";

import * as React from "react";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ScanLine,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CheckoutConfirmationCard,
  type PendingCheckoutConfirmation,
} from "@/features/attendance/components/CheckoutConfirmationCard";
import {
  normalizeGymQrPayload,
  ScanLockController,
  type ScannerStatus,
} from "@/features/attendance/utils/qr-scanner-logic";
import { playAttendanceBeep } from "@/features/attendance/utils/sound";
import type { QrScanResultDto } from "@/features/operations/operations.api";
import { useQrScanMutation } from "@/features/operations/operations.queries";
import { formatDhakaTime, formatDurationMinutes } from "@/lib/attendance-utils";

interface CameraDevice {
  deviceId: string;
  label: string;
}

const SUPPORTED_FORMATS = [
  BarcodeFormat.QR_CODE,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.DATA_MATRIX,
];

const STATUS_BADGE: Record<
  ScannerStatus,
  { label: string; className: string; dotClass: string }
> = {
  stopped: {
    label: "Stopped",
    className: "bg-muted text-muted-foreground",
    dotClass: "bg-muted-foreground",
  },
  starting: {
    label: "Starting",
    className: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    dotClass: "bg-amber-500 animate-pulse",
  },
  scanning: {
    label: "Scanning",
    className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    dotClass: "bg-emerald-500 animate-pulse",
  },
  processing: {
    label: "Processing",
    className: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    dotClass: "bg-orange-500 animate-ping",
  },
  error: {
    label: "Error",
    className: "bg-red-500/15 text-red-700 dark:text-red-300",
    dotClass: "bg-red-500",
  },
};

export function CameraQrScannerPanel() {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const controlsRef = React.useRef<IScannerControls | null>(null);
  const lockRef = React.useRef<ScanLockController>(
    new ScanLockController({
      sameTokenCooldownMs: 3500,
      globalCooldownMs: 600,
    })
  );
  const mountedRef = React.useRef(true);
  const highlightTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const [status, setStatus] = React.useState<ScannerStatus>("stopped");
  const [frameState, setFrameState] = React.useState<
    "idle" | "detected" | "success" | "error"
  >("idle");
  const [cameras, setCameras] = React.useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = React.useState<string>("");
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [lastResult, setLastResult] = React.useState<{
    status: "success" | "warning" | "error";
    actionLabel: string;
    detail: string;
    timestamp?: string;
    durationMinutes?: number | null;
    member?: QrScanResultDto["member"];
  } | null>(null);
  const [pendingConfirmation, setPendingConfirmation] =
    React.useState<PendingCheckoutConfirmation | null>(null);
  const pendingTokenRef = React.useRef<string | null>(null);
  const [isConfirmingCheckout, setIsConfirmingCheckout] = React.useState(false);

  const qrScanMutation = useQrScanMutation();
  const mutateAsyncRef = React.useRef(qrScanMutation.mutateAsync);
  React.useEffect(() => {
    mutateAsyncRef.current = qrScanMutation.mutateAsync;
  }, [qrScanMutation.mutateAsync]);

  const clearHighlightTimer = React.useCallback(() => {
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
  }, []);

  const flashFrame = React.useCallback(
    (next: "detected" | "success" | "error") => {
      clearHighlightTimer();
      setFrameState(next);
      highlightTimerRef.current = setTimeout(() => {
        if (mountedRef.current) {
          setFrameState("idle");
        }
      }, 1100);
    },
    [clearHighlightTimer]
  );

  const stopCamera = React.useCallback(() => {
    clearHighlightTimer();
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      controlsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    lockRef.current.reset();
    pendingTokenRef.current = null;
    if (mountedRef.current) {
      setPendingConfirmation(null);
      setFrameState("idle");
      setStatus("stopped");
    }
  }, [clearHighlightTimer]);

  React.useEffect(() => {
    mountedRef.current = true;
    const handleVisibilityChange = () => {
      if (!document.hidden && streamRef.current) {
        const hasLiveTrack = streamRef.current
          .getVideoTracks()
          .some((t) => t.readyState === "live");
        if (!hasLiveTrack && mountedRef.current) {
          stopCamera();
          setCameraError("Camera stream stopped while tab was inactive.");
          setStatus("error");
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      mountedRef.current = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopCamera();
    };
  }, [stopCamera]);

  const handleDecodedPayload = React.useCallback(
    async (rawText: string) => {
      const token = rawText.trim();
      if (!token) return;

      if (!lockRef.current.tryAcquire(token)) {
        return;
      }

      try {
        const normalizedToken = normalizeGymQrPayload(token);
        if (!normalizedToken) {
          flashFrame("error");
          playAttendanceBeep("error");
          if (mountedRef.current) {
            setLastResult({
              status: "error",
              actionLabel: "Unrecognized QR Code / Barcode",
              detail:
                "This code is not a valid Iron House Fitness member card QR.",
            });
          }
          return;
        }

        // Ignore repeated detections of a member whose checkout confirmation is already open
        if (pendingTokenRef.current === normalizedToken) {
          return;
        }

        if (mountedRef.current) {
          setFrameState("detected");
          setStatus("processing");
        }

        const res = await mutateAsyncRef.current({ qrToken: normalizedToken });
        if (!mountedRef.current) return;

        if (res.action === "REJECTED") {
          flashFrame("error");
          playAttendanceBeep("error");
          setLastResult({
            status: "error",
            actionLabel: "Check-In Denied",
            detail: res.reason ?? "Membership is not eligible for check-in.",
            member: res.member,
          });
        } else if (res.action === "COOLDOWN_ACTIVE") {
          flashFrame("error");
          playAttendanceBeep("error");
          const cooldownMins = res.minCheckoutCooldownMinutes ?? 10;
          // Suppress repeated scans of this token briefly so card held in front of camera doesn't spam
          lockRef.current.suppressTokenFor(normalizedToken, 10_000);
          setLastResult({
            status: "warning",
            actionLabel: "ALREADY CHECKED IN",
            detail:
              res.reason ??
              `Already checked in. Checkout is available after ${cooldownMins} minutes.`,
            timestamp: res.session.checkInAt,
            member: res.member,
          });
        } else if (res.action === "CHECKOUT_CONFIRMATION_REQUIRED") {
          flashFrame("detected");
          pendingTokenRef.current = normalizedToken;
          setPendingConfirmation({
            qrToken: normalizedToken,
            memberName: res.member?.fullName ?? "Member",
            memberCode: res.member?.memberCode ?? "—",
            phone: res.member?.phone,
            photoUrl: res.member?.photoUrl,
            checkInAt: res.session.checkInAt,
            elapsedMinutes: res.elapsedMinutes ?? 0,
            minCheckoutCooldownMinutes: res.minCheckoutCooldownMinutes ?? 10,
          });
        } else {
          flashFrame("success");
          playAttendanceBeep("success");
          const isCheckIn = res.action === "CHECK_IN";
          setLastResult({
            status: "success",
            actionLabel: isCheckIn ? "CHECKED IN" : "CHECKED OUT",
            detail: isCheckIn
              ? "Welcome to Iron House Fitness!"
              : "Visit completed and recorded.",
            timestamp: isCheckIn
              ? res.session.checkInAt
              : res.session.checkOutAt ?? res.session.checkInAt,
            durationMinutes: res.session.durationMinutes,
            member: res.member,
          });
        }
      } catch (err) {
        if (mountedRef.current) {
          flashFrame("error");
          playAttendanceBeep("error");
          setLastResult({
            status: "error",
            actionLabel: "Scan Rejected",
            detail:
              err instanceof Error
                ? err.message
                : "Invalid or unrecognized QR code",
          });
        }
      } finally {
        lockRef.current.release(token);
        if (mountedRef.current && streamRef.current) {
          const hasLiveTrack = streamRef.current
            .getVideoTracks()
            .some((t) => t.readyState === "live");
          setStatus(hasLiveTrack ? "scanning" : "error");
        }
      }
    },
    [flashFrame]
  );

  const startCamera = React.useCallback(
    async (deviceId?: string) => {
      setCameraError(null);
      stopCamera();
      setStatus("starting");

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "Camera API is unavailable in this browser. Please use HTTPS or localhost."
        );
        setStatus("error");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            ...(deviceId
              ? { deviceId: { exact: deviceId } }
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

        // Detect physical camera disconnection
        stream.getVideoTracks().forEach((track) => {
          track.addEventListener("ended", () => {
            if (mountedRef.current && streamRef.current === stream) {
              stopCamera();
              setCameraError(
                "Camera disconnected. Please reconnect and click Restart Camera."
              );
              setStatus("error");
            }
          });
        });

        const allDevices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = allDevices
          .filter((d) => d.kind === "videoinput")
          .map((d, idx) => ({
            deviceId: d.deviceId,
            label: d.label || `Camera ${idx + 1}`,
          }));
        if (mountedRef.current) {
          setCameras(videoInputs);
          if (!deviceId && videoInputs[0]) {
            setSelectedCameraId(videoInputs[0].deviceId);
          }
        }

        const videoEl = videoRef.current;
        if (!videoEl) {
          stopCamera();
          setCameraError("Video preview element not ready.");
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

        const controls = await reader.decodeFromStream(
          stream,
          videoEl,
          (result) => {
            if (result) {
              void handleDecodedPayload(result.getText());
            }
          }
        );

        if (!mountedRef.current) {
          controls.stop();
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        controlsRef.current = controls;
        setStatus("scanning");
      } catch (err) {
        stopCamera();
        const message =
          err instanceof Error
            ? `Camera access denied or unavailable: ${err.message}`
            : "Camera access denied or unavailable.";
        if (mountedRef.current) {
          setCameraError(message);
          setStatus("error");
        }
      }
    },
    [handleDecodedPayload, stopCamera]
  );

  const isActive = status === "scanning" || status === "processing";
  const badge = STATUS_BADGE[status];

  const cornerColor =
    frameState === "success"
      ? "border-emerald-400"
      : frameState === "error"
        ? "border-red-500"
        : "border-orange-500";

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes ihf-scan-line {
          0% { top: 12%; }
          50% { top: 86%; }
          100% { top: 12%; }
        }
        .ihf-scan-line-anim {
          animation: ihf-scan-line 2.2s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .ihf-scan-line-anim {
            animation: none;
            top: 50%;
          }
        }
      `}</style>

      {/* Controls & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {status === "stopped" || status === "error" ? (
            <Button
              type="button"
              onClick={() => void startCamera(selectedCameraId || undefined)}
            >
              {status === "error" ? (
                <RefreshCw className="mr-1.5 h-4 w-4" />
              ) : (
                <Camera className="mr-1.5 h-4 w-4" />
              )}
              {status === "error" ? "Restart Camera" : "Start Camera"}
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              disabled={status === "starting"}
              onClick={stopCamera}
            >
              <CameraOff className="mr-1.5 h-4 w-4" />
              Stop Camera
            </Button>
          )}

          {cameras.length > 1 ? (
            <select
              aria-label="Select camera"
              className="h-9 rounded-md border border-input bg-background px-3 text-xs"
              value={selectedCameraId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedCameraId(nextId);
                if (isActive) {
                  void startCamera(nextId);
                }
              }}
            >
              {cameras.map((cam) => (
                <option key={cam.deviceId} value={cam.deviceId}>
                  {cam.label}
                </option>
              ))}
            </select>
          ) : null}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badge.className}`}
          >
            <span className={`h-2 w-2 rounded-full ${badge.dotClass}`} />
            {badge.label}
          </span>
        </div>

        <p className="text-xs text-muted-foreground">
          Leave the camera running — members can scan their QR ID cards one by one.
        </p>
      </div>

      {cameraError ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {cameraError}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Camera Preview + Scanning Overlay */}
        <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-lg border bg-zinc-950">
          <video
            ref={videoRef}
            muted
            playsInline
            className={`h-full max-h-[320px] w-full object-cover ${
              isActive || status === "starting" ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Scanning Frame Overlay */}
          {isActive ? (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div
                className={`relative h-48 w-48 rounded-lg transition-colors duration-200 ${
                  frameState === "success"
                    ? "bg-emerald-500/10"
                    : frameState === "error"
                      ? "bg-red-500/10"
                      : frameState === "detected"
                        ? "bg-orange-500/10"
                        : ""
                }`}
              >
                {/* 4 Corner Brackets */}
                <span
                  className={`absolute left-0 top-0 h-6 w-6 rounded-tl-md border-l-3 border-t-3 ${cornerColor}`}
                />
                <span
                  className={`absolute right-0 top-0 h-6 w-6 rounded-tr-md border-r-3 border-t-3 ${cornerColor}`}
                />
                <span
                  className={`absolute bottom-0 left-0 h-6 w-6 rounded-bl-md border-b-3 border-l-3 ${cornerColor}`}
                />
                <span
                  className={`absolute bottom-0 right-0 h-6 w-6 rounded-br-md border-b-3 border-r-3 ${cornerColor}`}
                />

                {/* Animated Scanning Line */}
                {status === "scanning" && frameState === "idle" ? (
                  <div className="ihf-scan-line-anim absolute left-2 right-2 h-0.5 bg-orange-500 shadow-[0_0_8px_#f97316]" />
                ) : null}
              </div>

              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                {status === "processing" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
                    Processing attendance...
                  </>
                ) : (
                  <>
                    <ScanLine className="h-3.5 w-3.5 text-orange-400" />
                    Scanning for QR Code / Barcode
                  </>
                )}
              </div>
            </div>
          ) : null}

          {status === "stopped" || status === "error" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-xs text-zinc-400">
              <Camera className="mb-2 h-8 w-8 opacity-60" />
              <p>
                {status === "error"
                  ? "Camera stopped due to an error."
                  : "Camera preview is off."}
              </p>
              <p className="mt-1 text-zinc-500">
                Click <strong>{status === "error" ? "Restart Camera" : "Start Camera"}</strong> to begin continuous scanning.
              </p>
            </div>
          ) : null}

          {status === "starting" ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs text-white">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-orange-400" />
              Starting camera...
            </div>
          ) : null}
        </div>

        {/* Live Scan Result & Confirmation Panel */}
        <div className="flex flex-col justify-center gap-3 rounded-lg border bg-muted/20 p-4">
          {pendingConfirmation ? (
            <CheckoutConfirmationCard
              pending={pendingConfirmation}
              isConfirming={isConfirmingCheckout}
              onCancel={() => {
                lockRef.current.suppressTokenFor(pendingConfirmation.qrToken, 5000);
                pendingTokenRef.current = null;
                setPendingConfirmation(null);
              }}
              onConfirm={async () => {
                setIsConfirmingCheckout(true);
                try {
                  const res = await mutateAsyncRef.current({
                    qrToken: pendingConfirmation.qrToken,
                    confirmCheckout: true,
                  });
                  playAttendanceBeep("success");
                  flashFrame("success");
                  setLastResult({
                    status: "success",
                    actionLabel: "CHECKED OUT",
                    detail: "Visit completed and recorded.",
                    timestamp: res.session.checkOutAt ?? res.session.checkInAt,
                    durationMinutes: res.session.durationMinutes,
                    member: res.member,
                  });
                  pendingTokenRef.current = null;
                  setPendingConfirmation(null);
                } catch (err) {
                  playAttendanceBeep("error");
                  flashFrame("error");
                  setLastResult({
                    status: "error",
                    actionLabel: "Checkout Failed",
                    detail:
                      err instanceof Error
                        ? err.message
                        : "Failed to confirm checkout",
                  });
                  pendingTokenRef.current = null;
                  setPendingConfirmation(null);
                } finally {
                  setIsConfirmingCheckout(false);
                }
              }}
            />
          ) : null}

          {lastResult ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {lastResult.status === "success" ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <XCircle
                      className={`h-5 w-5 ${
                        lastResult.status === "warning"
                          ? "text-amber-500"
                          : "text-red-500"
                      }`}
                    />
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide ${
                      lastResult.status === "success"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : lastResult.status === "warning"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "bg-red-500/15 text-red-700 dark:text-red-300"
                    }`}
                  >
                    {lastResult.actionLabel}
                  </span>
                </div>
                {lastResult.timestamp ? (
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatDhakaTime(lastResult.timestamp)}
                  </span>
                ) : null}
              </div>

              {lastResult.member ? (
                <div className="flex items-center gap-3 rounded-md border bg-background p-3">
                  {lastResult.member.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={lastResult.member.photoUrl}
                      alt={lastResult.member.fullName}
                      className="h-11 w-11 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-xs font-bold text-orange-600 dark:text-orange-400">
                      {lastResult.member.fullName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 text-xs">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {lastResult.member.fullName}
                    </p>
                    <p className="font-mono text-muted-foreground">
                      {lastResult.member.memberCode} · {lastResult.member.phone}
                    </p>
                    {typeof lastResult.durationMinutes === "number" ? (
                      <p className="mt-0.5 font-mono text-emerald-600 dark:text-emerald-400">
                        Session duration:{" "}
                        {formatDurationMinutes(lastResult.durationMinutes)}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <p className="text-xs text-muted-foreground">
                {lastResult.detail}
              </p>
            </div>
          ) : (
            <div className="space-y-1 text-center text-xs text-muted-foreground">
              <p className="font-medium text-foreground">
                Ready for continuous entrance scanning
              </p>
              <p>
                Recognizes Iron House QR codes and supported gym barcodes only.
                Faces, clothing, and random text are ignored.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
