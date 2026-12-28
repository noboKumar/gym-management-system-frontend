import type { DemoAccountPreset, UserRole } from "@/types/auth";

/**
 * Development demo account presets matching backend `prisma/seed/seed.ts`.
 * Real authentication and role enforcement are always handled by Better Auth + Express.
 */
export const DEMO_ACCOUNTS: Record<UserRole, DemoAccountPreset> = {
  USER: {
    role: "USER",
    label: "User (Prospective)",
    description: "Explore BDT packages, submit a join request, and track status.",
    email: "user@ironhouse.demo",
    password: "User@12345",
    user: {
      id: "usr_demo_01",
      name: "Nadia Rahman",
      email: "user@ironhouse.demo",
      role: "USER",
      initials: "NR",
      title: "Prospective Member",
    },
  },
  MEMBER: {
    role: "MEMBER",
    label: "Member",
    description: "Digital QR card, validity, dues, bKash/Nagad, and PT sessions.",
    email: "member@ironhouse.demo",
    password: "Member@12345",
    user: {
      id: "mem_demo_01",
      name: "Rafiqul Islam",
      email: "member@ironhouse.demo",
      role: "MEMBER",
      initials: "RI",
      title: "Member",
    },
  },
  TRAINER: {
    role: "TRAINER",
    label: "Trainer",
    description: "Assigned members, PT sessions, workout & diet plans.",
    email: "trainer@ironhouse.demo",
    password: "Trainer@12345",
    user: {
      id: "trn_demo_01",
      name: "Mahmudul Hasan",
      email: "trainer@ironhouse.demo",
      role: "TRAINER",
      initials: "MH",
      title: "Coach",
    },
  },
  ADMIN: {
    role: "ADMIN",
    label: "Admin / Reception",
    description: "Walk-in registration, bKash/Cash receipts, QR desk, dues & accounts.",
    email: "admin@ironhouse.demo",
    password: "Admin@12345",
    user: {
      id: "adm_demo_01",
      name: "Tariqul Islam",
      email: "admin@ironhouse.demo",
      role: "ADMIN",
      initials: "TI",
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
