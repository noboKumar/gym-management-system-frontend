import { Quote } from "lucide-react";
import { MOCK_TESTIMONIALS } from "@/mocks/testimonials";

export function TestimonialsSection() {
  return (
    <section className="border-t border-zinc-800 bg-zinc-950 py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
            Member Stories
          </p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Trusted by lifters and athletes.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {MOCK_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-zinc-800 bg-zinc-900/40 p-6"
            >
              <div>
                <Quote
                  className="h-5 w-5 text-orange-400/80"
                  aria-hidden="true"
                />
                <p className="mt-4 text-sm leading-relaxed text-zinc-200">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-zinc-800 pt-4">
                <p className="text-sm font-semibold text-white">
                  {item.author}
                </p>
                <p className="text-xs text-zinc-400">
                  {item.membershipLabel} · {item.tenure}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
