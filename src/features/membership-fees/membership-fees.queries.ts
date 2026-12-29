import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  membershipFeesApi,
  type RenewAndPayPayload,
} from "./membership-fees.api";

export function useMembershipFeesQuery(
  params?: {
    year?: number;
    search?: string;
    membershipStatus?: string;
    monthlyPaymentStatus?: string;
    sort?: "newest" | "oldest" | "name";
    page?: number;
    limit?: number;
  },
  enabled = true
) {
  return useQuery({
    queryKey: ["membership-fees", params],
    queryFn: ({ signal }) => membershipFeesApi.list(params, signal),
    enabled,
  });
}

export function useMemberFeeDetailQuery(
  memberId: string,
  year?: number,
  enabled = true
) {
  return useQuery({
    queryKey: ["membership-fees", "member", memberId, year],
    queryFn: ({ signal }) =>
      membershipFeesApi.getMemberDetail(memberId, year, signal),
    enabled: Boolean(memberId) && enabled,
  });
}

export function useInvoiceQuery(paymentId: string | null, enabled = true) {
  return useQuery({
    queryKey: ["membership-fees", "invoice", paymentId],
    queryFn: ({ signal }) =>
      membershipFeesApi.getInvoice(paymentId as string, signal),
    enabled: Boolean(paymentId) && enabled,
  });
}

export function useRenewAndPayMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      payload,
    }: {
      memberId: string;
      payload: RenewAndPayPayload;
    }) => membershipFeesApi.renewAndPay(memberId, payload),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["membership-fees"] });
      void queryClient.invalidateQueries({
        queryKey: ["membership-fees", "member", variables.memberId],
      });
      void queryClient.invalidateQueries({ queryKey: ["payments"] });
      void queryClient.invalidateQueries({ queryKey: ["members"] });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useFreezeMemberFeeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      reason,
    }: {
      memberId: string;
      reason?: string;
    }) => membershipFeesApi.freeze(memberId, { reason }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["membership-fees"] });
      void queryClient.invalidateQueries({
        queryKey: ["membership-fees", "member", variables.memberId],
      });
      void queryClient.invalidateQueries({ queryKey: ["members"] });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUnfreezeMemberFeeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      memberId,
      notes,
    }: {
      memberId: string;
      notes?: string;
    }) => membershipFeesApi.unfreeze(memberId, { notes }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["membership-fees"] });
      void queryClient.invalidateQueries({
        queryKey: ["membership-fees", "member", variables.memberId],
      });
      void queryClient.invalidateQueries({ queryKey: ["members"] });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
