import type { BDMethod, MembershipStatus, PaymentStatus, StatusVariant } from "@/types";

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
  phone: string;
  email?: string;
  planName: string;
  membershipStatus: MembershipStatus;
  paymentStatus: PaymentStatus;
  memberSince: string;
  expiryDate: string;
  packagePrice: number;
  paidAmount: number;
  outstandingBalance: number;
  remainingPtSessions: number;
  qrCodeValue: string;
  assignedTrainer: {
    name: string;
    specialty: string;
    nextSession: string;
    phone: string;
  };
}

export interface MemberPaymentRecord {
  id: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  method: BDMethod;
  transactionRef?: string;
  paidAt: string;
  status: PaymentStatus;
}

export const MOCK_USER_JOIN_REQUESTS: JoinRequestItem[] = [
  {
    id: "REQ-204",
    planName: "Quarterly Standard",
    preferredStartDate: "2027-01-04",
    goal: "Strength & conditioning 4x/week",
    submittedAt: "2026-12-26",
    status: "pending",
    notes: "Front desk will call 01711-000111 to confirm walk-in orientation.",
  },
];

export const MOCK_MEMBER_PORTAL: MemberPortalOverview = {
  memberId: "MEM-000124",
  name: "Arif Rahman",
  phone: "01712345678",
  email: "arif.rahman@example.bd",
  planName: "Quarterly Standard",
  membershipStatus: "active",
  paymentStatus: "partially_paid",
  memberSince: "2026-09-18",
  expiryDate: "2026-12-28",
  packagePrice: 3000,
  paidAmount: 2000,
  outstandingBalance: 1000,
  remainingPtSessions: 2,
  qrCodeValue: "IHF:MEM-000124",
  assignedTrainer: {
    name: "Mehedi Hasan",
    specialty: "Strength & Body Recomposition",
    nextSession: "Tue, Dec 29 · 6:30 PM",
    phone: "01715-223344",
  },
};

export const MOCK_MEMBER_PAYMENTS: MemberPaymentRecord[] = [
  {
    id: "mp_01",
    invoiceNumber: "RCP-2026-1040",
    description: "Quarterly Standard (Partial Payment)",
    amount: 2000,
    method: "Cash",
    paidAt: "2026-12-27",
    status: "partially_paid",
  },
  {
    id: "mp_02",
    invoiceNumber: "RCP-2026-0812",
    description: "Monthly Basic Renewal (Nov)",
    amount: 1500,
    method: "bKash",
    transactionRef: "BKX8819024",
    paidAt: "2026-11-18",
    status: "paid",
  },
  {
    id: "mp_03",
    invoiceNumber: "RCP-2026-0610",
    description: "Admission + First Month Fee",
    amount: 2500,
    method: "Nagad",
    transactionRef: "NGD4410291",
    paidAt: "2026-09-18",
    status: "paid",
  },
];
