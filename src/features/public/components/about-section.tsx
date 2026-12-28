import Image from "next/image";
import { MOCK_GYM_STATS } from "@/mocks/testimonials";

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-t border-zinc-800 bg-zinc-950 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
                About Iron House
              </p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Built for measurable progress, not guesswork.
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              Founded by competitive strength athletes and performance coaches,
              Iron House Fitness bridges the gap between serious training
              equipment and welcoming, structured coaching.
            </p>

            <div className="grid grid-cols-1 gap-4 border-t border-zinc-800 pt-6 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Training Philosophy
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Progressive overload, sound biomechanics, and recovery-driven
                  programming tailored to every member&apos;s starting point.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Our Mission</h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Provide an uncluttered, high-accountability training club
                  where beginners and seasoned lifters thrive side by side.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-6 sm:grid-cols-4">
              {MOCK_GYM_STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-xs text-zinc-400">{stat.label}</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums text-white sm:text-2xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
            <Image
              src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=80"
              alt="Athlete training with dumbbells at Iron House Fitness"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
