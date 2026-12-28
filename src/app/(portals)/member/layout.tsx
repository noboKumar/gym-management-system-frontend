import { DashboardShell } from "@/components/layout";
import { ROUTES } from "@/lib/constants";

export default function MemberPortalLayout({
  children,
}: LayoutProps<"/member">) {
  return (
    <DashboardShell
      role="MEMBER"
      portalLabel="Member Portal"
      rootHref={ROUTES.member.dashboard}
      profileHref={ROUTES.member.profile}
      searchPlaceholder="Search payments or check-ins..."
    >
      {children}
    </DashboardShell>
  );
}
