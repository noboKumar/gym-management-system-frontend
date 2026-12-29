import { siteConfig } from "@/config/site";
import { apiClient } from "@/lib/api-client";
import type {
  GymCardBranding,
  MemberCardData,
} from "@/types/membership-card";

export interface BackendMembershipCardDto {
  id: string;
  tenantId?: string;
  memberId?: string;
  cardNumber?: string;
  qrToken: string;
  status: "ACTIVE" | "REVOKED" | "ROTATED";
  issuedAt: string;
  member?: {
    id: string;
    memberCode: string;
    fullName: string;
    phone: string;
    email?: string | null;
    photoUrl: string | null;
    status: string;
    approvalStatus?: string;
  } | null;
  currentMembership?: {
    id: string;
    endDate: string;
    status: string;
    dueAmountBdt: string | number;
    plan?: { name: string };
  } | null;
  branding?: {
    gymName: string;
    logoUrl: string | null;
    tagline: string | null;
    address: string | null;
    phone: string | null;
  } | null;
}

export function getDefaultGymBranding(): GymCardBranding {
  return {
    gymName: siteConfig.brandName,
    gymSubtitle: "FITNESS CLUB",
    gymLogoUrl: siteConfig.logoUrl,
    accentColor: siteConfig.cardAccentColor,
  };
}

function mapStatus(s: string | undefined): "active" | "expired" | "pending" | "frozen" {
  const lower = (s ?? "pending").toLowerCase();
  if (lower === "active") return "active";
  if (lower === "expired") return "expired";
  if (lower === "frozen") return "frozen";
  return "pending";
}

function mapApproval(s: string | undefined): "approved" | "pending" | "rejected" {
  const lower = (s ?? "pending").toLowerCase();
  if (lower === "approved") return "approved";
  if (lower === "rejected") return "rejected";
  return "pending";
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function mapBackendCardToCardData(
  dto: BackendMembershipCardDto,
  fallbackBranding: GymCardBranding
): MemberCardData {
  const memberName = dto.member?.fullName ?? "Club Member";
  const due = Number(dto.currentMembership?.dueAmountBdt ?? 0);
  const membershipStatus = mapStatus(dto.currentMembership?.status ?? dto.member?.status);
  const gymName = dto.branding?.gymName ?? fallbackBranding.gymName;
  const gymSubtitle = dto.branding?.tagline ?? fallbackBranding.gymSubtitle;
  const gymLogo = dto.branding?.logoUrl ?? fallbackBranding.gymLogoUrl;

  return {
    id: dto.id,
    memberId: dto.member?.memberCode ?? dto.memberId ?? dto.id,
    memberName,
    memberPhoto: dto.member?.photoUrl ?? undefined,
    memberInitials: initialsFromName(memberName),
    phone: dto.member?.phone ?? "",
    packageName: dto.currentMembership?.plan?.name ?? "Club Membership",
    validUntil: dto.currentMembership?.endDate ?? new Date().toISOString(),
    dueAmount: due,
    approvalStatus: mapApproval(dto.member?.approvalStatus),
    membershipStatus,
    paymentStatus: due > 0 ? "partially_paid" : "paid",
    gymName,
    gymSubtitle,
    gymLogo,
    accentColor: fallbackBranding.accentColor,
    qrToken: dto.qrToken,
    cardGeneratedAt: dto.issuedAt,
    cardStatus: dto.status === "ACTIVE" ? "generated" : "not_generated",
  };
}

export const memberCardService = {
  async fetchGymBrandingFromApi(): Promise<GymCardBranding> {
    try {
      const b = await apiClient.get<{
        gymName?: string;
        tagline?: string | null;
        logoUrl?: string | null;
      }>("/gym/branding");
      return {
        gymName: b.gymName ?? siteConfig.brandName,
        gymSubtitle: b.tagline ?? "FITNESS CLUB",
        gymLogoUrl: b.logoUrl ?? siteConfig.logoUrl,
        accentColor: siteConfig.cardAccentColor,
      };
    } catch {
      return getDefaultGymBranding();
    }
  },

  async getMyCard(signal?: AbortSignal): Promise<MemberCardData> {
    const card = await apiClient.get<BackendMembershipCardDto>(
      "/membership-cards/me",
      { signal }
    );
    return mapBackendCardToCardData(card, getDefaultGymBranding());
  },

  async listCards(signal?: AbortSignal): Promise<MemberCardData[]> {
    const cards = await apiClient.get<BackendMembershipCardDto[]>(
      "/membership-cards",
      { signal }
    );
    const fallbackBranding = getDefaultGymBranding();
    return cards.map((c) => mapBackendCardToCardData(c, fallbackBranding));
  },

  async generateCards(memberIds: string[]): Promise<unknown> {
    return apiClient.post("/membership-cards/generate", { memberIds });
  },

  async rotateCard(memberId: string): Promise<unknown> {
    return apiClient.post(`/membership-cards/${memberId}/rotate`);
  },

  async revokeCard(memberId: string): Promise<unknown> {
    return apiClient.post(`/membership-cards/${memberId}/revoke`);
  },
};
