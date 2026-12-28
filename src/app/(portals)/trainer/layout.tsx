import { DashboardShell } from "@/components/layout";
import { ROUTES } from "@/lib/constants";

export default function TrainerPortalLayout({
  children,
}: LayoutProps<"/trainer">) {
  return (
    <DashboardShell
      role="TRAINER"
      portalLabel="Trainer Portal"
      rootHref={ROUTES.trainer.dashboard}
      profileHref={ROUTES.trainer.profile}
      searchPlaceholder="Search members or sessions..."
    >
      {children}
    </DashboardShell>
  );
}
