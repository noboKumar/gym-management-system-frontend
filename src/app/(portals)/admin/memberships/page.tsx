"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, Send, Snowflake } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import type { StatusVariant } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { membersApi, type MembershipDto } from "@/features/members/members.api";
import { useMembershipsQuery } from "@/features/members/members.queries";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT, formatDate } from "@/lib/utils";

type FilterBucket = "all" | "today" | "3d" | "7d" | "expired" | "dues" | "frozen";

const BUCKET_LABELS: Record<FilterBucket, string> = {
  all: "All Memberships",
  today: "Expiring Today",
  "3d": "Within 3 Days",
  "7d": "Within 7 Days",
  expired: "Expired",
  dues: "Outstanding Dues",
  frozen: "Frozen",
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
  return "pending";
}

export default function AdminMembershipsPage() {
  const { locale } = useLanguage();
  const queryClient = useQueryClient();
  const { data: membershipsRes, isLoading } = useMembershipsQuery({
    page: 1,
    limit: 100,
  });

  const memberships = membershipsRes?.data ?? [];
  const [bucket, setBucket] = React.useState<FilterBucket>("all");
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);

  const renewMutation = useMutation({
    mutationFn: (membershipId: string) => membersApi.renewMembership(membershipId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setActionNotice("Membership renewed successfully.");
    },
  });

  const freezeMutation = useMutation({
    mutationFn: ({ id, isFrozen }: { id: string; isFrozen: boolean }) =>
      isFrozen
        ? membersApi.unfreezeMembership(id)
        : membersApi.freezeMembership(id, "Front-desk freeze request"),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setActionNotice("Membership freeze status updated.");
    },
  });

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
        case "dues":
          return due > 0;
        case "frozen":
          return m.status === "FROZEN";
      }
    });
  }, [memberships, bucket]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "মেয়াদ ও বকেয়া ব্যবস্থাপনা"
            : "Membership Expiry & Due Management"
        }
        description="Track memberships expiring today, in 3/7 days, expired accounts, frozen plans, and outstanding BDT dues."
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
          {isLoading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>Loading memberships...</span>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No memberships currently match this filter.
            </p>
          ) : (
            filtered.map((m) => {
              const due = Number(m.dueAmountBdt ?? 0);
              const paymentStatus: StatusVariant = due > 0 ? "partially_paid" : "paid";
              return (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {m.member?.fullName ?? "Member"}
                      </p>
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
                      {m.plan?.name ?? "Plan"} · Valid until{" "}
                      {formatDate(m.endDate, locale)} · Due:{" "}
                      <strong className="text-foreground">
                        {formatBDT(due, locale)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={renewMutation.isPending}
                      onClick={() => renewMutation.mutate(m.id)}
                      className="h-8 gap-1 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Renew
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={freezeMutation.isPending}
                      onClick={() =>
                        freezeMutation.mutate({
                          id: m.id,
                          isFrozen: m.status === "FROZEN",
                        })
                      }
                      className="h-8 gap-1 text-xs"
                    >
                      <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                      {m.status === "FROZEN" ? "Unfreeze" : "Freeze"}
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
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
