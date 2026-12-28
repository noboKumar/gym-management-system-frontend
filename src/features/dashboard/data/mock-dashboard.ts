import type { MockUser } from "@/types";
import type {
  AttendanceDataPoint,
  DashboardStat,
  ExpiringMembership,
  RecentActivityItem,
  RecentMemberRegistration,
  RecentPayment,
  RevenueDataPoint,
} from "@/types/dashboard";

/**
 * MOCK DATA — Dashboard Overview
 * Replace these exports with TanStack Query / API client calls when connecting
 * to the Express + TypeScript backend.
 */

export const MOCK_CURRENT_USER: MockUser = {
  id: "usr_admin_01",
  name: "Marcus Vance",
  email: "marcus@apexathletics.example",
  role: "Gym Administrator",
  initials: "MV",
};

export const MOCK_DASHBOARD_STATS: DashboardStat[] = [
  {
    id: "total-members",
    label: "Total Members",
    value: "1,284",
    delta: "+4.2%",
    trend: "up",
    trendIntent: "positive",
    description: "vs. 1,232 last month",
    iconKey: "users",
  },
  {
    id: "active-members",
    label: "Active Members",
    value: "1,092",
    delta: "85.0%",
    trend: "up",
    trendIntent: "positive",
    description: "of total roster active",
    iconKey: "userCheck",
  },
  {
    id: "todays-attendance",
    label: "Today's Attendance",
    value: "318",
    delta: "+12.4%",
    trend: "up",
    trendIntent: "positive",
    description: "vs. 283 avg weekday",
    iconKey: "clipboardCheck",
  },
  {
    id: "monthly-revenue",
    label: "Monthly Revenue",
    value: "$84,620",
    delta: "+8.1%",
    trend: "up",
    trendIntent: "positive",
    description: "MTD recurring & retail",
    iconKey: "dollarSign",
  },
  {
    id: "outstanding-fees",
    label: "Outstanding Fees",
    value: "$4,380",
    delta: "19 accounts",
    trend: "down",
    trendIntent: "negative",
    description: "past due > 5 days",
    iconKey: "alertCircle",
  },
  {
    id: "monthly-expenses",
    label: "Monthly Expenses",
    value: "$31,450",
    delta: "-2.3%",
    trend: "down",
    trendIntent: "positive",
    description: "payroll, lease & utilities",
    iconKey: "trendingDown",
  },
  {
    id: "new-join-requests",
    label: "New Join Requests",
    value: "27",
    delta: "+6 today",
    trend: "up",
    trendIntent: "positive",
    description: "awaiting onboarding",
    iconKey: "userPlus",
  },
  {
    id: "maintenance-alerts",
    label: "Maintenance Alerts",
    value: "4",
    delta: "2 urgent",
    trend: "neutral",
    trendIntent: "negative",
    description: "equipment tickets open",
    iconKey: "wrench",
  },
];

export const MOCK_REVENUE_SERIES: RevenueDataPoint[] = [
  { month: "Jul", revenue: 68400, expenses: 29800 },
  { month: "Aug", revenue: 71200, expenses: 30400 },
  { month: "Sep", revenue: 74900, expenses: 31100 },
  { month: "Oct", revenue: 76300, expenses: 30900 },
  { month: "Nov", revenue: 79800, expenses: 32200 },
  { month: "Dec", revenue: 84620, expenses: 31450 },
];

export const MOCK_ATTENDANCE_SERIES: AttendanceDataPoint[] = [
  { day: "Mon", checkIns: 342, capacity: 450 },
  { day: "Tue", checkIns: 318, capacity: 450 },
  { day: "Wed", checkIns: 356, capacity: 450 },
  { day: "Thu", checkIns: 294, capacity: 450 },
  { day: "Fri", checkIns: 310, capacity: 450 },
  { day: "Sat", checkIns: 389, capacity: 450 },
  { day: "Sun", checkIns: 245, capacity: 450 },
];

