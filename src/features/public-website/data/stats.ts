export interface GymStatItem {
  id: string;
  target: number;
  suffix: string;
  label: string;
  detail: string;
}

/**
 * Demonstration statistics for the public landing page.
 * Replace with verified backend metrics when connected to the Express API.
 */
export const DEMO_LANDING_STATS: GymStatItem[] = [
  {
    id: "stat-members",
    target: 1200,
    suffix: "+",
    label: "Active Members",
    detail: "Training consistently each week",
  },
  {
    id: "stat-trainers",
    target: 15,
    suffix: "+",
    label: "Expert Trainers",
    detail: "CSCS & specialty certified coaches",
  },
  {
    id: "stat-programs",
    target: 25,
    suffix: "+",
    label: "Training Programs",
    detail: "Strength, hypertrophy & conditioning",
  },
  {
    id: "stat-years",
    target: 8,
    suffix: "+",
    label: "Years of Experience",
    detail: "Serving dedicated local athletes",
  },
];
