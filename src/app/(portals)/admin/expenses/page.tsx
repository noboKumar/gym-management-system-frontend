"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, DollarSign, Loader2, TrendingDown, Wallet } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useLanguage } from "@/components/providers/language-provider";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { FormField } from "@/components/shared/form-field";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { operationsApi, type ExpenseDto } from "@/features/operations/operations.api";
import {
  useExpensesQuery,
  useFinancialReportQuery,
} from "@/features/operations/operations.queries";
import { formatBDT, formatDate } from "@/lib/utils";

const EXPENSE_CATEGORIES = [
  { label: "Monthly Rent", value: "RENT" },
  { label: "Electricity Bill", value: "ELECTRICITY" },
  { label: "Water Bill", value: "WATER" },
  { label: "Staff Salaries", value: "SALARIES" },
  { label: "Trainer Payouts", value: "TRAINER_PAYOUTS" },
  { label: "Equipment", value: "EQUIPMENT" },
  { label: "Maintenance", value: "MAINTENANCE" },
  { label: "Cleaning", value: "CLEANING" },
  { label: "Supplements", value: "SUPPLEMENTS" },
  { label: "Other", value: "OTHER" },
] as const;

const expenseSchema = z.object({
  category: z.string().min(1),
  title: z.string().trim().min(2, "Description is required."),
  amountBdt: z.number().min(1, "Amount must be at least ৳1."),
  method: z.enum(["CASH", "BKASH", "NAGAD", "BANK_TRANSFER"]),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

export default function AdminExpensesPage() {
  const { locale } = useLanguage();
  const queryClient = useQueryClient();
  const { data: expensesRes, isLoading } = useExpensesQuery({ page: 1, limit: 50 });
  const { data: financial } = useFinancialReportQuery();

  const expenses = expensesRes?.data ?? [];

  const createMutation = useMutation({
    mutationFn: operationsApi.createExpense,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["expenses"] });
      void queryClient.invalidateQueries({ queryKey: ["reports"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: "ELECTRICITY",
      title: "",
      amountBdt: 5000,
      method: "CASH",
    },
  });

  const totalCollections = financial?.totalVerifiedCollectionsBdt ?? 0;
  const totalExpenses = financial?.totalExpensesBdt ?? 0;
  const outstandingDues = financial?.outstandingMembershipDuesBdt ?? 0;
  const netCashflow = financial?.netCashflowBdt ?? totalCollections - totalExpenses;

  const onSubmit = async (values: ExpenseFormValues) => {
    await createMutation.mutateAsync({
      category: values.category,
      title: values.title,
      amountBdt: values.amountBdt,
      method: values.method,
    });
    reset({
      category: values.category,
      title: "",
      amountBdt: 1000,
      method: values.method,
    });
  };

  const columns: DataTableColumn<ExpenseDto>[] = [
    {
      id: "category",
      header: locale === "bn" ? "খাত ও বিবরণ" : "Category & Description",
      cell: (row) => (
        <div>
          <p className="text-xs font-semibold text-foreground">{row.category}</p>
          <p className="text-[11px] text-muted-foreground">{row.title}</p>
        </div>
      ),
    },
    {
      id: "paidVia",
      header: locale === "bn" ? "মাধ্যম" : "Paid Via",
      cell: (row) => (
        <span className="text-xs text-muted-foreground">{row.method}</span>
      ),
    },
    {
      id: "date",
      header: locale === "bn" ? "তারিখ" : "Date",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatDate(row.expenseDate, locale)}
        </span>
      ),
    },
    {
      id: "amount",
      header: locale === "bn" ? "খরচ" : "Amount",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <span className="text-xs font-semibold tabular-nums text-foreground">
          {formatBDT(Number(row.amountBdt), locale)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          locale === "bn"
            ? "খরচ ও প্রাথমিক হিসাব"
            : "Gym Expenses & Basic Accounts"
        }
        description="Track rent, electricity, salaries, maintenance, and net cashflow separately from member collections."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Verified Collections"
          value={formatBDT(totalCollections, locale)}
          description="Cash, bKash, Nagad & Bank received"
          icon={DollarSign}
        />
        <StatCard
          label="Total Expenses"
          value={formatBDT(totalExpenses, locale)}
          description="Rent, utilities, payroll & maintenance"
          icon={TrendingDown}
        />
        <StatCard
          label="Outstanding Dues"
          value={formatBDT(outstandingDues, locale)}
          description="Uncollected member balances"
          icon={AlertCircle}
        />
        <StatCard
          label="Net Cashflow"
          value={formatBDT(netCashflow, locale)}
          description="Verified collections minus expenses"
          icon={Wallet}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Record Gym Expense</CardTitle>
            <CardDescription>
              Log daily operational expenses in BDT.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <FormField id="exp-cat" label="Category" required>
                <select
                  id="exp-cat"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("category")}
                >
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="exp-desc"
                label="Description"
                required
                error={errors.title?.message}
              >
                <Input
                  id="exp-desc"
                  placeholder="e.g., DESCO electric bill"
                  {...register("title")}
                />
              </FormField>

              <FormField
                id="exp-amt"
                label="Amount (৳ BDT)"
                required
                error={errors.amountBdt?.message}
              >
                <Input
                  id="exp-amt"
                  type="number"
                  {...register("amountBdt", { valueAsNumber: true })}
                />
              </FormField>

              <FormField id="exp-via" label="Paid Via" required>
                <select
                  id="exp-via"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("method")}
                >
                  <option value="CASH">Cash</option>
                  <option value="BKASH">bKash</option>
                  <option value="NAGAD">Nagad</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                </select>
              </FormField>

              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Add Expense Entry"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Monthly Expense Ledger</CardTitle>
            <CardDescription>
              Recorded gym operating costs
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                <span>Loading expenses...</span>
              </div>
            ) : (
              <DataTable
                data={expenses}
                columns={columns}
                keyExtractor={(row) => row.id}
                emptyTitle="No expenses recorded"
                emptyDescription="Add an expense entry to track operating costs."
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
