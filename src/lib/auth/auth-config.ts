import type { DemoAccountPreset, UserRole } from "@/types/auth";

/**
 * Frontend-only demo accounts for inspecting each role portal.
 * Real authentication and role enforcement will be handled by the Express backend.
 */
export const DEMO_ACCOUNTS: Record<UserRole, DemoAccountPreset> = {
  USER: {
    role: "USER",
    label: "User (Prospective)",
    description: "Explore plans, submit a join request, and track application status.",
    email: "alex.carter@example.com",
    password: "demo-user-123",
    user: {
      id: "usr_demo_01",
      name: "Alex Carter",
      email: "alex.carter@example.com",
      role: "USER",
      initials: "AC",
      title: "Prospective Member",
    },
  },
  MEMBER: {
    role: "MEMBER",
    label: "Member",
    description: "View membership status, balance, payments, attendance, and trainer.",
    email: "elena.rostova@example.com",
    password: "demo-member-123",
    user: {
      id: "mem_demo_01",
      name: "Elena Rostova",
      email: "elena.rostova@example.com",
      role: "MEMBER",
      initials: "ER",
      title: "All-Access Pro Member",
    },
  },
  TRAINER: {
    role: "TRAINER",
    label: "Trainer",
    description: "Manage assigned members, training schedule, sessions, and payouts.",
    email: "maya.lin@ironhouse.example",
    password: "demo-trainer-123",
    user: {
      id: "trn_demo_01",
      name: "Maya Lin",
      email: "maya.lin@ironhouse.example",
      role: "TRAINER",
      initials: "ML",
      title: "Head Strength Coach",
    },
  },
  ADMIN: {
    role: "ADMIN",
    label: "Admin",
    description: "Full gym operations, finances, staff, equipment, and site settings.",
    email: "marcus.vance@ironhouse.example",
    password: "demo-admin-123",
    user: {
      id: "adm_demo_01",
      name: "Marcus Vance",
      email: "marcus.vance@ironhouse.example",
      role: "ADMIN",
      initials: "MV",
      title: "Gym Administrator",
    },
  },
};

export const DEMO_ACCOUNT_LIST: DemoAccountPreset[] = [
  DEMO_ACCOUNTS.USER,
  DEMO_ACCOUNTS.MEMBER,
  DEMO_ACCOUNTS.TRAINER,
  DEMO_ACCOUNTS.ADMIN,
];
