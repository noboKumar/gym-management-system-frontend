import { siteConfig } from "@/config/site";
import { apiClient } from "@/lib/api-client";
import { MOCK_BD_MEMBERS, type BDMemberRecord } from "@/mocks/bd-members";
import type {
  GymCardBranding,
  MemberCardData,
} from "@/types/membership-card";

/**
 * Maps a member record + gym branding into a standardized MemberCardData payload.
 * When the Express backend is connected, `apiClient.get("/members/cards")` can
 * return this structure directly.
 */
export function mapMemberToCardData(
  member: BDMemberRecord,
  branding: GymCardBranding
): MemberCardData {
  return {
    id: member.id,
    memberId: member.memberId,
    memberName: member.name,
    memberPhoto: member.photoUrl,
    memberInitials: member.photoInitials,
    phone: member.phone,
    packageName: member.packageName,
    validUntil: member.validUntil,
    dueAmount: member.dueAmount,
    approvalStatus: member.approvalStatus,
    membershipStatus: member.membershipStatus,
    paymentStatus: member.paymentStatus,
    gymName: branding.gymName,
    gymSubtitle: branding.gymSubtitle,
    gymLogo: branding.gymLogoUrl,
    accentColor: branding.accentColor,
    qrToken: member.qrToken,
    cardGeneratedAt: member.cardGeneratedAt,
    cardStatus: member.cardStatus,
  };
}

export function getDefaultGymBranding(): GymCardBranding {
  return {
    gymName: siteConfig.brandName,
    gymSubtitle: "FITNESS CLUB",
    gymLogoUrl: siteConfig.logoUrl,
    accentColor: siteConfig.cardAccentColor,
  };
}

export function createOpaqueQrToken(memberId: string, suffix?: string): string {
  const cleanId = memberId.replace(/[^A-Z0-9]/gi, "").toLowerCase();
  const nonce = suffix ?? Math.random().toString(36).slice(2, 8);
  return `ihf_qr_${cleanId}_${nonce}`;
}

/**
 * Backend-ready API service abstraction.
 * Currently resolves from centralized mock data; swap internals with `apiClient`
 * calls when Express endpoints are live.
 */
export const memberCardService = {
  async listCards(): Promise<MemberCardData[]> {
    const branding = getDefaultGymBranding();
    return MOCK_BD_MEMBERS.map((member) => mapMemberToCardData(member, branding));
  },

  /**
   * Retrieves ONLY the authenticated member's own card.
   * Never accepts a browser-supplied memberId to authorize another member's card.
   */
  async getOwnMemberCard(authenticatedMemberId: string): Promise<MemberCardData | null> {
    const branding = getDefaultGymBranding();
    const member = MOCK_BD_MEMBERS.find(
      (m) => m.memberId === authenticatedMemberId || m.id === authenticatedMemberId
    );
    if (!member) return null;
    return mapMemberToCardData(member, branding);
  },

  async fetchGymBrandingFromApi(): Promise<GymCardBranding> {
    try {
      return await apiClient.get<GymCardBranding>("/gym/branding");
    } catch {
      return getDefaultGymBranding();
    }
  },
};
