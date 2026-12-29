import { apiClient } from "@/lib/api-client";
import type { PaymentMethod } from "@/features/payments/payments.api";

export interface MonthlyTransactionDto {
  id: string;
  receiptNumber: string;
  amountBdt: number;
  method: PaymentMethod;
  purpose: string;
  verificationStatus: string;
  transactionRef: string | null;
  paidAt: string;
  notes: string | null;
}

export interface MonthlyFeeSlotDto {
  month: number;
  label: string;
  status: "PAID" | "PARTIAL" | "DUE" | "NA";
  expectedBdt: number;
  paidBdt: number;
  dueBdt: number;
  invoiceNumbers: string[];
  transactions: MonthlyTransactionDto[];
}

export interface MembershipFeeMemberRowDto {
  member: {
    id: string;
    memberCode: string;
    fullName: string;
    phone: string;
    email: string | null;
    photoUrl: string | null;
    status: string;
    createdAt: string;
  };
  currentMembership: {
    id: string;
    planId: string;
    planName: string;
    durationType: string;
    durationDays: number;
    status: string;
    paymentStatus: string;
    startDate: string;
    endDate: string;
    graceEndDate: string | null;
    frozenAt: string | null;
    autoFrozenAt: string | null;
    freezeReason: string | null;
    packageFeeBdt: number;
    registrationFeeBdt: number;
    discountBdt: number;
    totalPayableBdt: number;
    paidAmountBdt: number;
    dueAmountBdt: number;
  } | null;
  previousOutstandingDueBdt: number;
  months: MonthlyFeeSlotDto[];
}

export interface MembershipFeesSummaryDto {
  totalMembers: number;
  paidThisMonthCount: number;
  paidThisMonthBdt: number;
  dueThisMonthCount: number;
  dueThisMonthBdt: number;
  overdueMembersCount: number;
  frozenMembersCount: number;
  currentMonth: number;
  year: number;
}

export interface InvoiceDto {
  paymentId: string;
  invoiceNumber: string;
  invoiceDate: string;
  paymentMethod: PaymentMethod;
  purpose: string;
  transactionRef: string | null;
  senderMobile: string | null;
  verificationStatus: string;
  notes: string | null;
  gym: {
    name: string;
    logoUrl: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    receiptFooter: string | null;
  };
  member: {
    id: string | null;
    memberCode: string;
    fullName: string;
    phone: string;
    email: string | null;
  };
  membership: {
    id: string;
    planName: string;
    startDate: string | null;
    endDate: string | null;
  } | null;
  financial: {
    packageAmountBdt: number;
    registrationFeeBdt: number;
    discountBdt: number;
    totalPayableBdt: number;
    amountReceivedBdt: number;
    remainingDueBdt: number;
  };
}

export interface MemberFeeDetailDto {
  member: MembershipFeeMemberRowDto["member"];
  gym: {
    gymName: string;
    tagline: string | null;
    logoUrl: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    receiptFooter: string | null;
  } | null;
  financialSummary: {
    totalPackageChargesBdt: number;
    totalPaidBdt: number;
    outstandingDuesBdt: number;
    totalDiscountsBdt: number;
    lastPaymentDate: string | null;
  };
  monthlyHistory: MonthlyFeeSlotDto[];
  memberships: Array<
    NonNullable<MembershipFeeMemberRowDto["currentMembership"]> & {
      frozenUntil: string | null;
      frozenById: string | null;
      unfrozenAt: string | null;
      unfrozenById: string | null;
      notes: string | null;
      createdAt: string;
    }
  >;
  payments: Array<{
    id: string;
    receiptNumber: string;
    membershipId: string | null;
    planName: string | null;
    purpose: string;
    method: PaymentMethod;
    amountBdt: number;
    refundedAmountBdt: number;
    transactionRef: string | null;
    senderMobile: string | null;
    verificationStatus: string;
    paidAt: string;
    notes: string | null;
  }>;
}

export interface RenewAndPayPayload {
  planId: string;
  startDate?: string;
  includeRegistrationFee?: boolean;
  discountBdt?: number;
  amountReceivedBdt: number;
  paymentMethod: "CASH" | "BKASH" | "NAGAD" | "ROCKET" | "BANK_TRANSFER" | "CARD";
  transactionRef?: string;
  senderMobile?: string;
  notes?: string;
  idempotencyKey?: string;
}

export interface RenewAndPayResultDto {
  idempotentReplay: boolean;
  paymentId: string;
  membershipId: string;
  previousDuesBdt: number;
  totalPayableBdt: number;
  amountReceivedBdt: number;
  remainingDueBdt: number;
  invoice: InvoiceDto;
}

export const membershipFeesApi = {
  list: (
    params?: {
      year?: number;
      search?: string;
      membershipStatus?: string;
      monthlyPaymentStatus?: string;
      sort?: "newest" | "oldest" | "name";
      page?: number;
      limit?: number;
    },
    signal?: AbortSignal
  ) =>
    apiClient.getWithMeta<{
      summary: MembershipFeesSummaryDto;
      items: MembershipFeeMemberRowDto[];
    }>("/membership-fees", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  getMemberDetail: (memberId: string, year?: number, signal?: AbortSignal) =>
    apiClient.get<MemberFeeDetailDto>(`/membership-fees/members/${memberId}`, {
      params: year ? { year } : undefined,
      signal,
    }),

  renewAndPay: (memberId: string, payload: RenewAndPayPayload) =>
    apiClient.post<RenewAndPayResultDto>(
      `/membership-fees/members/${memberId}/renew`,
      payload
    ),

  freeze: (memberId: string, payload: { reason?: string; frozenUntil?: string }) =>
    apiClient.post<{ membershipId: string; status: string; frozenAt: string }>(
      `/membership-fees/members/${memberId}/freeze`,
      payload
    ),

  unfreeze: (memberId: string, payload?: { notes?: string }) =>
    apiClient.post<{
      membershipId: string;
      status: string;
      extendedDays: number;
      endDate: string;
    }>(`/membership-fees/members/${memberId}/unfreeze`, payload ?? {}),

  getInvoice: (paymentId: string, signal?: AbortSignal) =>
    apiClient.get<InvoiceDto>(`/membership-fees/invoices/${paymentId}`, {
      signal,
    }),
};
