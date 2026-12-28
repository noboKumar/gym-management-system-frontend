import { PageHeader } from "@/components/shared/page-header";
import { DigitalMembershipCard } from "@/features/portals/member/DigitalMembershipCard";

export default function MemberIdCardPage() {
  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <PageHeader
          title="My Gym ID Card"
          description="Your official gym membership card. Keep it accessible whenever you visit the gym."
        />
      </div>

      <DigitalMembershipCard />
    </div>
  );
}
