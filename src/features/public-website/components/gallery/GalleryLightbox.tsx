"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/features/public-website/types/gallery";

interface GalleryLightboxProps {
  images: GalleryImage[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

const SWIPE_THRESHOLD_PX = 48;

export function GalleryLightbox({
  images,
  activeIndex,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  const touchStartX = React.useRef<number | null>(null);
  const isOpen = activeIndex !== null && images[activeIndex] !== undefined;

  const total = images.length;

  const goNext = React.useCallback(() => {
    if (activeIndex === null || total === 0) return;
    onNavigate((activeIndex + 1) % total);
  }, [activeIndex, onNavigate, total]);

  const goPrev = React.useCallback(() => {
    if (activeIndex === null || total === 0) return;
    onNavigate((activeIndex - 1 + total) % total);
  }, [activeIndex, onNavigate, total]);

  React.useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight") {
        goNext();
      } else if (event.key === "ArrowLeft") {
        goPrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, goNext, goPrev]);

  if (!isOpen || activeIndex === null) return null;

  const currentImage = images[activeIndex];
  const counterLabel = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery preview: ${currentImage.title}`}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-zinc-950/95 p-4 text-white backdrop-blur-sm animate-in fade-in duration-200 sm:p-6"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top bar */}
      <div
        className="mx-auto flex w-full max-w-6xl items-center justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-mono text-xs tabular-nums text-zinc-400">
          {counterLabel}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery lightbox"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/80 text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main image stage */}
      <div
        className="relative mx-auto my-4 flex w-full max-w-6xl flex-1 items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous image"
          className="absolute left-0 z-10 hidden h-11 w-11 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950/80 text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:flex"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative h-[62vh] w-full max-w-4xl overflow-hidden rounded-xl bg-zinc-900 sm:h-[70vh]">
          <Image
            key={currentImage.id}
            src={currentImage.src}
            alt={currentImage.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-contain animate-in fade-in duration-200"
          />
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next image"
          className="absolute right-0 z-10 hidden h-11 w-11 items-center justify-center rounded-lg border border-zinc-700/80 bg-zinc-950/80 text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 sm:flex"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Caption & mobile controls */}
      <div
        className="mx-auto flex w-full max-w-4xl flex-col gap-3 border-t border-zinc-800 pt-4 sm:flex-row sm:items-end sm:justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-orange-400 uppercase">
            {currentImage.category}
          </p>
          <h3 className="mt-0.5 font-heading text-xl font-bold tracking-wide text-white uppercase">
            {currentImage.title}
          </h3>
          {currentImage.description ? (
            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
              {currentImage.description}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous image"
            className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 text-xs font-medium text-zinc-200"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
