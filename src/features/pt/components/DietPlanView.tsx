"use client";

import { Clock, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { DietPlanVersion } from "@/types/pt";

export function DietPlanView({ plan }: { plan: DietPlanVersion }) {
  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-foreground">
              {plan.title}
            </h3>
            <Badge variant="outline" className="font-mono text-[11px]">
              {plan.version}
            </Badge>
            <Badge
              variant={plan.status === "published" ? "success" : "warning"}
            >
              {plan.status.toUpperCase()}
            </Badge>
            <Badge variant="secondary" className="text-[10px] uppercase">
              {plan.language === "bn"
                ? "বাংলা"
                : plan.language === "mixed"
                  ? "Bangla + English"
                  : "English"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Effective: {formatDate(plan.effectiveDate)}
            {plan.nextReviewDate
              ? ` · Next Review: ${formatDate(plan.nextReviewDate)}`
              : ""}{" "}
            · Coach: {plan.trainerName}
          </p>
        </div>

        {plan.trainerNotes ? (
          <p className="w-full border-t border-border pt-2.5 text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Trainer Notes:</strong>{" "}
            {plan.trainerNotes}
          </p>
        ) : null}
      </div>

      {/* Meal Schedule */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plan.meals.map((meal) => (
          <Card key={meal.id} className="flex flex-col justify-between">
            <CardHeader className="border-b border-border pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-500/15 text-orange-500">
                    <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <CardTitle className="text-sm">{meal.mealName}</CardTitle>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {meal.recommendedTime}
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-3 pt-4">
              <ul className="space-y-2 text-xs">
                {meal.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-1.5 last:border-0 last:pb-0"
                  >
                    <span className="font-medium text-foreground">
                      {item.foodItem}
                    </span>
                    <span className="shrink-0 font-mono text-muted-foreground">
                      {item.quantity} {item.unit}
                      {item.calories ? ` · ${item.calories} kcal` : ""}
                    </span>
                  </li>
                ))}
              </ul>

              {meal.preparationInstructions ? (
                <p className="rounded-md bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                  <strong className="text-foreground">Instructions:</strong>{" "}
                  {meal.preparationInstructions}
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
