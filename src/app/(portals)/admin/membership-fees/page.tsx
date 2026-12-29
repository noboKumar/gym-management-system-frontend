"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Settings2,
  Snowflake,
  Users,
} from "lucide-react";
import { InvoiceModal } from "@/components/shared/invoice-modal";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FreezeUnfreezeModal } from "@/features/membership-fees/components/freeze-unfreeze-modal";
import { MonthlyTransactionsModal } from "@/features/membership-fees/components/monthly-transactions-modal";
import { RenewAndPayModal } from "@/features/membership-fees/components/renew-pay-modal";
import type {
  InvoiceDto,
  MembershipFeeMemberRowDto,
  MonthlyFeeSlotDto,
} from "@/features/membership-fees/membership-fees.api";
import { useMembershipFeesQuery } from "@/features/membership-fees/membership-fees.queries";
import { ROUTES } from "@/lib/constants";
import { cn, formatBDT } from "@/lib/utils";
import type { StatusVariant } from "@/types";

function mapStatusVariant(status: string): StatusVariant {
  const s = status.toLowerCase();
  if (s === "active") return "active";
  if (s === "frozen") return "frozen";
  if (s === "expired") return "expired";
  if (s === "suspended") return "suspended";
  return "pending";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AdminMembershipFeesPage() {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = React.useState(currentYear);
  const [search, setSearch] = React.useState("");
  const [membershipStatus, setMembershipStatus] = React.useState("ALL");
  const [monthlyPaymentStatus, setMonthlyPaymentStatus] = React.useState("ALL");
  const [sort, setSort] = React.useState<"newest" | "oldest" | "name">("newest");
  const [page, setPage] = React.useState(1);

  const { data, isLoading, isError, error } = useMembershipFeesQuery({
    year,
    search: search.trim() || undefined,
    membershipStatus,
    monthlyPaymentStatus,
    sort,
    page,
    limit: 10,
  });

  const [renewRow, setRenewRow] =
    React.useState<MembershipFeeMemberRowDto | null>(null);
  const [freezeTarget, setFreezeTarget] = React.useState<{
    row: MembershipFeeMemberRowDto;
    mode: "freeze" | "unfreeze";
  } | null>(null);
  const [monthModal, setMonthModal] = React.useState<{
    memberName: string;
    slot: MonthlyFeeSlotDto;
  } | null>(null);
  const [invoiceState, setInvoiceState] = React.useState<{
    open: boolean;
    paymentId: string | null;
    initialInvoice: InvoiceDto | null;
  }>({ open: false, paymentId: null, initialInvoice: null });

  const summary = data?.data.summary;
  const items = data?.data.items ?? [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Membership Fees"
        description="Manage member fees, monthly payments, renewals and membership status in one place."
      />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Total Members</span>
              <Users className="h-4 w-4 text-orange-500" />
            </div>
            <p className="mt-2 font-heading text-2xl font-bold text-foreground">
              {summary?.totalMembers ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Paid This Month</p>
            <p className="mt-2 font-heading text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {formatBDT(summary?.paidThisMonthBdt ?? 0)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary?.paidThisMonthCount ?? 0} member(s)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Due This Month</p>
            <p className="mt-2 font-heading text-2xl font-bold text-amber-600 dark:text-amber-400">
              {formatBDT(summary?.dueThisMonthBdt ?? 0)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {summary?.dueThisMonthCount ?? 0} member(s) with dues
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Overdue Members</p>
            <p className="mt-2 font-heading text-2xl font-bold text-red-600 dark:text-red-400">
              {summary?.overdueMembersCount ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Frozen Members</p>
            <p className="mt-2 font-heading text-2xl font-bold text-sky-600 dark:text-sky-400">
              {summary?.frozenMembersCount ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, mobile, or member ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8"
            />
          </div>

          <select
            aria-label="Membership status filter"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={membershipStatus}
            onChange={(e) => {
              setMembershipStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="FROZEN">Frozen</option>
            <option value="PENDING">Pending</option>
          </select>

          <select
            aria-label="Monthly payment filter"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={monthlyPaymentStatus}
            onChange={(e) => {
              setMonthlyPaymentStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="ALL">All Payment States</option>
            <option value="PAID">Paid This Month</option>
            <option value="PARTIAL">Partial</option>
            <option value="DUE">Has Dues</option>
            <option value="OVERDUE">Overdue</option>
          </select>

          <select
            aria-label="Year"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort members"
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={sort}
            onChange={(e) =>
              setSort(e.target.value as "newest" | "oldest" | "name")
            }
          >
            <option value="newest">Newest Registered</option>
            <option value="oldest">Oldest Registered</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </CardContent>
      </Card>

      {/* Member Fee Directory Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading membership fees...
            </div>
          ) : isError ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              {error instanceof Error
                ? error.message
                : "Failed to load membership fees"}
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No approved members match the current filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/40 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-3 py-3">Member ID</th>
                    <th className="px-3 py-3">Mobile</th>
                    <th className="px-3 py-3">Monthly Fee History ({year})</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((row) => {
                    const isFrozen = row.member.status === "FROZEN";
                    return (
                      <tr key={row.member.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {row.member.photoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={row.member.photoUrl}
                                alt={row.member.fullName}
                                className="h-8 w-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-xs font-bold text-orange-600 dark:text-orange-400">
                                {getInitials(row.member.fullName)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">
                                {row.member.fullName}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {row.currentMembership?.planName ?? "No package"}
                                {row.previousOutstandingDueBdt > 0 ? (
                                  <span className="ml-1.5 font-mono text-amber-600 dark:text-amber-400">
                                    · Due {formatBDT(row.previousOutstandingDueBdt)}
                                  </span>
                                ) : null}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-foreground">
                          {row.member.memberCode}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                          {row.member.phone}
                        </td>

                        <td className="px-3 py-3">
                          <div className="grid min-w-[440px] grid-cols-6 gap-1 sm:grid-cols-12">
                            {row.months.map((slot) => {
                              const badgeLabel =
                                slot.paidBdt > 0
                                  ? formatBDT(slot.paidBdt)
                                  : slot.status === "DUE"
                                    ? "Due"
                                    : "N/A";
                              return (
                                <button
                                  key={slot.month}
                                  type="button"
                                  onClick={() =>
                                    setMonthModal({
                                      memberName: row.member.fullName,
                                      slot,
                                    })
                                  }
                                  title={`${slot.label} ${year}: ${badgeLabel}`}
                                  className={cn(
                                    "flex flex-col items-center rounded border px-1 py-1 text-[10px] leading-tight transition-colors hover:ring-1 hover:ring-orange-500",
                                    slot.status === "PAID" &&
                                      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                                    slot.status === "PARTIAL" &&
                                      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                                    slot.status === "DUE" &&
                                      "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
                                    slot.status === "NA" &&
                                      "border-border/60 bg-muted/30 text-muted-foreground"
                                  )}
                                >
                                  <span className="font-semibold">{slot.label}</span>
                                  <span className="mt-0.5 truncate font-mono text-[9px]">
                                    {badgeLabel}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-3">
                          <StatusBadge status={mapStatusVariant(row.member.status)} />
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => setRenewRow(row)}
                            >
                              <RefreshCw className="mr-1 h-3.5 w-3.5" />
                              Renew
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={!row.currentMembership}
                              onClick={() =>
                                setFreezeTarget({
                                  row,
                                  mode: isFrozen ? "unfreeze" : "freeze",
                                })
                              }
                            >
                              {isFrozen ? (
                                <>
                                  <Play className="mr-1 h-3.5 w-3.5" />
                                  Unfreeze
                                </>
                              ) : (
                                <>
                                  <Snowflake className="mr-1 h-3.5 w-3.5" />
                                  Freeze
                                </>
                              )}
                            </Button>
                            <Button asChild size="sm" variant="ghost">
                              <Link href={ROUTES.admin.memberFees(row.member.id)}>
                                <Settings2 className="mr-1 h-3.5 w-3.5" />
                                Manage
                              </Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages} ({meta?.total ?? 0} members)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Modals */}
      <RenewAndPayModal
        open={Boolean(renewRow)}
        onOpenChange={(open) => {
          if (!open) setRenewRow(null);
        }}
        row={renewRow}
        onViewInvoice={(invoice) =>
          setInvoiceState({
            open: true,
            paymentId: invoice.paymentId,
            initialInvoice: invoice,
          })
        }
      />

      <FreezeUnfreezeModal
        open={Boolean(freezeTarget)}
        onOpenChange={(open) => {
          if (!open) setFreezeTarget(null);
        }}
        row={freezeTarget?.row ?? null}
        mode={freezeTarget?.mode ?? "freeze"}
      />

      <MonthlyTransactionsModal
        open={Boolean(monthModal)}
        onOpenChange={(open) => {
          if (!open) setMonthModal(null);
        }}
        memberName={monthModal?.memberName ?? ""}
        year={year}
        slot={monthModal?.slot ?? null}
        onViewInvoiceById={(paymentId) =>
          setInvoiceState({ open: true, paymentId, initialInvoice: null })
        }
      />

      <InvoiceModal
        open={invoiceState.open}
        onOpenChange={(open) =>
          setInvoiceState((prev) => ({ ...prev, open }))
        }
        paymentId={invoiceState.paymentId}
        initialInvoice={invoiceState.initialInvoice}
      />
    </div>
  );
}
