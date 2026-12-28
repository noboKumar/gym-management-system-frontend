"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/shared/form-field";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  useJoinRequestsQuery,
  useSubmitJoinRequestMutation,
} from "@/features/members/members.queries";
import { usePublicPlansQuery } from "@/features/public-website/services/public-api";
import { formatCurrency, formatDate } from "@/lib/utils";

const joinRequestSchema = z.object({
  planId: z.string().min(1, "Select a membership plan."),
  phone: z.string().trim().min(10, "Enter a valid Bangladeshi mobile number."),
  preferredStartDate: z.string().min(1, "Select a preferred start date."),
  goal: z.string().trim().min(5, "Briefly describe your training goal."),
});

type JoinRequestFormValues = z.infer<typeof joinRequestSchema>;

function mapRequestStatus(status: string): "pending" | "active" | "cancelled" {
  const lower = status.toLowerCase();
  if (lower === "approved") return "active";
  if (lower === "rejected") return "cancelled";
  return "pending";
}

export function JoinRequestSection() {
  const { user } = useAuth();
  const { data: plans, isLoading: plansLoading } = usePublicPlansQuery();
  const { data: requests, isLoading: requestsLoading, isError: requestsError } =
    useJoinRequestsQuery(Boolean(user));
  const submitMutation = useSubmitJoinRequestMutation();
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<JoinRequestFormValues>({
    resolver: zodResolver(joinRequestSchema),
    defaultValues: {
      planId: "",
      phone: user?.phone ?? "01711000004",
      preferredStartDate: new Date().toISOString().slice(0, 10),
      goal: "",
    },
  });

  React.useEffect(() => {
    if (plans && plans.length > 0) {
      setValue("planId", plans[0].id);
    }
  }, [plans, setValue]);

  React.useEffect(() => {
    if (user?.phone) {
      setValue("phone", user.phone);
    }
  }, [user?.phone, setValue]);

  const planNameMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const p of plans ?? []) {
      map.set(p.id, p.name);
    }
    return map;
  }, [plans]);

  const onSubmit = async (values: JoinRequestFormValues) => {
    setSubmitError(null);
    try {
      await submitMutation.mutateAsync({
        fullName: user?.name ?? "Prospective Member",
        phone: values.phone,
        email: user?.email || undefined,
        planId: values.planId,
        preferredStartDate: values.preferredStartDate,
        notes: values.goal,
      });
      reset({
        planId: values.planId,
        phone: values.phone,
        preferredStartDate: values.preferredStartDate,
        goal: "",
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit join request."
      );
    }
  };

  return (
    <section
      id="join-request"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      <Card>
        <CardHeader>
          <CardTitle>Submit Membership / Join Request</CardTitle>
          <CardDescription>
            Request onboarding for a membership plan. Front desk staff will review
            and approve your application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitMutation.isSuccess ? (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-md border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Your join request has been submitted and is visible in your status
                list.
              </span>
            </div>
          ) : null}

          {submitError ? (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <FormField
              id="join-plan"
              label="Membership Plan"
              required
              error={errors.planId?.message}
            >
              <select
                id="join-plan"
                disabled={plansLoading}
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("planId")}
              >
                {(plans ?? []).map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} ({formatCurrency(Number(plan.priceBdt))} / {plan.durationDays}d)
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              id="join-phone"
              label="Mobile Number (Bangladesh)"
              required
              error={errors.phone?.message}
            >
              <Input
                id="join-phone"
                placeholder="01711000000"
                {...register("phone")}
              />
            </FormField>

            <FormField
              id="join-start-date"
              label="Preferred Start Date"
              required
              error={errors.preferredStartDate?.message}
            >
              <Input
                id="join-start-date"
                type="date"
                {...register("preferredStartDate")}
              />
            </FormField>

            <FormField
              id="join-goal"
              label="Primary Training Goal"
              required
              error={errors.goal?.message}
            >
              <Input
                id="join-goal"
                placeholder="e.g., Strength building 4 days/week"
                {...register("goal")}
              />
            </FormField>

            <Button
              type="submit"
              disabled={submitMutation.isPending || plansLoading}
              className="w-full sm:w-auto"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                "Submit Join Request"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Join Request Status</CardTitle>
          <CardDescription>
            Track your pending membership applications and onboarding steps.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {requestsLoading ? (
            <p className="text-xs text-muted-foreground">Loading your applications...</p>
          ) : requestsError ? (
            <p className="text-xs text-destructive">
              Unable to load your join requests right now.
            </p>
          ) : (requests ?? []).length === 0 ? (
            <p className="text-xs text-muted-foreground">
              You have not submitted any membership applications yet.
            </p>
          ) : (
            (requests ?? []).map((req) => (
              <div
                key={req.id}
                className="rounded-md border border-border bg-background/60 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {(req.planId && planNameMap.get(req.planId)) || "Membership"} Plan
                    </p>
                    {req.notes ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Goal: {req.notes}
                      </p>
                    ) : null}
                  </div>
                  <StatusBadge status={mapRequestStatus(req.status)} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Submitted {formatDate(req.createdAt)}
                  </span>
                  {req.preferredStartDate ? (
                    <span>Target start: {formatDate(req.preferredStartDate)}</span>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </section>
  );
}
