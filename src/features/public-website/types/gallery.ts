export type GalleryCategory =
  | "interior"
  | "equipment"
  | "training"
  | "community";

export type GalleryFilterValue = "all" | GalleryCategory;

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  title: string;
  description?: string;
  category: GalleryCategory;
  /** Layout hint for the asymmetric editorial bento grid. */
  span?: "hero" | "tall" | "wide" | "standard";
}
