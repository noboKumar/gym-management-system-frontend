import type { StatusVariant } from "@/types";

export interface JoinRequestItem {
  id: string;
  planName: string;
  preferredStartDate: string;
  goal: string;
  submittedAt: string;
  status: Extract<StatusVariant, "pending" | "active">;
  notes: string;
}

export interface MemberPortalOverview {
  memberId: string;
  name: string;
  email: string;
  planName: string;
  membershipStatus: Extract<StatusVariant, "active" | "expiring">;
  memberSince: string;
  expiryDate: string;
  monthlyFee: number;
  outstandingBalance: number;
  nextBillingDate: string;
  autoRenew: boolean;
  assignedTrainer: {
    name: string;
    specialty: string;
    nextSession: string;
    email: string;
  };
}

export interface MemberPaymentRecord {
  id: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  method: "Card" | "ACH";
  paidAt: string;
  status: Extract<StatusVariant, "paid" | "pending" | "overdue">;
}

export const MOCK_USER_JOIN_REQUESTS: JoinRequestItem[] = [
  {
    id: "req_204",
    planName: "Standard",
    preferredStartDate: "2027-01-04",
    goal: "Strength & conditioning 4x/week",
    submittedAt: "2026-12-26",
    status: "pending",
    notes: "Awaiting front-desk onboarding tour confirmation.",
  },
];

export const MOCK_MEMBER_PORTAL: MemberPortalOverview = {
  memberId: "IHF-1041",
  name: "Elena Rostova",
  email: "elena.rostova@example.com",
  planName: "Premium",
  membershipStatus: "active",
  memberSince: "2025-10-14",
  expiryDate: "2027-01-26",
  monthlyFee: 179,
  outstandingBalance: 0,
  nextBillingDate: "2027-01-26",
  autoRenew: true,
  assignedTrainer: {
    name: "Maya Lin",
    specialty: "Powerlifting & Barbell Mechanics",
    nextSession: "Tue, Dec 29 · 6:00 PM",
    email: "maya.lin@ironhouse.example",
  },
};

export const MOCK_MEMBER_PAYMENTS: MemberPaymentRecord[] = [
  {
    id: "mp_01",
    invoiceNumber: "INV-2026-0891",
    description: "Premium Monthly Membership (Dec)",
    amount: 179,
    method: "Card",
    paidAt: "2026-12-26",
    status: "paid",
  },
  {
    id: "mp_02",
    invoiceNumber: "INV-2026-0762",
    description: "Premium Monthly Membership (Nov)",
    amount: 179,
    method: "Card",
    paidAt: "2026-11-26",
    status: "paid",
  },
  {
    id: "mp_03",
    invoiceNumber: "INV-2026-0641",
    description: "Premium Monthly Membership (Oct)",
    amount: 179,
    method: "Card",
    paidAt: "2026-10-26",
    status: "paid",
  },
  {
    id: "mp_04",
    invoiceNumber: "INV-2026-0519",
    description: "InBody Assessment & Gear Bundle",
    amount: 45,
    method: "Card",
    paidAt: "2026-10-15",
    status: "paid",
  },
];
