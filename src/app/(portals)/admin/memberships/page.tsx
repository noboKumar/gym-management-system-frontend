"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, RefreshCw, Send, Snowflake } from "lucide-react";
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
import type { MembershipDto } from "@/features/members/members.api";
import {
  useFreezeMembershipMutation,
  useMembershipsQuery,
  useRenewMembershipMutation,
  useUnfreezeMembershipMutation,
} from "@/features/members/members.queries";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";

type FilterBucket =
  | "all"
  | "today"
  | "3d"
  | "7d"
  | "expired"
  | "frozen"
  | "dues"
  | "renewals";

const BUCKET_LABELS: Record<FilterBucket, string> = {
  all: "All Memberships",
  today: "Expiring Today",
  "3d": "Within 3 Days",
  "7d": "Within 7 Days",
  expired: "Expired",
  frozen: "Frozen",
  dues: "Outstanding Dues",
  renewals: "Renewal History",
};

function getDaysDiff(endDate: string): number {
  const target = new Date(endDate).getTime();
  const now = Date.now();
  return Math.round((target - now) / 86_400_000);
}

function mapMembershipStatus(status: string): StatusVariant {
  const lower = status.toLowerCase();
  if (lower === "active") return "active";
  if (lower === "expired" || lower === "cancelled") return "expired";
  if (lower === "frozen") return "frozen";
  if (lower === "suspended") return "suspended";
  return "pending";
}

function mapPaymentStatus(status: string | undefined, due: number): StatusVariant {
  if (status) {
    const lower = status.toLowerCase();
    if (lower === "paid") return "paid";
    if (lower === "partially_paid") return "partially_paid";
    if (lower === "overdue") return "overdue";
    if (lower === "unpaid") return "unpaid";
  }
  return due > 0 ? "partially_paid" : "paid";
}

export default function AdminMembershipsPage() {
  const { locale } = useLanguage();
  const { data: membershipsRes, isLoading, isError, error } = useMembershipsQuery({
    page: 1,
    limit: 100,
  });

  const renewMutation = useRenewMembershipMutation();
  const freezeMutation = useFreezeMembershipMutation();
  const unfreezeMutation = useUnfreezeMembershipMutation();

  const memberships = membershipsRes?.data ?? [];
  const [bucket, setBucket] = React.useState<FilterBucket>("all");
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    return memberships.filter((m: MembershipDto) => {
      const diff = getDaysDiff(m.endDate);
      const due = Number(m.dueAmountBdt ?? 0);
      switch (bucket) {
        case "all":
          return true;
        case "today":
          return diff === 0;
        case "3d":
          return diff >= 0 && diff <= 3;
        case "7d":
          return diff >= 0 && diff <= 7;
        case "expired":
          return m.status === "EXPIRED" || diff < 0;
        case "frozen":
          return m.status === "FROZEN";
        case "dues":
          return due > 0;
        case "renewals":
          return Boolean(m.notes?.toLowerCase().includes("renewal"));
      }
    });
  }, [memberships, bucket]);

  const handleRenew = async (membershipId: string) => {
    setActionNotice(null);
    setActionError(null);
    try {
      await renewMutation.mutateAsync({
        membershipId,
        payload: { activateImmediately: true },
      });
      setActionNotice("Membership renewed successfully.");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to renew membership."
      );
    }
  };

  const handleToggleFreeze = async (m: MembershipDto) => {
    setActionNotice(null);
    setActionError(null);
    try {
      if (m.status === "FROZEN") {
        await unfreezeMutation.mutateAsync({ membershipId: m.id });
        setActionNotice("Membership unfrozen and expiry adjusted.");
      } else {
        await freezeMutation.mutateAsync({
          membershipId: m.id,
          notes: "Front-desk freeze request",
        });
        setActionNotice("Membership frozen.");
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update freeze status."
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "মেয়াদ, নবায়ন ও বকেয়া"
            : "Memberships & Renewals"
        }
        description="Manage membership validity, renewals, freezes, expirations, and outstanding BDT dues for approved members."
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href={ROUTES.admin.members}>View Members Directory</Link>
          </Button>
        }
      />

      {actionNotice ? (
        <div
          role="status"
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {actionNotice}
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          {actionError}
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
            Click any member name to open their full management profile,
            financial ledger, and renewal history.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>Loading memberships...</span>
            </div>
          ) : isError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
              {error instanceof Error
                ? error.message
                : "Failed to load memberships."}
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No memberships currently match this filter.
            </p>
          ) : (
            filtered.map((m) => {
              const due = Number(m.dueAmountBdt ?? 0);
              const paymentStatus = mapPaymentStatus(m.paymentStatus, due);
              return (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={ROUTES.admin.memberDetail(m.memberId)}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-foreground hover:underline"
                      >
                        {m.member?.fullName ?? "Member"}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <span className="font-mono text-xs text-muted-foreground">
                        {m.member?.memberCode ?? m.memberId}
                        {m.member?.phone ? ` · ${m.member.phone}` : ""}
                      </span>
                      <StatusBadge
                        status={mapMembershipStatus(m.status)}
                        locale={locale}
                      />
                      <StatusBadge status={paymentStatus} locale={locale} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {m.plan?.name ?? "Plan"} · {formatDate(m.startDate, locale)} →{" "}
                      {formatDate(m.endDate, locale)} · Due:{" "}
                      <strong className="text-foreground">
                        {formatBDT(due, locale)}
                      </strong>
                      {m.notes ? ` · ${m.notes}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={renewMutation.isPending}
                      onClick={() => handleRenew(m.id)}
                      className="h-8 gap-1 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Renew
                    </Button>

                    {(m.status === "ACTIVE" || m.status === "FROZEN") ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={
                          freezeMutation.isPending || unfreezeMutation.isPending
                        }
                        onClick={() => handleToggleFreeze(m)}
                        className="h-8 gap-1 text-xs"
                      >
                        <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.status === "FROZEN" ? "Unfreeze" : "Freeze"}
                      </Button>
                    ) : null}

                    <Button asChild size="sm" className="h-8 text-xs">
                      <Link href={ROUTES.admin.memberDetail(m.memberId)}>
                        Manage
                      </Link>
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
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
