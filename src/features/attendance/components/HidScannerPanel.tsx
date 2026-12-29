"use client";

import * as React from "react";
import { CheckCircle2, Focus, ScanBarcode, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckoutConfirmationCard,
  type PendingCheckoutConfirmation,
} from "@/features/attendance/components/CheckoutConfirmationCard";
import { normalizeGymQrPayload } from "@/features/attendance/utils/qr-scanner-logic";
import { playAttendanceBeep } from "@/features/attendance/utils/sound";
import type { QrScanResultDto } from "@/features/operations/operations.api";
import { useQrScanMutation } from "@/features/operations/operations.queries";

export function HidScannerPanel() {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [scannerActive, setScannerActive] = React.useState(true);
  const [isFocused, setIsFocused] = React.useState(false);
  const [tokenInput, setTokenInput] = React.useState("");
  const lastScanRef = React.useRef<{ token: string; at: number } | null>(null);

  const [lastResult, setLastResult] = React.useState<{
    status: "success" | "warning" | "error";
    title: string;
    detail: string;
    member?: QrScanResultDto["member"];
  } | null>(null);
  const [pendingConfirmation, setPendingConfirmation] =
    React.useState<PendingCheckoutConfirmation | null>(null);
  const [isConfirmingCheckout, setIsConfirmingCheckout] = React.useState(false);

  const qrScanMutation = useQrScanMutation();

  const focusInput = React.useCallback(() => {
    inputRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (scannerActive) {
      inputRef.current?.focus();
    }
  }, [scannerActive]);

  const processToken = async (rawToken: string) => {
    const token = normalizeGymQrPayload(rawToken);
    setTokenInput("");
    if (!rawToken.trim()) return;

    if (!token) {
      playAttendanceBeep("error");
      setLastResult({
        status: "error",
        title: "Unrecognized QR Code / Barcode",
        detail: "This code is not a valid Iron House Fitness member card QR.",
      });
      return;
    }

    if (pendingConfirmation?.qrToken === token) {
      return;
    }

    const now = Date.now();
    if (
      lastScanRef.current &&
      lastScanRef.current.token === token &&
      now - lastScanRef.current.at < 2500
    ) {
      return;
    }
    lastScanRef.current = { token, at: now };

    try {
      const res = await qrScanMutation.mutateAsync({ qrToken: token });
      if (res.action === "REJECTED") {
        playAttendanceBeep("error");
        setLastResult({
          status: "error",
          title: "Check-In Denied",
          detail: res.reason ?? "Membership is not eligible for check-in.",
          member: res.member,
        });
      } else if (res.action === "COOLDOWN_ACTIVE") {
        playAttendanceBeep("error");
        const cooldownMins = res.minCheckoutCooldownMinutes ?? 10;
        setLastResult({
          status: "warning",
          title: "Already Checked In",
          detail:
            res.reason ??
            `Already checked in. Checkout is available after ${cooldownMins} minutes.`,
          member: res.member,
        });
      } else if (res.action === "CHECKOUT_CONFIRMATION_REQUIRED") {
        setPendingConfirmation({
          qrToken: token,
          memberName: res.member?.fullName ?? "Member",
          memberCode: res.member?.memberCode ?? "—",
          phone: res.member?.phone,
          photoUrl: res.member?.photoUrl,
          checkInAt: res.session.checkInAt,
          elapsedMinutes: res.elapsedMinutes ?? 0,
          minCheckoutCooldownMinutes: res.minCheckoutCooldownMinutes ?? 10,
        });
      } else {
        playAttendanceBeep("success");
        setLastResult({
          status: "success",
          title:
            res.action === "CHECK_IN"
              ? "Checked In Successfully"
              : "Checked Out Successfully",
          detail:
            res.action === "CHECK_IN"
              ? "Welcome to Iron House Fitness!"
              : "Visit completed and recorded.",
          member: res.member,
        });
      }
    } catch (err) {
      playAttendanceBeep("error");
      setLastResult({
        status: "error",
        title: "Invalid QR Scan",
        detail:
          err instanceof Error ? err.message : "Unrecognized QR membership card",
      });
    } finally {
      if (scannerActive) {
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              scannerActive && isFocused
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                scannerActive && isFocused ? "bg-emerald-500" : "bg-amber-500"
              }`}
            />
            {scannerActive && isFocused
              ? "Scanner Active & Ready"
              : "Click Refocus to Scan"}
          </span>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setScannerActive(true);
              focusInput();
            }}
          >
            <Focus className="mr-1.5 h-3.5 w-3.5" />
            Refocus Scanner
          </Button>
        </div>

        <Button
          type="button"
          size="sm"
          variant={scannerActive ? "secondary" : "default"}
          onClick={() => setScannerActive((prev) => !prev)}
        >
          {scannerActive ? "Pause Scanner Mode" : "Resume Scanner Mode"}
        </Button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void processToken(tokenInput);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <ScanBarcode className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={tokenInput}
            disabled={!scannerActive || qrScanMutation.isPending}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Scan QR card with USB/Bluetooth 2D scanner (auto-submits on Enter)..."
            className="h-10 pl-9 font-mono text-xs"
          />
        </div>
        <Button
          type="submit"
          disabled={!scannerActive || !tokenInput.trim() || qrScanMutation.isPending}
        >
          Submit
        </Button>
      </form>

      {pendingConfirmation ? (
        <CheckoutConfirmationCard
          pending={pendingConfirmation}
          isConfirming={isConfirmingCheckout}
          onCancel={() => {
            setPendingConfirmation(null);
            if (scannerActive) setTimeout(() => inputRef.current?.focus(), 50);
          }}
          onConfirm={async () => {
            setIsConfirmingCheckout(true);
            try {
              const res = await qrScanMutation.mutateAsync({
                qrToken: pendingConfirmation.qrToken,
                confirmCheckout: true,
              });
              playAttendanceBeep("success");
              setLastResult({
                status: "success",
                title: "Checked Out Successfully",
                detail: "Visit completed and recorded.",
                member: res.member,
              });
              setPendingConfirmation(null);
            } catch (err) {
              playAttendanceBeep("error");
              setLastResult({
                status: "error",
                title: "Checkout Failed",
                detail:
                  err instanceof Error
                    ? err.message
                    : "Failed to confirm checkout",
              });
              setPendingConfirmation(null);
            } finally {
              setIsConfirmingCheckout(false);
              if (scannerActive) setTimeout(() => inputRef.current?.focus(), 50);
            }
          }}
        />
      ) : null}

      {lastResult ? (
        <div
          className={`flex items-start gap-3 rounded-lg border p-3 ${
            lastResult.status === "success"
              ? "border-emerald-500/30 bg-emerald-500/10"
              : lastResult.status === "warning"
                ? "border-amber-500/30 bg-amber-500/10"
                : "border-red-500/30 bg-red-500/10"
          }`}
        >
          {lastResult.status === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
          ) : (
            <XCircle
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                lastResult.status === "warning"
                  ? "text-amber-500"
                  : "text-red-500"
              }`}
            />
          )}
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-foreground">{lastResult.title}</p>
            {lastResult.member ? (
              <p className="font-medium text-foreground">
                {lastResult.member.fullName} ({lastResult.member.memberCode})
              </p>
            ) : null}
            <p className="text-muted-foreground">{lastResult.detail}</p>
          </div>
        </div>
      ) : null}

      <div className="rounded-md border bg-muted/30 p-3 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">
          How to connect a USB / Bluetooth 2D QR Scanner:
        </p>
        <ol className="mt-1 list-inside list-decimal space-y-0.5">
          <li>Plug in the USB receiver or pair the Bluetooth scanner in HID Keyboard mode.</li>
          <li>Keep this tab open with &ldquo;Scanner Active &amp; Ready&rdquo; shown above.</li>
          <li>Scan any member&apos;s QR ID card — the scanner automatically types the token and presses Enter.</li>
        </ol>
      </div>
    </div>
  );
}
