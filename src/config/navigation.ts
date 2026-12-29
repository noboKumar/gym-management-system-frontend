import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Calendar,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  FileText,
  IdCard,
  Info,
  LayoutDashboard,
  Mail,
  Package,
  QrCode,
  Receipt,
  Settings,
  Sparkles,
  TrendingDown,
  UserCog,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { ROUTES } from "@/lib/constants";
import type { UserRole } from "@/types/auth";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const userNavigation: NavGroup[] = [
  {
    label: "Explore",
    items: [
      { title: "Overview", href: ROUTES.user.dashboard, icon: LayoutDashboard },
      { title: "Membership Plans", href: ROUTES.user.plans, icon: Sparkles },
      { title: "Join Request", href: ROUTES.user.joinRequest, icon: FileText },
    ],
  },
  {
    label: "Support",
    items: [
      { title: "Contact Gym", href: ROUTES.user.contact, icon: Mail },
      { title: "Profile", href: ROUTES.user.profile, icon: UserCog },
    ],
  },
];

export const memberNavigation: NavGroup[] = [
  {
    label: "My Club",
    items: [
      { title: "Dashboard", href: ROUTES.member.dashboard, icon: LayoutDashboard },
      { title: "My Membership", href: ROUTES.member.membership, icon: Info },
      { title: "My ID Card", href: ROUTES.member.idCard, icon: IdCard },
      { title: "Attendance", href: ROUTES.member.attendance, icon: ClipboardCheck },
      { title: "Payments", href: ROUTES.member.payments, icon: CreditCard },
    ],
  },
  {
    label: "Training & Account",
    items: [
      {
        title: "My Personal Training",
        href: ROUTES.member.personalTraining,
        icon: Dumbbell,
      },
      { title: "Classes & Renewal", href: ROUTES.member.classes, icon: Calendar },
      { title: "Profile", href: ROUTES.member.profile, icon: UserCog },
    ],
  },
];

export const trainerNavigation: NavGroup[] = [
  {
    label: "Coaching",
    items: [
      { title: "Dashboard", href: ROUTES.trainer.dashboard, icon: LayoutDashboard },
      { title: "My PT Members", href: ROUTES.trainer.myMembers, icon: Users },
      { title: "Schedule", href: ROUTES.trainer.schedule, icon: Calendar },
    ],
  },
  {
    label: "Records & Pay",
    items: [
      { title: "Earnings", href: ROUTES.trainer.earnings, icon: Wallet },
      { title: "Profile", href: ROUTES.trainer.profile, icon: UserCog },
    ],
  },
];

export const adminNavigation: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: ROUTES.admin.dashboard, icon: LayoutDashboard },
    ],
  },
  {
    label: "Front Desk & Members",
    items: [
      {
        title: "Member Requests",
        href: ROUTES.admin.memberRequests,
        icon: UserPlus,
      },
      { title: "Members", href: ROUTES.admin.members, icon: Users },
      {
        title: "Membership Cards",
        href: ROUTES.admin.membershipCards,
        icon: IdCard,
      },
      {
        title: "Membership Fees",
        href: ROUTES.admin.membershipFees,
        icon: Receipt,
      },
      { title: "Attendance", href: ROUTES.admin.attendance, icon: QrCode },
      {
        title: "Payments & Receipts",
        href: ROUTES.admin.payments,
        icon: CreditCard,
      },
    ],
  },
  {
    label: "Coaching & Classes",
    items: [
      { title: "Trainers", href: ROUTES.admin.trainers, icon: Activity },
      {
        title: "Personal Training",
        href: ROUTES.admin.personalTraining,
        icon: Dumbbell,
      },
      { title: "Classes", href: ROUTES.admin.classes, icon: Calendar },
    ],
  },
  {
    label: "Accounts & Add-Ons",
    items: [
      { title: "Expenses", href: ROUTES.admin.expenses, icon: TrendingDown },
      { title: "Inventory", href: ROUTES.admin.inventory, icon: Package },
      { title: "Reports", href: ROUTES.admin.reports, icon: BarChart3 },
      { title: "Settings", href: ROUTES.admin.settings, icon: Settings },
    ],
  },
];

export const ROLE_NAVIGATION_MAP: Record<UserRole, NavGroup[]> = {
  USER: userNavigation,
  MEMBER: memberNavigation,
  TRAINER: trainerNavigation,
  ADMIN: adminNavigation,
};

export const dashboardNavigation = adminNavigation;
