import Image from "next/image";
import { MOCK_FACILITIES } from "@/mocks/facilities";

export function FacilitiesSection() {
  return (
    <section
      id="facilities"
      className="border-t border-zinc-800 bg-zinc-900/50 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
            Facilities
          </p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Every zone engineered for performance.
          </h2>
          <p className="text-sm text-zinc-400 sm:text-base">
            Six purpose-built training and recovery environments under one roof.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_FACILITIES.map((facility) => (
            <article
              key={facility.id}
              className="group overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 transition-colors hover:border-zinc-700"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-900">
                <Image
                  src={facility.imageUrl}
                  alt={facility.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="space-y-2 p-5">
                <p className="text-[11px] font-semibold tracking-wider text-orange-400 uppercase">
                  {facility.category}
                </p>
                <h3 className="text-base font-semibold text-white">
                  {facility.title}
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {facility.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
