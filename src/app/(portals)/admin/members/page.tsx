"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, UserPlus, X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useLanguage } from "@/components/providers/language-provider";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import type { StatusVariant } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { membersApi, type MemberDto } from "@/features/members/members.api";
import {
  memberKeys,
  useApproveMemberMutation,
  useMembershipPlansQuery,
  useMembersQuery,
  useRejectMemberMutation,
} from "@/features/members/members.queries";
import { paymentsApi } from "@/features/payments/payments.api";
import {
  formatBDT,
  formatDate,
  isValidBDPhone,
  normalizeBDPhone,
} from "@/lib/utils";

const registerMemberSchema = z.object({
  name: z.string().trim().min(2, "Member name is required."),
  phone: z
    .string()
    .trim()
    .refine(isValidBDPhone, "Enter a valid BD mobile (01XXXXXXXXX or +8801XXXXXXXXX)."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email or leave blank.")
    .optional()
    .or(z.literal("")),
  gender: z.enum(["Male", "Female", "Other"]),
  age: z.number().min(12, "Minimum age 12").max(90, "Invalid age"),
  emergencyContact: z
    .string()
    .trim()
    .refine(isValidBDPhone, "Enter valid emergency BD mobile."),
  address: z.string().trim().min(3, "Address is required."),
  packageId: z.string().min(1, "Select a package."),
  discount: z.number().min(0, "Cannot be negative."),
  paidNow: z.number().min(0, "Cannot be negative."),
});

type RegisterMemberValues = z.infer<typeof registerMemberSchema>;

function mapStatus(s: string | undefined): StatusVariant {
  const lower = (s ?? "pending").toLowerCase();
  if (lower === "active" || lower === "approved") return "active";
  if (lower === "expired" || lower === "rejected") return "expired";
  if (lower === "frozen") return "frozen";
  return "pending";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminMembersPage() {
  const { locale } = useLanguage();
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [showForm, setShowForm] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const { data: membersRes, isLoading } = useMembersQuery({
    page: 1,
    limit: 50,
    search: search.trim() || undefined,
  });
  const { data: plans } = useMembershipPlansQuery();
  const approveMutation = useApproveMemberMutation();
  const rejectMutation = useRejectMemberMutation();

  const members = membersRes?.data ?? [];

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<RegisterMemberValues>({
    resolver: zodResolver(registerMemberSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      gender: "Male",
      age: 25,
      emergencyContact: "",
      address: "",
      packageId: "",
      discount: 0,
      paidNow: 0,
    },
  });

  React.useEffect(() => {
    if (plans && plans.length > 0) {
      setValue("packageId", plans[0].id);
    }
  }, [plans, setValue]);

  const selectedPackageId = useWatch({ control, name: "packageId" });
  const discount = useWatch({ control, name: "discount" }) || 0;
  const paidNow = useWatch({ control, name: "paidNow" }) || 0;

  const selectedPackage =
    (plans ?? []).find((p) => p.id === selectedPackageId) ?? plans?.[0];

  const packagePrice = Number(selectedPackage?.priceBdt ?? 0);
  const admissionFee = Number(selectedPackage?.registrationFeeBdt ?? 0);
  const netPayable = Math.max(0, packagePrice + admissionFee - discount);
  const computedDue = Math.max(0, netPayable - paidNow);

  const onSubmit = async (values: RegisterMemberValues) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await membersApi.create({
        fullName: values.name,
        phone: normalizeBDPhone(values.phone),
        email: values.email || undefined,
        gender: values.gender,
        address: values.address,
        emergencyContactPhone: normalizeBDPhone(values.emergencyContact),
        autoApprove: true,
      });

      if (values.packageId) {
        const membership = await membersApi.createMembership({
          memberId: created.id,
          planId: values.packageId,
          discountBdt: values.discount,
          includeRegistrationFee: true,
        });

        if (values.paidNow > 0) {
          await paymentsApi.create({
            memberId: created.id,
            membershipId: membership.id,
            purpose: "MEMBERSHIP",
            method: "CASH",
            amountBdt: values.paidNow,
            verifyImmediately: true,
          });
        }
      }

      await queryClient.invalidateQueries({ queryKey: memberKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["payments"] });
      setShowForm(false);
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to register member."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: DataTableColumn<MemberDto>[] = [
    {
      id: "member",
      header: locale === "bn" ? "সদস্য" : "Member",
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {getInitials(row.fullName)}
          </span>
          <div>
            <p className="text-xs font-semibold text-foreground">{row.fullName}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.memberCode} · {row.phone}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "joined",
      header: locale === "bn" ? "যোগদানের তারিখ" : "Joined",
      cell: (row) => (
        <div>
          <p className="text-xs font-medium text-foreground">
            {formatDate(row.createdAt, locale)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {row.email ?? row.address ?? "—"}
          </p>
        </div>
      ),
    },
    {
      id: "approval",
      header: locale === "bn" ? "অনুমোদন" : "Approval",
      cell: (row) => (
        <StatusBadge status={mapStatus(row.approvalStatus)} locale={locale} />
      ),
    },
    {
      id: "membershipStatus",
      header: locale === "bn" ? "সদস্যপদ" : "Status",
      cell: (row) => (
        <StatusBadge status={mapStatus(row.status)} locale={locale} />
      ),
    },
    {
      id: "actions",
      header: locale === "bn" ? "অ্যাকশন" : "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) =>
        row.approvalStatus === "PENDING" ? (
          <div className="inline-flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={approveMutation.isPending}
              onClick={() => approveMutation.mutate(row.id)}
              className="h-7 gap-1 px-2 text-[11px]"
            >
              <Check className="h-3 w-3 text-emerald-500" />
              Approve
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={rejectMutation.isPending}
              onClick={() => rejectMutation.mutate(row.id)}
              className="h-7 gap-1 px-2 text-[11px]"
            >
              <X className="h-3 w-3 text-destructive" />
              Reject
            </Button>
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "bn" ? "সদস্য ব্যবস্থাপনা" : "Members & Walk-In Registration"}
        description={
          locale === "bn"
            ? "মোবাইল নম্বর দিয়ে দ্রুত ভর্তি, প্যাকেজ ও বকেয়া হিসাব পরিচালনা করুন।"
            : "Register walk-in members with Bangladeshi mobile numbers, partial payments, and separate membership/payment states."
        }
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {showForm
              ? "Close Registration"
              : locale === "bn"
                ? "নতুন সদস্য ভর্তি"
                : "Register Walk-In Member"}
          </Button>
        }
      />

      {showForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Quick Walk-In Member Registration</CardTitle>
            <CardDescription>
              Mobile number is the primary identifier. Email is optional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submitError ? (
              <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {submitError}
              </div>
            ) : null}
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <FormField
                id="reg-name"
                label="Full Name"
                required
                error={errors.name?.message}
              >
                <Input id="reg-name" placeholder="e.g., Arif Rahman" {...register("name")} />
              </FormField>

              <FormField
                id="reg-phone"
                label="BD Mobile Number"
                required
                hint="01XXXXXXXXX or +8801XXXXXXXXX"
                error={errors.phone?.message}
              >
                <Input id="reg-phone" placeholder="01712345678" {...register("phone")} />
              </FormField>

              <FormField
                id="reg-email"
                label="Email (Optional)"
                error={errors.email?.message}
              >
                <Input
                  id="reg-email"
                  type="email"
                  placeholder="optional@example.bd"
                  {...register("email")}
                />
              </FormField>

              <FormField id="reg-gender" label="Gender" required>
                <select
                  id="reg-gender"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("gender")}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </FormField>

              <FormField
                id="reg-age"
                label="Age"
                required
                error={errors.age?.message}
              >
                <Input
                  id="reg-age"
                  type="number"
                  {...register("age", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                id="reg-emergency"
                label="Emergency Mobile"
                required
                error={errors.emergencyContact?.message}
              >
                <Input
                  id="reg-emergency"
                  placeholder="01811223344"
                  {...register("emergencyContact")}
                />
              </FormField>

              <FormField
                id="reg-address"
                label="Address"
                required
                error={errors.address?.message}
                className="sm:col-span-2"
              >
                <Input
                  id="reg-address"
                  placeholder="House / Road / Area, Dhaka"
                  {...register("address")}
                />
              </FormField>

              <FormField id="reg-package" label="Membership Package" required>
                <select
                  id="reg-package"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("packageId")}
                >
                  {(plans ?? []).map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} ({formatBDT(Number(pkg.priceBdt))} + Adm {formatBDT(Number(pkg.registrationFeeBdt))})
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="reg-discount"
                label="Discount (৳)"
                error={errors.discount?.message}
              >
                <Input
                  id="reg-discount"
                  type="number"
                  {...register("discount", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                id="reg-paid"
                label="Initial Payment Collected (৳)"
                hint={`Net payable: ${formatBDT(netPayable)} · Due: ${formatBDT(computedDue)}`}
                error={errors.paidNow?.message}
              >
                <Input
                  id="reg-paid"
                  type="number"
                  {...register("paidNow", { valueAsNumber: true })}
                />
              </FormField>

              <div className="flex items-end sm:col-span-2 lg:col-span-3">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save & Generate Member ID"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Member Directory ({members.length})</CardTitle>
            <CardDescription>
              Search by mobile number (017...), Member ID (MEM-...), or name.
            </CardDescription>
          </div>
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search mobile or MEM ID..."
            containerClassName="w-full sm:w-64"
          />
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>Loading members...</span>
            </div>
          ) : (
            <DataTable
              data={members}
              columns={columns}
              keyExtractor={(row) => row.id}
              emptyTitle="No matching members"
              emptyDescription="Try searching by another mobile number or Member ID."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
