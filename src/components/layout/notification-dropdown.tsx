"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserRole } from "@/types/auth";

const ROLE_NOTIFICATIONS: Record<
  UserRole,
  Array<{ title: string; detail: string }>
> = {
  USER: [
    {
      title: "Join request received",
      detail: "Our front desk team is reviewing your Standard plan request.",
    },
    {
      title: "Facility tour available",
      detail: "Walk-in tours run daily from 8:00 AM to 7:00 PM.",
    },
  ],
  MEMBER: [
    {
      title: "Upcoming coaching session",
      detail: "Deadlift Heavy Singles with Maya Lin on Tue, Dec 29 at 6:00 PM.",
    },
    {
      title: "Payment settled",
      detail: "Invoice INV-2026-0891 ($179) cleared via Card.",
    },
  ],
  TRAINER: [
    {
      title: "2 sessions scheduled today",
      detail: "Devon Brooks at 2:00 PM and Lucas Meyer at 4:30 PM.",
    },
    {
      title: "Member renewal alert",
      detail: "Amara Okafor's membership expires in 2 days.",
    },
  ],
  ADMIN: [
    {
      title: "2 urgent maintenance tickets",
      detail: "Treadmill #04 and Cable Crossover #02 require inspection.",
    },
    {
      title: "6 new join requests today",
      detail: "Review pending member applications in onboarding.",
    },
  ],
};

export function NotificationDropdown({ role }: { role: UserRole }) {
  const items = ROLE_NOTIFICATIONS[role];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="relative"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span
            className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-orange-500"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="space-y-1 p-1.5 text-xs">
          {items.map((item) => (
            <div key={item.title} className="rounded-sm p-2 hover:bg-muted/60">
              <p className="font-medium text-foreground">{item.title}</p>
              <p className="mt-0.5 text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
