export const APP_CONFIG = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  defaultCurrency: "USD",
  defaultLocale: "en-US",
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
    payments: "/member/dashboard#payments",
    attendance: "/member/dashboard#attendance",
    trainer: "/member/dashboard#trainer",
    profile: "/member/dashboard#profile",
  },
  trainer: {
    dashboard: "/trainer/dashboard",
    members: "/trainer/dashboard#members",
    schedule: "/trainer/dashboard#schedule",
    compensation: "/trainer/dashboard#compensation",
    profile: "/trainer/dashboard#profile",
  },
  admin: {
    dashboard: "/admin/dashboard",
    members: "/admin/dashboard#members",
    attendance: "/admin/dashboard#attendance",
    fees: "/admin/dashboard#fees",
    payments: "/admin/dashboard#payments",
    staff: "/admin/dashboard#staff",
    trainers: "/admin/dashboard#trainers",
    equipment: "/admin/dashboard#equipment",
    maintenance: "/admin/dashboard#maintenance",
    income: "/admin/dashboard#income",
    expenses: "/admin/dashboard#expenses",
    reports: "/admin/dashboard#reports",
    gymSettings: "/admin/dashboard#gym-settings",
    websiteSettings: "/admin/dashboard#website-settings",
    profile: "/admin/dashboard#profile",
  },
} as const;
