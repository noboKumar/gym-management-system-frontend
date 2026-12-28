"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardRouteForRole } from "@/lib/auth/role-routing";
import { ROUTES } from "@/lib/constants";
import type { UserRole } from "@/types/auth";

interface PortalAuthGuardProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export function PortalAuthGuard({
  requiredRole,
  children,
}: PortalAuthGuardProps) {
  const router = useRouter();
  const { user, isInitialized } = useAuth();

  React.useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      router.replace(ROUTES.login);
      return;
    }
    if (user.role !== requiredRole) {
      router.replace(getDashboardRouteForRole(user.role));
    }
  }, [isInitialized, user, requiredRole, router]);

  if (!isInitialized || !user || user.role !== requiredRole) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-orange-500" aria-hidden="true" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
