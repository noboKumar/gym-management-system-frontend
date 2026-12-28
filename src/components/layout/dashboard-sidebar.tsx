"use client";

import * as React from "react";
import Link from "next/link";
import { Dumbbell, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROLE_NAVIGATION_MAP } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { useSidebarStore } from "@/hooks/use-sidebar-store";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";
import { SidebarNavigation } from "./sidebar-navigation";

interface SidebarContentProps {
  role: UserRole;
  portalLabel: string;
  rootHref: string;
  isCollapsed: boolean;
  onNavigate?: () => void;
  showMobileClose?: boolean;
  onMobileClose?: () => void;
}

function SidebarContent({
  role,
  portalLabel,
  rootHref,
  isCollapsed,
  onNavigate,
  showMobileClose = false,
  onMobileClose,
}: SidebarContentProps) {
  const toggleCollapsed = useSidebarStore((state) => state.toggleCollapsed);
  const navigation = ROLE_NAVIGATION_MAP[role];

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand header */}
      <div
        className={cn(
          "flex h-14 shrink-0 items-center border-b border-sidebar-border px-3",
          isCollapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href={rootHref}
          onClick={onNavigate}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-orange-500 text-zinc-950">
            <Dumbbell className="h-4 w-4" aria-hidden="true" />
          </span>
          {!isCollapsed ? (
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold leading-tight text-foreground">
                {siteConfig.shortName}
              </span>
              <span className="truncate text-[11px] leading-tight text-muted-foreground">
                {portalLabel}
              </span>
            </div>
          ) : null}
        </Link>

        {showMobileClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>

      {/* Navigation groups */}
      <React.Suspense fallback={<div className="flex-1" />}>
        <SidebarNavigation
          groups={navigation}
          rootHref={rootHref}
          isCollapsed={isCollapsed}
          onNavigate={onNavigate}
        />
      </React.Suspense>

      {/* Desktop collapse footer */}
      {!showMobileClose ? (
        <div className="hidden border-t border-sidebar-border p-2.5 lg:flex">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleCollapsed}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                className={cn(
                  "w-full text-xs text-muted-foreground hover:text-foreground",
                  isCollapsed ? "justify-center px-0" : "justify-start gap-2"
                )}
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <>
                    <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                    <span>Collapse</span>
                  </>
                )}
              </Button>
            </TooltipTrigger>
            {isCollapsed ? (
              <TooltipContent side="right">Expand sidebar</TooltipContent>
            ) : null}
          </Tooltip>
        </div>
      ) : null}
    </div>
  );
}

interface DashboardSidebarProps {
  role: UserRole;
  portalLabel: string;
  rootHref: string;
}

export function DashboardSidebar({
  role,
  portalLabel,
  rootHref,
}: DashboardSidebarProps) {
  const isCollapsed = useSidebarStore((state) => state.isCollapsed);
  const isMobileOpen = useSidebarStore((state) => state.isMobileOpen);
  const setMobileOpen = useSidebarStore((state) => state.setMobileOpen);

  React.useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, setMobileOpen]);

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-sidebar-border transition-[width] duration-200 ease-out lg:block print:hidden",
          isCollapsed ? "w-[60px]" : "w-60"
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            role={role}
            portalLabel={portalLabel}
            rootHref={rootHref}
            isCollapsed={isCollapsed}
          />
        </div>
      </aside>

      {/* Mobile drawer */}
      {isMobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-sidebar-border shadow-xl">
            <SidebarContent
              role={role}
              portalLabel={portalLabel}
              rootHref={rootHref}
              isCollapsed={false}
              showMobileClose
              onNavigate={() => setMobileOpen(false)}
              onMobileClose={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
