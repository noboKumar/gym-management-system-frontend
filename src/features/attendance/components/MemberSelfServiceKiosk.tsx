"use client";

import * as React from "react";
import { CheckCircle2, KeyRound, LogIn, LogOut, ShieldAlert } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAttendanceStore, type ScanResult } from "@/hooks/use-attendance-store";
import { formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS, type BDMemberRecord } from "@/mocks/bd-members";

const DEMO_VERIFICATION_PIN = "1234";

export function MemberSelfServiceKiosk() {
  const sessions = useAttendanceStore((s) => s.sessions);
  const processAttendanceAction = useAttendanceStore(
    (s) => s.processAttendanceAction
  );

  const [identifier, setIdentifier] = React.useState("01712345678");
  const [pin, setPin] = React.useState("");
  const [verifiedMember, setVerifiedMember] =
    React.useState<BDMemberRecord | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ScanResult | null>(null);

  const handleVerify = (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setResult(null);

    const q = identifier.trim().toLowerCase();
    const member = MOCK_BD_MEMBERS.find(
      (m) =>
        m.phone === q ||
        m.memberId.toLowerCase() === q ||
        m.qrToken.toLowerCase() === q
    );

    if (!member) {
      setErrorMsg("No member found for that mobile number, ID, or QR token.");
      return;
    }

    if (pin.trim() !== DEMO_VERIFICATION_PIN) {
      setErrorMsg(
        `Verification failed. Enter your 4-digit member PIN (Demo PIN: ${DEMO_VERIFICATION_PIN}).`
      );
      return;
    }

    setVerifiedMember(member);
  };

  const isInside = React.useMemo(() => {
    if (!verifiedMember) return false;
    return sessions.some(
      (s) =>
        s.memberId === verifiedMember.memberId && s.status === "INSIDE_GYM"
    );
  }, [sessions, verifiedMember]);

  const handleConfirm = () => {
    if (!verifiedMember) return;
    const outcome = processAttendanceAction({
      member: verifiedMember,
      method: "SELF_SERVICE",
      terminalId: "term_kiosk_01",
      terminalName: "Lobby Self-Check Kiosk",
    });
    setResult(outcome);
    setVerifiedMember(null);
    setPin("");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Front-Desk Self-Service Kiosk (Tablet Mode)</CardTitle>
            <CardDescription className="mt-1">
              Members verify with their mobile/ID + 4-digit PIN (Demo PIN: 1234)
              before confirming attendance.
            </CardDescription>
          </div>
          <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
            PIN Verification Required
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {result ? (
          <div
            role="status"
            className={
              result.tone === "error"
                ? "flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
                : "flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400"
            }
          >
            {result.tone === "error" ? (
              <ShieldAlert className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{result.message}</span>
          </div>
        ) : null}

        {errorMsg ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        {!verifiedMember ? (
          <form
            onSubmit={handleVerify}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
          >
            <FormField
              id="kiosk-id"
              label="Registered Mobile, Member ID, or QR"
              required
            >
              <Input
                id="kiosk-id"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="01712345678 or MEM-000124"
              />
            </FormField>

            <FormField
              id="kiosk-pin"
              label="4-Digit Verification PIN"
              hint="Demo PIN: 1234"
              required
            >
              <Input
                id="kiosk-pin"
                type="password"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
              />
            </FormField>

            <Button type="submit" className="gap-1.5">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Verify Identity
            </Button>
          </form>
        ) : (
          <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background/60 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-bold">
                {verifiedMember.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={verifiedMember.photoUrl}
                    alt={verifiedMember.name}
                    className="h-full w-full object-cover grayscale"
                  />
                ) : (
                  verifiedMember.photoInitials
                )}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {verifiedMember.name}
                  </p>
                  <StatusBadge status={verifiedMember.membershipStatus} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {verifiedMember.memberId} · {verifiedMember.packageName} ·
                  Valid until {formatDate(verifiedMember.validUntil)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={isInside ? "destructive" : "default"}
                onClick={handleConfirm}
                className="gap-1.5"
              >
                {isInside ? (
                  <>
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Confirm Check-Out
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    Confirm Check-In
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setVerifiedMember(null);
                  setPin("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
