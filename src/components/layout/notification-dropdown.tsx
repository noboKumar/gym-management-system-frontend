"use client";

import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useMarkNotificationReadMutation,
  useNotificationsWithMetaQuery,
} from "@/features/operations/operations.queries";
import { ROUTES } from "@/lib/constants";
import type { UserRole } from "@/types/auth";

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function NotificationDropdown({ role }: { role: UserRole }) {
  const { data, isLoading } = useNotificationsWithMetaQuery(true);
  const markReadMutation = useMarkNotificationReadMutation();

  const items = data?.items ?? [];
  const unreadCount = data?.meta.unreadCount ?? 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="relative"
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 ? (
            <span
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-background"
              aria-hidden="true"
            />
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 py-1.5">
          <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
          {unreadCount > 0 ? (
            <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-[10px] font-semibold text-orange-600 dark:text-orange-400">
              {unreadCount} unread
            </span>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        <div className="max-h-80 space-y-1 overflow-y-auto p-1.5 text-xs">
          {isLoading ? (
            <p className="p-3 text-center text-muted-foreground">
              Loading notifications...
            </p>
          ) : items.length === 0 ? (
            <p className="p-3 text-center text-muted-foreground">
              No notifications yet.
            </p>
          ) : (
            items.map((item) => {
              const isMemberRequest =
                item.type === "NEW_MEMBER_REQUEST" ||
                item.entityType === "JoinRequest";
              const targetHref =
                isMemberRequest && role === "ADMIN"
                  ? ROUTES.admin.memberRequests
                  : undefined;

              return (
                <div
                  key={item.id}
                  className={`rounded-sm border p-2.5 transition-colors ${
                    item.isRead
                      ? "border-transparent bg-transparent hover:bg-muted/50"
                      : "border-orange-500/20 bg-orange-500/5 hover:bg-orange-500/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {!item.isRead ? (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500"
                            aria-label="Unread"
                          />
                        ) : null}
                        {targetHref ? (
                          <Link
                            href={targetHref}
                            className="truncate font-medium text-foreground hover:underline"
                          >
                            {item.title}
                          </Link>
                        ) : (
                          <p className="truncate font-medium text-foreground">
                            {item.title}
                          </p>
                        )}
                      </div>
                      <p className="mt-0.5 text-muted-foreground">{item.body}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground/80">
                        {formatTimestamp(item.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    {targetHref ? (
                      <Link
                        href={targetHref}
                        className="text-[11px] font-medium text-orange-600 hover:underline dark:text-orange-400"
                      >
                        View Requests
                      </Link>
                    ) : (
                      <span />
                    )}
                    {!item.isRead ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[11px]"
                        disabled={markReadMutation.isPending}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          markReadMutation.mutate(item.id);
                        }}
                      >
                        <Check className="mr-1 h-3 w-3" />
                        Mark as Read
                      </Button>
                    ) : (
                      <span className="text-[10px] text-muted-foreground">
                        Read
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
