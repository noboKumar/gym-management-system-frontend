import Image from "next/image";
import { MOCK_TRAINERS } from "@/mocks/trainers";

export function TrainersSection() {
  return (
    <section
      id="trainers"
      className="border-t border-zinc-800 bg-zinc-950 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
            Coaching Staff
          </p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Coaches who lead from the floor.
          </h2>
          <p className="text-sm text-zinc-400 sm:text-base">
            Work with credentialed strength, conditioning, and mobility
            specialists.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {MOCK_TRAINERS.map((trainer) => (
            <article
              key={trainer.id}
              className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/40"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-900">
                <Image
                  src={trainer.imageUrl}
                  alt={trainer.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      {trainer.name}
                    </h3>
                    <p className="text-xs font-medium text-orange-400">
                      {trainer.specialty}
                    </p>
                  </div>
                  <span className="shrink-0 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                    {trainer.experience}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {trainer.bio}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {trainer.certifications.map((cert) => (
                    <span
                      key={cert}
                      className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-300"
                    >
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
