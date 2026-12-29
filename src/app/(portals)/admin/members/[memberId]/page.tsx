import { AdminMemberDetailClient } from "@/features/portals/admin/admin-member-detail-client";

export const instant = false;

export default async function AdminMemberDetailPage({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  const { memberId } = await params;
  return <AdminMemberDetailClient memberId={memberId} />;
}
