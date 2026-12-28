export interface MembershipPlan {
  id: string;
  name: string;
  slug: "basic" | "standard" | "premium";
  monthlyPrice: number;
  durationLabel: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaLabel: string;
}

export const MOCK_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "plan_basic",
    name: "Basic",
    slug: "basic",
    monthlyPrice: 59,
    durationLabel: "Monthly · No long-term lock-in",
    description:
      "Essential open-gym access for self-directed lifters and runners.",
    features: [
      "Full strength & cardio floor access",
      "Off-peak & standard hours (5 AM – 11 PM)",
      "Locker room & shower facilities",
      "Initial equipment orientation",
    ],
    ctaLabel: "Request Basic Plan",
  },
  {
    id: "plan_standard",
    name: "Standard",
    slug: "standard",
    monthlyPrice: 99,
    durationLabel: "Monthly · Most popular",
    description:
      "Complete training access with group conditioning and recovery zones.",
    features: [
      "24/7 unlimited gym floor access",
      "Unlimited group HIIT & strength classes",
      "Sauna & cold-plunge recovery zone",
      "Quarterly body composition assessment",
    ],
    highlighted: true,
    ctaLabel: "Request Standard Plan",
  },
  {
    id: "plan_premium",
    name: "Premium",
    slug: "premium",
    monthlyPrice: 179,
    durationLabel: "Monthly · Coach-guided",
    description:
      "Dedicated coaching, custom programming, and priority recovery access.",
    features: [
      "Everything in Standard membership",
      "4x monthly 1-on-1 personal training sessions",
      "Custom periodized strength & nutrition plan",
      "Dedicated locker & laundry service",
    ],
    ctaLabel: "Request Premium Plan",
  },
];
