"use client";

import { GALLERY_FILTERS } from "@/features/public-website/data/gallery-data";
import type { GalleryFilterValue } from "@/features/public-website/types/gallery";
import { cn } from "@/lib/utils";

interface GalleryFiltersProps {
  activeFilter: GalleryFilterValue;
  onChange: (filter: GalleryFilterValue) => void;
}

export function GalleryFilters({
  activeFilter,
  onChange,
}: GalleryFiltersProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter gallery by category"
      className="flex flex-wrap items-center gap-2"
    >
      {GALLERY_FILTERS.map((filter) => {
        const isActive = activeFilter === filter.value;
        return (
          <button
            key={filter.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(filter.value)}
            className={cn(
              "rounded-lg border px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
              isActive
                ? "border-orange-500 bg-orange-500 text-zinc-950"
                : "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-600 hover:text-white"
            )}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
