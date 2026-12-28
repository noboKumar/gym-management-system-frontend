"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { getPublicMemberReviews } from "@/features/public-website/data/testimonials-service";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD_PX = 48;

export function TestimonialsSection() {
  const reviews = React.useMemo(() => getPublicMemberReviews(), []);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const touchStartX = React.useRef<number | null>(null);

  const total = reviews.length;
  const activeReview = reviews[activeIndex];

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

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
    <section
      aria-label="Member reviews"
      className="border-t border-zinc-800 bg-zinc-950 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
              Member Reviews
            </p>
            <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[0.98] tracking-tight uppercase">
              Results backed by the community.
            </h2>
          </div>

          <span className="inline-flex w-fit items-center rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] font-medium text-zinc-400">
            Demo Member Reviews · Backend API Ready
          </span>
        </div>

        {/* Editorial Carousel */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="mt-14 rounded-xl border border-zinc-800 bg-zinc-900/30 p-6 sm:p-10 lg:p-14"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Quote & Member Metadata */}
            <div className="space-y-6 lg:col-span-8">
              <div className="flex items-center justify-between">
                <Quote
                  className="h-8 w-8 text-orange-500/80"
                  aria-hidden="true"
                />
                <div
                  className="flex items-center gap-1"
                  aria-label={`${activeReview.rating} out of 5 stars`}
                >
                  {Array.from({ length: activeReview.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-orange-400 text-orange-400"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>

              <blockquote
                key={activeReview.id}
                className="font-heading text-[clamp(1.5rem,3vw,2.35rem)] font-medium leading-[1.2] tracking-tight text-zinc-100 animate-in fade-in duration-300"
              >
                &ldquo;{activeReview.reviewText}&rdquo;
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
                <div className="flex items-center gap-3.5">
                  <div className="relative h-12 w-12 overflow-hidden rounded-full border border-zinc-700 bg-zinc-900">
                    <Image
                      src={activeReview.avatarUrl}
                      alt={activeReview.memberName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {activeReview.memberName}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {activeReview.membershipType} · {activeReview.date}
                    </p>
                  </div>
                </div>

                {/* Carousel Controls */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {reviews.map((review, index) => (
                      <button
                        key={review.id}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`View review by ${review.memberName}`}
                        className={cn(
                          "h-1.5 rounded-full transition-all",
                          index === activeIndex
                            ? "w-6 bg-orange-500"
                            : "w-2 bg-zinc-700 hover:bg-zinc-500"
                        )}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous review"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next review"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Portrait Preview */}
            <div className="hidden lg:col-span-4 lg:block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                <Image
                  src={activeReview.avatarUrl}
                  alt={activeReview.memberName}
                  fill
                  sizes="320px"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
