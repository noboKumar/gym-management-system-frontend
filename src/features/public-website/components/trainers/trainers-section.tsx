"use client";

import Image from "next/image";
import { usePublicTrainersQuery } from "@/features/public-website/services/public-api";

const FALLBACK_TRAINER_IMAGE =
  "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=900&q=80";

export function TrainersSection() {
  const { data: trainers, isLoading, isError } = usePublicTrainersQuery();

  return (
    <section
      id="trainers"
      className="border-t border-zinc-800 bg-zinc-950 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
              Coaching Staff
            </p>
            <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[0.98] tracking-tight uppercase">
              Coaches who lead from the floor.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-400">
            Credentialed strength, Olympic lifting, and conditioning specialists.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-xl bg-zinc-900"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mt-14 rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
            Unable to load coaching staff right now.
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {(trainers ?? []).map((trainer) => (
              <article key={trainer.id} className="group space-y-4">
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-zinc-900">
                  <Image
                    src={trainer.photoUrl || FALLBACK_TRAINER_IMAGE}
                    alt={trainer.fullName}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-orange-400 uppercase">
                      {trainer.specializations[0] ?? "Strength & Conditioning"}
                    </p>
                    <h3 className="mt-1 font-heading text-2xl font-bold tracking-wide text-white uppercase">
                      {trainer.fullName}
                    </h3>
                  </div>
                </div>

                {trainer.bio ? (
                  <p className="text-sm leading-relaxed text-zinc-400">
                    {trainer.bio}
                  </p>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  {trainer.specializations.map((spec) => (
                    <span
                      key={spec}
                      className="rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-0.5 font-mono text-[11px] text-zinc-300"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
