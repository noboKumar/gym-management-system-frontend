import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  paymentsApi,
  type CreatePaymentPayload,
  type PaymentMethod,
  type PaymentVerificationStatus,
} from "./payments.api";

export const paymentKeys = {
  all: ["payments"] as const,
  list: (params?: Record<string, unknown>) => [...paymentKeys.all, "list", params] as const,
};

export function usePaymentsQuery(
  params?: {
    page?: number;
    limit?: number;
    memberId?: string;
    method?: PaymentMethod;
    verificationStatus?: PaymentVerificationStatus;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
    sortOrder?: "asc" | "desc";
  },
  enabled = true
) {
  return useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: ({ signal }) => paymentsApi.list(params, signal),
    enabled,
  });
}

export function useCreatePaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePaymentPayload) => paymentsApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
    },
  });
}

export function useVerifyPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      decision,
      notes,
    }: {
      id: string;
      decision: "VERIFIED" | "REJECTED";
      notes?: string;
    }) => paymentsApi.verify(id, { decision, notes }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: paymentKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["memberships"] });
    },
  });
}
