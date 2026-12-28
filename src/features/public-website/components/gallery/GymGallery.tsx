"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GALLERY_IMAGES } from "@/features/public-website/data/gallery-data";
import type { GalleryFilterValue } from "@/features/public-website/types/gallery";
import { GalleryFilters } from "./GalleryFilters";
import { GalleryGrid } from "./GalleryGrid";
import { GalleryLightbox } from "./GalleryLightbox";

export function GymGallery() {
  const [activeFilter, setActiveFilter] =
    React.useState<GalleryFilterValue>("all");
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const filteredImages = React.useMemo(() => {
    if (activeFilter === "all") return GALLERY_IMAGES;
    return GALLERY_IMAGES.filter((img) => img.category === activeFilter);
  }, [activeFilter]);

  const handleFilterChange = (filter: GalleryFilterValue) => {
    setActiveFilter(filter);
    setLightboxIndex(null);
  };

  return (
    <section
      id="gallery"
      aria-label="Inside Iron House Fitness gallery"
      className="border-t border-zinc-800 bg-zinc-950 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header + filters */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
              OUR GALLERY
            </p>
            <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[0.98] tracking-tight uppercase">
              INSIDE IRON HOUSE
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
              Take a closer look at our training space, modern equipment and the
              community that makes every workout count.
            </p>
          </div>

          <GalleryFilters
            activeFilter={activeFilter}
            onChange={handleFilterChange}
          />
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-12">
          <GalleryGrid images={filteredImages} onSelect={setLightboxIndex} />
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-zinc-800 pt-8 sm:flex-row sm:items-center">
          <h3 className="font-heading text-2xl font-bold tracking-wide text-white uppercase sm:text-3xl">
            EXPERIENCE IT YOURSELF.
          </h3>

          <Button
            asChild
            size="lg"
            className="bg-orange-500 px-7 font-semibold tracking-wide text-zinc-950 uppercase hover:bg-orange-400"
          >
            <a href="#location">
              VISIT OUR GYM
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>

      <GalleryLightbox
        images={filteredImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
}
