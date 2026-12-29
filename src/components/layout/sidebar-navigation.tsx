"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/providers/language-provider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { NavGroup, NavItem } from "@/config/navigation";
import { useNotificationsWithMetaQuery } from "@/features/operations/operations.queries";
import { ROUTES } from "@/lib/constants";
import { getNavLabel } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

function isItemActive(pathname: string, href: string, rootHref: string): boolean {
  const cleanHref = href.split("#")[0];
  if (cleanHref === rootHref && href.includes("#")) {
    return false;
  }
  if (cleanHref === rootHref) {
    return pathname === cleanHref;
  }
  return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
}

function SidebarNavItem({
  item,
  isActive,
  isCollapsed,
  label,
  onNavigate,
  hasUnreadDot,
  badgeCount,
}: {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
  label: string;
  onNavigate?: () => void;
  hasUnreadDot?: boolean;
  badgeCount?: number;
}) {
  const Icon = item.icon;

  const linkContent = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
        isCollapsed && "justify-center px-2",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
      )}
    >
      <span className="relative shrink-0">
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            isActive
              ? "text-sidebar-accent-foreground"
              : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
          )}
          aria-hidden="true"
        />
        {isCollapsed && hasUnreadDot ? (
          <span
            className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500"
            aria-label="Unread member request alert"
          />
        ) : null}
      </span>
      {!isCollapsed ? (
        <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <span className="truncate">{label}</span>
            {hasUnreadDot ? (
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-red-500"
                aria-label="Unread member request alert"
              />
            ) : null}
          </span>
          {typeof badgeCount === "number" && badgeCount > 0 ? (
            <span className="shrink-0 rounded-full bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-orange-600 dark:text-orange-400">
              {badgeCount}
            </span>
          ) : null}
        </span>
      ) : null}
    </Link>
  );

  if (!isCollapsed) {
    return linkContent;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

interface SidebarNavigationProps {
  groups: NavGroup[];
  rootHref: string;
  isCollapsed: boolean;
  onNavigate?: () => void;
}

export function SidebarNavigation({
  groups,
  rootHref,
  isCollapsed,
  onNavigate,
}: SidebarNavigationProps) {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const isAdminSidebar = rootHref === ROUTES.admin.dashboard;
  const { data: notificationsData } = useNotificationsWithMetaQuery(isAdminSidebar);
  const unreadMemberRequestCount =
    notificationsData?.meta.unreadMemberRequestCount ?? 0;
  const pendingRequestsCount =
    notificationsData?.meta.pendingRequestsCount ?? 0;

  return (
    <nav
      aria-label="Portal navigation"
      className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
    >
      {groups.map((group) => (
        <div key={group.label} className="space-y-1">
          {!isCollapsed ? (
            <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wider text-muted-foreground/80 uppercase">
              {group.label}
            </p>
          ) : (
            <div className="mx-auto my-2 h-px w-6 bg-sidebar-border" />
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const isMemberRequestsItem =
                isAdminSidebar && item.href === ROUTES.admin.memberRequests;
              return (
                <SidebarNavItem
                  key={item.href}
                  item={item}
                  label={getNavLabel(item.title, locale)}
                  isActive={isItemActive(pathname, item.href, rootHref)}
                  isCollapsed={isCollapsed}
                  onNavigate={onNavigate}
                  hasUnreadDot={
                    isMemberRequestsItem && unreadMemberRequestCount > 0
                  }
                  badgeCount={
                    isMemberRequestsItem ? pendingRequestsCount : undefined
                  }
                />
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
