import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  membersApi,
  type CreateJoinRequestPayload,
  type CreateMemberPayload,
  type ListMembersParams,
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

export function useJoinRequestsQuery(enabled = true) {
  return useQuery({
    queryKey: memberKeys.joinRequests(),
    queryFn: ({ signal }) => membersApi.listJoinRequests(signal),
    enabled,
  });
}

export function useMembershipApplicationsQuery(
  status?: "PENDING" | "APPROVED" | "REJECTED",
  enabled = true
) {
  return useQuery({
    queryKey: ["membership-applications", status ?? "ALL"],
    queryFn: ({ signal }) => membersApi.listApplications(status, signal),
    enabled,
  });
}

export function useApproveApplicationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      membersApi.approveApplication(id, notes),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["membership-applications"] });
      void queryClient.invalidateQueries({ queryKey: memberKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["membership-cards"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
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
  params?: { memberId?: string; status?: string; page?: number; limit?: number },
  enabled = true
) {
  return useQuery({
    queryKey: memberKeys.memberships(params),
    queryFn: ({ signal }) => membersApi.listMemberships(params, signal),
    enabled,
  });
}
