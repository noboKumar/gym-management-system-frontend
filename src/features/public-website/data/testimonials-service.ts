import { MOCK_TESTIMONIALS, type MemberReview } from "@/mocks/testimonials";

/**
 * Data adapter for member reviews.
 * Swap this implementation with `apiClient.get<MemberReview[]>("/public/reviews")`
 * when the Express backend endpoint is ready.
 */
export function getPublicMemberReviews(): MemberReview[] {
  return MOCK_TESTIMONIALS;
}
