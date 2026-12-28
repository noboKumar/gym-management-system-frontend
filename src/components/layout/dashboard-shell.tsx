import * as React from "react";
import type { UserRole } from "@/types/auth";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";
import { PortalAuthGuard } from "./portal-auth-guard";

interface DashboardShellProps {
  role: UserRole;
  portalLabel: string;
  rootHref: string;
  profileHref: string;
  searchPlaceholder?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  role,
  portalLabel,
  rootHref,
  profileHref,
  searchPlaceholder,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <DashboardSidebar
        role={role}
        portalLabel={portalLabel}
        rootHref={rootHref}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          role={role}
          portalLabel={portalLabel}
          rootHref={rootHref}
          profileHref={profileHref}
          searchPlaceholder={searchPlaceholder}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1400px]">
            <PortalAuthGuard requiredRole={role}>
              <React.Suspense fallback={<div className="py-8 text-xs text-muted-foreground">Loading...</div>}>
                {children}
              </React.Suspense>
            </PortalAuthGuard>
          </div>
        </main>
      </div>
    </div>
  );
}
