"use client";

import * as React from "react";
import { Download, Printer, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { downloadMembershipCardPng } from "@/features/membership-cards/utils/download-card";
import type { MemberCardData } from "@/types/membership-card";
import { MembershipCard } from "./MembershipCard";

interface MembershipCardPreviewProps {
  card: MemberCardData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPrintSingle?: (card: MemberCardData) => void;
  onRegenerateQr?: (memberId: string) => void;
}

export function MembershipCardPreview({
  card,
  open,
  onOpenChange,
  onPrintSingle,
  onRegenerateQr,
}: MembershipCardPreviewProps) {
  const cardContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [isDownloading, setIsDownloading] = React.useState(false);

  if (!card) return null;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const svgEl = cardContainerRef.current?.querySelector("svg") ?? null;
      await downloadMembershipCardPng(card, svgEl);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md print:hidden">
        <DialogHeader>
          <DialogTitle>Membership ID Card Preview</DialogTitle>
          <DialogDescription>
            54mm × 86mm front-side vertical card for {card.memberName} (
            {card.memberId}).
          </DialogDescription>
        </DialogHeader>

        <div
          ref={cardContainerRef}
          className="flex justify-center rounded-lg bg-zinc-200/70 py-6 dark:bg-zinc-900"
        >
          <MembershipCard card={card} variant="preview" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleDownload}
              disabled={isDownloading}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {isDownloading ? "Exporting..." : "Download PNG"}
            </Button>

            {onPrintSingle ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onPrintSingle(card)}
                className="gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print Card
              </Button>
            ) : null}
          </div>

          {onRegenerateQr ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onRegenerateQr(card.memberId)}
              className="gap-1.5 text-xs text-muted-foreground"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Regenerate QR
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
