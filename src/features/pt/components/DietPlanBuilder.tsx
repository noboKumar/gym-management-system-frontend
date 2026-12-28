"use client";

import * as React from "react";
import { Copy, Eye, Plus, Printer, Save, Send, Trash2 } from "lucide-react";
import { FormField } from "@/components/shared/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { usePTStore } from "@/hooks/use-pt-store";
import type {
  DietMeal,
  DietPlanVersion,
  PlanLanguage,
  PTEnrollment,
} from "@/types/pt";
import { DietPlanView } from "./DietPlanView";
import { PrintableDietDocument } from "./PrintableDietDocument";

interface DietPlanBuilderProps {
  enrollment: PTEnrollment;
  trainerId: string;
  trainerName: string;
  trainerSpecialty: string;
  trainerPhoto?: string;
}

export function DietPlanBuilder({
  enrollment,
  trainerId,
  trainerName,
  trainerSpecialty,
  trainerPhoto,
}: DietPlanBuilderProps) {
  const dietPlans = usePTStore((s) => s.dietPlans);
  const saveDietPlan = usePTStore((s) => s.saveDietPlan);

  const memberPlans = React.useMemo(
    () => dietPlans.filter((p) => p.memberId === enrollment.memberId),
    [dietPlans, enrollment.memberId]
  );

  const initialPlan: DietPlanVersion = React.useMemo(() => {
    const active =
      memberPlans.find((p) => p.status === "draft") ??
      memberPlans.find((p) => p.status === "published") ??
      memberPlans[0];

    if (active) return active;

    return {
      id: `dp_draft_${enrollment.memberId}`,
      memberId: enrollment.memberId,
      trainerId,
      trainerName,
      trainerSpecialty,
      trainerPhoto,
      title: `${enrollment.memberName} — Personalized Meal Schedule`,
      version: "v1.0",
      language: "mixed",
      status: "draft",
      effectiveDate: enrollment.startDate,
      trainerNotes: "",
      memberInfo: {},
      meals: [
        {
          id: "meal_new_1",
          mealName: "Breakfast (সকালের নাস্তা)",
          recommendedTime: "সকাল ৮টা",
          preparationInstructions: "",
          items: [
            {
              id: "fi_new_1",
              foodItem: "সেদ্ধ ডিম",
              quantity: "3",
              unit: "pcs",
            },
          ],
        },
      ],
    };
  }, [enrollment, memberPlans, trainerId, trainerName, trainerPhoto, trainerSpecialty]);

  const [draft, setDraft] = React.useState<DietPlanVersion>(initialPlan);
  const [previewMode, setPreviewMode] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);

  const updateMeal = (mealId: string, updater: (m: DietMeal) => DietMeal) => {
    setDraft((prev) => ({
      ...prev,
      meals: prev.meals.map((m) => (m.id === mealId ? updater(m) : m)),
    }));
  };

  const addMeal = () => {
    setDraft((prev) => ({
      ...prev,
      meals: [
        ...prev.meals,
        {
          id: `meal_${Date.now().toString(36)}`,
          mealName: "New Meal",
          recommendedTime: "1:30 PM",
          preparationInstructions: "",
          items: [
            {
              id: `fi_${Date.now().toString(36)}`,
              foodItem: "",
              quantity: "1",
              unit: "serving",
            },
          ],
        },
      ],
    }));
  };

  const duplicateMeal = (meal: DietMeal) => {
    setDraft((prev) => ({
      ...prev,
      meals: [
        ...prev.meals,
        {
          ...meal,
          id: `meal_cp_${Date.now().toString(36)}`,
          mealName: `${meal.mealName} (Copy)`,
          items: meal.items.map((it, idx) => ({
            ...it,
            id: `fi_cp_${Date.now()}_${idx}`,
          })),
        },
      ],
    }));
  };

  const handleSave = (publish: boolean) => {
    const saved = saveDietPlan(draft, publish);
    setDraft(saved);
    setNotice(
      publish
        ? `Published ${saved.title} (${saved.version}). Member can now view and print it.`
        : `Saved draft (${saved.version}).`
    );
  };

  return (
    <>
      <div className="space-y-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-foreground">
                Custom Diet Plan Builder
              </h3>
              <Badge variant="outline" className="font-mono">
                {draft.version}
              </Badge>
              <Badge
                variant={draft.status === "published" ? "success" : "warning"}
              >
                {draft.status.toUpperCase()}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Bangla, English, or Mixed meal schedules. Only supplied nutrition
              figures are shown.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setPreviewMode((p) => !p)}
              className="gap-1.5"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {previewMode ? "Back to Editor" : "Preview as Member"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => window.print()}
              className="gap-1.5"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / PDF
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => handleSave(false)}
              className="gap-1.5"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Draft
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleSave(true)}
              className="gap-1.5"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Publish Diet Plan
            </Button>
          </div>
        </div>

        {notice ? (
          <div
            role="status"
            className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
          >
            {notice}
          </div>
        ) : null}

        {previewMode ? (
          <DietPlanView plan={draft} />
        ) : (
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Diet Plan Details &amp; Member Context</CardTitle>
                <CardDescription>
                  Record member preferences, allergies, and coaching notes.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FormField
                  id="dp-title"
                  label="Plan Title"
                  className="sm:col-span-2"
                >
                  <Input
                    id="dp-title"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, title: e.target.value }))
                    }
                  />
                </FormField>

                <FormField id="dp-lang" label="Plan Language">
                  <select
                    id="dp-lang"
                    value={draft.language}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        language: e.target.value as PlanLanguage,
                      }))
                    }
                    className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  >
                    <option value="mixed">Mixed (বাংলা + English)</option>
                    <option value="bn">বাংলা (Bangla)</option>
                    <option value="en">English</option>
                  </select>
                </FormField>

                <FormField id="dp-eff" label="Effective Date">
                  <Input
                    id="dp-eff"
                    type="date"
                    value={draft.effectiveDate}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, effectiveDate: e.target.value }))
                    }
                  />
                </FormField>

                <FormField id="dp-goal" label="Fitness Goal">
                  <Input
                    id="dp-goal"
                    value={draft.memberInfo.fitnessGoal ?? ""}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memberInfo: {
                          ...p.memberInfo,
                          fitnessGoal: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g., Fat loss & strength"
                  />
                </FormField>

                <FormField id="dp-allergy" label="Allergies / Restrictions">
                  <Input
                    id="dp-allergy"
                    value={draft.memberInfo.allergies ?? ""}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        memberInfo: {
                          ...p.memberInfo,
                          allergies: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g., Lactose intolerant"
                  />
                </FormField>

                <FormField
                  id="dp-notes"
                  label="Trainer Notes (বাংলা / English)"
                  className="sm:col-span-2"
                >
                  <Input
                    id="dp-notes"
                    value={draft.trainerNotes}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, trainerNotes: e.target.value }))
                    }
                    placeholder="e.g., পর্যাপ্ত পানি পান করুন..."
                  />
                </FormField>
              </CardContent>
            </Card>

            {/* Meal Schedule Builder */}
            <div className="space-y-4">
              {draft.meals.map((meal) => (
                <Card key={meal.id}>
                  <CardHeader className="border-b border-border pb-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                      <Input
                        value={meal.mealName}
                        onChange={(e) =>
                          updateMeal(meal.id, (m) => ({
                            ...m,
                            mealName: e.target.value,
                          }))
                        }
                        placeholder="Meal Name (e.g., Breakfast / সকালের নাস্তা)"
                        className="sm:col-span-5"
                      />
                      <Input
                        value={meal.recommendedTime}
                        onChange={(e) =>
                          updateMeal(meal.id, (m) => ({
                            ...m,
                            recommendedTime: e.target.value,
                          }))
                        }
                        placeholder="Time (e.g., সকাল ৮টা)"
                        className="sm:col-span-4"
                      />
                      <div className="flex justify-end gap-1 sm:col-span-3">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => duplicateMeal(meal)}
                          aria-label="Duplicate meal"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              meals: p.meals.filter((m) => m.id !== meal.id),
                            }))
                          }
                          aria-label="Remove meal"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3 pt-4">
                    {meal.items.map((item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
                      >
                        <Input
                          value={item.foodItem}
                          onChange={(e) =>
                            updateMeal(meal.id, (m) => ({
                              ...m,
                              items: m.items.map((it) =>
                                it.id === item.id
                                  ? { ...it, foodItem: e.target.value }
                                  : it
                              ),
                            }))
                          }
                          placeholder="খাবার / Food Item"
                          className="sm:col-span-6"
                        />
                        <Input
                          value={item.quantity}
                          onChange={(e) =>
                            updateMeal(meal.id, (m) => ({
                              ...m,
                              items: m.items.map((it) =>
                                it.id === item.id
                                  ? { ...it, quantity: e.target.value }
                                  : it
                              ),
                            }))
                          }
                          placeholder="Qty (3)"
                          className="sm:col-span-2"
                        />
                        <Input
                          value={item.unit}
                          onChange={(e) =>
                            updateMeal(meal.id, (m) => ({
                              ...m,
                              items: m.items.map((it) =>
                                it.id === item.id
                                  ? { ...it, unit: e.target.value }
                                  : it
                              ),
                            }))
                          }
                          placeholder="Unit (pcs / g)"
                          className="sm:col-span-3"
                        />
                        <div className="flex justify-end sm:col-span-1">
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() =>
                              updateMeal(meal.id, (m) => ({
                                ...m,
                                items: m.items.filter(
                                  (it) => it.id !== item.id
                                ),
                              }))
                            }
                            aria-label="Remove food item"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateMeal(meal.id, (m) => ({
                            ...m,
                            items: [
                              ...m.items,
                              {
                                id: `fi_${Date.now().toString(36)}`,
                                foodItem: "",
                                quantity: "1",
                                unit: "serving",
                              },
                            ],
                          }))
                        }
                        className="shrink-0 gap-1.5"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add Food Item
                      </Button>

                      <Input
                        value={meal.preparationInstructions}
                        onChange={(e) =>
                          updateMeal(meal.id, (m) => ({
                            ...m,
                            preparationInstructions: e.target.value,
                          }))
                        }
                        placeholder="প্রস্তুত প্রণালী / Preparation instructions..."
                        className="text-xs"
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addMeal}
                className="gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Meal Slot
              </Button>
            </div>
          </div>
        )}
      </div>

      <PrintableDietDocument plan={draft} enrollment={enrollment} />
    </>
  );
}
