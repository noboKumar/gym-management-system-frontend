"use client";

import * as React from "react";
import {
  CheckCircle2,
  Maximize2,
  Minimize2,
  QrCode,
  ScanLine,
  ShieldAlert,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAttendanceStore, type ScanResult } from "@/hooks/use-attendance-store";
import { cn } from "@/lib/utils";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";

function playBeep(type: "success" | "error") {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type === "success" ? "sine" : "sawtooth";
    osc.frequency.value = type === "success" ? 880 : 220;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (type === "success" ? 0.14 : 0.28));
  } catch {
    // Audio feedback is optional; ignore if blocked by browser autoplay policy.
  }
}

export function HandsFreeScannerTerminal() {
  const terminals = useAttendanceStore((s) => s.terminals);
  const processAttendanceAction = useAttendanceStore(
    (s) => s.processAttendanceAction
  );

  const hidTerminals = React.useMemo(
    () => terminals.filter((t) => t.status === "enabled"),
    [terminals]
  );

  const [selectedTerminalId, setSelectedTerminalId] = React.useState(
    hidTerminals[0]?.id ?? "term_gate_01"
  );
  const [buffer, setBuffer] = React.useState("");
  const [soundEnabled, setSoundEnabled] = React.useState(true);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [lastResult, setLastResult] = React.useState<ScanResult | null>(null);

  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const resetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const focusScannerInput = React.useCallback(() => {
    inputRef.current?.focus();
  }, []);

  React.useEffect(() => {
    focusScannerInput();
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, [focusScannerInput]);

  const handleScanToken = (tokenRaw: string) => {
    const clean = tokenRaw.trim();
    if (!clean) return;

    const terminal = terminals.find((t) => t.id === selectedTerminalId);
    const member = MOCK_BD_MEMBERS.find(
      (m) =>
        m.qrToken.toLowerCase() === clean.toLowerCase() ||
        m.memberId.toLowerCase() === clean.toLowerCase()
    );

    let result: ScanResult;
    if (!member) {
      result = {
        tone: "error",
        message: `Unknown QR token "${clean}". Access denied.`,
      };
    } else {
      result = processAttendanceAction({
        member,
        method: "QR_SCANNER",
        terminalId: terminal?.id,
        terminalName: terminal?.name,
      });
    }

    if (soundEnabled) {
      playBeep(result.tone === "error" ? "error" : "success");
    }

    setLastResult(result);
    setBuffer("");
    focusScannerInput();

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setLastResult(null);
    }, 3500);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleScanToken(buffer);
    }
  };

  return (
    <div
      onClick={focusScannerInput}
      className={cn(
        "flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-white transition-all",
        isFullscreen && "fixed inset-0 z-50 rounded-none p-8"
      )}
    >
      {/* Top terminal bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-zinc-950">
            <ScanLine className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-lg font-bold tracking-wide uppercase">
              Hands-Free QR Gate Terminal
            </h3>
            <p className="text-xs text-zinc-400">
              USB / Bluetooth HID keyboard-wedge ready · Auto-focus locked
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <select
            value={selectedTerminalId}
            onChange={(e) => setSelectedTerminalId(e.target.value)}
            aria-label="Select active scanner terminal"
            className="h-8 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 text-xs text-white"
          >
            {terminals.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.status})
              </option>
            ))}
          </select>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setSoundEnabled((s) => !s)}
            className="h-8 border-zinc-700 bg-zinc-900 text-xs text-white hover:bg-zinc-800"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setIsFullscreen((f) => !f)}
            className="h-8 gap-1.5 border-zinc-700 bg-zinc-900 text-xs text-white hover:bg-zinc-800"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Exit Fullscreen
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Fullscreen
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main High-Contrast Scan Stage */}
      <div className="my-8 flex flex-1 flex-col items-center justify-center text-center">
        {lastResult ? (
          <div
            role="status"
            className={cn(
              "w-full max-w-lg rounded-xl border-2 p-8 animate-in fade-in zoom-in-95 duration-200",
              lastResult.tone === "error"
                ? "border-red-500 bg-red-500/15 text-red-100"
                : "border-emerald-500 bg-emerald-500/15 text-emerald-50"
            )}
          >
            <div className="flex flex-col items-center gap-4">
              {lastResult.memberPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={lastResult.memberPhoto}
                  alt={lastResult.memberName ?? "Member"}
                  className="h-24 w-24 rounded-full border-2 border-white/30 object-cover grayscale"
                />
              ) : lastResult.tone === "error" ? (
                <ShieldAlert className="h-16 w-16 text-red-400" />
              ) : (
                <CheckCircle2 className="h-16 w-16 text-emerald-400" />
              )}

              <div>
                <p className="font-heading text-3xl font-bold tracking-wide uppercase">
                  {lastResult.action === "CHECK_IN"
                    ? "WELCOME — CHECKED IN"
                    : lastResult.action === "CHECK_OUT"
                      ? "GOODBYE — CHECKED OUT"
                      : "ACCESS REJECTED"}
                </p>
                {lastResult.memberName ? (
                  <p className="mt-1 text-lg font-semibold">
                    {lastResult.memberName} ({lastResult.memberId})
                  </p>
                ) : null}
                <p className="mt-2 text-sm opacity-90">{lastResult.message}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-dashed border-orange-500/70 bg-orange-500/10 text-orange-400">
              <QrCode className="h-14 w-14 animate-pulse" aria-hidden="true" />
            </div>
            <h4 className="font-heading text-3xl font-bold tracking-wide uppercase">
              READY TO SCAN QR CARD
            </h4>
            <p className="mx-auto max-w-md text-sm text-zinc-400">
              Present physical or digital membership QR code to the HID scanner.
              Pressing Enter submits automatically.
            </p>
          </div>
        )}

        {/* Hidden/focused HID keyboard-wedge input */}
        <div
          className="mt-6 w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            ref={inputRef}
            type="text"
            value={buffer}
            onChange={(e) => setBuffer(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              // Reclaim focus unless user focused another interactive control
              setTimeout(() => {
                const activeTag = document.activeElement?.tagName;
                if (
                  activeTag !== "SELECT" &&
                  activeTag !== "INPUT" &&
                  activeTag !== "BUTTON"
                ) {
                  inputRef.current?.focus();
                }
              }, 120);
            }}
            placeholder="HID Scanner Input (auto-focused)..."
            aria-label="HID QR Scanner input"
            className="h-10 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-center font-mono text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Demo simulation bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-4 text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-zinc-400">
          Simulate Hardware HID Scan (Demo):
        </span>
        <div className="flex flex-wrap gap-2">
          {MOCK_BD_MEMBERS.slice(0, 4).map((m) => (
            <Button
              key={m.id}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleScanToken(m.qrToken)}
              className="h-7 border-zinc-700 bg-zinc-900 text-[11px] text-zinc-200 hover:bg-zinc-800"
            >
              {m.name.split(" ")[0]} ({m.membershipStatus})
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
