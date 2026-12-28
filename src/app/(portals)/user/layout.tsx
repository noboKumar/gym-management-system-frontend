import { DashboardShell } from "@/components/layout";
import { ROUTES } from "@/lib/constants";

export default function UserPortalLayout({
  children,
}: LayoutProps<"/user">) {
  return (
    <DashboardShell
      role="USER"
      portalLabel="User Portal"
      rootHref={ROUTES.user.dashboard}
      profileHref={ROUTES.user.profile}
      searchPlaceholder="Search plans or info..."
    >
      {children}
    </DashboardShell>
  );
}
