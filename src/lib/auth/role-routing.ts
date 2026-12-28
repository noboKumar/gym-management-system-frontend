import type { UserRole } from "@/types/auth";

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  USER: "/user/dashboard",
  MEMBER: "/member/dashboard",
  TRAINER: "/trainer/dashboard",
  ADMIN: "/admin/dashboard",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  USER: "User",
  MEMBER: "Member",
  TRAINER: "Trainer",
  ADMIN: "Admin",
};

export function getDashboardRouteForRole(role: UserRole): string {
  return ROLE_DASHBOARD_ROUTES[role];
}

export function isRoleAllowedForPath(role: UserRole, pathname: string): boolean {
  const expectedPrefix = `/${role.toLowerCase()}`;
  return pathname === expectedPrefix || pathname.startsWith(`${expectedPrefix}/`);
}
