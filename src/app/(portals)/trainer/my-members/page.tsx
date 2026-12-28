"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Dumbbell, Utensils } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { usePTStore } from "@/hooks/use-pt-store";
import { cn, formatDate } from "@/lib/utils";
import type { PTEnrollmentStatus } from "@/types/pt";

const PAGE_SIZE = 6;

export default function TrainerMyPTMembersPage() {
  const { getEffectiveUserForRole } = useAuth();
  const trainer = getEffectiveUserForRole("TRAINER");

  const enrollments = usePTStore((s) => s.enrollments);
  const workoutPlans = usePTStore((s) => s.workoutPlans);
  const dietPlans = usePTStore((s) => s.dietPlans);

  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    "ALL" | PTEnrollmentStatus
  >("ALL");
  const [sortBy, setSortBy] = React.useState<"recent" | "expiry" | "name">(
    "recent"
  );
  const [page, setPage] = React.useState(1);

  // Security: Trainers only see members assigned to them
  const myMembers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = enrollments
      .filter((e) => e.assignedTrainerId === trainer.id)
      .filter((e) => {
        if (statusFilter !== "ALL" && e.ptStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          e.memberName.toLowerCase().includes(q) ||
          e.memberId.toLowerCase().includes(q) ||
          e.phone.includes(q)
        );
      });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.memberName.localeCompare(b.memberName);
      if (sortBy === "expiry") return a.expiryDate.localeCompare(b.expiryDate);
      return (b.lastSessionDate ?? "").localeCompare(a.lastSessionDate ?? "");
    });
  }, [enrollments, trainer.id, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(myMembers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = myMembers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="My PT Members"
        description={`Assigned personal training roster for Coach ${trainer.name}. Open a member to build custom Workout & Diet plans.`}
      />

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Assigned Roster ({myMembers.length})</CardTitle>
              <CardDescription>
                Only active/assigned members verified by admin are shown.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search name or MEM ID..."
                containerClassName="w-full sm:w-56"
              />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "recent" | "expiry" | "name")
                }
                aria-label="Sort members"
                className="h-8 rounded-md border border-input bg-card px-2.5 text-xs"
              >
                <option value="recent">Sort: Recent Session</option>
                <option value="expiry">Sort: Package Expiry</option>
                <option value="name">Sort: Member Name</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "ALL", label: "All" },
                { key: "active", label: "Active" },
                { key: "pending_approval", label: "Pending" },
                { key: "completed", label: "Completed" },
                { key: "expired", label: "Expired" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setPage(1);
                }}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  statusFilter === tab.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {paginated.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No assigned PT members match your filters.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {paginated.map((enr) => {
                const latestWorkout = workoutPlans.find(
                  (w) => w.memberId === enr.memberId && w.status === "published"
                );
                const latestDiet = dietPlans.find(
                  (d) => d.memberId === enr.memberId && d.status === "published"
                );

                return (
                  <div
                    key={enr.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/60 p-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-bold">
                            {enr.memberPhoto ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={enr.memberPhoto}
                                alt={enr.memberName}
                                className="h-full w-full object-cover grayscale"
                              />
                            ) : (
                              enr.memberInitials
                            )}
                          </span>
                          <div>
                            <h3 className="text-sm font-semibold text-foreground">
                              {enr.memberName}
                            </h3>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {enr.memberId} · {enr.packageName}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          <Badge
                            variant={
                              enr.ptStatus === "active" ? "success" : "warning"
                            }
                          >
                            {enr.ptStatus.replace("_", " ").toUpperCase()}
                          </Badge>
                          <StatusBadge
                            status={
                              enr.paymentStatus === "pending_verification"
                                ? "pending"
                                : enr.paymentStatus
                            }
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 rounded-md border border-border bg-card p-2.5 text-[11px]">
                        <div>
                          <span className="text-muted-foreground">Validity:</span>{" "}
                          <span className="font-medium text-foreground">
                            {formatDate(enr.expiryDate)}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">
                            Progress:
                          </span>{" "}
                          <span className="font-medium text-foreground">
                            {enr.progressStatus}
                          </span>
                        </div>
                        <div className="col-span-2 flex items-center gap-1.5 text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span>{enr.coachingSchedule}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5">
                          <Dumbbell className="h-3 w-3" />
                          Workout:{" "}
                          {latestWorkout
                            ? `${latestWorkout.version} (${latestWorkout.publishedAt ?? "Draft"})`
                            : "Not published"}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5">
                          <Utensils className="h-3 w-3" />
                          Diet:{" "}
                          {latestDiet
                            ? `${latestDiet.version} (${latestDiet.publishedAt ?? "Draft"})`
                            : "Not published"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      <span className="text-[11px] text-muted-foreground">
                        Sessions: {enr.completedSessions}/{enr.totalSessions}
                      </span>

                      <div className="flex gap-2">
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-xs"
                        >
                          <Link
                            href={`/trainer/my-members/${enr.memberId}/workout`}
                          >
                            Workout
                          </Link>
                        </Button>
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-xs"
                        >
                          <Link
                            href={`/trainer/my-members/${enr.memberId}/diet`}
                          >
                            Diet
                          </Link>
                        </Button>
                        <Button asChild size="sm" className="h-7 gap-1 px-2.5 text-xs">
                          <Link href={`/trainer/my-members/${enr.memberId}`}>
                            Workspace
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={safePage >= totalPages}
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
