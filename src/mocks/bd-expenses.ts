export type ExpenseCategory =
  | "Monthly Rent"
  | "Electricity Bill"
  | "Water Bill"
  | "Staff Salaries"
  | "Trainer Payments"
  | "Equipment Maintenance"
  | "Cleaning Expenses"
  | "Supplement Purchases"
  | "Other";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Monthly Rent",
  "Electricity Bill",
  "Water Bill",
  "Staff Salaries",
  "Trainer Payments",
  "Equipment Maintenance",
  "Cleaning Expenses",
  "Supplement Purchases",
  "Other",
];

export interface BDExpenseRecord {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  paidVia: "Cash" | "bKash" | "Bank Transfer";
  recordedBy: string;
}

export const MOCK_BD_EXPENSES: BDExpenseRecord[] = [
  {
    id: "exp_01",
    category: "Monthly Rent",
    description: "Banani Road 11 floor lease (December)",
    amount: 110000,
    date: "2026-12-05",
    paidVia: "Bank Transfer",
    recordedBy: "Tariq Mahmud (Owner)",
  },
  {
    id: "exp_02",
    category: "Electricity Bill",
    description: "DESCO commercial meter & AC load",
    amount: 28500,
    date: "2026-12-12",
    paidVia: "bKash",
    recordedBy: "Kamrul (Reception)",
  },
  {
    id: "exp_03",
    category: "Staff Salaries",
    description: "Reception & floor attendant payroll",
    amount: 42000,
    date: "2026-12-10",
    paidVia: "Bank Transfer",
    recordedBy: "Tariq Mahmud (Owner)",
  },
  {
    id: "exp_04",
    category: "Trainer Payments",
    description: "Trainer retainers & PT session commissions",
    amount: 55000,
    date: "2026-12-15",
    paidVia: "Bank Transfer",
    recordedBy: "Tariq Mahmud (Owner)",
  },
  {
    id: "exp_05",
    category: "Equipment Maintenance",
    description: "Treadmill #02 belt replacement & cable lube",
    amount: 7500,
    date: "2026-12-20",
    paidVia: "Cash",
    recordedBy: "Kamrul (Reception)",
  },
  {
    id: "exp_06",
    category: "Water Bill",
    description: "WASA & drinking water dispenser jars",
    amount: 4200,
    date: "2026-12-22",
    paidVia: "Cash",
    recordedBy: "Kamrul (Reception)",
  },
  {
    id: "exp_07",
    category: "Cleaning Expenses",
    description: "Sanitizers, floor disinfectant & towel wash",
    amount: 5800,
    date: "2026-12-24",
    paidVia: "Cash",
    recordedBy: "Kamrul (Reception)",
  },
];
