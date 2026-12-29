import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  membersApi,
  type CreateJoinRequestPayload,
  type CreateMemberPayload,
  type ListApplicationsParams,
  type ListMembersParams,
  type RenewMembershipPayload,
  type WalkInRegistrationPayload,
} from "./members.api";

export const memberKeys = {
  all: ["members"] as const,
  me: () => [...memberKeys.all, "me"] as const,
  list: (params?: ListMembersParams) => [...memberKeys.all, "list", params] as const,
  detail: (id: string) => [...memberKeys.all, "detail", id] as const,
  joinRequests: () => [...memberKeys.all, "join-requests"] as const,
  plans: (includeInactive = false) => ["membership-plans", includeInactive] as const,
  memberships: (params?: Record<string, unknown>) => ["memberships", params] as const,
};

export function useMyMemberProfileQuery(enabled = true) {
  return useQuery({
    queryKey: memberKeys.me(),
    queryFn: ({ signal }) => membersApi.getMe(signal),
    enabled,
  });
}

export function useMembersQuery(params?: ListMembersParams, enabled = true) {
  return useQuery({
    queryKey: memberKeys.list(params),
    queryFn: ({ signal }) => membersApi.list(params, signal),
    enabled,
  });
}

export function useMemberDetailQuery(memberId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: memberKeys.detail(memberId ?? ""),
    queryFn: ({ signal }) => membersApi.getById(memberId!, signal),
    enabled: Boolean(memberId) && enabled,
  });
}

export function useJoinRequestsQuery(enabled = true) {
  return useQuery({
    queryKey: memberKeys.joinRequests(),
    queryFn: ({ signal }) => membersApi.listJoinRequests(signal),
    enabled,
  });
}

export function useMembershipApplicationsQuery(
  params?: ListApplicationsParams,
  enabled = true
) {
  return useQuery({
    queryKey: ["membership-applications", params ?? {}],
    queryFn: ({ signal }) => membersApi.listApplications(params, signal),
    enabled,
  });
}

export function useApproveApplicationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      planId,
      startDate,
      notes,
    }: {
      id: string;
      planId?: string;
      startDate?: string;
      notes?: string;
    }) => membersApi.approveApplication(id, { planId, startDate, notes }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["membership-applications"] });
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["membership-cards"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useRejectApplicationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, rejectionReason }: { id: string; rejectionReason?: string }) =>
      membersApi.rejectApplication(id, rejectionReason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["membership-applications"] });
      void queryClient.invalidateQueries({ queryKey: memberKeys.joinRequests() });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useSubmitJoinRequestMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateJoinRequestPayload) =>
      membersApi.submitJoinRequest(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.joinRequests() });
      void queryClient.invalidateQueries({ queryKey: ["membership-applications"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useWalkInRegistrationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WalkInRegistrationPayload) =>
      membersApi.registerWalkIn(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      void queryClient.invalidateQueries({ queryKey: ["membership-cards"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useCreateMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemberPayload) => membersApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useApproveMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => membersApi.approve(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useRejectMemberMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => membersApi.reject(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMembershipPlansQuery(includeInactive = false, enabled = true) {
  return useQuery({
    queryKey: memberKeys.plans(includeInactive),
    queryFn: ({ signal }) => membersApi.listPlans(includeInactive, signal),
    enabled,
  });
}

export function useMembershipsQuery(
  params?: {
    memberId?: string;
    status?: string;
    bucket?: string;
    page?: number;
    limit?: number;
  },
  enabled = true
) {
  return useQuery({
    queryKey: memberKeys.memberships(params),
    queryFn: ({ signal }) => membersApi.listMemberships(params, signal),
    enabled,
  });
}

export function useRenewMembershipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      membershipId,
      payload,
    }: {
      membershipId: string;
      payload?: RenewMembershipPayload;
    }) => membersApi.renewMembership(membershipId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useFreezeMembershipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      membershipId,
      frozenUntil,
      notes,
    }: {
      membershipId: string;
      frozenUntil?: string;
      notes?: string;
    }) => membersApi.freezeMembership(membershipId, { frozenUntil, notes }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUnfreezeMembershipMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      membershipId,
      notes,
    }: {
      membershipId: string;
      notes?: string;
    }) => membersApi.unfreezeMembership(membershipId, notes),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
