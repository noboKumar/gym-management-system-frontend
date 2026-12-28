"use client";

import * as React from "react";
import {
  CheckCircle2,
  Download,
  Printer,
  RefreshCw,
  Smartphone,
} from "lucide-react";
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
import {
  getDefaultGymBranding,
  mapMemberToCardData,
} from "@/features/membership-cards/services/card-service";
import { downloadMembershipCardPng } from "@/features/membership-cards/utils/download-card";
import { cn, formatBDT } from "@/lib/utils";
import { MOCK_BD_MEMBERS } from "@/mocks/bd-members";
import type { MemberPortalOverview } from "@/mocks/members";

type OnlineMethod = "bKash" | "Nagad" | "Card";

export function MemberDigitalCardAndPay({
  member,
}: {
  member: MemberPortalOverview;
}) {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedGateway, setSelectedGateway] =
    React.useState<OnlineMethod>("bKash");
  const [gatewayNotice, setGatewayNotice] = React.useState<string | null>(null);
  const [bookedClass, setBookedClass] = React.useState<string | null>(null);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const memberCard = React.useMemo(() => {
    const branding = getDefaultGymBranding();
    const record =
      MOCK_BD_MEMBERS.find((m) => m.memberId === member.memberId) ??
      MOCK_BD_MEMBERS[0];
    return mapMemberToCardData(record, branding);
  }, [member.memberId]);

  const handleDownloadCard = async () => {
    setIsDownloading(true);
    try {
      const svgEl = cardRef.current?.querySelector("svg") ?? null;
      await downloadMembershipCardPng(memberCard, svgEl);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePreparePayment = () => {
    setGatewayNotice(
      `Demo UI only: ${selectedGateway} checkout for ${formatBDT(member.outstandingBalance)} will connect to the Express backend payment gateway later.`
    );
  };

  const handleRequestRenewal = () => {
    setGatewayNotice(
      "Demo renewal request noted. Reception will confirm your next package at the front desk."
    );
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Official Vertical Digital Membership ID Card */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Digital Membership ID Card</CardTitle>
              <CardDescription>
                Show this QR code at reception for check-in &amp; check-out.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div
                ref={cardRef}
                className="flex w-full justify-center rounded-lg bg-zinc-200/70 py-5 dark:bg-zinc-900"
              >
                <MembershipCard card={memberCard} variant="preview" />
              </div>

              <div className="flex w-full flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadCard}
                  disabled={isDownloading}
                  className="gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {isDownloading ? "Exporting..." : "Download Card"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print Card
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Online Payment UI & Class Booking */}
          <Card id="classes" className="lg:col-span-7">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Clear Dues, Renewal &amp; Class Booking</CardTitle>
                <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  Demo UI · Gateway Pending
                </span>
              </div>
              <CardDescription>
                Pay outstanding dues via bKash, Nagad, or Card, or book a group
                class slot.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {gatewayNotice ? (
                <div
                  role="status"
                  className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300"
                >
                  {gatewayNotice}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3.5">
                <div>
                  <p className="text-xs text-muted-foreground">
                    Outstanding Balance
                  </p>
                  <p className="text-xl font-bold tabular-nums text-foreground">
                    {formatBDT(member.outstandingBalance)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(["bKash", "Nagad", "Card"] as OnlineMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setSelectedGateway(method)}
                        className={cn(
                          "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                          selectedGateway === method
                            ? "border-orange-500 bg-orange-500/10 text-foreground"
                            : "border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handlePreparePayment}
                  className="gap-1.5"
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  Pay {formatBDT(member.outstandingBalance)} via{" "}
                  {selectedGateway} (Demo)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRequestRenewal}
                  className="gap-1.5"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Request Renewal
                </Button>
              </div>

              <div className="border-t border-border pt-3">
                <p className="mb-2 text-xs font-semibold text-foreground">
                  Today&apos;s Group Classes (Quick Book Demo)
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "6:00 PM HIIT Conditioning",
                    "7:30 PM Barbell Basics",
                    "8:30 PM Mobility & Core",
                  ].map((cls) => (
                    <Button
                      key={cls}
                      type="button"
                      size="sm"
                      variant={bookedClass === cls ? "default" : "outline"}
                      onClick={() => setBookedClass(cls)}
                      className="h-8 gap-1.5 text-xs"
                    >
                      {bookedClass === cls ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : null}
                      {cls}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      <CardPrintLayout cards={[memberCard]} />
    </>
  );
}
