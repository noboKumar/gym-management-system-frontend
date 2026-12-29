"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Snowflake,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  MemberListItemDto,
  MembersListStats,
} from "@/features/members/members.api";
import { useMembersQuery } from "@/features/members/members.queries";
import { ROUTES } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/utils";
import type { StatusVariant } from "@/types";

const PAGE_SIZE = 10;

function mapMembershipStatus(status: string | undefined): StatusVariant {
  const lower = (status ?? "pending").toLowerCase();
  if (lower === "active") return "active";
  if (lower === "frozen") return "frozen";
  if (lower === "expired" || lower === "cancelled") return "expired";
  if (lower === "suspended") return "suspended";
  return "pending";
}

function mapPaymentStatus(status: string | undefined): StatusVariant {
  const lower = (status ?? "unpaid").toLowerCase();
  if (lower === "paid") return "paid";
  if (lower === "partially_paid") return "partially_paid";
  if (lower === "overdue") return "overdue";
  if (lower === "refunded") return "refunded";
  return "unpaid";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminMembersPage() {
  const { locale } = useLanguage();
  const router = useRouter();

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("");
  const [paymentFilter, setPaymentFilter] = React.useState<string>("");
  const [expiryFilter, setExpiryFilter] = React.useState<
    "" | "today" | "3d" | "7d" | "expired"
  >("");
  const [page, setPage] = React.useState(1);

  const { data: membersRes, isLoading, isError, error } = useMembersQuery({
    page,
    limit: PAGE_SIZE,
    approvalStatus: "APPROVED",
    search: search.trim() || undefined,
    status: statusFilter || undefined,
    paymentStatus: paymentFilter || undefined,
    expiryBucket: expiryFilter || undefined,
  });

  const members = membersRes?.data ?? [];
  const meta = membersRes?.meta;
  const stats = (meta?.stats as MembersListStats | undefined) ?? {
    totalApproved: 0,
    activeCount: 0,
    frozenCount: 0,
    expiredCount: 0,
    withDuesCount: 0,
  };
  const totalPages = Math.max(1, meta?.totalPages ?? 1);

  const hasFilters = Boolean(
    search.trim() || statusFilter || paymentFilter || expiryFilter
  );

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPaymentFilter("");
    setExpiryFilter("");
    setPage(1);
  };

  const columns: DataTableColumn<MemberListItemDto>[] = [
    {
      id: "member",
      header: locale === "bn" ? "সদস্য" : "Member",
      cell: (row) => (
        <button
          type="button"
          onClick={() => router.push(ROUTES.admin.memberDetail(row.id))}
          className="flex items-center gap-2.5 text-left hover:underline"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {getInitials(row.fullName)}
          </span>
          <div>
            <p className="text-xs font-semibold text-foreground">{row.fullName}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.memberCode}
            </p>
          </div>
        </button>
      ),
    },
    {
      id: "contact",
      header: locale === "bn" ? "যোগাযোগ" : "Contact",
      cell: (row) => (
        <div>
          <p className="font-mono text-xs text-foreground">{row.phone}</p>
          <p className="text-[11px] text-muted-foreground">
            {row.email ?? "No email"}
          </p>
        </div>
      ),
    },
    {
      id: "joined",
      header: locale === "bn" ? "যোগদান ও মেয়াদ" : "Joined / Expiry",
      cell: (row) => (
        <div className="text-xs">
          <p className="text-foreground">
            Joined {formatDate(row.createdAt, locale)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {row.expiryDate
              ? `Expires ${formatDate(row.expiryDate, locale)}`
              : "No membership"}
          </p>
        </div>
      ),
    },
    {
      id: "membershipStatus",
      header: locale === "bn" ? "সদস্যপদ" : "Membership",
      cell: (row) => (
        <StatusBadge status={mapMembershipStatus(row.status)} locale={locale} />
      ),
    },
    {
      id: "paymentStatus",
      header: locale === "bn" ? "পেমেন্ট" : "Payment",
      cell: (row) => (
        <StatusBadge
          status={mapPaymentStatus(row.paymentStatus)}
          locale={locale}
        />
      ),
    },
    {
      id: "dues",
      header: locale === "bn" ? "বকেয়া" : "Outstanding Due",
      cell: (row) => (
        <span
          className={
            row.outstandingDueBdt > 0
              ? "text-xs font-semibold tabular-nums text-destructive"
              : "text-xs tabular-nums text-muted-foreground"
          }
        >
          {formatBDT(row.outstandingDueBdt, locale)}
        </span>
      ),
    },
    {
      id: "actions",
      header: locale === "bn" ? "অ্যাকশন" : "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <Button asChild size="sm" variant="outline" className="h-7 gap-1 text-xs">
          <Link href={ROUTES.admin.memberDetail(row.id)}>
            Manage
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "bn" ? "অনুমোদিত সদস্য তালিকা" : "Approved Members Directory"}
        description="Manage approved gym members, membership statuses, independent payment balances, and individual profiles."
        actions={
          <Button asChild size="sm" variant="outline" className="gap-1.5">
            <Link href={ROUTES.admin.memberRequests}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Requests &amp; Walk-In
            </Link>
          </Button>
        }
      />

      <section
        aria-label="Member directory statistics"
        className="grid grid-cols-2 gap-4 lg:grid-cols-5"
      >
        <StatCard
          label="Approved Members"
          value={String(stats.totalApproved)}
          description="Total approved accounts"
          icon={Users}
        />
        <StatCard
          label="Active"
          value={String(stats.activeCount)}
          description="Active memberships"
          icon={CheckCircle2}
        />
        <StatCard
          label="Frozen"
          value={String(stats.frozenCount)}
          description="Temporarily paused"
          icon={Snowflake}
        />
        <StatCard
          label="Expired"
          value={String(stats.expiredCount)}
          description="Needs renewal"
          icon={XCircle}
        />
        <StatCard
          label="With Dues"
          value={String(stats.withDuesCount)}
          description="Outstanding balances"
          icon={AlertCircle}
        />
      </section>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Members ({meta?.total ?? members.length})</CardTitle>
              <CardDescription>
                Click any member to view full membership history, payments,
                attendance, PT, and digital ID card.
              </CardDescription>
            </div>
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search name, phone, or IH ID..."
              containerClassName="w-full sm:w-72"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by membership status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 rounded-md border border-input bg-card px-2.5 text-xs"
            >
              <option value="">All Membership Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="FROZEN">Frozen</option>
              <option value="EXPIRED">Expired</option>
              <option value="PENDING">Pending Activation</option>
              <option value="SUSPENDED">Suspended</option>
            </select>

            <select
              aria-label="Filter by payment status"
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 rounded-md border border-input bg-card px-2.5 text-xs"
            >
              <option value="">All Payment Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PARTIALLY_PAID">Partial</option>
              <option value="UNPAID">Due / Unpaid</option>
              <option value="OVERDUE">Overdue</option>
            </select>

            <select
              aria-label="Filter by expiry window"
              value={expiryFilter}
              onChange={(e) => {
                setExpiryFilter(e.target.value as typeof expiryFilter);
                setPage(1);
              }}
              className="h-8 rounded-md border border-input bg-card px-2.5 text-xs"
            >
              <option value="">All Expiry Dates</option>
              <option value="today">Expiring Today</option>
              <option value="3d">Within 3 Days</option>
              <option value="7d">Within 7 Days</option>
              <option value="expired">Already Expired</option>
            </select>

            {hasFilters ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={clearFilters}
                className="h-8 text-xs"
              >
                Clear filters
              </Button>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>Loading approved members...</span>
            </div>
          ) : isError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
              {error instanceof Error
                ? error.message
                : "Failed to load members directory."}
            </div>
          ) : (
            <DataTable
              data={members}
              columns={columns}
              keyExtractor={(row) => row.id}
              emptyTitle="No matching approved members"
              emptyDescription="Adjust filters or approve pending requests in Member Requests."
            />
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages}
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
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
