"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useLanguage } from "@/components/providers/language-provider";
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
import { Input } from "@/components/ui/input";
import {
  formatBDT,
  formatDate,
  isValidBDPhone,
  normalizeBDPhone,
} from "@/lib/utils";
import { MOCK_BD_MEMBERS, type BDMemberRecord } from "@/mocks/bd-members";
import { ALL_LOCAL_PACKAGES } from "@/mocks/membership-plans";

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

export default function AdminMembersPage() {
  const { locale } = useLanguage();
  const [members, setMembers] = React.useState<BDMemberRecord[]>(MOCK_BD_MEMBERS);
  const [search, setSearch] = React.useState("");
  const [showForm, setShowForm] = React.useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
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
      packageId: "pkg_monthly",
      discount: 0,
      paidNow: 1500,
    },
  });

  const selectedPackageId = useWatch({ control, name: "packageId" });
  const discount = useWatch({ control, name: "discount" }) || 0;
  const paidNow = useWatch({ control, name: "paidNow" }) || 0;

  const selectedPackage =
    ALL_LOCAL_PACKAGES.find((p) => p.id === selectedPackageId) ??
    ALL_LOCAL_PACKAGES[2];

  const netPayable = Math.max(
    0,
    selectedPackage.price + selectedPackage.admissionFee - discount
  );
  const computedDue = Math.max(0, netPayable - paidNow);

  const onSubmit = (values: RegisterMemberValues) => {
    const nextNumber = 130 + members.length;
    const memberId = `MEM-000${nextNumber}`;
    const normalizedPhone = normalizeBDPhone(values.phone);
    const initials = values.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    const paymentStatus =
      paidNow === 0
        ? "unpaid"
        : computedDue > 0
          ? "partially_paid"
          : "paid";

    const membershipStatus = paidNow > 0 ? "active" : "pending";

    const newRecord: BDMemberRecord = {
      id: `m_${nextNumber}`,
      memberId,
      name: values.name,
      phone: normalizedPhone,
      email: values.email || undefined,
      gender: values.gender,
      age: values.age,
      emergencyContact: normalizeBDPhone(values.emergencyContact),
      address: values.address,
      photoInitials: initials || "IH",
      joiningDate: "2026-12-28",
      packageName: selectedPackage.name,
      packagePrice: selectedPackage.price,
      admissionFee: selectedPackage.admissionFee,
      discount,
      paidAmount: paidNow,
      dueAmount: computedDue,
      validUntil: "2027-01-28",
      graceDaysRemaining: 0,
      lastAttendance: "Never",
      approvalStatus: paidNow > 0 ? "approved" : "pending",
      membershipStatus,
      paymentStatus,
      remainingPtSessions: 0,
      qrCodeValue: `ihf_qr_mem000${nextNumber}_walkin`,
      qrToken: `ihf_qr_mem000${nextNumber}_walkin`,
      cardStatus: "not_generated",
    };

    setMembers((prev) => [newRecord, ...prev]);
    setShowForm(false);
    reset();
  };

  const filteredMembers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.phone.includes(q) ||
        m.memberId.toLowerCase().includes(q)
    );
  }, [members, search]);

  const columns: DataTableColumn<BDMemberRecord>[] = [
    {
      id: "member",
      header: locale === "bn" ? "সদস্য" : "Member",
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
            {row.photoInitials}
          </span>
          <div>
            <p className="text-xs font-semibold text-foreground">{row.name}</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {row.memberId} · {row.phone}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "package",
      header: locale === "bn" ? "প্যাকেজ ও মেয়াদ" : "Package & Validity",
      cell: (row) => (
        <div>
          <p className="text-xs font-medium text-foreground">{row.packageName}</p>
          <p className="text-[11px] text-muted-foreground">
            Valid until {formatDate(row.validUntil, locale)}
          </p>
        </div>
      ),
    },
    {
      id: "balance",
      header: locale === "bn" ? "জমা / বকেয়া" : "Paid / Due",
      cell: (row) => (
        <div className="text-xs tabular-nums">
          <p className="text-foreground">
            Paid: {formatBDT(row.paidAmount, locale)}
          </p>
          <p
            className={
              row.dueAmount > 0
                ? "font-semibold text-destructive"
                : "text-muted-foreground"
            }
          >
            Due: {formatBDT(row.dueAmount, locale)}
          </p>
        </div>
      ),
    },
    {
      id: "membershipStatus",
      header: locale === "bn" ? "সদস্যপদ" : "Membership",
      cell: (row) => (
        <StatusBadge status={row.membershipStatus} locale={locale} />
      ),
    },
    {
      id: "paymentStatus",
      header: locale === "bn" ? "পেমেন্ট" : "Payment",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => <StatusBadge status={row.paymentStatus} locale={locale} />,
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
            <CardTitle>Quick Walk-In Member Registration (Demo)</CardTitle>
            <CardDescription>
              Mobile number is the primary identifier. Email is optional.
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                  {ALL_LOCAL_PACKAGES.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} ({formatBDT(pkg.price)} + Adm {formatBDT(pkg.admissionFee)})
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
                <Button type="submit">Save &amp; Generate Member ID</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Member Directory ({filteredMembers.length})</CardTitle>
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
          <DataTable
            data={filteredMembers}
            columns={columns}
            keyExtractor={(row) => row.id}
            emptyTitle="No matching members"
            emptyDescription="Try searching by another mobile number or Member ID."
          />
        </CardContent>
      </Card>
    </div>
  );
}
