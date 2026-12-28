"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw, Send, Snowflake } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import { MOCK_BD_MEMBERS, type BDMemberRecord } from "@/mocks/bd-members";

type FilterBucket =
  | "today"
  | "3d"
  | "7d"
  | "expired"
  | "dues"
  | "grace";

const BUCKET_LABELS: Record<FilterBucket, string> = {
  today: "Expiring Today",
  "3d": "Within 3 Days",
  "7d": "Within 7 Days",
  expired: "Expired",
  dues: "Outstanding Dues",
  grace: "Grace Period",
};

const REFERENCE_DATE = new Date("2026-12-28T00:00:00Z").getTime();

function getDaysDiff(validUntil: string): number {
  const target = new Date(`${validUntil}T00:00:00Z`).getTime();
  return Math.round((target - REFERENCE_DATE) / 86_400_000);
}

export default function AdminMembershipsPage() {
  const { locale } = useLanguage();
  const [members, setMembers] = React.useState<BDMemberRecord[]>(MOCK_BD_MEMBERS);
  const [bucket, setBucket] = React.useState<FilterBucket>("dues");
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    return members.filter((m) => {
      const diff = getDaysDiff(m.validUntil);
      switch (bucket) {
        case "today":
          return diff === 0;
        case "3d":
          return diff >= 0 && diff <= 3;
        case "7d":
          return diff >= 0 && diff <= 7;
        case "expired":
          return m.membershipStatus === "expired" || diff < 0;
        case "dues":
          return m.dueAmount > 0;
        case "grace":
          return m.graceDaysRemaining > 0;
      }
    });
  }, [members, bucket]);

  const handleRenew30Days = (id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              membershipStatus: "active",
              validUntil: "2027-01-28",
              graceDaysRemaining: 0,
            }
          : m
      )
    );
    setActionNotice("Demo renewal applied (+30 days). Record payment in Payments.");
  };

  const handleToggleFreeze = (id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              membershipStatus:
                m.membershipStatus === "frozen" ? "active" : "frozen",
            }
          : m
      )
    );
    setActionNotice("Membership freeze status updated (Demo).");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "মেয়াদ ও বকেয়া ব্যবস্থাপনা"
            : "Membership Expiry & Due Management"
        }
        description="Track memberships expiring today, in 3/7 days, expired accounts, grace periods, and outstanding BDT dues."
      />

      {actionNotice ? (
        <div
          role="status"
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {actionNotice}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {(Object.keys(BUCKET_LABELS) as FilterBucket[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setBucket(key)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
              bucket === key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {BUCKET_LABELS[key]}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {BUCKET_LABELS[bucket]} ({filtered.length})
          </CardTitle>
          <CardDescription>
            Quick actions for receptionists and gym owners to follow up with
            members.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No members currently match this filter.
            </p>
          ) : (
            filtered.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {m.name}
                    </p>
                    <span className="font-mono text-xs text-muted-foreground">
                      {m.memberId} · {m.phone}
                    </span>
                    <StatusBadge status={m.membershipStatus} locale={locale} />
                    <StatusBadge status={m.paymentStatus} locale={locale} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {m.packageName} · Valid until{" "}
                    {formatDate(m.validUntil, locale)} · Due:{" "}
                    <strong className="text-foreground">
                      {formatBDT(m.dueAmount, locale)}
                    </strong>
                    {m.graceDaysRemaining > 0
                      ? ` · Grace: ${m.graceDaysRemaining} days`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleRenew30Days(m.id)}
                    className="h-8 gap-1 text-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Renew
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleFreeze(m.id)}
                    className="h-8 gap-1 text-xs"
                  >
                    <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                    {m.membershipStatus === "frozen" ? "Unfreeze" : "Freeze"}
                  </Button>

                  <Button asChild size="sm" className="h-8 text-xs">
                    <Link href={ROUTES.admin.payments}>Collect Due</Link>
                  </Button>

                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="h-8 gap-1 text-xs"
                  >
                    <Link href={ROUTES.admin.reports}>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      SMS
                    </Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
