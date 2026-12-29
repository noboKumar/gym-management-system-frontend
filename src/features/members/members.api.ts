import { apiClient } from "@/lib/api-client";

export interface MemberDto {
  id: string;
  tenantId: string;
  userId: string | null;
  memberCode: string;
  fullName: string;
  phone: string;
  email: string | null;
  photoUrl: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  address: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  status: "ACTIVE" | "INACTIVE" | "FROZEN" | "EXPIRED" | "PENDING";
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  assignedTrainerId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JoinRequestDto {
  id: string;
  tenantId: string;
  userId: string | null;
  fullName: string;
  phone: string;
  email: string | null;
  planId: string | null;
  preferredStartDate: string | null;
  notes: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedById: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface MembershipPlanDto {
  id: string;
  tenantId: string;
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

export interface MembershipDto {
  id: string;
  tenantId: string;
  memberId: string;
  planId: string;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "EXPIRED" | "FROZEN" | "CANCELLED" | "PENDING";
  basePriceBdt: string | number;
  registrationFeeBdt: string | number;
  discountBdt: string | number;
  totalPayableBdt: string | number;
  paidAmountBdt: string | number;
  dueAmountBdt: string | number;
  frozenAt: string | null;
  freezeReason: string | null;
  member?: MemberDto;
  plan?: MembershipPlanDto;
}

export interface ListMembersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  approvalStatus?: string;
  sortOrder?: "asc" | "desc";
}

export interface CreateMemberPayload {
  fullName: string;
  phone: string;
  email?: string;
  gender?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  assignedTrainerId?: string;
  notes?: string;
  autoApprove?: boolean;
}

export interface CreateJoinRequestPayload {
  fullName: string;
  phone: string;
  email?: string;
  planId?: string;
  preferredStartDate?: string;
  notes?: string;
}

export const membersApi = {
  getMe: (signal?: AbortSignal) =>
    apiClient.get<MemberDto>("/members/me", { signal }),

  list: (params?: ListMembersParams, signal?: AbortSignal) =>
    apiClient.getWithMeta<MemberDto[]>("/members", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  getById: (id: string, signal?: AbortSignal) =>
    apiClient.get<MemberDto>(`/members/${id}`, { signal }),

  create: (payload: CreateMemberPayload) =>
    apiClient.post<MemberDto>("/members", payload),

  update: (id: string, payload: Partial<CreateMemberPayload>) =>
    apiClient.patch<MemberDto>(`/members/${id}`, payload),

  approve: (id: string) =>
    apiClient.post<MemberDto>(`/members/${id}/approve`),

  reject: (id: string) =>
    apiClient.post<MemberDto>(`/members/${id}/reject`),

  remove: (id: string) =>
    apiClient.delete<{ deleted: boolean }>(`/members/${id}`),

  listJoinRequests: (signal?: AbortSignal) =>
    apiClient.get<JoinRequestDto[]>("/membership-applications", { signal }),

  listApplications: (
    status?: "PENDING" | "APPROVED" | "REJECTED",
    signal?: AbortSignal
  ) =>
    apiClient.get<JoinRequestDto[]>("/membership-applications", {
      params: status ? { status } : undefined,
      signal,
    }),

  getApplicationById: (id: string, signal?: AbortSignal) =>
    apiClient.get<JoinRequestDto>(`/membership-applications/${id}`, { signal }),

  approveApplication: (id: string, notes?: string) =>
    apiClient.patch<{ application: JoinRequestDto; member: MemberDto }>(
      `/membership-applications/${id}/approve`,
      notes ? { notes } : {}
    ),

  rejectApplication: (id: string, rejectionReason?: string) =>
    apiClient.patch<{ application: JoinRequestDto }>(
      `/membership-applications/${id}/reject`,
      rejectionReason ? { rejectionReason } : {}
    ),

  submitJoinRequest: (payload: CreateJoinRequestPayload) =>
    apiClient.post<JoinRequestDto>("/members/join-requests", payload),

  reviewJoinRequest: (
    id: string,
    payload: { decision: "APPROVED" | "REJECTED"; notes?: string }
  ) => apiClient.post<JoinRequestDto>(`/members/join-requests/${id}/review`, payload),

  listPlans: (includeInactive = false, signal?: AbortSignal) =>
    apiClient.get<MembershipPlanDto[]>("/membership-plans", {
      params: includeInactive ? { includeInactive: true } : undefined,
      signal,
    }),

  createPlan: (payload: Omit<MembershipPlanDto, "id" | "tenantId">) =>
    apiClient.post<MembershipPlanDto>("/membership-plans", payload),

  listMemberships: (
    params?: { memberId?: string; status?: string; page?: number; limit?: number },
    signal?: AbortSignal
  ) =>
    apiClient.getWithMeta<MembershipDto[]>("/memberships", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  createMembership: (payload: {
    memberId: string;
    planId: string;
    startDate?: string;
    discountBdt?: number;
    includeRegistrationFee?: boolean;
  }) => apiClient.post<MembershipDto>("/memberships", payload),

  renewMembership: (
    membershipId: string,
    payload?: { planId?: string; discountBdt?: number; startDate?: string }
  ) => apiClient.post<MembershipDto>(`/memberships/${membershipId}/renew`, payload ?? {}),

  freezeMembership: (membershipId: string, reason: string) =>
    apiClient.post<MembershipDto>(`/memberships/${membershipId}/freeze`, { reason }),

  unfreezeMembership: (membershipId: string) =>
    apiClient.post<MembershipDto>(`/memberships/${membershipId}/unfreeze`),
};
