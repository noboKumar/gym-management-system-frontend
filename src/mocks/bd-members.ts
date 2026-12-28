import type { MembershipStatus, PaymentStatus } from "@/types";
import type {
  CardGenerationStatus,
  MemberApprovalStatus,
} from "@/types/membership-card";

export interface BDMemberRecord {
  id: string;
  memberId: string;
  name: string;
  phone: string;
  email?: string;
  gender: "Male" | "Female" | "Other";
  age: number;
  emergencyContact: string;
  address: string;
  photoInitials: string;
  photoUrl?: string;
  joiningDate: string;
  packageName: string;
  packagePrice: number;
  admissionFee: number;
  discount: number;
  paidAmount: number;
  dueAmount: number;
  validUntil: string;
  graceDaysRemaining: number;
  lastAttendance: string;
  approvalStatus: MemberApprovalStatus;
  membershipStatus: MembershipStatus;
  paymentStatus: PaymentStatus;
  remainingPtSessions: number;
  qrCodeValue: string;
  qrToken: string;
  cardGeneratedAt?: string;
  cardStatus: CardGenerationStatus;
}

export const MOCK_BD_MEMBERS: BDMemberRecord[] = [
  {
    id: "m_01",
    memberId: "MEM-000124",
    name: "Arif Rahman",
    phone: "01712345678",
    email: "arif.rahman@example.bd",
    gender: "Male",
    age: 27,
    emergencyContact: "01811223344",
    address: "Road 7, Dhanmondi, Dhaka",
    photoInitials: "AR",
    photoUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    joiningDate: "2026-09-18",
    packageName: "Quarterly Standard",
    packagePrice: 3000,
    admissionFee: 500,
    discount: 500,
    paidAmount: 2000,
    dueAmount: 1000,
    validUntil: "2026-12-28",
    graceDaysRemaining: 0,
    lastAttendance: "2026-12-27 · 07:15 AM",
    approvalStatus: "approved",
    membershipStatus: "active",
    paymentStatus: "partially_paid",
    remainingPtSessions: 2,
    qrCodeValue: "ihf_qr_mem000124_a91f",
    qrToken: "ihf_qr_mem000124_a91f",
    cardGeneratedAt: "2026-12-20",
    cardStatus: "generated",
  },
  {
    id: "m_02",
    memberId: "MEM-000125",
    name: "Nusrat Jahan",
    phone: "01819876543",
    email: "nusrat.j@example.bd",
    gender: "Female",
    age: 25,
    emergencyContact: "01711998877",
    address: "Block C, Banani, Dhaka",
    photoInitials: "NJ",
    photoUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    joiningDate: "2026-06-30",
    packageName: "6-Month Pro + PT",
    packagePrice: 5500,
    admissionFee: 0,
    discount: 0,
    paidAmount: 5500,
    dueAmount: 0,
    validUntil: "2026-12-30",
    graceDaysRemaining: 0,
    lastAttendance: "2026-12-28 · 08:10 AM",
    approvalStatus: "approved",
    membershipStatus: "active",
    paymentStatus: "paid",
    remainingPtSessions: 4,
    qrCodeValue: "ihf_qr_mem000125_c72d",
    qrToken: "ihf_qr_mem000125_c72d",
    cardGeneratedAt: "2026-12-21",
    cardStatus: "generated",
  },
  {
    id: "m_03",
    memberId: "MEM-000126",
    name: "Tanvir Hasan",
    phone: "01911224455",
    gender: "Male",
    age: 31,
    emergencyContact: "01611223399",
    address: "Sector 11, Uttara, Dhaka",
    photoInitials: "TH",
    photoUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    joiningDate: "2026-12-03",
    packageName: "Monthly Basic",
    packagePrice: 1500,
    admissionFee: 1000,
    discount: 0,
    paidAmount: 1500,
    dueAmount: 1000,
    validUntil: "2027-01-03",
    graceDaysRemaining: 0,
    lastAttendance: "2026-12-26 · 06:40 PM",
    approvalStatus: "approved",
    membershipStatus: "active",
    paymentStatus: "partially_paid",
    remainingPtSessions: 0,
    qrCodeValue: "ihf_qr_mem000126_e48b",
    qrToken: "ihf_qr_mem000126_e48b",
    cardStatus: "not_generated",
  },
  {
    id: "m_04",
    memberId: "MEM-000118",
    name: "Farhan Chowdhury",
    phone: "01677889900",
    gender: "Male",
    age: 29,
    emergencyContact: "01715001122",
    address: "Nasirabad, Chattogram",
    photoInitials: "FC",
    photoUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    joiningDate: "2026-11-20",
    packageName: "Monthly Basic",
    packagePrice: 1500,
    admissionFee: 0,
    discount: 0,
    paidAmount: 0,
    dueAmount: 1500,
    validUntil: "2026-12-20",
    graceDaysRemaining: 2,
    lastAttendance: "2026-12-22 · 07:50 PM",
    approvalStatus: "approved",
    membershipStatus: "expired",
    paymentStatus: "overdue",
    remainingPtSessions: 0,
    qrCodeValue: "ihf_qr_mem000118_b19c",
    qrToken: "ihf_qr_mem000118_b19c",
    cardGeneratedAt: "2026-11-21",
    cardStatus: "generated",
  },
  {
    id: "m_05",
    memberId: "MEM-000112",
    name: "Sadia Afrin",
    phone: "01552334466",
    email: "sadia.afrin@example.bd",
    gender: "Female",
    age: 24,
    emergencyContact: "01815556677",
    address: "Mirpur DOHS, Dhaka",
    photoInitials: "SA",
    photoUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    joiningDate: "2026-10-01",
    packageName: "Quarterly Standard",
    packagePrice: 3000,
    admissionFee: 500,
    discount: 0,
    paidAmount: 3500,
    dueAmount: 0,
    validUntil: "2027-01-10",
    graceDaysRemaining: 0,
    lastAttendance: "2026-12-15 · 05:30 PM",
    approvalStatus: "approved",
    membershipStatus: "frozen",
    paymentStatus: "paid",
    remainingPtSessions: 1,
    qrCodeValue: "ihf_qr_mem000112_d53e",
    qrToken: "ihf_qr_mem000112_d53e",
    cardStatus: "not_generated",
  },
  {
    id: "m_06",
    memberId: "MEM-000129",
    name: "Rakibul Islam",
    phone: "01755667788",
    gender: "Male",
    age: 22,
    emergencyContact: "01912334455",
    address: "Bashundhara R/A, Dhaka",
    photoInitials: "RI",
    joiningDate: "2026-12-28",
    packageName: "Monthly Basic",
    packagePrice: 1500,
    admissionFee: 1000,
    discount: 0,
    paidAmount: 0,
    dueAmount: 2500,
    validUntil: "2027-01-28",
    graceDaysRemaining: 0,
    lastAttendance: "Never",
    approvalStatus: "pending",
    membershipStatus: "pending",
    paymentStatus: "unpaid",
    remainingPtSessions: 0,
    qrCodeValue: "ihf_qr_mem000129_f81a",
    qrToken: "ihf_qr_mem000129_f81a",
    cardStatus: "not_generated",
  },
];
