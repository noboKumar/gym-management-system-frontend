"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, Loader2, UserPlus, X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useLanguage } from "@/components/providers/language-provider";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type {
  ApplicationSortOrder,
  JoinRequestDto,
} from "@/features/members/members.api";
import {
  useApproveApplicationMutation,
  useMembershipApplicationsQuery,
  useMembershipPlansQuery,
  useRejectApplicationMutation,
  useWalkInRegistrationMutation,
} from "@/features/members/members.queries";
import {
  cn,
  formatBDT,
  formatDate,
  isValidBDPhone,
  normalizeBDPhone,
} from "@/lib/utils";
import type { StatusVariant } from "@/types";

const PAGE_SIZE = 10;

const walkInSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  phone: z
    .string()
    .trim()
    .refine(isValidBDPhone, "Enter a valid BD mobile (01XXXXXXXXX or +8801XXXXXXXXX)."),
  email: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  gender: z.enum(["Male", "Female", "Other"]),
  dateOfBirth: z.string().optional(),
  address: z.string().trim().optional(),
  planId: z.string().min(1, "Select a membership package."),
  startDate: z.string().min(1, "Select a start date."),
  includeRegistrationFee: z.boolean(),
  discountBdt: z.number().min(0, "Cannot be negative."),
  initialPaymentBdt: z.number().min(0, "Cannot be negative."),
  paymentMethod: z.enum([
    "CASH",
    "BKASH",
    "NAGAD",
    "ROCKET",
    "BANK_TRANSFER",
    "CARD",
  ]),
  transactionRef: z.string().trim().optional(),
  senderMobile: z.string().trim().optional(),
  verifyPaymentImmediately: z.boolean(),
  notes: z.string().trim().optional(),
});

