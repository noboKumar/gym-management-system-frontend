import type {
  GalleryFilterValue,
  GalleryImage,
} from "@/features/public-website/types/gallery";

export const GALLERY_FILTERS: Array<{
  value: GalleryFilterValue;
  label: string;
}> = [
  { value: "all", label: "All" },
  { value: "interior", label: "Gym Interior" },
  { value: "equipment", label: "Equipment" },
  { value: "training", label: "Training" },
  { value: "community", label: "Community" },
];

/**
 * Curated gallery showcase for Iron House Fitness.
 * Structured for future replacement with backend-managed media endpoints.
 */
export const GALLERY_IMAGES: GalleryImage[] = [
  {
    id: "gal_01",
    src: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=85",
    alt: "Main Iron House Fitness strength training floor with racks and barbells",
    title: "Main Strength Floor",
    description:
      "12,000 square feet of calibrated racks, deadlift platforms, and open sightlines.",
    category: "interior",
    span: "hero",
  },
  {
    id: "gal_02",
    src: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=85",
    alt: "Athlete preparing for a heavy barbell lift in chalked hands",
    title: "Barbell Focus",
    description:
      "Competition-spec power bars and bumper plates built for heavy progression.",
    category: "training",
    span: "tall",
  },
  {
    id: "gal_03",
    src: "https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1200&q=85",
    alt: "Modern row of commercial treadmills and conditioning machines",
    title: "Endurance & Cardio Row",
    description:
      "Low-impact slat-belt treadmills, Concept2 ergs, and air bikes.",
    category: "equipment",
    span: "standard",
  },
  {
    id: "gal_04",
    src: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=85",
    alt: "Personal trainer coaching a member on technique",
    title: "1-on-1 Coaching",
    description:
      "Hands-on biomechanical feedback during private strength sessions.",
    category: "training",
    span: "standard",
  },
  {
    id: "gal_05",
    src: "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1200&q=85",
    alt: "Dumbbell rack and free-weight hypertrophy area",
    title: "Custom Dumbbell Run",
    description:
      "Precision urethane dumbbells ranging from 5 lbs to 150 lbs.",
    category: "equipment",
    span: "wide",
  },
  {
    id: "gal_06",
    src: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1200&q=85",
    alt: "Group conditioning session in studio turf area",
    title: "Small-Group Conditioning",
    description:
      "High-energy coach-led intervals designed to push pace and accountability.",
    category: "community",
    span: "tall",
  },
  {
    id: "gal_07",
    src: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1200&q=85",
    alt: "Minimalist architectural gym interior and lighting",
    title: "Architectural Club Design",
    description:
      "Acoustic dampening, industrial steel, and focused overhead lighting.",
    category: "interior",
    span: "standard",
  },
  {
    id: "gal_08",
    src: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=85",
    alt: "Kettlebell and functional turf training zone",
    title: "Functional Turf Lane",
    description:
      "40-yard sprint track, sleds, and competition kettlebell stations.",
    category: "equipment",
    span: "standard",
  },
  {
    id: "gal_09",
    src: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1200&q=85",
    alt: "Athlete performing mobility and recovery decompression work",
    title: "Mobility & Recovery Bay",
    description:
      "Dedicated decompression space adjacent to our sauna and cold plunges.",
    category: "interior",
    span: "standard",
  },
  {
    id: "gal_10",
    src: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=1200&q=85",
    alt: "Members training together during Saturday morning community session",
    title: "Saturday Morning Crew",
    description:
      "Weekend team lift events bringing members and coaches together.",
    category: "community",
    span: "wide",
  },
];
