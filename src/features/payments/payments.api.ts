import { apiClient } from "@/lib/api-client";

export type PaymentPurpose =
  | "MEMBERSHIP"
  | "PT"
  | "REGISTRATION"
  | "SUPPLEMENT"
  | "OTHER";

export type PaymentMethod =
  | "CASH"
  | "BKASH"
  | "NAGAD"
  | "ROCKET"
  | "BANK_TRANSFER"
  | "CARD"
  | "OTHER";

export type PaymentVerificationStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED"
  | "REFUNDED";

export interface PaymentDto {
  id: string;
  tenantId: string;
  memberId: string;
  membershipId: string | null;
  ptEnrollmentId: string | null;
  receiptNo: string;
  receiptNumber?: string;
  planName?: string | null;
  purpose: PaymentPurpose;
  method: PaymentMethod;
  amountBdt: string | number;
  transactionRef: string | null;
  senderMobile: string | null;
  verificationStatus: PaymentVerificationStatus;
  paidAt: string;
  verifiedAt: string | null;
  notes: string | null;
  member?: {
    id: string;
    memberCode: string;
    fullName: string;
    phone: string;
  };
}

export interface CreatePaymentPayload {
  memberId?: string;
  membershipId?: string;
  ptEnrollmentId?: string;
  purpose: PaymentPurpose;
  method: PaymentMethod;
  amountBdt: number;
  transactionRef?: string;
  senderMobile?: string;
  verifyImmediately?: boolean;
  notes?: string;
}

export const paymentsApi = {
  list: (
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
    signal?: AbortSignal
  ) =>
    apiClient.getWithMeta<PaymentDto[]>("/payments", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  create: (payload: CreatePaymentPayload) =>
    apiClient.post<PaymentDto>("/payments", payload),

  verify: (
    id: string,
    payload: { decision: "VERIFIED" | "REJECTED"; notes?: string }
  ) => apiClient.post<PaymentDto>(`/payments/${id}/verify`, payload),

  refund: (id: string, payload: { amountBdt: number; notes?: string }) =>
    apiClient.post<PaymentDto>(`/payments/${id}/refund`, payload),
};