type WalkInFormValues = z.infer<typeof walkInSchema>;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminMemberRequestsPage() {
  const { locale } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSort = searchParams.get("sort");
  const urlStatus = searchParams.get("status");
  const urlPage = Number(searchParams.get("page") ?? "1");

  const sortOrder: ApplicationSortOrder = urlSort === "oldest" ? "oldest" : "latest";
  const statusFilter: "ALL" | "PENDING" | "APPROVED" | "REJECTED" =
    urlStatus === "PENDING" || urlStatus === "APPROVED" || urlStatus === "REJECTED"
      ? urlStatus
      : "ALL";
  const page = Number.isFinite(urlPage) && urlPage > 0 ? urlPage : 1;

  const [search, setSearch] = React.useState(searchParams.get("search") ?? "");
  const [showWalkInForm, setShowWalkInForm] = React.useState(false);

  const updateQueryParams = React.useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "ALL") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const [notice, setNotice] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [detailApp, setDetailApp] = React.useState<JoinRequestDto | null>(null);
  const [approveTarget, setApproveTarget] = React.useState<JoinRequestDto | null>(null);
  const [rejectTarget, setRejectTarget] = React.useState<JoinRequestDto | null>(null);
  const [rejectionReason, setRejectionReason] = React.useState("");

  const {
    data: applicationsRes,
    isLoading,
    isError,
    error,
  } = useMembershipApplicationsQuery({
    status: statusFilter === "ALL" ? undefined : statusFilter,
    sort: sortOrder,
    search: search.trim() || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const applications = applicationsRes?.data ?? [];
  const meta = applicationsRes?.meta;
  const totalPages = Math.max(1, meta?.totalPages ?? 1);
  const { data: plans = [] } = useMembershipPlansQuery();

  const approveMutation = useApproveApplicationMutation();
  const rejectMutation = useRejectApplicationMutation();
  const walkInMutation = useWalkInRegistrationMutation();

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors },
  } = useForm<WalkInFormValues>({
    resolver: zodResolver(walkInSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      gender: "Male",
      dateOfBirth: "",
      address: "",
      planId: "",
      startDate: new Date().toISOString().slice(0, 10),
      includeRegistrationFee: true,
      discountBdt: 0,
      initialPaymentBdt: 0,
      paymentMethod: "CASH",
      transactionRef: "",
      senderMobile: "",
      verifyPaymentImmediately: true,
      notes: "",
    },
  });

  React.useEffect(() => {
    if (plans.length > 0) {
      setValue("planId", plans[0].id);
    }
  }, [plans, setValue]);

  const selectedPlanId = useWatch({ control, name: "planId" });
  const includeRegFee = useWatch({ control, name: "includeRegistrationFee" });
  const discountBdt = useWatch({ control, name: "discountBdt" }) || 0;
  const initialPaymentBdt = useWatch({ control, name: "initialPaymentBdt" }) || 0;
  const paymentMethod = useWatch({ control, name: "paymentMethod" });
  const verifyImmediately = useWatch({ control, name: "verifyPaymentImmediately" });

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0];
  const pkgPrice = Number(selectedPlan?.priceBdt ?? 0);
  const regFee = includeRegFee ? Number(selectedPlan?.registrationFeeBdt ?? 0) : 0;
  const netPayable = Math.max(0, pkgPrice + regFee - discountBdt);
  const isMfs =
    paymentMethod === "BKASH" ||
    paymentMethod === "NAGAD" ||
    paymentMethod === "ROCKET";
  const effectivePaid =
    initialPaymentBdt > 0 && (!isMfs || verifyImmediately)
      ? Math.min(netPayable, initialPaymentBdt)
      : 0;
  const computedDue = Math.max(0, netPayable - effectivePaid);

  const safePage = Math.min(page, totalPages);

  const onWalkInSubmit = async (values: WalkInFormValues) => {
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await walkInMutation.mutateAsync({
        fullName: values.fullName,
        phone: normalizeBDPhone(values.phone),
        email: values.email || undefined,
        gender: values.gender,
        dateOfBirth: values.dateOfBirth || undefined,
        address: values.address || undefined,
        planId: values.planId,
        startDate: values.startDate,
        discountBdt: values.discountBdt,
        includeRegistrationFee: values.includeRegistrationFee,
        initialPaymentBdt: values.initialPaymentBdt,
        paymentMethod: values.paymentMethod,
        transactionRef: values.transactionRef || undefined,
        senderMobile: values.senderMobile || undefined,
        verifyPaymentImmediately: values.verifyPaymentImmediately,
        notes: values.notes || undefined,
      });
      setNotice(
        `Registered walk-in member ${res.member.fullName} (${res.member.memberCode}). They are now available in the Members directory.`
      );
      setShowWalkInForm(false);
      reset();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to register walk-in member."
      );
    }
  };

  const handleConfirmApprove = async () => {
    if (!approveTarget) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      await approveMutation.mutateAsync({ id: approveTarget.id });
      setNotice(
        `Approved ${approveTarget.fullName}'s application. User promoted to MEMBER and added to Members directory.`
      );
      setApproveTarget(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to approve application."
      );
      setApproveTarget(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    setErrorMsg(null);
    setNotice(null);
    try {
      await rejectMutation.mutateAsync({
        id: rejectTarget.id,
        rejectionReason: rejectionReason.trim() || undefined,
      });
      setNotice(
        `Rejected ${rejectTarget.fullName}'s application. User remains a USER account.`
      );
      setRejectTarget(null);
      setRejectionReason("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to reject application."
      );
      setRejectTarget(null);
    }
  };

  const columns: DataTableColumn<JoinRequestDto>[] = [
    {
      id: "applicant",
      header: locale === "bn" ? "আবেদনকারী" : "Applicant",
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {getInitials(row.fullName)}
          </span>
          <div>
            <p className="text-xs font-semibold text-foreground">{row.fullName}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.phone}
              {row.email ? ` · ${row.email}` : ""}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "package",
      header: locale === "bn" ? "প্যাকেজ ও তারিখ" : "Package & Target Start",
      cell: (row) => (
        <div>
          <p className="text-xs font-medium text-foreground">
            {row.plan?.name ?? "Standard"}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {row.preferredStartDate
              ? `Start: ${formatDate(row.preferredStartDate, locale)}`
              : `Submitted: ${formatDate(row.createdAt, locale)}`}
          </p>
        </div>
      ),
    },
    {
      id: "notes",
      header: locale === "bn" ? "নোট" : "Notes",
      cell: (row) => (
        <span className="line-clamp-2 max-w-[220px] text-xs text-muted-foreground">
          {row.notes ?? "—"}
        </span>
      ),
    },
    {
      id: "status",
      header: locale === "bn" ? "অবস্থা" : "Status",
      cell: (row) => {
        const badgeStatus: StatusVariant =
          row.status === "APPROVED"
            ? "active"
            : row.status === "REJECTED"
              ? "cancelled"
              : "pending";
        return <StatusBadge status={badgeStatus} locale={locale} />;
      },
    },
    {
      id: "actions",
      header: locale === "bn" ? "অ্যাকশন" : "Actions",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setDetailApp(row)}
            className="h-7 gap-1 px-2 text-[11px]"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            Details
          </Button>
          {row.status === "PENDING" ? (
            <>
              <Button
                type="button"
                size="sm"
                disabled={approveMutation.isPending}
                onClick={() => setApproveTarget(row)}
                className="h-7 gap-1 bg-emerald-600 px-2 text-[11px] text-white hover:bg-emerald-500"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={rejectMutation.isPending}
                onClick={() => {
                  setRejectionReason("");
                  setRejectTarget(row);
                }}
                className="h-7 gap-1 px-2 text-[11px]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Reject
              </Button>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={locale === "bn" ? "সদস্য আবেদন ও ভর্তি" : "Member Requests & Walk-In Registration"}
        description="Review incoming membership applications (Approve / Reject) and register walk-in members with BDT package & partial payment tracking."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => setShowWalkInForm((prev) => !prev)}
            className="gap-1.5"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {showWalkInForm ? "Close Registration" : "Register Walk-In Member"}
          </Button>
        }
      />

      {notice ? (
        <div
          role="status"
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400"
        >
          {notice}
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-xs text-destructive"
        >
          {errorMsg}
        </div>
      ) : null}

      {showWalkInForm ? (
        <Card>
          <CardHeader>
            <CardTitle>Walk-In Member Registration</CardTitle>
            <CardDescription>
              Creates an approved Member profile, digital ID card, membership,
              and initial payment record in a single transaction.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(onWalkInSubmit)}
              noValidate
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <FormField
                id="walkin-name"
                label="Full Name"
                required
                error={errors.fullName?.message}
              >
                <Input id="walkin-name" placeholder="e.g., Arif Rahman" {...register("fullName")} />
              </FormField>

              <FormField
                id="walkin-phone"
                label="BD Mobile Number"
                required
                error={errors.phone?.message}
              >
                <Input id="walkin-phone" placeholder="01712345678" {...register("phone")} />
              </FormField>

              <FormField
                id="walkin-email"
                label="Email (Optional)"
                error={errors.email?.message}
              >
                <Input
                  id="walkin-email"
                  type="email"
                  placeholder="optional@example.bd"
                  {...register("email")}
                />
              </FormField>

              <FormField id="walkin-gender" label="Gender">
                <select
                  id="walkin-gender"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("gender")}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </FormField>

              <FormField id="walkin-dob" label="Date of Birth (Optional)">
                <Input id="walkin-dob" type="date" {...register("dateOfBirth")} />
              </FormField>

              <FormField id="walkin-address" label="Address (Optional)">
                <Input
                  id="walkin-address"
                  placeholder="House / Road / Area, Dhaka"
                  {...register("address")}
                />
              </FormField>

              <FormField
                id="walkin-plan"
                label="Membership Package"
                required
                error={errors.planId?.message}
              >
                <select
                  id="walkin-plan"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("planId")}
                >
                  {plans.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} ({formatBDT(Number(pkg.priceBdt))} + Reg {formatBDT(Number(pkg.registrationFeeBdt))})
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="walkin-start"
                label="Membership Start Date"
                required
                error={errors.startDate?.message}
              >
                <Input id="walkin-start" type="date" {...register("startDate")} />
              </FormField>

              <FormField
                id="walkin-discount"
                label="Discount (৳ BDT)"
                error={errors.discountBdt?.message}
              >
                <Input
                  id="walkin-discount"
                  type="number"
                  {...register("discountBdt", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                id="walkin-method"
                label="Payment Method"
                required
              >
                <select
                  id="walkin-method"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("paymentMethod")}
                >
                  <option value="CASH">Cash</option>
                  <option value="BKASH">bKash (Manual)</option>
                  <option value="NAGAD">Nagad (Manual)</option>
                  <option value="ROCKET">Rocket (Manual)</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="CARD">Card</option>
                </select>
              </FormField>

              <FormField
                id="walkin-paid"
                label="Initial Payment Amount (৳)"
                hint={`Net payable: ${formatBDT(netPayable)} · Due after: ${formatBDT(computedDue)}`}
                error={errors.initialPaymentBdt?.message}
              >
                <Input
                  id="walkin-paid"
                  type="number"
                  {...register("initialPaymentBdt", { valueAsNumber: true })}
                />
              </FormField>

              <FormField id="walkin-trx" label="Payment Reference / TrxID (Optional)">
                <Input
                  id="walkin-trx"
                  placeholder="e.g., BKH9A72K1"
                  {...register("transactionRef")}
                />
              </FormField>

              {isMfs ? (
                <FormField id="walkin-sender" label="Sender Mobile (Optional)">
                  <Input
                    id="walkin-sender"
                    placeholder="017XXXXXXXX"
                    {...register("senderMobile")}
                  />
                </FormField>
              ) : null}

              <FormField
                id="walkin-notes"
                label="Notes (Optional)"
                className="sm:col-span-2"
              >
                <Input
                  id="walkin-notes"
                  placeholder="Walk-in onboarding notes..."
                  {...register("notes")}
                />
              </FormField>

              <div className="flex items-center sm:col-span-2 lg:col-span-3">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 rounded border-border accent-orange-500"
                    {...register("includeRegistrationFee")}
                  />
                  <span>Include registration fee ({formatBDT(Number(selectedPlan?.registrationFeeBdt ?? 0))})</span>
                </label>
              </div>

              {isMfs ? (
                <div className="flex items-center sm:col-span-2 lg:col-span-3">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-border accent-orange-500"
                      {...register("verifyPaymentImmediately")}
                    />
                    <span>Admin has manually verified this MFS transfer</span>
                  </label>
                </div>
              ) : null}

              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
                <Button type="submit" disabled={walkInMutation.isPending}>
                  {walkInMutation.isPending ? (
                    <>
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    "Complete Walk-In Registration"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>
                Membership Applications ({meta?.total ?? applications.length})
              </CardTitle>
              <CardDescription>
                Pending applications do not appear in the Members directory until
                approved by an administrator.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <SearchInput
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  updateQueryParams({ search: val.trim() || undefined, page: "1" });
                }}
                placeholder="Search name, phone, email..."
                containerClassName="w-full sm:w-64"
              />
              <select
                aria-label="Sort applications"
                value={sortOrder}
                onChange={(e) => {
                  const nextSort = e.target.value === "oldest" ? "oldest" : "latest";
                  updateQueryParams({ sort: nextSort, page: "1" });
                }}
                className="h-9 rounded-md border border-input bg-card px-3 text-xs font-medium text-foreground"
              >
                <option value="latest">Latest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  updateQueryParams({ status, page: "1" });
                }}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                  statusFilter === status
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {status === "ALL" ? "All Requests" : status}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
              <span>Loading membership requests...</span>
            </div>
          ) : isError ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-xs text-destructive">
              {error instanceof Error
                ? error.message
                : "Failed to load membership requests."}
            </div>
          ) : (
            <DataTable
              data={applications}
              columns={columns}
              keyExtractor={(row) => row.id}
              emptyTitle="No membership requests"
              emptyDescription="New applications from prospective members will appear here."
            />
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={safePage <= 1}
                  onClick={() =>
                    updateQueryParams({ page: String(Math.max(1, safePage - 1)) })
                  }
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    updateQueryParams({
                      page: String(Math.min(totalPages, safePage + 1)),
                    })
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog
        open={detailApp !== null}
        onOpenChange={(open) => !open && setDetailApp(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Submitted by {detailApp?.fullName}
            </DialogDescription>
          </DialogHeader>
          {detailApp ? (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Applicant</span>
                <span className="font-medium text-foreground">{detailApp.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Mobile</span>
                <span className="font-mono text-foreground">{detailApp.phone}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Email</span>
                <span className="text-foreground">{detailApp.email ?? "—"}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Requested Plan</span>
                <span className="text-foreground">{detailApp.plan?.name ?? "—"}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Status</span>
                <span className="font-semibold text-foreground">{detailApp.status}</span>
              </div>
              <div className="flex justify-between border-b border-border py-1.5">
                <span className="text-muted-foreground">Submitted</span>
                <span className="text-foreground">{formatDate(detailApp.createdAt, locale)}</span>
              </div>
              {detailApp.notes ? (
                <div className="pt-1.5">
                  <span className="text-muted-foreground">Notes / Goal:</span>
                  <p className="mt-1 rounded bg-muted/50 p-2 text-foreground">
                    {detailApp.notes}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailApp(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Confirmation Dialog */}
      <ConfirmDialog
        open={approveTarget !== null}
        onOpenChange={(open) => !open && setApproveTarget(null)}
        title="Approve Membership Application?"
        description={`Approving ${approveTarget?.fullName ?? ""} will promote their account to MEMBER, activate their Member Profile, issue their digital ID card, and create a pending membership for their selected package.`}
        confirmLabel={
          approveMutation.isPending ? "Approving..." : "Approve Application"
        }
        onConfirm={handleConfirmApprove}
      />

      {/* Reject Dialog */}
      <Dialog
        open={rejectTarget !== null}
        onOpenChange={(open) => !open && setRejectTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Membership Application</DialogTitle>
            <DialogDescription>
              {rejectTarget?.fullName} will remain a USER account and will not
              appear in the approved Members directory.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <label
              htmlFor="reject-reason"
              className="text-xs font-medium text-foreground"
            >
              Rejection Reason (Optional)
            </label>
            <textarea
              id="reject-reason"
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., Incomplete verification details..."
              className="w-full rounded-md border border-input bg-card px-3 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={rejectMutation.isPending}
              onClick={handleConfirmReject}
            >
              {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
