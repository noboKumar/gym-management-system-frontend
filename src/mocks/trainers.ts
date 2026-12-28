export interface TrainerProfile {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  bio: string;
  imageUrl: string;
  certifications: string[];
}

export const MOCK_TRAINERS: TrainerProfile[] = [
  {
    id: "trn_maya",
    name: "Maya Lin",
    specialty: "Powerlifting & Barbell Mechanics",
    experience: "9 Years",
    bio: "Former national-level powerlifter specializing in squat, bench, and deadlift biomechanics for lifters of all levels.",
    imageUrl:
      "https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80",
    certifications: ["CSCS", "USAPL Club Coach"],
  },
  {
    id: "trn_devon",
    name: "Devon Mercer",
    specialty: "Athletic Conditioning & Hypertrophy",
    experience: "7 Years",
    bio: "Builds structured hypertrophy and metabolic conditioning blocks designed for sustainable strength and lean mass.",
    imageUrl:
      "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80",
    certifications: ["NASM-CPT", "EXOS Performance"],
  },
  {
    id: "trn_sofia",
    name: "Sofia Alvarez",
    specialty: "Olympic Lifting & Mobility",
    experience: "8 Years",
    bio: "Combines snatch and clean-and-jerk technical coaching with joint longevity and overhead mobility protocols.",
    imageUrl:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80",
    certifications: ["USAW-L2", "FRCms"],
  },
];
