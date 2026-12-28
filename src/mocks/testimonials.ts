export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  membershipLabel: string;
  tenure: string;
}

export const MOCK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test_01",
    quote:
      "Iron House is the first gym where the equipment, coaching, and atmosphere actually match serious training goals. Every platform is dialed in.",
    author: "Jordan Vance",
    membershipLabel: "Standard Member",
    tenure: "Member for 2 years",
  },
  {
    id: "test_02",
    quote:
      "Working with Maya took 45 lbs off my plateau and added 70 lbs to my deadlift in six months without a single nagging injury.",
    author: "Elena Rostova",
    membershipLabel: "Premium Member",
    tenure: "Member for 14 months",
  },
  {
    id: "test_03",
    quote:
      "The 5 AM crew, clean locker rooms, and cold plunge recovery make it effortless to stay consistent before work.",
    author: "Marcus Sterling",
    membershipLabel: "Standard Member",
    tenure: "Member for 18 months",
  },
];

export const MOCK_GYM_STATS = [
  { label: "Training Floor", value: "18,000 sq ft" },
  { label: "Active Members", value: "1,090+" },
  { label: "Certified Coaches", value: "16" },
  { label: "Member Retention", value: "94%" },
] as const;
