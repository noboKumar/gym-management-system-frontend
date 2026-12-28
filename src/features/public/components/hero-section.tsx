import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative flex min-h-[88vh] items-center overflow-hidden bg-zinc-950 pt-16 text-white"
    >
      {/* Background photography */}
      <Image
        src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80"
        alt="Iron House Fitness training floor"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-40"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/40"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 text-xs font-medium tracking-wider text-orange-400 uppercase">
            {siteConfig.brandTagline} · Austin, TX
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            {siteConfig.heroHeadline}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {siteConfig.heroSubheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="bg-orange-500 px-6 font-semibold text-zinc-950 hover:bg-orange-400"
            >
              <a href="#membership">
                Join Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-zinc-700 bg-zinc-900/70 text-white hover:bg-zinc-800 hover:text-white"
            >
              <a href="#membership">Explore Membership</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
