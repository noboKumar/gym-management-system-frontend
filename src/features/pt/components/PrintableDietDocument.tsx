"use client";

import { Dumbbell } from "lucide-react";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/utils";
import type { DietPlanVersion, PTEnrollment } from "@/types/pt";

interface PrintableDietDocumentProps {
  plan: DietPlanVersion;
  enrollment: PTEnrollment;
}

/**
 * Branded A4 print-only Diet Plan document.
 */
export function PrintableDietDocument({
  plan,
  enrollment,
}: PrintableDietDocumentProps) {
  return (
    <div className="print-cards-sheet hidden bg-white text-zinc-900 print:block">
      <div className="space-y-5 p-2 text-xs leading-relaxed">
        {/* Document Header */}
        <header className="flex items-start justify-between border-b-2 border-zinc-900 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-zinc-950 text-white">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-heading text-lg font-bold tracking-wider uppercase">
                {siteConfig.brandName}
              </h1>
              <p className="text-[11px] text-zinc-600">
                {siteConfig.contact.address}, {siteConfig.contact.cityStateZip} ·{" "}
                {siteConfig.contact.phone}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="font-mono text-[10px] font-semibold tracking-widest text-orange-600 uppercase">
              PERSONAL DIET PLAN · ব্যক্তিগত ডায়েট প্ল্যান
            </p>
            <p className="mt-0.5 text-sm font-bold text-zinc-950">
              {plan.title} ({plan.version})
            </p>
            <p className="text-[11px] text-zinc-600">
              Effective: {formatDate(plan.effectiveDate)}
              {plan.nextReviewDate
                ? ` · Review: ${formatDate(plan.nextReviewDate)}`
                : ""}
            </p>
          </div>
        </header>

        {/* Member & Trainer Identity Grid */}
        <section className="grid grid-cols-2 gap-4 rounded-lg border border-zinc-300 bg-zinc-50 p-3.5">
          <div className="flex items-center gap-3">
            {enrollment.memberPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={enrollment.memberPhoto}
                alt={enrollment.memberName}
                className="h-11 w-11 rounded-full border border-zinc-300 object-cover grayscale"
              />
            ) : null}
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                Member
              </p>
              <p className="text-sm font-bold text-zinc-950">
                {enrollment.memberName}
              </p>
              <p className="font-mono text-[11px] text-zinc-600">
                {enrollment.memberId} · {enrollment.packageName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-l border-zinc-300 pl-4">
            {plan.trainerPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={plan.trainerPhoto}
                alt={plan.trainerName}
                className="h-11 w-11 rounded-full border border-zinc-300 object-cover grayscale"
              />
            ) : null}
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                Assigned Coach
              </p>
              <p className="text-sm font-bold text-zinc-950">
                {plan.trainerName}
              </p>
              <p className="text-[11px] text-zinc-600">
                {plan.trainerSpecialty}
              </p>
            </div>
          </div>
        </section>

        {plan.trainerNotes ? (
          <div className="rounded border-l-4 border-orange-500 bg-zinc-50 px-3.5 py-2 text-xs text-zinc-800">
            <strong>Coach Notes:</strong> {plan.trainerNotes}
          </div>
        ) : null}

        {/* Daily Meal Schedule */}
        <div className="space-y-3">
          {plan.meals.map((meal) => (
            <section
              key={meal.id}
              className="break-inside-avoid rounded border border-zinc-300"
            >
              <div className="flex items-center justify-between border-b border-zinc-300 bg-zinc-100 px-3.5 py-2">
                <span className="font-bold text-zinc-950">{meal.mealName}</span>
                <span className="font-mono text-[11px] text-zinc-700">
                  {meal.recommendedTime}
                </span>
              </div>
              <div className="space-y-1.5 px-3.5 py-2.5 text-[11px]">
                {meal.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-baseline justify-between border-b border-zinc-200 pb-1 last:border-0 last:pb-0"
                  >
                    <span className="font-medium text-zinc-900">
                      {item.foodItem}
                    </span>
                    <span className="font-mono text-zinc-700">
                      {item.quantity} {item.unit}
                      {item.calories ? ` · ${item.calories} kcal` : ""}
                    </span>
                  </div>
                ))}
                {meal.preparationInstructions ? (
                  <p className="pt-1 text-[10px] text-zinc-600">
                    <strong>Instructions:</strong>{" "}
                    {meal.preparationInstructions}
                  </p>
                ) : null}
              </div>
            </section>
          ))}
        </div>

        <footer className="flex items-center justify-between border-t border-zinc-300 pt-3 text-[10px] text-zinc-500">
          <span>
            {siteConfig.brandName} · Personal Diet Plan {plan.version}
          </span>
          <span>Prepared for {enrollment.memberName} ({enrollment.memberId})</span>
        </footer>
      </div>
    </div>
  );
}
