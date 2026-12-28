"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HERO_SLIDES } from "@/features/public-website/data/hero-slides";
import { cn } from "@/lib/utils";

const AUTOPLAY_INTERVAL_MS = 6000;
const SWIPE_THRESHOLD_PX = 48;

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const slideCount = HERO_SLIDES.length;

  const goToSlide = React.useCallback(
    (index: number) => {
      setActiveIndex((index + slideCount) % slideCount);
    },
    [slideCount]
  );

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  React.useEffect(() => {
    if (isPaused) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(goNext, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, goNext]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const activeSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured Iron House Fitness highlights"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-[90vh] items-end overflow-hidden bg-zinc-950 text-white focus:outline-none sm:items-center"
    >
      {/* Background slides */}
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out",
              isActive ? "z-0 opacity-100" : "pointer-events-none -z-10 opacity-0"
            )}
          >
            <Image
              src={slide.imageUrl}
              alt={slide.imageAlt}
              fill
              priority={index === 0}
              sizes="100vw"
              className={cn(
                "object-cover object-center opacity-50",
                isActive && "animate-ken-burns"
              )}
            />
          </div>
        );
      })}

      {/* Editorial dark scrim */}
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-zinc-950 via-zinc-950/75 to-zinc-950/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-zinc-950 to-transparent"
        aria-hidden="true"
      />

      {/* Active slide content */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pb-24 pt-32 sm:px-6 sm:pb-28 lg:px-8">
        <div
          key={activeSlide.id}
          className="max-w-3xl space-y-5 animate-in fade-in slide-in-from-bottom-3 duration-500"
        >
          <p className="inline-flex items-center gap-2 border-l-2 border-orange-500 pl-3 text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
            {activeSlide.eyebrow}
          </p>

          <h1 className="font-heading text-[clamp(2.85rem,6.5vw,5.75rem)] font-bold leading-[0.95] tracking-tight text-white uppercase">
            {activeSlide.headline}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {activeSlide.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="h-11 bg-orange-500 px-7 text-sm font-semibold tracking-wide text-zinc-950 uppercase hover:bg-orange-400"
            >
              <a href={activeSlide.primaryCtaHref}>
                {activeSlide.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 border-zinc-700 bg-zinc-950/60 px-6 text-sm font-semibold tracking-wide text-white uppercase hover:bg-zinc-900 hover:text-white"
            >
              <a href={activeSlide.secondaryCtaHref}>
                {activeSlide.secondaryCtaLabel}
              </a>
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom controls bar */}
      <div className="absolute inset-x-0 bottom-6 z-20 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Pagination indicators */}
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Hero slide indicators"
        >
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Go to slide ${index + 1}: ${slide.headline}`}
                onClick={() => goToSlide(index)}
                className={cn(
                  "group flex h-6 items-center py-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500",
                  isActive ? "w-10" : "w-5"
                )}
              >
                <span
                  className={cn(
                    "block h-0.5 w-full rounded-full transition-colors",
                    isActive
                      ? "bg-orange-500"
                      : "bg-zinc-600 group-hover:bg-zinc-400"
                  )}
                />
              </button>
            );
          })}
          <span className="ml-2 font-mono text-xs tabular-nums text-zinc-400">
            0{activeIndex + 1} / 0{slideCount}
          </span>
        </div>

        {/* Previous / Next buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-950/70 text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-950/70 text-zinc-200 transition-colors hover:border-zinc-500 hover:bg-zinc-900 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
