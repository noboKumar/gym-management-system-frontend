import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { APP_CONFIG } from "@/lib/constants";

export interface PublicGymBranding {
  tenantId: string;
  slug: string;
  gymName: string;
  tagline: string | null;
  logoUrl: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  currency: string;
  timezone: string;
  defaultLanguage: string;
  branding: Record<string, unknown> | null;
}

export interface PublicMembershipPlan {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  durationType: "MONTHLY" | "QUARTERLY" | "HALF_YEARLY" | "YEARLY" | "CUSTOM";
  durationDays: number;
  priceBdt: string | number;
  registrationFeeBdt: string | number;
  features: string[];
  isPopular: boolean;
  isActive: boolean;
}

export interface PublicTrainerProfile {
  id: string;
  fullName: string;
  specializations: string[];
  bio: string | null;
  photoUrl: string | null;
}

export const publicApi = {
  getBranding: (tenantSlug = APP_CONFIG.tenantSlug, signal?: AbortSignal) =>
    apiClient.get<PublicGymBranding>("/gym/branding", {
      params: { tenantSlug },
      signal,
    }),

  getPublicPlans: (tenantSlug = APP_CONFIG.tenantSlug, signal?: AbortSignal) =>
    apiClient.get<PublicMembershipPlan[]>("/membership-plans/public", {
      params: { tenantSlug },
      signal,
    }),

  getPublicTrainers: (tenantSlug = APP_CONFIG.tenantSlug, signal?: AbortSignal) =>
    apiClient.get<PublicTrainerProfile[]>("/trainers/public", {
      params: { tenantSlug },
      signal,
    }),
};

export function usePublicBrandingQuery() {
  return useQuery({
    queryKey: ["public", "branding", APP_CONFIG.tenantSlug],
    queryFn: ({ signal }) => publicApi.getBranding(APP_CONFIG.tenantSlug, signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePublicPlansQuery() {
  return useQuery({
    queryKey: ["public", "membership-plans", APP_CONFIG.tenantSlug],
    queryFn: ({ signal }) => publicApi.getPublicPlans(APP_CONFIG.tenantSlug, signal),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePublicTrainersQuery() {
  return useQuery({
    queryKey: ["public", "trainers", APP_CONFIG.tenantSlug],
    queryFn: ({ signal }) => publicApi.getPublicTrainers(APP_CONFIG.tenantSlug, signal),
    staleTime: 5 * 60 * 1000,
  });
}
