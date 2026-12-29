import { apiClient } from "@/lib/api-client";

export interface AdminDashboardDto {
  members: {
    total: number;
    active: number;
    pendingApproval: number;
    expired: number;
  };
  currentlyInsideCount: number;
  pendingPaymentVerifications: number;
  financial: {
    month: string;
    totalVerifiedCollectionsBdt: number;
    pendingVerificationBdt: number;
    totalExpensesBdt: number;
    outstandingMembershipDuesBdt: number;
    netCashflowBdt: number;
  };
  attendance: {
    month: string;
    totalSessions: number;
    uniqueMembers: number;
    averageDurationMinutes: number;
  };
}

export interface TrainerDashboardDto {
  trainer: {
    id: string;
    fullName: string;
    status: string;
    compensationModel: string;
  };
  activePtEnrollments: number;
  assignedEnrollments: Array<Record<string, unknown>>;
  workoutPlansCount: number;
  dietPlansCount: number;
  assignedClassesCount: number;
}

export interface MemberDashboardDto {
  gymName: string;
  showWelcome: boolean;
  member: {
    id: string;
    memberCode: string;
    fullName: string;
    status: string;
    approvalStatus: string;
    assignedTrainer: {
      id: string;
      fullName: string;
      specializations: string[];
    } | null;
  };
  currentMembership: {
    id: string;
    status: string;
    startDate: string;
    endDate: string;
    totalPayableBdt: string | number;
    paidAmountBdt: string | number;
    dueAmountBdt: string | number;
    plan?: {
      id: string;
      name: string;
      durationType: string;
    };
  } | null;
  isCheckedIn: boolean;
  activeAttendance: {
    id: string;
    checkInAt: string;
    state: string;
  } | null;
  recentPayments: Array<{
    id: string;
    receiptNo: string;
    purpose: string;
    method: string;
    amountBdt: string | number;
    verificationStatus: string;
    paidAt: string;
  }>;
  ptEnrollments: Array<Record<string, unknown>>;
  publishedWorkoutPlansCount: number;
  publishedDietPlansCount: number;
}

export interface AttendanceSessionDto {
  id: string;
  memberId: string;
  checkInMethod?: "QR_SCANNER" | "SELF_SERVICE" | "ADMIN_MANUAL" | string | null;
  checkOutMethod?: "QR_SCANNER" | "SELF_SERVICE" | "ADMIN_MANUAL" | string | null;
  method?: "QR_SCANNER" | "SELF_SERVICE" | "ADMIN_MANUAL" | string | null;
  state: "INSIDE_GYM" | "CHECKED_OUT" | "REJECTED";
  checkInAt: string;
  checkOutAt: string | null;
  durationMinutes: number | null;
  notes: string | null;
  member?: {
    id: string;
    memberCode: string;
    fullName: string;
    phone: string;
  };
}

export interface MemberAttendanceSummaryDto {
  month: string;
  monthlyVisitCount: number;
  totalMonthlyMinutes: number;
  calendarDays: string[];
  activeSession: AttendanceSessionDto | null;
  history: AttendanceSessionDto[];
  sessions: AttendanceSessionDto[];
  totalVisits: number;
  totalDuration: number;
}

export interface ExpenseDto {
  id: string;
  category: string;
  title: string;
  amountBdt: string | number;
  method: string;
  expenseDate: string;
  reference: string | null;
  notes: string | null;
}

export interface SupplementProductDto {
  id: string;
  sku: string;
  name: string;
  category: string;
  unitPriceBdt: string | number;
  costPriceBdt: string | number;
  stockQty: number;
  lowStockThreshold: number;
  isActive: boolean;
}

export interface NotificationDto {
  id: string;
  title: string;
  body: string;
  type: string;
  readAt: string | null;
  createdAt: string;
}

export const operationsApi = {
  getAdminDashboard: (signal?: AbortSignal) =>
    apiClient.get<AdminDashboardDto>("/dashboard/admin", { signal }),

  getTrainerDashboard: (signal?: AbortSignal) =>
    apiClient.get<TrainerDashboardDto>("/dashboard/trainer", { signal }),

  getMemberDashboard: (signal?: AbortSignal) =>
    apiClient.get<MemberDashboardDto>("/dashboard/member", { signal }),

  acknowledgeWelcome: () =>
    apiClient.post<{ acknowledged: boolean; welcomeAcknowledgedAt: string }>(
      "/members/me/acknowledge-welcome"
    ),

  listAttendance: (
    params?: { page?: number; limit?: number; state?: string; search?: string },
    signal?: AbortSignal
  ) =>
    apiClient.getWithMeta<AttendanceSessionDto[]>("/attendance", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  listLiveAttendance: (signal?: AbortSignal) =>
    apiClient.get<AttendanceSessionDto[]>("/attendance/live", { signal }),

  getMemberAttendanceSummary: (memberId: string, signal?: AbortSignal) =>
    apiClient.get<MemberAttendanceSummaryDto>(
      `/attendance/member/${memberId}`,
      { signal }
    ),

  checkIn: (payload: { memberId?: string; notes?: string }) =>
    apiClient.post<AttendanceSessionDto>("/attendance/check-in", payload),

  checkOut: (payload: { memberId?: string; notes?: string }) =>
    apiClient.post<AttendanceSessionDto>("/attendance/check-out", payload),

  qrScan: (payload: { qrToken: string; notes?: string }) =>
    apiClient.post<AttendanceSessionDto>("/attendance/scan", payload),

  listExpenses: (
    params?: { page?: number; limit?: number; category?: string },
    signal?: AbortSignal
  ) =>
    apiClient.getWithMeta<ExpenseDto[]>("/expenses", {
      params: params as Record<string, string | number | undefined>,
      signal,
    }),

  createExpense: (payload: {
    category: string;
    title: string;
    amountBdt: number;
    method?: string;
    expenseDate?: string;
    reference?: string;
    notes?: string;
  }) => apiClient.post<ExpenseDto>("/expenses", payload),

  deleteExpense: (id: string) =>
    apiClient.delete<{ deleted: boolean }>(`/expenses/${id}`),

  listSupplements: (signal?: AbortSignal) =>
    apiClient.get<SupplementProductDto[]>("/supplements", { signal }),

  createSupplement: (payload: {
    sku: string;
    name: string;
    category: string;
    unitPriceBdt: number;
    costPriceBdt?: number;
    stockQty?: number;
    lowStockThreshold?: number;
  }) => apiClient.post<SupplementProductDto>("/supplements", payload),

  recordSupplementMovement: (
    id: string,
    payload: {
      type: "PURCHASE" | "SALE" | "ADJUSTMENT";
      quantity: number;
      unitPriceBdt?: number;
      paymentMethod?: string;
      notes?: string;
    }
  ) => apiClient.post<SupplementProductDto>(`/supplements/${id}/movements`, payload),

  getFinancialReport: (month?: string, signal?: AbortSignal) =>
    apiClient.get<AdminDashboardDto["financial"]>("/reports/financial", {
      params: month ? { month } : undefined,
      signal,
    }),

  getAttendanceReport: (month?: string, signal?: AbortSignal) =>
    apiClient.get<AdminDashboardDto["attendance"]>("/reports/attendance", {
      params: month ? { month } : undefined,
      signal,
    }),

  listNotifications: (signal?: AbortSignal) =>
    apiClient.get<NotificationDto[]>("/notifications", { signal }),

  markNotificationRead: (id: string) =>
    apiClient.post<NotificationDto>(`/notifications/${id}/read`),
};
