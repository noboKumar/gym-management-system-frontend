"use client";

import * as React from "react";
import { Languages, Menu, Moon, PanelLeft, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/app-providers";
import { useLanguage } from "@/components/providers/language-provider";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { ROLE_NAVIGATION_MAP } from "@/config/navigation";
import { useSidebarStore } from "@/hooks/use-sidebar-store";
import type { UserRole } from "@/types/auth";
import { Breadcrumbs } from "./breadcrumbs";
import { NotificationDropdown } from "./notification-dropdown";
import { UserDropdown } from "./user-dropdown";

interface DashboardHeaderProps {
  role: UserRole;
  portalLabel: string;
  rootHref: string;
  profileHref: string;
  searchPlaceholder?: string;
}

export function DashboardHeader({
  role,
  portalLabel,
  rootHref,
  profileHref,
  searchPlaceholder = "Search...",
}: DashboardHeaderProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const toggleCollapsed = useSidebarStore((state) => state.toggleCollapsed);
  const setMobileOpen = useSidebarStore((state) => state.setMobileOpen);
  const { theme, toggleTheme } = useTheme();
  const { locale, toggleLocale, t } = useLanguage();
  const navigation = ROLE_NAVIGATION_MAP[role];

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-card/80 sm:px-6 print:hidden">
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="hidden lg:inline-flex"
          onClick={toggleCollapsed}
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </Button>

        <React.Suspense fallback={<div className="hidden h-4 w-32 sm:block" />}>
          <Breadcrumbs
            navigation={navigation}
            rootLabel={portalLabel}
            rootHref={rootHref}
          />
        </React.Suspense>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden w-52 md:block lg:w-64">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={
              locale === "bn" ? t.portal.searchPlaceholder : searchPlaceholder
            }
            aria-label="Search portal"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={toggleLocale}
          aria-label="Toggle language between English and Bangla"
          className="h-8 gap-1.5 px-2.5 text-xs font-semibold"
        >
          <Languages className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.portal.switchLanguage}</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>

        <NotificationDropdown role={role} />

        <UserDropdown role={role} profileHref={profileHref} />
      </div>
    </header>
  );
}
