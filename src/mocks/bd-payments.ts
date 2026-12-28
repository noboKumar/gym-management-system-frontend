import type { BDMethod, PaymentStatus } from "@/types";

export interface BDPaymentRecord {
  id: string;
  receiptNumber: string;
  memberId: string;
  memberName: string;
  phone: string;
  packageName: string;
  feeType: "Membership" | "Admission" | "Renewal" | "Advance" | "Refund";
  method: BDMethod;
  amount: number;
  remainingDueAfter: number;
  transactionRef?: string;
  senderMobile?: string;
  verificationStatus: "Verified" | "Pending Verification";
  paidAt: string;
  status: PaymentStatus;
  collectedBy: string;
}

export const MOCK_BD_PAYMENTS: BDPaymentRecord[] = [
  {
    id: "pay_bd_01",
    receiptNumber: "RCP-2026-1041",
    memberId: "MEM-000125",
    memberName: "Nusrat Jahan",
    phone: "01819876543",
    packageName: "6-Month Pro + PT",
    feeType: "Membership",
    method: "bKash",
    amount: 5500,
    remainingDueAfter: 0,
    transactionRef: "BKX9A28L41",
    senderMobile: "01819876543",
    verificationStatus: "Verified",
    paidAt: "2026-12-28",
    status: "paid",
    collectedBy: "Kamrul (Reception)",
  },
  {
    id: "pay_bd_02",
    receiptNumber: "RCP-2026-1040",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    phone: "01712345678",
    packageName: "Quarterly Standard",
    feeType: "Membership",
    method: "Cash",
    amount: 2000,
    remainingDueAfter: 1000,
    verificationStatus: "Verified",
    paidAt: "2026-12-27",
    status: "partially_paid",
    collectedBy: "Kamrul (Reception)",
  },
  {
    id: "pay_bd_03",
    receiptNumber: "RCP-2026-1039",
    memberId: "MEM-000126",
    memberName: "Tanvir Hasan",
    phone: "01911224455",
    packageName: "Monthly Basic",
    feeType: "Admission",
    method: "Nagad",
    amount: 1500,
    remainingDueAfter: 1000,
    transactionRef: "NGD7720193",
    senderMobile: "01911224455",
    verificationStatus: "Pending Verification",
    paidAt: "2026-12-26",
    status: "partially_paid",
    collectedBy: "Front Desk",
  },
  {
    id: "pay_bd_04",
    receiptNumber: "RCP-2026-1038",
    memberId: "MEM-000112",
    memberName: "Sadia Afrin",
    phone: "01552334466",
    packageName: "Quarterly Standard",
    feeType: "Renewal",
    method: "Rocket",
    amount: 3500,
    remainingDueAfter: 0,
    transactionRef: "RKT5541092",
    senderMobile: "01552334466",
    verificationStatus: "Verified",
    paidAt: "2026-12-24",
    status: "paid",
    collectedBy: "Kamrul (Reception)",
  },
];
