export const APP_CONFIG = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  defaultCurrency: "BDT",
  defaultLocale: "en-BD",
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [10, 20, 50],
  },
} as const;

export const ROUTES = {
  home: "/",
  login: "/login",
  user: {
    dashboard: "/user/dashboard",
    plans: "/user/dashboard#plans",
    joinRequest: "/user/dashboard#join-request",
    contact: "/user/dashboard#contact",
    profile: "/user/dashboard#profile",
  },
  member: {
    dashboard: "/member/dashboard",
    membership: "/member/dashboard#membership",
    attendance: "/member/dashboard#attendance",
    payments: "/member/dashboard#payments",
    ptSessions: "/member/dashboard#trainer",
    classes: "/member/dashboard#classes",
    profile: "/member/dashboard#profile",
  },
  trainer: {
    dashboard: "/trainer/dashboard",
    members: "/trainer/dashboard#members",
    schedule: "/trainer/dashboard#schedule",
    ptSessions: "/trainer/dashboard#schedule",
    attendance: "/trainer/dashboard#members",
    earnings: "/trainer/dashboard#compensation",
    profile: "/trainer/dashboard#profile",
  },
  admin: {
    dashboard: "/admin/dashboard",
    members: "/admin/members",
    membershipCards: "/admin/membership-cards",
    memberships: "/admin/memberships",
    attendance: "/admin/attendance",
    payments: "/admin/payments",
    trainers: "/admin/dashboard#trainers",
    personalTraining: "/admin/dashboard#personal-training",
    classes: "/admin/dashboard#classes",
    expenses: "/admin/expenses",
    inventory: "/admin/inventory",
    reports: "/admin/reports",
    settings: "/admin/dashboard#settings",
  },
} as const;
