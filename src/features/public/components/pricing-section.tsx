import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { MOCK_MEMBERSHIP_PLANS } from "@/mocks/membership-plans";

export function PricingSection() {
  return (
    <section
      id="membership"
      className="border-t border-zinc-800 bg-zinc-900/50 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
            Membership & Pricing
          </p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent memberships.
          </h2>
          <p className="text-sm text-zinc-400 sm:text-base">
            Select a plan that fits your training cadence. No hidden initiation
            surprises.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {MOCK_MEMBERSHIP_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "flex flex-col justify-between rounded-lg border p-6",
                plan.highlighted
                  ? "border-orange-500/70 bg-zinc-950 shadow-[0_0_0_1px_rgba(249,115,22,0.25)]"
                  : "border-zinc-800 bg-zinc-950/80"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-white">
                    {plan.name}
                  </h3>
                  {plan.highlighted ? (
                    <span className="rounded bg-orange-500/15 px-2 py-0.5 text-[11px] font-semibold text-orange-400">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-xs text-zinc-400">{plan.description}</p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-bold tabular-nums text-white">
                    {formatCurrency(plan.monthlyPrice)}
                  </span>
                  <span className="text-xs text-zinc-400">/ month</span>
                </div>
                <p className="mt-1 text-xs text-zinc-500">{plan.durationLabel}</p>

                <ul className="mt-6 space-y-2.5 border-t border-zinc-800 pt-6">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs text-zinc-300"
                    >
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Button
                  asChild
                  className={cn(
                    "w-full font-semibold",
                    plan.highlighted
                      ? "bg-orange-500 text-zinc-950 hover:bg-orange-400"
                      : "bg-zinc-800 text-white hover:bg-zinc-700"
                  )}
                >
                  <Link href={ROUTES.login}>{plan.ctaLabel}</Link>
                </Button>
                <p className="mt-2 text-center text-[11px] text-zinc-500">
                  Demo onboarding via User portal · No online billing active
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
