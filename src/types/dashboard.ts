import type { StatusVariant } from "./index";

export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  /** Positive trend means good (e.g. revenue up), negative means bad (e.g. expenses up). */
  trendIntent?: "positive" | "negative" | "neutral";
  description: string;
  iconKey:
    | "users"
    | "userCheck"
    | "clipboardCheck"
    | "dollarSign"
    | "alertCircle"
    | "trendingDown"
    | "userPlus"
    | "wrench";
}

export interface RevenueDataPoint {
  month: string;
  revenue: number;
  expenses: number;
}

export interface AttendanceDataPoint {
  day: string;
  checkIns: number;
  capacity: number;
}

export interface RecentMemberRegistration {
  id: string;
  name: string;
  email: string;
  plan: string;
  joinedAt: string;
  status: Extract<StatusVariant, "active" | "pending">;
}

export interface RecentPayment {
  id: string;
  memberName: string;
  invoiceNumber: string;
  amount: number;
  method: "Card" | "ACH" | "Cash";
  paidAt: string;
  status: Extract<StatusVariant, "paid" | "pending" | "overdue">;
}

export interface ExpiringMembership {
  id: string;
  memberName: string;
  plan: string;
  expiresAt: string;
  daysRemaining: number;
  autoRenew: boolean;
  status: Extract<StatusVariant, "expiring" | "overdue">;
}

export interface RecentActivityItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  category: "member" | "payment" | "maintenance" | "staff";
}
