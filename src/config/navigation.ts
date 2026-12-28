import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  Building2,
  Calendar,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  FileText,
  Globe,
  Info,
  LayoutDashboard,
  Mail,
  Receipt,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  Wrench,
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
      { title: "Profile Settings", href: ROUTES.user.profile, icon: UserCog },
    ],
  },
];

export const memberNavigation: NavGroup[] = [
  {
    label: "My Membership",
    items: [
      { title: "Overview", href: ROUTES.member.dashboard, icon: LayoutDashboard },
      { title: "Plan & Status", href: ROUTES.member.membership, icon: Info },
      { title: "Attendance", href: ROUTES.member.attendance, icon: ClipboardCheck },
    ],
  },
  {
    label: "Billing & Coaching",
    items: [
      { title: "Payments & Fees", href: ROUTES.member.payments, icon: CreditCard },
      { title: "My Trainer", href: ROUTES.member.trainer, icon: Dumbbell },
      { title: "Profile Settings", href: ROUTES.member.profile, icon: UserCog },
    ],
  },
];

export const trainerNavigation: NavGroup[] = [
  {
    label: "Coaching",
    items: [
      { title: "Overview", href: ROUTES.trainer.dashboard, icon: LayoutDashboard },
      { title: "Assigned Members", href: ROUTES.trainer.members, icon: Users },
      { title: "Training Schedule", href: ROUTES.trainer.schedule, icon: Calendar },
    ],
  },
  {
    label: "Earnings & Account",
    items: [
      { title: "Compensation", href: ROUTES.trainer.compensation, icon: Wallet },
      { title: "Profile Settings", href: ROUTES.trainer.profile, icon: UserCog },
    ],
  },
];

export const adminNavigation: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        href: ROUTES.admin.dashboard,
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Gym Management",
    items: [
      { title: "Members", href: ROUTES.admin.members, icon: Users },
      { title: "Attendance", href: ROUTES.admin.attendance, icon: ClipboardCheck },
      { title: "Membership Fees", href: ROUTES.admin.fees, icon: Receipt },
      { title: "Payments", href: ROUTES.admin.payments, icon: CreditCard },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Staff", href: ROUTES.admin.staff, icon: UserCheck },
      { title: "Trainers", href: ROUTES.admin.trainers, icon: Activity },
      { title: "Equipment", href: ROUTES.admin.equipment, icon: Dumbbell },
      { title: "Maintenance", href: ROUTES.admin.maintenance, icon: Wrench },
    ],
  },
  {
    label: "Finance",
    items: [
      { title: "Income", href: ROUTES.admin.income, icon: TrendingUp },
      { title: "Expenses", href: ROUTES.admin.expenses, icon: TrendingDown },
      { title: "Financial Reports", href: ROUTES.admin.reports, icon: BarChart3 },
    ],
  },
  {
    label: "Configuration",
    items: [
      { title: "Gym Settings", href: ROUTES.admin.gymSettings, icon: Building2 },
      {
        title: "Website Settings",
        href: ROUTES.admin.websiteSettings,
        icon: Globe,
      },
      { title: "Profile", href: ROUTES.admin.profile, icon: UserCog },
    ],
  },
];

export const ROLE_NAVIGATION_MAP: Record<UserRole, NavGroup[]> = {
  USER: userNavigation,
  MEMBER: memberNavigation,
  TRAINER: trainerNavigation,
  ADMIN: adminNavigation,
};

/** Backwards-compatible alias for admin navigation. */
export const dashboardNavigation = adminNavigation;
