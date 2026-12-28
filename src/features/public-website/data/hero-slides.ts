export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
  imageAlt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-strength",
    eyebrow: "Iron House Fitness · Strength & Conditioning",
    headline: "BUILD YOUR STRONGER SELF.",
    description:
      "Your journey to strength, confidence and a healthier lifestyle starts here.",
    primaryCtaLabel: "Join Now",
    primaryCtaHref: "#membership",
    secondaryCtaLabel: "Explore Membership",
    secondaryCtaHref: "#membership",
    imageUrl:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "Athletes training on calibrated barbells inside Iron House Fitness",
  },
  {
    id: "slide-purpose",
    eyebrow: "Precision Coaching & Equipment",
    headline: "TRAIN WITH PURPOSE.",
    description:
      "Expert coaching, modern equipment and a training environment built for progress.",
    primaryCtaLabel: "Meet Our Trainers",
    primaryCtaHref: "#trainers",
    secondaryCtaLabel: "View Facilities",
    secondaryCtaHref: "#facilities",
    imageUrl:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "Heavy kettlebell and functional strength training session",
  },
  {
    id: "slide-limits",
    eyebrow: "Discipline Over Shortcuts",
    headline: "PUSH BEYOND LIMITS.",
    description:
      "Challenge yourself, build discipline and discover what you are capable of.",
    primaryCtaLabel: "Start Your Trial",
    primaryCtaHref: "#membership",
    secondaryCtaLabel: "Our Philosophy",
    secondaryCtaHref: "#about",
    imageUrl:
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "Focused athlete performing dumbbell strength work",
  },
  {
    id: "slide-community",
    eyebrow: "Built Together",
    headline: "YOUR FITNESS. YOUR COMMUNITY.",
    description:
      "Join a community that motivates you to become better every day.",
    primaryCtaLabel: "Become a Member",
    primaryCtaHref: "#membership",
    secondaryCtaLabel: "Visit Our Club",
    secondaryCtaHref: "#location",
    imageUrl:
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1920&q=85",
    imageAlt: "Coach guiding a member through a training block",
  },
];
