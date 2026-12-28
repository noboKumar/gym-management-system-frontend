import { Clock, ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { gymConfig } from "@/features/public-website/config/gym-config";

export function LocationSection() {
  return (
    <section
      id="location"
      className="border-t border-zinc-800 bg-zinc-900/40 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Location Info */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
                Club Location
              </p>
              <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-tight uppercase">
                FIND YOUR TRAINING HOME.
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                Visit us and experience the difference.
              </p>
            </div>

            <dl className="space-y-4 border-y border-zinc-800 py-6 text-sm">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Address</dt>
                  <dd className="mt-0.5 text-xs text-zinc-400">
                    {gymConfig.location.address}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Phone</dt>
                  <dd className="mt-0.5 text-xs text-zinc-400">
                    {gymConfig.phone}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Opening Hours</dt>
                  <dd className="mt-0.5 space-y-0.5 text-xs text-zinc-400">
                    <p>Mon – Fri: {gymConfig.hours.weekdays}</p>
                    <p>Saturday: {gymConfig.hours.saturday}</p>
                    <p>Sunday: {gymConfig.hours.sunday}</p>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-orange-500 px-6 font-semibold tracking-wide text-zinc-950 uppercase hover:bg-orange-400"
              >
                <a
                  href={gymConfig.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  Get Directions
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Button>
            </div>

            {gymConfig.location.isDemoCoordinates ? (
              <p className="text-[11px] text-zinc-500">
                Map displays configurable demonstration coordinates (
                {gymConfig.location.latitude}, {gymConfig.location.longitude}).
                Update{" "}
                <code className="font-mono text-zinc-400">
                  src/features/public-website/config/gym-config.ts
                </code>{" "}
                for your club location.
              </p>
            ) : null}
          </div>

          {/* Responsive Google Maps Embed */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
              <iframe
                title={`${gymConfig.name} Google Maps location`}
                src={gymConfig.location.embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0 grayscale contrast-125 invert-[0.9] hue-rotate-180"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
