export type PackageDurationType =
  | "daily"
  | "weekly"
  | "monthly"
  | "quarterly"
  | "half_yearly"
  | "yearly"
  | "custom";

export interface MembershipPlan {
  id: string;
  name: string;
  nameBn: string;
  slug: "basic" | "standard" | "premium";
  durationType: PackageDurationType;
  durationDays: number;
  monthlyPrice: number;
  admissionFee: number;
  durationLabel: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
}

export const MOCK_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "plan_monthly",
    name: "Monthly Basic",
    nameBn: "মাসিক বেসিক",
    slug: "basic",
    durationType: "monthly",
    durationDays: 30,
    monthlyPrice: 1500,
    admissionFee: 1000,
    durationLabel: "30 Days · ৳1,000 one-time admission",
    description:
      "Essential strength & cardio floor access for neighborhood lifters.",
    features: [
      "Full strength & cardio floor access",
      "Open 6:00 AM – 11:00 PM daily",
      "Locker & changing room access",
      "Initial equipment orientation",
    ],
    ctaLabel: "Request Monthly Plan",
  },
  {
    id: "plan_quarterly",
    name: "Quarterly Standard",
    nameBn: "ত্রৈমাসিক স্ট্যান্ডার্ড",
    slug: "standard",
    durationType: "quarterly",
    durationDays: 90,
    monthlyPrice: 3000,
    admissionFee: 500,
    durationLabel: "90 Days · Best value for consistent training",
    description:
      "Three-month commitment with group conditioning and steam/recovery access.",
    features: [
      "Unlimited 90-day gym floor access",
      "Group HIIT & functional conditioning",
      "3-day grace period on renewals",
      "Quarterly body composition check",
    ],
    highlighted: true,
    ctaLabel: "Request Quarterly Plan",
  },
  {
    id: "plan_half_yearly",
    name: "6-Month Pro + PT",
    nameBn: "৬ মাসের প্রো + পিটি",
    slug: "premium",
    durationType: "half_yearly",
    durationDays: 180,
    monthlyPrice: 5500,
    admissionFee: 0,
    durationLabel: "180 Days · Zero admission fee",
    description:
      "Guided coaching, freeze flexibility, and priority trainer scheduling.",
    features: [
      "Everything in Quarterly Standard",
      "4x personal training sessions included",
      "Up to 15 days membership freeze",
      "Zero admission fee on joining",
    ],
    ctaLabel: "Request 6-Month Pro",
  },
];

export const ALL_LOCAL_PACKAGES: Array<{
  id: string;
  name: string;
  durationType: PackageDurationType;
  durationDays: number;
  price: number;
  admissionFee: number;
}> = [
  {
    id: "pkg_daily",
    name: "Daily Pass",
    durationType: "daily",
    durationDays: 1,
    price: 250,
    admissionFee: 0,
  },
  {
    id: "pkg_weekly",
    name: "Weekly Pass",
    durationType: "weekly",
    durationDays: 7,
    price: 700,
    admissionFee: 0,
  },
  {
    id: "pkg_monthly",
    name: "Monthly Basic",
    durationType: "monthly",
    durationDays: 30,
    price: 1500,
    admissionFee: 1000,
  },
  {
    id: "pkg_quarterly",
    name: "Quarterly Standard",
    durationType: "quarterly",
    durationDays: 90,
    price: 3000,
    admissionFee: 500,
  },
  {
    id: "pkg_half_yearly",
    name: "6-Month Pro",
    durationType: "half_yearly",
    durationDays: 180,
    price: 5500,
    admissionFee: 0,
  },
  {
    id: "pkg_yearly",
    name: "Yearly Annual",
    durationType: "yearly",
    durationDays: 365,
    price: 10000,
    admissionFee: 0,
  },
];
