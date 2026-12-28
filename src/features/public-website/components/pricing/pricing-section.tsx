"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePublicPlansQuery } from "@/features/public-website/services/public-api";
import { ROUTES } from "@/lib/constants";
import { cn, formatCurrency } from "@/lib/utils";

export function PricingSection() {
  const { data: plans, isLoading, isError } = usePublicPlansQuery();

  return (
    <section
      id="membership"
      className="border-t border-zinc-800 bg-zinc-900/40 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
              Membership &amp; Pricing
            </p>
            <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[0.98] tracking-tight uppercase">
              Simple, transparent memberships.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-400">
            Select a tier that matches your training cadence. Transparent BDT
            pricing with no hidden fees.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-xl border border-zinc-800 bg-zinc-950/70 p-8"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mt-14 rounded-xl border border-zinc-800 bg-zinc-950/70 p-8 text-center text-sm text-zinc-400">
            Unable to load membership plans right now. Please try again later.
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {(plans ?? []).map((plan) => (
              <div
                key={plan.id}
                className={cn(
                  "flex flex-col justify-between rounded-xl border p-8 transition-colors",
                  plan.isPopular
                    ? "border-orange-500 bg-zinc-950"
                    : "border-zinc-800 bg-zinc-950/70 hover:border-zinc-700"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-2xl font-bold tracking-wide text-white uppercase">
                      {plan.name}
                    </h3>
                    {plan.isPopular ? (
                      <span className="rounded-md bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-zinc-950 uppercase">
                        Recommended
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 text-sm text-zinc-400">
                    {plan.description ?? `${plan.durationDays}-day gym access package`}
                  </p>

                  <div className="mt-8 flex items-baseline gap-2 border-b border-zinc-800 pb-6">
                    <span className="font-heading text-5xl font-bold tabular-nums text-white">
                      {formatCurrency(Number(plan.priceBdt))}
                    </span>
                    <span className="text-xs tracking-wider text-zinc-400 uppercase">
                      / {plan.durationDays} days
                    </span>
                  </div>
                  <p className="mt-3 text-xs text-zinc-500">
                    Registration fee: {formatCurrency(Number(plan.registrationFeeBdt))}
                  </p>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-sm text-zinc-300"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-10">
                  <Button
                    asChild
                    size="lg"
                    className={cn(
                      "w-full font-semibold tracking-wide uppercase",
                      plan.isPopular
                        ? "bg-orange-500 text-zinc-950 hover:bg-orange-400"
                        : "bg-zinc-800 text-white hover:bg-zinc-700"
                    )}
                  >
                    <Link href={ROUTES.login}>
                      Join {plan.name}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
