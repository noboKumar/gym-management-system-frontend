"use client";

import * as React from "react";
import confetti from "canvas-confetti";
import { Award, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAcknowledgeWelcomeMutation } from "@/features/operations/operations.queries";

interface MemberWelcomeModalProps {
  open: boolean;
  gymName: string;
}

export function MemberWelcomeModal({ open, gymName }: MemberWelcomeModalProps) {
  const acknowledgeMutation = useAcknowledgeWelcomeMutation();
  const [dismissed, setDismissed] = React.useState(false);
  const [ackError, setAckError] = React.useState<string | null>(null);
  const hasFiredConfettiRef = React.useRef(false);

  const isVisible = open && !dismissed;

  React.useEffect(() => {
    if (!isVisible || hasFiredConfettiRef.current) return;
    hasFiredConfettiRef.current = true;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const colors = ["#f97316", "#fafafa", "#22c55e", "#eab308"];

    void confetti({
      particleCount: 45,
      angle: 60,
      spread: 55,
      origin: { x: 0.15, y: 0.6 },
      colors,
      disableForReducedMotion: true,
    });

    void confetti({
      particleCount: 45,
      angle: 120,
      spread: 55,
      origin: { x: 0.85, y: 0.6 },
      colors,
      disableForReducedMotion: true,
    });

    return () => {
      confetti.reset();
    };
  }, [isVisible]);

  const handleContinue = async () => {
    if (acknowledgeMutation.isPending) return;
    setAckError(null);
    try {
      await acknowledgeMutation.mutateAsync();
      setDismissed(true);
    } catch (err) {
      setAckError(
        err instanceof Error
          ? err.message
          : "Unable to confirm welcome acknowledgement. Please try again."
      );
    }
  };

  return (
    <Dialog
      open={isVisible}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          void handleContinue();
        }
      }}
    >
      <DialogContent className="sm:max-w-md border-border bg-card text-foreground">
        <DialogHeader className="space-y-3 text-center sm:text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/15 text-orange-500">
            <Award className="h-6 w-6" aria-hidden="true" />
          </div>
          <DialogTitle className="font-heading text-2xl font-bold tracking-tight text-foreground">
            Congratulations! 🎉
          </DialogTitle>
          <p className="text-sm font-semibold text-foreground">
            You&apos;re now a member of {gymName}!
          </p>
          <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
            Your fitness journey starts here. We&apos;re excited to have you as
            part of our community.
          </DialogDescription>
        </DialogHeader>

        {ackError ? (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {ackError}
          </div>
        ) : null}

        <DialogFooter className="sm:justify-center">
          <Button
            type="button"
            disabled={acknowledgeMutation.isPending}
            onClick={() => void handleContinue()}
            className="w-full bg-orange-500 font-semibold text-zinc-950 hover:bg-orange-400"
          >
            {acknowledgeMutation.isPending ? (
              <>
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                Saving...
              </>
            ) : (
              "Continue to Dashboard"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