export const MOCK_RECENT_REGISTRATIONS: RecentMemberRegistration[] = [
  {
    id: "mem_1041",
    name: "Elena Rostova",
    email: "elena.rostova@example.com",
    plan: "All-Access Pro",
    joinedAt: "2026-12-26",
    status: "active",
  },
  {
    id: "mem_1042",
    name: "Devon Brooks",
    email: "devon.brooks@example.com",
    plan: "Strength & Conditioning",
    joinedAt: "2026-12-26",
    status: "active",
  },
  {
    id: "mem_1043",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    plan: "All-Access Pro",
    joinedAt: "2026-12-25",
    status: "pending",
  },
  {
    id: "mem_1044",
    name: "Lucas Meyer",
    email: "lucas.meyer@example.com",
    plan: "Off-Peak Standard",
    joinedAt: "2026-12-24",
    status: "active",
  },
  {
    id: "mem_1045",
    name: "Hannah Kim",
    email: "hannah.kim@example.com",
    plan: "Personal Training+",
    joinedAt: "2026-12-23",
    status: "pending",
  },
];

export const MOCK_RECENT_PAYMENTS: RecentPayment[] = [
  {
    id: "pay_8821",
    memberName: "Elena Rostova",
    invoiceNumber: "INV-2026-0891",
    amount: 129,
    method: "Card",
    paidAt: "2026-12-26",
    status: "paid",
  },
  {
    id: "pay_8822",
    memberName: "Jordan Mercer",
    invoiceNumber: "INV-2026-0890",
    amount: 240,
    method: "ACH",
    paidAt: "2026-12-26",
    status: "paid",
  },
  {
    id: "pay_8823",
    memberName: "Caleb Thornton",
    invoiceNumber: "INV-2026-0889",
    amount: 89,
    method: "Card",
    paidAt: "2026-12-25",
    status: "overdue",
  },
  {
    id: "pay_8824",
    memberName: "Sofia Alvarez",
    invoiceNumber: "INV-2026-0888",
    amount: 129,
    method: "Card",
    paidAt: "2026-12-25",
    status: "paid",
  },
  {
    id: "pay_8825",
    memberName: "Noah Takahashi",
    invoiceNumber: "INV-2026-0887",
    amount: 175,
    method: "Cash",
    paidAt: "2026-12-24",
    status: "pending",
  },
];

export const MOCK_EXPIRING_MEMBERSHIPS: ExpiringMembership[] = [
  {
    id: "exp_301",
    memberName: "Amara Okafor",
    plan: "All-Access Pro",
    expiresAt: "2026-12-29",
    daysRemaining: 2,
    autoRenew: false,
    status: "expiring",
  },
  {
    id: "exp_302",
    memberName: "Liam Gallagher",
    plan: "Strength & Conditioning",
    expiresAt: "2026-12-30",
    daysRemaining: 3,
    autoRenew: true,
    status: "expiring",
  },
  {
    id: "exp_303",
    memberName: "Chloe Bennett",
    plan: "Off-Peak Standard",
    expiresAt: "2026-12-25",
    daysRemaining: -2,
    autoRenew: false,
    status: "overdue",
  },
  {
    id: "exp_304",
    memberName: "Ethan Morales",
    plan: "Personal Training+",
    expiresAt: "2027-01-02",
    daysRemaining: 6,
    autoRenew: false,
    status: "expiring",
  },
];

export const MOCK_RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: "act_01",
    title: "New member onboarding completed",
    detail: "Elena Rostova activated All-Access Pro membership.",
    timestamp: "2026-12-26T19:40:00Z",
    category: "member",
  },
  {
    id: "act_02",
    title: "Equipment ticket flagged urgent",
    detail: "Treadmill #04 belt tension sensor reported fault.",
    timestamp: "2026-12-26T18:15:00Z",
    category: "maintenance",
  },
  {
    id: "act_03",
    title: "ACH batch settled",
    detail: "14 recurring membership invoices cleared ($1,980 total).",
    timestamp: "2026-12-26T16:30:00Z",
    category: "payment",
  },
  {
    id: "act_04",
    title: "Trainer shift updated",
    detail: "Coach Maya Lin assigned to 6:00 PM HIIT Studio B.",
    timestamp: "2026-12-26T14:05:00Z",
    category: "staff",
  },
];
