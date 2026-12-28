import Image from "next/image";
import { MOCK_FACILITIES } from "@/mocks/facilities";
import { cn } from "@/lib/utils";

export function FacilitiesSection() {
  return (
    <section
      id="facilities"
      className="border-t border-zinc-800 bg-zinc-900/40 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
              Facilities
            </p>
            <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[0.98] tracking-tight uppercase">
              Every zone engineered for performance.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-400">
            Six purpose-built training and recovery environments under one roof.
          </p>
        </div>

        {/* Asymmetric editorial showcase */}
        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-12">
          {MOCK_FACILITIES.map((facility, index) => {
            const isFeatured = index === 0 || index === 5;
            return (
              <article
                key={facility.id}
                className={cn(
                  "group relative overflow-hidden rounded-xl bg-zinc-950",
                  isFeatured
                    ? "md:col-span-7 aspect-[16/10]"
                    : "md:col-span-5 aspect-[16/10]"
                )}
              >
                <Image
                  src={facility.imageUrl}
                  alt={facility.imageAlt}
                  fill
                  sizes={
                    isFeatured
                      ? "(max-width: 768px) 100vw, 58vw"
                      : "(max-width: 768px) 100vw, 42vw"
                  }
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent transition-opacity duration-300 group-hover:opacity-95"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-orange-400 uppercase">
                    {facility.category}
                  </p>
                  <h3 className="mt-1 font-heading text-2xl font-bold tracking-wide text-white uppercase">
                    {facility.title}
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-300 sm:text-sm">
                    {facility.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
