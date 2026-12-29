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
  status: "ACTIVE" | "INACTIVE" | "FROZEN" | "EXPIRED" | "PENDING" | "SUSPENDED";
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  assignedTrainerId: string | null;
  assignedTrainer?: {
    id: string;
    fullName: string;
    phone: string;
    specializations: string[];
  } | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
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
  graceEndDate?: string | null;
  status: "ACTIVE" | "EXPIRED" | "FROZEN" | "CANCELLED" | "PENDING" | "SUSPENDED";
  paymentStatus: "PAID" | "PARTIALLY_PAID" | "UNPAID" | "OVERDUE" | "REFUNDED";
  packageFeeBdt?: string | number;
  basePriceBdt?: string | number;
  registrationFeeBdt: string | number;
  discountBdt: string | number;
  totalPayableBdt: string | number;
  paidAmountBdt: string | number;
  dueAmountBdt: string | number;
  frozenAt: string | null;
  frozenUntil?: string | null;
  notes?: string | null;
  createdAt?: string;
  member?: MemberDto;
  plan?: MembershipPlanDto;
}

export interface MemberListItemDto extends MemberDto {
  currentMembership: MembershipDto | null;
  expiryDate: string | null;
  totalChargedBdt: number;
  totalPaidBdt: number;
  outstandingDueBdt: number;
  paymentStatus: "PAID" | "PARTIALLY_PAID" | "UNPAID" | "OVERDUE" | "REFUNDED";
}

export interface MembersListStats {
  totalApproved: number;
  activeCount: number;
  frozenCount: number;
  expiredCount: number;
  withDuesCount: number;
}

export interface MemberDetailDto extends MemberDto {
  memberships: MembershipDto[];
  payments: Array<{
    id: string;
    membershipId: string | null;
    purpose: string;
    method: string;
    amountBdt: string | number;
    transactionRef: string | null;
    senderMobile: string | null;
    verificationStatus: string;
    receiptNumber?: string;
    receiptNo?: string;
    paidAt: string;
    notes: string | null;
  }>;
  attendanceSessions: Array<{
    id: string;
    state: string;
    checkInAt: string;
    checkOutAt: string | null;
    durationMinutes: number | null;
    checkInMethod: string;
    checkOutMethod: string | null;
  }>;
  ptEnrollments: Array<{
    id: string;
    status: string;
    totalSessions: number;
    usedSessions: number;
    remainingSessions: number;
    startDate: string;
    endDate: string;
    package?: { id: string; name: string; sessionCount: number } | null;
    trainer?: { id: string; fullName: string; phone: string } | null;
  }>;
  card: {
    id: string;
    cardNumber: string;
    qrToken: string;
    status: "ACTIVE" | "REVOKED" | "ROTATED";
    issuedAt: string;
    branding?: {
      gymName: string;
      logoUrl: string | null;
      tagline: string | null;
    } | null;
  } | null;
  financialSummary: {
    totalChargedBdt: number;
    totalPaidBdt: number;
    outstandingDueBdt: number;
    lastPaymentAt: string | null;
    paymentStatus: string;
  };
}

export interface JoinRequestDto {
  id: string;
  tenantId: string;
  userId: string | null;
  fullName: string;
  phone: string;
  email: string | null;
  planId: string | null;
  plan?: MembershipPlanDto | null;
  preferredStartDate: string | null;
  notes: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  reviewedById: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export type ApplicationSortOrder = "latest" | "oldest";

export interface ListApplicationsParams {
  status?: "PENDING" | "APPROVED" | "REJECTED";
  sort?: ApplicationSortOrder;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ListMembersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  approvalStatus?: string;
  paymentStatus?: string;
  expiryBucket?: "today" | "3d" | "7d" | "expired";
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

export interface WalkInRegistrationPayload {
  fullName: string;
  phone: string;
  email?: string;
  gender?: string;
  dateOfBirth?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  planId: string;
  startDate?: string;
  discountBdt?: number;
  includeRegistrationFee?: boolean;
  initialPaymentBdt?: number;
  paymentMethod?: "CASH" | "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER" | "CARD" | "OTHER";
  transactionRef?: string;
  senderMobile?: string;
  verifyPaymentImmediately?: boolean;
  notes?: string;
}

export interface CreateJoinRequestPayload {
  fullName: string;
  phone: string;
  email?: string;
  planId?: string;
  preferredStartDate?: string;
  notes?: string;
}

export interface RenewMembershipPayload {
  planId?: string;
  startDate?: string;
  discountBdt?: number;
  initialPaymentBdt?: number;
  paymentMethod?: "CASH" | "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER" | "CARD" | "OTHER";
  transactionRef?: string;
  senderMobile?: string;
  verifyPaymentImmediately?: boolean;
  activateImmediately?: boolean;
  notes?: string;
}

export const membersApi = {
  getMe: (signal?: AbortSignal) =>
    apiClient.get<MemberDto>("/members/me", { signal }),

  list: (params?: ListMembersParams, signal?: AbortSignal) =>
    apiClient.getWithMeta<MemberListItemDto[]>("/members", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  getById: (id: string, signal?: AbortSignal) =>
    apiClient.get<MemberDetailDto>(`/members/${id}`, { signal }),

  create: (payload: CreateMemberPayload) =>
    apiClient.post<MemberDto>("/members", payload),

  registerWalkIn: (payload: WalkInRegistrationPayload) =>
    apiClient.post<{
      member: MemberDto;
      membership: MembershipDto;
      payment: Record<string, unknown> | null;
    }>("/members/walk-in", payload),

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
    params?: ListApplicationsParams,
    signal?: AbortSignal
  ) =>
    apiClient.getWithMeta<JoinRequestDto[]>("/membership-applications", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  getApplicationById: (id: string, signal?: AbortSignal) =>
    apiClient.get<JoinRequestDto>(`/membership-applications/${id}`, { signal }),

  approveApplication: (
    id: string,
    payload?: { planId?: string; startDate?: string; notes?: string }
  ) =>
    apiClient.patch<{
      application: JoinRequestDto;
      member: MemberDto;
      membership: MembershipDto | null;
    }>(`/membership-applications/${id}/approve`, payload ?? {}),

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
    params?: {
      memberId?: string;
      status?: string;
      bucket?: string;
      page?: number;
      limit?: number;
    },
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

  renewMembership: (membershipId: string, payload?: RenewMembershipPayload) =>
    apiClient.post<MembershipDto>(`/memberships/${membershipId}/renew`, payload ?? {}),

  freezeMembership: (
    membershipId: string,
    payload?: { frozenUntil?: string; notes?: string }
  ) => apiClient.post<MembershipDto>(`/memberships/${membershipId}/freeze`, payload ?? {}),

  unfreezeMembership: (membershipId: string, notes?: string) =>
    apiClient.post<MembershipDto>(
      `/memberships/${membershipId}/unfreeze`,
      notes ? { notes } : {}
    ),
};
