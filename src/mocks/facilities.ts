export interface GymFacility {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export const MOCK_FACILITIES: GymFacility[] = [
  {
    id: "fac_strength",
    title: "Strength Training",
    category: "12,000 sq ft Floor",
    description:
      "Competition-grade power racks, calibrated plates, Olympic lifting platforms, and custom dumbbell runs up to 150 lbs.",
    imageUrl:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Strength training racks and barbells inside Iron House Fitness",
  },
  {
    id: "fac_cardio",
    title: "Cardio Zone",
    category: "Endurance & Conditioning",
    description:
      "Woodway curve treadmills, Concept2 rowers, SkiErgs, and Assault bikes arranged for uninterrupted intervals.",
    imageUrl:
      "https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Row of treadmills and cardio machines in a dark modern gym",
  },
  {
    id: "fac_pt",
    title: "Personal Training",
    category: "Private Coaching",
    description:
      "Dedicated coaching bays equipped with force-plate diagnostics and video form analysis for 1-on-1 progression.",
    imageUrl:
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Personal trainer coaching an athlete during a strength session",
  },
  {
    id: "fac_functional",
    title: "Functional Training",
    category: "Turf & Conditioning",
    description:
      "40-yard sprint turf, competition sleds, kettlebell walls, gymnastic rigs, and plyometric lanes.",
    imageUrl:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Athlete training with heavy kettlebells on functional turf",
  },
  {
    id: "fac_lockers",
    title: "Locker Rooms",
    category: "Private Suites",
    description:
      "Architectural concrete & cedar locker suites with rain showers, towel service, and digital combination lockers.",
    imageUrl:
      "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Clean modern gym interior and amenities",
  },
  {
    id: "fac_recovery",
    title: "Recovery Area",
    category: "Contrast Therapy",
    description:
      "Finnish cedar sauna, 39°F cold plunge tubs, compression boots, and dedicated mobility decompression mats.",
    imageUrl:
      "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=1000&q=80",
    imageAlt: "Athlete stretching and recovering after a workout",
  },
];
