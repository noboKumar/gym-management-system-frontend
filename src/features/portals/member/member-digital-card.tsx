"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Download,
  ExternalLink,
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
import { Input } from "@/components/ui/input";
import { CardPrintLayout } from "@/features/membership-cards/components/CardPrintLayout";
import { MembershipCard } from "@/features/membership-cards/components/MembershipCard";
import { memberCardService } from "@/features/membership-cards/services/card-service";
import { downloadMembershipCardJpg } from "@/features/membership-cards/utils/download-card";
import { useCreatePaymentMutation } from "@/features/payments/payments.queries";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT } from "@/lib/utils";
import type { MemberPortalOverview } from "@/mocks/members";

type OnlineMethod = "bKash" | "Nagad" | "Card";

export function MemberDigitalCardAndPay({
  member,
  membershipId,
}: {
  member: MemberPortalOverview;
  membershipId?: string;
}) {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const [selectedGateway, setSelectedGateway] =
    React.useState<OnlineMethod>("bKash");
  const [transactionRef, setTransactionRef] = React.useState("");
  const [gatewayNotice, setGatewayNotice] = React.useState<string | null>(null);
  const [bookedClass, setBookedClass] = React.useState<string | null>(null);
  const [isDownloading, setIsDownloading] = React.useState(false);

  const { data: memberCard, isLoading: cardLoading } = useQuery({
    queryKey: ["membership-cards", "me"],
    queryFn: ({ signal }) => memberCardService.getMyCard(signal),
  });

  const paymentMutation = useCreatePaymentMutation();

  const handleDownloadCard = async () => {
    if (!memberCard) return;
    setIsDownloading(true);
    try {
      await downloadMembershipCardJpg(memberCard);
    } catch (err) {
      setGatewayNotice(
        err instanceof Error ? err.message : "Failed to export membership card JPG."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePreparePayment = async () => {
    if (member.outstandingBalance <= 0) {
      setGatewayNotice("You have no outstanding dues.");
      return;
    }
    const methodMap: Record<OnlineMethod, "BKASH" | "NAGAD" | "CARD"> = {
      bKash: "BKASH",
      Nagad: "NAGAD",
      Card: "CARD",
    };
    try {
      await paymentMutation.mutateAsync({
        membershipId,
        purpose: "MEMBERSHIP",
        method: methodMap[selectedGateway],
        amountBdt: member.outstandingBalance,
        transactionRef: transactionRef.trim() || undefined,
      });
      setTransactionRef("");
      setGatewayNotice(
        `Submitted ${selectedGateway} payment record for ${formatBDT(member.outstandingBalance)}. Front desk will verify your TrxID shortly.`
      );
    } catch (err) {
      setGatewayNotice(
        err instanceof Error ? err.message : "Failed to submit payment record."
      );
    }
  };

  const handleRequestRenewal = () => {
    setGatewayNotice(
      "Renewal request noted. Please visit reception or submit a payment reference to renew."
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
                {cardLoading ? (
                  <p className="py-12 text-xs text-muted-foreground">
                    Loading digital card...
                  </p>
                ) : memberCard ? (
                  <MembershipCard card={memberCard} variant="preview" />
                ) : (
                  <p className="py-12 text-xs text-muted-foreground">
                    Digital card not issued yet.
                  </p>
                )}
              </div>

              <div className="flex w-full flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadCard}
                  disabled={isDownloading || !memberCard}
                  className="gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {isDownloading ? "Exporting..." : "Download JPG"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!memberCard}
                  onClick={() => window.print()}
                  className="gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  Print Card
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="secondary"
                  className="gap-1.5"
                >
                  <Link href={ROUTES.member.idCard}>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    View My ID Card
                  </Link>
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

              <div className="flex flex-wrap items-center gap-2">
                {selectedGateway !== "Card" && member.outstandingBalance > 0 ? (
                  <Input
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder={`${selectedGateway} TrxID (e.g., BKH9A72K1)`}
                    className="h-9 max-w-[220px] font-mono text-xs"
                  />
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  disabled={paymentMutation.isPending || member.outstandingBalance <= 0}
                  onClick={handlePreparePayment}
                  className="gap-1.5"
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  {paymentMutation.isPending
                    ? "Submitting..."
                    : `Submit ${selectedGateway} Payment`}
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

      {memberCard ? <CardPrintLayout cards={[memberCard]} /> : null}
    </>
  );
}
