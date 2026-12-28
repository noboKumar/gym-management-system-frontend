import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AboutSection() {
  return (
    <section
      id="about"
      className="bg-zinc-950 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial image composition */}
          <div className="relative lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-zinc-900">
              <Image
                src="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=85"
                alt="Athlete training with heavy dumbbells at Iron House Fitness"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4 text-xs text-zinc-400">
              <span className="font-mono uppercase tracking-wider text-zinc-300">
                Est. 2018 · Austin, TX
              </span>
              <span>18,000 sq ft Strength &amp; Conditioning Club</span>
            </div>
          </div>

          {/* Editorial copy */}
          <div className="space-y-8 lg:col-span-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
                About Iron House
              </p>
              <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[0.98] tracking-tight text-white uppercase">
                Built for measurable progress, not guesswork.
              </h2>
            </div>

            <p className="text-base leading-relaxed text-zinc-300">
              Founded by competitive strength athletes and performance coaches,
              Iron House Fitness bridges the gap between serious training
              equipment and welcoming, structured coaching. Every rack, platform,
              and recovery bay is laid out for uninterrupted focus.
            </p>

            <div className="grid grid-cols-1 gap-6 border-y border-zinc-800 py-6 sm:grid-cols-2">
              <div>
                <h3 className="font-heading text-lg font-semibold tracking-wide text-white uppercase">
                  Training Philosophy
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Progressive overload, sound biomechanics, and recovery-driven
                  programming tailored to every member&apos;s starting point.
                </p>
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold tracking-wide text-white uppercase">
                  Our Mission
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  Provide an uncluttered, high-accountability training club
                  where beginners and seasoned lifters progress side by side.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Button
                asChild
                size="lg"
                className="bg-orange-500 px-6 font-semibold tracking-wide text-zinc-950 uppercase hover:bg-orange-400"
              >
                <a href="#facilities">
                  Explore Facilities
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <a
                href="#trainers"
                className="text-sm font-semibold tracking-wide text-zinc-300 uppercase underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                Meet Our Coaches
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
