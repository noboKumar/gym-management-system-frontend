import type { AttendanceSession } from "@/types/attendance";

/**
 * Realistic Bangladesh attendance sessions (timestamps in ISO UTC, displayed in Asia/Dhaka +06:00).
 * Active INSIDE_GYM sessions derive their live elapsed time from `checkInAt`.
 * Replace with Express backend `/attendance/sessions` API calls later.
 */
export const MOCK_ATTENDANCE_SESSIONS: AttendanceSession[] = [
  {
    id: "att_101",
    memberId: "MEM-000125",
    memberName: "Nusrat Jahan",
    memberPhoto:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    memberInitials: "NJ",
    phone: "01819876543",
    packageName: "6-Month Pro + PT",
    membershipStatus: "active",
    checkInAt: "2026-12-28T10:15:00Z", // 04:15 PM Asia/Dhaka
    status: "INSIDE_GYM",
  },
  {
    id: "att_102",
    memberId: "MEM-000126",
    memberName: "Tanvir Hasan",
    memberPhoto:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    memberInitials: "TH",
    phone: "01911224455",
    packageName: "Monthly Basic",
    membershipStatus: "active",
    checkInAt: "2026-12-28T10:48:00Z", // 04:48 PM Asia/Dhaka
    status: "INSIDE_GYM",
    note: "Allowed with ৳1,000 due",
  },
  {
    id: "att_103",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    memberPhoto:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    memberInitials: "AR",
    phone: "01712345678",
    packageName: "Quarterly Standard",
    membershipStatus: "active",
    checkInAt: "2026-12-28T01:15:00Z", // 07:15 AM Asia/Dhaka
    checkOutAt: "2026-12-28T03:05:00Z", // 09:05 AM Asia/Dhaka
    durationMinutes: 110,
    status: "CHECKED_OUT",
  },
  {
    id: "att_104",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    memberPhoto:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    memberInitials: "AR",
    phone: "01712345678",
    packageName: "Quarterly Standard",
    membershipStatus: "active",
    checkInAt: "2026-12-26T12:00:00Z", // 06:00 PM Asia/Dhaka
    checkOutAt: "2026-12-26T13:20:00Z", // 07:20 PM Asia/Dhaka
    durationMinutes: 80,
    status: "CHECKED_OUT",
  },
  {
    id: "att_105",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    memberPhoto:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    memberInitials: "AR",
    phone: "01712345678",
    packageName: "Quarterly Standard",
    membershipStatus: "active",
    checkInAt: "2026-12-26T02:00:00Z", // 08:00 AM Asia/Dhaka (2nd visit same day!)
    checkOutAt: "2026-12-26T03:05:00Z", // 09:05 AM Asia/Dhaka
    durationMinutes: 65,
    status: "CHECKED_OUT",
  },
  {
    id: "att_106",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    memberPhoto:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    memberInitials: "AR",
    phone: "01712345678",
    packageName: "Quarterly Standard",
    membershipStatus: "active",
    checkInAt: "2026-12-22T01:30:00Z",
    checkOutAt: "2026-12-22T02:55:00Z",
    durationMinutes: 85,
    status: "CHECKED_OUT",
  },
  {
    id: "att_107",
    memberId: "MEM-000124",
    memberName: "Arif Rahman",
    memberPhoto:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    memberInitials: "AR",
    phone: "01712345678",
    packageName: "Quarterly Standard",
    membershipStatus: "active",
    checkInAt: "2026-12-18T11:40:00Z",
    checkOutAt: "2026-12-18T13:10:00Z",
    durationMinutes: 90,
    status: "CHECKED_OUT",
  },
  {
    id: "att_108",
    memberId: "MEM-000125",
    memberName: "Nusrat Jahan",
    memberPhoto:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    memberInitials: "NJ",
    phone: "01819876543",
    packageName: "6-Month Pro + PT",
    membershipStatus: "active",
    checkInAt: "2026-12-24T02:10:00Z",
    checkOutAt: "2026-12-24T03:25:00Z",
    durationMinutes: 75,
    status: "CHECKED_OUT",
  },
  {
    id: "att_109",
    memberId: "MEM-000118",
    memberName: "Farhan Chowdhury",
    memberPhoto:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    memberInitials: "FC",
    phone: "01677889900",
    packageName: "Monthly Basic",
    membershipStatus: "expired",
    checkInAt: "2026-12-22T13:50:00Z",
    checkOutAt: "2026-12-22T14:55:00Z",
    durationMinutes: 65,
    status: "CHECKED_OUT",
  },
];
