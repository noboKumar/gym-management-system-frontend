import type { DemoAccountPreset, UserRole } from "@/types/auth";

/**
 * Frontend-only demo accounts for inspecting each role portal (Bangladesh Market).
 * Real authentication and role enforcement will be handled by the Express backend.
 */
export const DEMO_ACCOUNTS: Record<UserRole, DemoAccountPreset> = {
  USER: {
    role: "USER",
    label: "User (Prospective)",
    description: "Explore BDT packages, submit a join request, and track status.",
    email: "samiul.karim@example.bd",
    password: "demo-user-123",
    user: {
      id: "usr_demo_01",
      name: "Samiul Karim",
      email: "samiul.karim@example.bd",
      role: "USER",
      initials: "SK",
      title: "Prospective Member (01711-000111)",
    },
  },
  MEMBER: {
    role: "MEMBER",
    label: "Member",
    description: "Digital QR card, validity, dues, bKash/Nagad UI, and PT sessions.",
    email: "arif.rahman@example.bd",
    password: "demo-member-123",
    user: {
      id: "MEM-000124",
      name: "Arif Rahman",
      email: "arif.rahman@example.bd",
      role: "MEMBER",
      initials: "AR",
      title: "Quarterly Member · 01712345678",
    },
  },
  TRAINER: {
    role: "TRAINER",
    label: "Trainer",
    description: "Assigned members, PT sessions, schedule, and salary/commission pay.",
    email: "mehedi.hasan@ironhousefitness.bd",
    password: "demo-trainer-123",
    user: {
      id: "trn_demo_01",
      name: "Mehedi Hasan",
      email: "mehedi.hasan@ironhousefitness.bd",
      role: "TRAINER",
      initials: "MH",
      title: "Head Strength Coach",
    },
  },
  ADMIN: {
    role: "ADMIN",
    label: "Admin / Reception",
    description: "Walk-in registration, bKash/Cash receipts, QR desk, dues & accounts.",
    email: "tariq@ironhousefitness.bd",
    password: "demo-admin-123",
    user: {
      id: "adm_demo_01",
      name: "Tariq Mahmud",
      email: "tariq@ironhousefitness.bd",
      role: "ADMIN",
      initials: "TM",
      title: "Gym Owner & Admin",
    },
  },
};

export const DEMO_ACCOUNT_LIST: DemoAccountPreset[] = [
  DEMO_ACCOUNTS.USER,
  DEMO_ACCOUNTS.MEMBER,
  DEMO_ACCOUNTS.TRAINER,
  DEMO_ACCOUNTS.ADMIN,
];
