"use client";

import { Snowflake, UserCheck, UserX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { MemberCardData } from "@/types/membership-card";

export type CardStatusFilter = "all" | "active" | "frozen" | "inactive";

interface MemberCardStatsProps {
  cards: MemberCardData[];
  activeFilter: CardStatusFilter;
  onFilterChange: (nextFilter: CardStatusFilter) => void;
}

export function MemberCardStats({
  cards,
  activeFilter,
  onFilterChange,
}: MemberCardStatsProps) {
  // Only count approved registered members (pending applicants are excluded)
  const approvedMembers = cards.filter((c) => c.approvalStatus === "approved");

  const activeCount = approvedMembers.filter(
    (c) => c.membershipStatus === "active"
  ).length;
  const frozenCount = approvedMembers.filter(
    (c) => c.membershipStatus === "frozen"
  ).length;
  const inactiveCount = approvedMembers.filter(
    (c) =>
      c.membershipStatus === "expired" || c.membershipStatus === "suspended"
  ).length;

  const stats = [
    {
      key: "active" as const,
      label: "Active Members",
      count: activeCount,
      subtitle: "Approved with active membership",
      icon: UserCheck,
      dotClass: "bg-emerald-500",
      activeRing: "border-emerald-500/70 bg-emerald-500/5",
    },
    {
      key: "frozen" as const,
      label: "Frozen Members",
      count: frozenCount,
      subtitle: "Approved with frozen status",
      icon: Snowflake,
      dotClass: "bg-sky-500",
      activeRing: "border-sky-500/70 bg-sky-500/5",
    },
    {
      key: "inactive" as const,
      label: "Inactive Members",
      count: inactiveCount,
      subtitle: "Expired or suspended (excludes pending)",
      icon: UserX,
      dotClass: "bg-red-500",
      activeRing: "border-red-500/70 bg-red-500/5",
    },
  ];

  return (
    <section
      aria-label="Member card status statistics"
      className="space-y-2.5 print:hidden"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const isSelected = activeFilter === stat.key;
          return (
            <button
              key={stat.key}
              type="button"
              onClick={() =>
                onFilterChange(isSelected ? "all" : stat.key)
              }
              aria-pressed={isSelected}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card
                className={cn(
                  "transition-colors hover:border-foreground/30",
                  isSelected && stat.activeRing
                )}
              >
                <CardContent className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn("h-2 w-2 rounded-full", stat.dotClass)}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-muted-foreground">
                        {stat.label}
                      </span>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-muted/50 text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                    {stat.count}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.subtitle}
                  </p>
                </CardContent>
              </Card>
            </button>
          );
        })}
      </div>

      {activeFilter !== "all" ? (
        <div className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3.5 py-2 text-xs">
          <span>
            Active filter:{" "}
            <strong className="font-semibold uppercase text-foreground">
              {activeFilter} Members
            </strong>
          </span>
          <button
            type="button"
            onClick={() => onFilterChange("all")}
            className="font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Clear Filter
          </button>
        </div>
      ) : null}
    </section>
  );
}
