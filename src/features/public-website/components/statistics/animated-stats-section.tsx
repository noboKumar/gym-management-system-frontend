import { DEMO_LANDING_STATS } from "@/features/public-website/data/stats";
import { AnimatedCounter } from "./animated-counter";

export function AnimatedStatsSection() {
  return (
    <section
      aria-label="Gym performance highlights"
      className="border-y border-zinc-800 bg-zinc-950 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-y divide-zinc-800 md:grid-cols-4 md:divide-x md:divide-y-0">
          {DEMO_LANDING_STATS.map((stat) => (
            <div key={stat.id} className="px-4 py-10 sm:px-6 sm:py-12">
              <p className="font-heading text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-none tracking-tight text-white">
                <AnimatedCounter target={stat.target} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-sm font-semibold tracking-wide text-orange-400 uppercase">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-zinc-400">{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
