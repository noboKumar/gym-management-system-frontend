"use client";

import Image from "next/image";
import { Expand } from "lucide-react";
import type { GalleryImage } from "@/features/public-website/types/gallery";
import { cn } from "@/lib/utils";

interface GalleryGridProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

function getSpanClasses(span: GalleryImage["span"]): string {
  switch (span) {
    case "hero":
      return "sm:col-span-2 lg:col-span-6 lg:row-span-2";
    case "tall":
      return "lg:col-span-3 lg:row-span-2";
    case "wide":
      return "sm:col-span-2 lg:col-span-6 lg:row-span-1";
    case "standard":
    default:
      return "lg:col-span-3 lg:row-span-1";
  }
}

export function GalleryGrid({ images, onSelect }: GalleryGridProps) {
  return (
    <div className="grid grid-flow-dense grid-cols-1 gap-3 sm:grid-cols-2 lg:auto-rows-[230px] lg:grid-cols-12">
      {images.map((image, index) => (
        <button
          key={image.id}
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`Open ${image.title} in lightbox`}
          className={cn(
            "group relative min-h-[240px] w-full overflow-hidden rounded-xl bg-zinc-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 lg:min-h-0",
            getSpanClasses(image.span)
          )}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />

          <div
            className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100"
            aria-hidden="true"
          />

          <span
            className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950/75 text-zinc-200 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
            aria-hidden="true"
          >
            <Expand className="h-3.5 w-3.5" />
          </span>

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-orange-400 uppercase">
              {image.category}
            </p>
            <h3 className="mt-0.5 font-heading text-lg font-bold tracking-wide text-white uppercase sm:text-xl">
              {image.title}
            </h3>
          </div>
        </button>
      ))}
    </div>
  );
}
