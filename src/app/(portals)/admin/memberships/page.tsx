"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, Loader2, RefreshCw, Send, Snowflake, X } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  membersApi,
  type JoinRequestDto,
  type MembershipDto,
} from "@/features/members/members.api";
import {
  useApproveApplicationMutation,
  useMembershipApplicationsQuery,
  useMembershipsQuery,
  useRejectApplicationMutation,
} from "@/features/members/members.queries";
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
  const { data: applications = [], isLoading: appsLoading } =
    useMembershipApplicationsQuery();

  const approveAppMutation = useApproveApplicationMutation();
  const rejectAppMutation = useRejectApplicationMutation();

  const memberships = membershipsRes?.data ?? [];
  const [bucket, setBucket] = React.useState<FilterBucket>("all");
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [detailApp, setDetailApp] = React.useState<JoinRequestDto | null>(null);
  const [approveTarget, setApproveTarget] = React.useState<JoinRequestDto | null>(null);
  const [rejectTarget, setRejectTarget] = React.useState<JoinRequestDto | null>(null);
  const [rejectionReason, setRejectionReason] = React.useState("");

  const pendingApplications = React.useMemo(
    () => applications.filter((a) => a.status === "PENDING"),
    [applications]
  );

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    setActionError(null);
    setActionNotice(null);
    try {
      await approveAppMutation.mutateAsync({ id: approveTarget.id });
      setActionNotice(
        `Approved ${approveTarget.fullName}'s application. User promoted to MEMBER.`
      );
      setApproveTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to approve application."
      );
      setApproveTarget(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    setActionError(null);
    setActionNotice(null);
    try {
      await rejectAppMutation.mutateAsync({
        id: rejectTarget.id,
        rejectionReason: rejectionReason.trim() || undefined,
      });
      setActionNotice(
        `Rejected ${rejectTarget.fullName}'s application. User remains USER.`
      );
      setRejectTarget(null);
      setRejectionReason("");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to reject application."
      );
      setRejectTarget(null);
    }
  };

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

      {actionError ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          {actionError}
        </div>
      ) : null}

      {/* Pending Membership Applications */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>
                Membership Applications ({pendingApplications.length} Pending)
              </CardTitle>
              <CardDescription>
                Review prospective member applications. Approving promotes the
                USER to MEMBER and activates their profile.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {appsLoading ? (
            <div className="flex items-center gap-2 py-6 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>Loading applications...</span>
            </div>
          ) : applications.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No membership applications submitted yet.
            </p>
          ) : (
            applications.map((app) => {
              const badgeStatus: StatusVariant =
                app.status === "APPROVED"
                  ? "active"
                  : app.status === "REJECTED"
                    ? "cancelled"
                    : "pending";
              const isPending = app.status === "PENDING";

              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {app.fullName}
                      </p>
                      <span className="font-mono text-xs text-muted-foreground">
                        {app.phone}
                        {app.email ? ` · ${app.email}` : ""}
                      </span>
                      <StatusBadge status={badgeStatus} locale={locale} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Submitted {formatDate(app.createdAt, locale)}
                      {app.preferredStartDate
                        ? ` · Target start: ${formatDate(app.preferredStartDate, locale)}`
                        : ""}
                      {app.notes ? ` · "${app.notes}"` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDetailApp(app)}
                      className="h-8 gap-1 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Details
                    </Button>

                    {isPending ? (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          disabled={approveAppMutation.isPending}
                          onClick={() => setApproveTarget(app)}
                          className="h-8 gap-1 bg-emerald-600 text-xs text-white hover:bg-emerald-500"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={rejectAppMutation.isPending}
                          onClick={() => {
                            setRejectionReason("");
                            setRejectTarget(app);
                          }}
                          className="h-8 gap-1 text-xs"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Reject
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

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

      {/* Application Details Dialog */}
      <Dialog
        open={detailApp !== null}
        onOpenChange={(open) => !open && setDetailApp(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Submitted by {detailApp?.fullName}
            </DialogDescription>
          </DialogHeader>
          {detailApp ? (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Applicant</span>
                <span className="font-medium text-foreground">{detailApp.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Mobile</span>
                <span className="font-mono text-foreground">{detailApp.phone}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Email</span>
                <span className="text-foreground">{detailApp.email ?? "—"}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Status</span>
                <span className="font-semibold text-foreground">{detailApp.status}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Submitted</span>
                <span className="text-foreground">{formatDate(detailApp.createdAt, locale)}</span>
              </div>
              {detailApp.notes ? (
                <div className="pt-1.5">
                  <span className="text-muted-foreground">Notes / Goal:</span>
                  <p className="mt-1 rounded bg-muted/50 p-2 text-foreground">
                    {detailApp.notes}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailApp(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation Dialog */}
      <ConfirmDialog
        open={approveTarget !== null}
        onOpenChange={(open) => !open && setApproveTarget(null)}
        title="Approve Membership Application?"
        description={`Approving ${approveTarget?.fullName ?? ""} will promote their account to MEMBER, activate their Member Profile, and issue their digital ID card.`}
        confirmLabel={
          approveAppMutation.isPending ? "Approving..." : "Approve Application"
        }
        onConfirm={handleConfirmApprove}
      />

      {/* Reject Dialog with Optional Reason */}
      <Dialog
        open={rejectTarget !== null}
        onOpenChange={(open) => !open && setRejectTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Membership Application</DialogTitle>
            <DialogDescription>
              {rejectTarget?.fullName} will remain a USER account and will not
              receive Member Portal or ID Card access.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label
              htmlFor="reject-reason"
              className="text-xs font-medium text-foreground"
            >
              Rejection Reason (Optional)
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., Incomplete verification details..."
              className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={rejectAppMutation.isPending}
              onClick={handleConfirmReject}
            >
              {rejectAppMutation.isPending ? "Rejecting..." : "Confirm Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
