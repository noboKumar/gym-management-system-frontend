"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Info, Loader2, Lock, Printer } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CardPrintLayout } from "@/features/membership-cards/components/CardPrintLayout";
import { MembershipCard } from "@/features/membership-cards/components/MembershipCard";
import { memberCardService } from "@/features/membership-cards/services/card-service";
import { downloadMembershipCardJpg } from "@/features/membership-cards/utils/download-card";
import { formatDate } from "@/lib/utils";

export function DigitalMembershipCard() {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [showDetails, setShowDetails] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  const {
    data: memberCard,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["membership-cards", "me"],
    queryFn: ({ signal }) => memberCardService.getMyCard(signal),
  });

  if (isLoading) {
    return (
      <Card className="max-w-xl">
        <CardContent className="flex items-center gap-2 py-10 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-orange-500" aria-hidden="true" />
          <span>Loading your digital membership card...</span>
        </CardContent>
      </Card>
    );
  }

  if (isError || !memberCard) {
    return (
      <Card className="max-w-xl">
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <CardTitle>Membership Card Not Available Yet</CardTitle>
          </div>
          <CardDescription>
            {error instanceof Error
              ? error.message
              : "Official digital membership cards are issued only after your membership application is approved."}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (memberCard.approvalStatus !== "approved") {
    return (
      <Card className="max-w-xl">
        <CardHeader>
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <CardTitle>Membership Card Not Available Yet</CardTitle>
          </div>
          <CardDescription>
            Official digital membership cards are issued only after your
            membership application is approved by the gym administrator.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground">
          Current application status:{" "}
          <span className="font-semibold uppercase text-foreground">
            {memberCard.approvalStatus}
          </span>
        </CardContent>
      </Card>
    );
  }

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadError(null);
    try {
      await downloadMembershipCardJpg(memberCard);
    } catch (err) {
      setDownloadError(
        err instanceof Error ? err.message : "Failed to export membership card JPG."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        {memberCard.membershipStatus === "expired" ? (
          <div
            role="status"
            className="rounded-md border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-700 dark:text-amber-300"
          >
            Your membership has expired. You can still view and print your
            existing card, but reception QR check-in requires renewal.
          </div>
        ) : null}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Card Display */}
          <Card className="lg:col-span-5">
            <CardContent className="flex flex-col items-center gap-5 p-6">
              <div
                ref={cardRef}
                className="flex w-full justify-center rounded-xl bg-zinc-200/70 py-8 dark:bg-zinc-900"
              >
                <MembershipCard card={memberCard} variant="preview" />
              </div>

              <div className="flex w-full flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {isDownloading ? "Exporting..." : "Download JPG"}
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print ID Card
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="gap-1.5"
                >
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  {showDetails ? "Hide Details" : "View Card Details"}
                </Button>
              </div>
              {downloadError ? (
                <p role="alert" className="text-xs text-destructive">
                  {downloadError}
                </p>
              ) : null}
            </CardContent>
          </Card>

          {/* Card Details Panel (outside the printable card) */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Official Card Information</CardTitle>
              <CardDescription>
                Card identity and QR token are managed by {memberCard.gymName}{" "}
                and cannot be modified by members.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Member Name</span>
                  <span className="font-semibold text-foreground">
                    {memberCard.memberName}
                  </span>
                </div>
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Member ID</span>
                  <span className="font-mono font-semibold text-foreground">
                    {memberCard.memberId}
                  </span>
                </div>
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Membership Status</span>
                  <StatusBadge status={memberCard.membershipStatus} />
                </div>
                <div className="flex justify-between border-b border-border py-2">
                  <span className="text-muted-foreground">Package</span>
                  <span className="font-medium text-foreground">
                    {memberCard.packageName}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Valid Until</span>
                  <span className="font-medium text-foreground">
                    {formatDate(memberCard.validUntil)}
                  </span>
                </div>
              </div>

              {showDetails ? (
                <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3.5 text-xs">
                  <p className="font-semibold text-foreground">
                    Technical Card Metadata
                  </p>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gym Club</span>
                    <span className="font-medium text-foreground">
                      {memberCard.gymName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Card Format</span>
                    <span className="font-mono text-foreground">
                      54mm × 86mm (Front Only)
                    </span>
                  </div>
                  {memberCard.cardGeneratedAt ? (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Issued Date</span>
                      <span className="text-foreground">
                        {formatDate(memberCard.cardGeneratedAt)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">QR Token</span>
                    <span className="font-mono text-foreground">
                      {memberCard.qrToken}
                    </span>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <CardPrintLayout cards={[memberCard]} />
    </>
  );
}
