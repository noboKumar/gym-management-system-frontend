import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { operationsApi } from "./operations.api";

export function useAdminDashboardQuery(enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: ({ signal }) => operationsApi.getAdminDashboard(signal),
    enabled,
  });
}

export function useTrainerDashboardQuery(enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "trainer"],
    queryFn: ({ signal }) => operationsApi.getTrainerDashboard(signal),
    enabled,
  });
}

export function useMemberDashboardQuery(enabled = true) {
  return useQuery({
    queryKey: ["dashboard", "member"],
    queryFn: ({ signal }) => operationsApi.getMemberDashboard(signal),
    enabled,
  });
}

export function useAcknowledgeWelcomeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => operationsApi.acknowledgeWelcome(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard", "member"] });
    },
  });
}

export function useLiveAttendanceQuery(enabled = true) {
  return useQuery({
    queryKey: ["attendance", "live"],
    queryFn: ({ signal }) => operationsApi.listLiveAttendance(signal),
    enabled,
    refetchInterval: 15_000,
  });
}

export function useAttendanceStatsQuery(enabled = true) {
  return useQuery({
    queryKey: ["attendance", "stats"],
    queryFn: ({ signal }) => operationsApi.getAttendanceStats(signal),
    enabled,
    refetchInterval: 15_000,
  });
}

export function useAttendanceLookupQuery(q: string, enabled = true) {
  return useQuery({
    queryKey: ["attendance", "lookup", q],
    queryFn: ({ signal }) => operationsApi.lookupAttendanceMembers(q, signal),
    enabled: enabled && q.trim().length > 0,
  });
}

export function useAttendanceAnalyticsQuery(
  range: "today" | "yesterday" | "7d" | "30d" = "today",
  enabled = true
) {
  return useQuery({
    queryKey: ["attendance", "analytics", range],
    queryFn: ({ signal }) => operationsApi.getAttendanceAnalytics(range, signal),
    enabled,
    refetchInterval: 30_000,
  });
}

export function useAttendanceHistoryQuery(
  params?: {
    page?: number;
    limit?: number;
    state?: string;
    method?: string;
    date?: string;
    search?: string;
  },
  enabled = true
) {
  return useQuery({
    queryKey: ["attendance", "list", params],
    queryFn: ({ signal }) => operationsApi.listAttendance(params, signal),
    enabled,
  });
}

export function useSelfCheckInMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload?: {
      memberId?: string;
      notes?: string;
      adminPassword?: string;
    }) => operationsApi.checkIn(payload ?? {}),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["attendance"] });
    },
  });
}

export function useSelfCheckOutMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload?: { memberId?: string; notes?: string }) =>
      operationsApi.checkOut(payload ?? {}),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["attendance"] });
    },
  });
}

export function useQrScanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      qrToken: string;
      confirmCheckout?: boolean;
      notes?: string;
    }) => operationsApi.qrScan(payload),
    onSuccess: (data) => {
      if (data.action === "CHECK_IN" || data.action === "CHECK_OUT") {
        void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        void queryClient.invalidateQueries({ queryKey: ["attendance"] });
      }
    },
  });
}

export function useVerifyKioskExitMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (password: string) => operationsApi.verifyKioskExit(password),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["attendance"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useExpensesQuery(
  params?: { page?: number; limit?: number; category?: string },
  enabled = true
) {
  return useQuery({
    queryKey: ["expenses", params],
    queryFn: ({ signal }) => operationsApi.listExpenses(params, signal),
    enabled,
  });
}

export function useSupplementsQuery(enabled = true) {
  return useQuery({
    queryKey: ["supplements"],
    queryFn: ({ signal }) => operationsApi.listSupplements(signal),
    enabled,
  });
}

export function useFinancialReportQuery(month?: string, enabled = true) {
  return useQuery({
    queryKey: ["reports", "financial", month],
    queryFn: ({ signal }) => operationsApi.getFinancialReport(month, signal),
    enabled,
  });
}

export function useAttendanceReportQuery(month?: string, enabled = true) {
  return useQuery({
    queryKey: ["reports", "attendance", month],
    queryFn: ({ signal }) => operationsApi.getAttendanceReport(month, signal),
    enabled,
  });
}

export function useNotificationsQuery(enabled = true) {
  return useQuery({
    queryKey: ["notifications", "list"],
    queryFn: ({ signal }) => operationsApi.listNotifications(signal),
    enabled,
  });
}

export function useNotificationsWithMetaQuery(enabled = true) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: ({ signal }) => operationsApi.listNotificationsWithMeta(signal),
    enabled,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => operationsApi.markNotificationRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useMarkMemberRequestsReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => operationsApi.markMemberRequestNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
