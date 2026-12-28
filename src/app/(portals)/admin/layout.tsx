import { DashboardShell } from "@/components/layout";
import { ROUTES } from "@/lib/constants";

export default function AdminPortalLayout({
  children,
}: LayoutProps<"/admin">) {
  return (
    <DashboardShell
      role="ADMIN"
      portalLabel="Admin Operations"
      rootHref={ROUTES.admin.dashboard}
      profileHref={ROUTES.admin.settings}
      searchPlaceholder="Search mobile, MEM ID, invoice..."
    >
      {children}
    </DashboardShell>
  );
}
