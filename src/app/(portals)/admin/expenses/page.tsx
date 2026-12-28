"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, DollarSign, TrendingDown, Wallet } from "lucide-react";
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
import { formatBDT, formatDate } from "@/lib/utils";
import {
  EXPENSE_CATEGORIES,
  MOCK_BD_EXPENSES,
  type BDExpenseRecord,
} from "@/mocks/bd-expenses";

const expenseSchema = z.object({
  category: z.enum([
    "Monthly Rent",
    "Electricity Bill",
    "Water Bill",
    "Staff Salaries",
    "Trainer Payments",
    "Equipment Maintenance",
    "Cleaning Expenses",
    "Supplement Purchases",
    "Other",
  ]),
  description: z.string().trim().min(3, "Description is required."),
  amount: z.number().min(1, "Amount must be at least ৳1."),
  paidVia: z.enum(["Cash", "bKash", "Bank Transfer"]),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

const MONTHLY_COLLECTIONS = 385000;
const OUTSTANDING_DUES = 42500;

export default function AdminExpensesPage() {
  const { locale } = useLanguage();
  const [expenses, setExpenses] =
    React.useState<BDExpenseRecord[]>(MOCK_BD_EXPENSES);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: "Electricity Bill",
      description: "",
      amount: 5000,
      paidVia: "Cash",
    },
  });

  const totalExpenses = React.useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const estimatedOperatingBalance = MONTHLY_COLLECTIONS - totalExpenses;

  const onSubmit = (values: ExpenseFormValues) => {
    const newItem: BDExpenseRecord = {
      id: `exp_${expenses.length + 10}`,
      category: values.category,
      description: values.description,
      amount: values.amount,
      date: "2026-12-28",
      paidVia: values.paidVia,
      recordedBy: "Kamrul (Reception)",
    };
    setExpenses((prev) => [newItem, ...prev]);
    reset({
      category: values.category,
      description: "",
      amount: 1000,
      paidVia: values.paidVia,
    });
  };

  const columns: DataTableColumn<BDExpenseRecord>[] = [
    {
      id: "category",
      header: locale === "bn" ? "খাত ও বিবরণ" : "Category & Description",
      cell: (row) => (
        <div>
          <p className="text-xs font-semibold text-foreground">{row.category}</p>
          <p className="text-[11px] text-muted-foreground">{row.description}</p>
        </div>
      ),
    },
    {
      id: "paidVia",
      header: locale === "bn" ? "মাধ্যম" : "Paid Via",
      cell: (row) => (
        <span className="text-xs text-muted-foreground">{row.paidVia}</span>
      ),
    },
    {
      id: "date",
      header: locale === "bn" ? "তারিখ" : "Date",
      cell: (row) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {formatDate(row.date, locale)}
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
          {formatBDT(row.amount, locale)}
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
        description="Track rent, electricity, salaries, maintenance, and operating balance separately from member collections."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Collections (Dec)"
          value={formatBDT(MONTHLY_COLLECTIONS, locale)}
          description="Cash, bKash, Nagad & Bank received"
          icon={DollarSign}
        />
        <StatCard
          label="Total Expenses (Dec)"
          value={formatBDT(totalExpenses, locale)}
          description="Rent, utilities, payroll & maintenance"
          icon={TrendingDown}
        />
        <StatCard
          label="Outstanding Dues"
          value={formatBDT(OUTSTANDING_DUES, locale)}
          description="Uncollected member balances"
          icon={AlertCircle}
        />
        <StatCard
          label="Est. Operating Balance"
          value={formatBDT(estimatedOperatingBalance, locale)}
          description="Collections minus recorded expenses"
          icon={Wallet}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Record Gym Expense</CardTitle>
            <CardDescription>
              Log daily operational expenses in BDT (demo state).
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
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="exp-desc"
                label="Description"
                required
                error={errors.description?.message}
              >
                <Input
                  id="exp-desc"
                  placeholder="e.g., DESCO electric bill"
                  {...register("description")}
                />
              </FormField>

              <FormField
                id="exp-amt"
                label="Amount (৳ BDT)"
                required
                error={errors.amount?.message}
              >
                <Input
                  id="exp-amt"
                  type="number"
                  {...register("amount", { valueAsNumber: true })}
                />
              </FormField>

              <FormField id="exp-via" label="Paid Via" required>
                <select
                  id="exp-via"
                  className="flex h-9 w-full rounded-md border border-input bg-card px-3 py-1 text-sm"
                  {...register("paidVia")}
                >
                  <option value="Cash">Cash</option>
                  <option value="bKash">bKash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </FormField>

              <Button type="submit" className="w-full">
                Add Expense Entry
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle>Monthly Expense Ledger</CardTitle>
            <CardDescription>
              Recorded gym operating costs for December 2026
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={expenses}
              columns={columns}
              keyExtractor={(row) => row.id}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
