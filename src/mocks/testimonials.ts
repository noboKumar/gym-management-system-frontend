export interface MemberReview {
  id: string;
  memberName: string;
  avatarUrl: string;
  rating: number;
  reviewText: string;
  membershipType: string;
  date: string;
}

/**
 * Demonstration member reviews.
 * Structured for direct replacement by the Express backend reviews endpoint.
 */
export const MOCK_TESTIMONIALS: MemberReview[] = [
  {
    id: "rev_01",
    memberName: "Jordan Vance",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    rating: 5,
    reviewText:
      "Iron House is the first gym where the equipment, coaching, and atmosphere actually match serious training goals. Every platform is dialed in and there is zero wasted space.",
    membershipType: "Standard Member",
    date: "Dec 2026",
  },
  {
    id: "rev_02",
    memberName: "Elena Rostova",
    avatarUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
    rating: 5,
    reviewText:
      "Working with Coach Maya fixed my squat mechanics and added 70 lbs to my deadlift in six months without a single nagging injury. The programming structure is unmatched.",
    membershipType: "Premium Member",
    date: "Nov 2026",
  },
  {
    id: "rev_03",
    memberName: "Marcus Sterling",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    rating: 5,
    reviewText:
      "The 5 AM crew, spotless locker rooms, and sauna plus cold plunge recovery make it effortless to stay consistent before work.",
    membershipType: "Standard Member",
    date: "Nov 2026",
  },
  {
    id: "rev_04",
    memberName: "Priya Nair",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    rating: 5,
    reviewText:
      "I walked in intimidated by barbell training and left my first month feeling completely confident. Coaches actually watch your reps and care about progression.",
    membershipType: "Basic Member",
    date: "Oct 2026",
  },
];

export const MOCK_GYM_STATS = [
  { label: "Training Floor", value: "18,000 sq ft" },
  { label: "Active Members", value: "1,200+" },
  { label: "Certified Coaches", value: "15+" },
  { label: "Member Retention", value: "94%" },
] as const;
