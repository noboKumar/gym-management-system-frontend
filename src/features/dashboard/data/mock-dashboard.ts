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
 * MOCK DATA — Bangladesh Admin Dashboard Overview
 * Uses BDT (৳) collections, expenses, dues, and Bangladeshi member records.
 * Replace with TanStack Query / API client calls when connecting to the Express backend.
 */

export const MOCK_CURRENT_USER: MockUser = {
  id: "usr_admin_01",
  name: "Tariq Mahmud",
  email: "tariq@ironhousefitness.bd",
  role: "Gym Owner & Admin",
  initials: "TM",
};

export const MOCK_DASHBOARD_STATS: DashboardStat[] = [
  {
    id: "active-members",
    label: "Active Members",
    value: "348",
    delta: "+14 this month",
    trend: "up",
    trendIntent: "positive",
    description: "out of 412 registered",
    iconKey: "userCheck",
  },
  {
    id: "todays-attendance",
    label: "Today's Attendance",
    value: "126",
    delta: "+9.5%",
    trend: "up",
    trendIntent: "positive",
    description: "QR & front-desk check-ins",
    iconKey: "clipboardCheck",
  },
  {
    id: "new-registrations",
    label: "New Registrations",
    value: "19",
    delta: "+4 this week",
    trend: "up",
    trendIntent: "positive",
    description: "walk-in & online requests",
    iconKey: "userPlus",
  },
  {
    id: "expiring-soon",
    label: "Expiring Soon (7d)",
    value: "14",
    delta: "5 today",
    trend: "neutral",
    trendIntent: "negative",
    description: "pending renewal follow-up",
    iconKey: "users",
  },
  {
    id: "todays-collections",
    label: "Today's Collections",
    value: "৳14,500",
    delta: "Cash & bKash",
    trend: "up",
    trendIntent: "positive",
    description: "from 6 member receipts",
    iconKey: "dollarSign",
  },
  {
    id: "monthly-collections",
    label: "Monthly Collections",
    value: "৳3,85,000",
    delta: "+11.2%",
    trend: "up",
    trendIntent: "positive",
    description: "total fees & admission collected",
    iconKey: "dollarSign",
  },
  {
    id: "outstanding-dues",
    label: "Outstanding Dues",
    value: "৳42,500",
    delta: "18 members",
    trend: "down",
    trendIntent: "negative",
    description: "partial & unpaid balances",
    iconKey: "alertCircle",
  },
  {
    id: "monthly-expenses",
    label: "Monthly Expenses",
    value: "৳2,53,000",
    delta: "Rent & payroll",
    trend: "neutral",
    trendIntent: "neutral",
    description: "Est. operating balance: ৳1,32,000",
    iconKey: "trendingDown",
  },
];

export const MOCK_REVENUE_SERIES: RevenueDataPoint[] = [
  { month: "Jul", revenue: 310000, expenses: 238000 },
  { month: "Aug", revenue: 328000, expenses: 241000 },
  { month: "Sep", revenue: 342000, expenses: 245000 },
  { month: "Oct", revenue: 355000, expenses: 248000 },
  { month: "Nov", revenue: 368000, expenses: 251000 },
  { month: "Dec", revenue: 385000, expenses: 253000 },
];

export const MOCK_ATTENDANCE_SERIES: AttendanceDataPoint[] = [
  { day: "Sat", checkIns: 148, capacity: 200 },
  { day: "Sun", checkIns: 132, capacity: 200 },
  { day: "Mon", checkIns: 141, capacity: 200 },
  { day: "Tue", checkIns: 126, capacity: 200 },
  { day: "Wed", checkIns: 139, capacity: 200 },
  { day: "Thu", checkIns: 118, capacity: 200 },
  { day: "Fri", checkIns: 94, capacity: 200 },
];

export const MOCK_RECENT_REGISTRATIONS: RecentMemberRegistration[] = [
  {
    id: "MEM-000129",
    name: "Rakibul Islam",
    email: "01755667788",
    plan: "Monthly Basic",
    joinedAt: "2026-12-28",
    status: "pending",
  },
  {
    id: "MEM-000126",
    name: "Tanvir Hasan",
    email: "01911224455",
    plan: "Monthly Basic",
    joinedAt: "2026-12-26",
    status: "active",
  },
  {
    id: "MEM-000125",
    name: "Nusrat Jahan",
    email: "01819876543",
    plan: "6-Month Pro + PT",
    joinedAt: "2026-12-25",
    status: "active",
  },
  {
    id: "MEM-000124",
    name: "Arif Rahman",
    email: "01712345678",
    plan: "Quarterly Standard",
    joinedAt: "2026-12-24",
    status: "active",
  },
];

export const MOCK_RECENT_PAYMENTS: RecentPayment[] = [
  {
    id: "pay_bd_01",
    memberName: "Nusrat Jahan",
    invoiceNumber: "RCP-2026-1041",
    amount: 5500,
    method: "Card",
    paidAt: "2026-12-28",
    status: "paid",
  },
  {
    id: "pay_bd_02",
    memberName: "Arif Rahman",
    invoiceNumber: "RCP-2026-1040",
    amount: 2000,
    method: "Cash",
    paidAt: "2026-12-27",
    status: "pending",
  },
  {
    id: "pay_bd_03",
    memberName: "Tanvir Hasan",
    invoiceNumber: "RCP-2026-1039",
    amount: 1500,
    method: "ACH",
    paidAt: "2026-12-26",
    status: "pending",
  },
  {
    id: "pay_bd_04",
    memberName: "Farhan Chowdhury",
    invoiceNumber: "RCP-2026-1035",
    amount: 1500,
    method: "Cash",
    paidAt: "2026-12-20",
    status: "overdue",
  },
];

export const MOCK_EXPIRING_MEMBERSHIPS: ExpiringMembership[] = [
  {
    id: "MEM-000124",
    memberName: "Arif Rahman (01712345678)",
    plan: "Quarterly Standard · Due ৳1,000",
    expiresAt: "2026-12-28",
    daysRemaining: 0,
    autoRenew: false,
    status: "expiring",
  },
  {
    id: "MEM-000125",
    memberName: "Nusrat Jahan (01819876543)",
    plan: "6-Month Pro + PT",
    expiresAt: "2026-12-30",
    daysRemaining: 2,
    autoRenew: false,
    status: "expiring",
  },
  {
    id: "MEM-000118",
    memberName: "Farhan Chowdhury (01677889900)",
    plan: "Monthly Basic · Grace 2d",
    expiresAt: "2026-12-20",
    daysRemaining: -8,
    autoRenew: false,
    status: "overdue",
  },
];

export const MOCK_RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: "act_01",
    title: "bKash collection verified",
    detail: "Nusrat Jahan paid ৳5,500 (TrxID: BKX9A28L41).",
    timestamp: "2026-12-28T09:15:00Z",
    category: "payment",
  },
  {
    id: "act_02",
    title: "Partial payment collected",
    detail: "Arif Rahman paid ৳2,000 Cash; ৳1,000 due remaining.",
    timestamp: "2026-12-27T18:30:00Z",
    category: "payment",
  },
  {
    id: "act_03",
    title: "Walk-in member registered",
    detail: "Rakibul Islam (01755667788) added as Pending payment.",
    timestamp: "2026-12-28T08:10:00Z",
    category: "member",
  },
  {
    id: "act_04",
    title: "DESCO electricity bill logged",
    detail: "৳28,500 paid via bKash by Kamrul (Reception).",
    timestamp: "2026-12-26T14:20:00Z",
    category: "maintenance",
  },
];
