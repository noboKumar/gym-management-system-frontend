"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock } from "lucide-react";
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
import { formatDate } from "@/lib/utils";
import {
  MOCK_USER_JOIN_REQUESTS,
  type JoinRequestItem,
} from "@/mocks/members";
import { MOCK_MEMBERSHIP_PLANS } from "@/mocks/membership-plans";

const joinRequestSchema = z.object({
  planName: z.string().min(1, "Select a membership plan."),
  preferredStartDate: z.string().min(1, "Select a preferred start date."),
  goal: z.string().trim().min(5, "Briefly describe your training goal."),
});

type JoinRequestFormValues = z.infer<typeof joinRequestSchema>;

export function JoinRequestSection() {
  const [requests, setRequests] = React.useState<JoinRequestItem[]>(
    MOCK_USER_JOIN_REQUESTS
  );
  const [justSubmitted, setJustSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JoinRequestFormValues>({
    resolver: zodResolver(joinRequestSchema),
    defaultValues: {
      planName: "Standard",
      preferredStartDate: "2027-01-05",
      goal: "",
    },
  });

  const onSubmit = (values: JoinRequestFormValues) => {
    const newItem: JoinRequestItem = {
      id: `req_${requests.length + 205}`,
      planName: values.planName,
      preferredStartDate: values.preferredStartDate,
      goal: values.goal,
      submittedAt: "2026-12-28",
      status: "pending",
      notes: "Demo request added locally. Backend approval will be connected later.",
    };
    setRequests((prev) => [newItem, ...prev]);
    setJustSubmitted(true);
    reset({
      planName: values.planName,
      preferredStartDate: "2027-01-05",
      goal: "",
    });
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
            Request onboarding for a membership plan (frontend demo preview — no
            real backend submission).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {justSubmitted ? (
            <div
              role="status"
              className="mb-4 flex items-center gap-2 rounded-md border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Demo join request recorded in your status list on the right.
              </span>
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
              error={errors.planName?.message}
            >
              <select
                id="join-plan"
                className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register("planName")}
              >
                {MOCK_MEMBERSHIP_PLANS.map((plan) => (
                  <option key={plan.id} value={plan.name}>
                    {plan.name} (${plan.monthlyPrice}/mo)
                  </option>
                ))}
              </select>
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

            <Button type="submit" className="w-full sm:w-auto">
              Submit Join Request (Demo)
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
          {requests.map((req) => (
            <div
              key={req.id}
              className="rounded-md border border-border bg-background/60 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {req.planName} Plan
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Goal: {req.goal}
                  </p>
                </div>
                <StatusBadge status={req.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Submitted {formatDate(req.submittedAt)}
                </span>
                <span>Target start: {formatDate(req.preferredStartDate)}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{req.notes}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}
