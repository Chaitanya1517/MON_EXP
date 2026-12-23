export type PaymentMode = "UPI" | "Cash" | "Card";

export type BillCategory =
  | "Rent"
  | "EMI"
  | "Subscription"
  | "Utility"
  | "Insurance";

export interface SalaryConfig {
  monthlySalary: number;
  extraIncome: number;
  savingsPercent: number; // e.g., 10, 20, 30
}

export interface FixedBillItem {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  category: BillCategory;
  isPaid: boolean;
}

export interface DailyUsageItem {
  id: string;
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
}

export interface GoalItem {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  emoji: string;
}

export interface SubscriptionItem {
  id: string;
  name: string;
  amount: number;
  brandColor: string;
  lastUsedDate: string; // YYYY-MM-DD
}

export interface CustomCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface ExpenseItem {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
  isPaid: boolean;
  dailyUsageId?: string;
}

export interface DailySummaryInput {
  salaryConfig: SalaryConfig;
  fixedBills: FixedBillItem[];
  expenses: ExpenseItem[];
  referenceDate?: Date;
}

export interface DailySummaryResult {
  totalIncome: number;
  totalFixedBills: number;
  savingsTarget: number;
  formulaSafeToSpend: number;
  todayAllowance: number;
  safeToSpendToday: number;
  projectedTomorrowSafeToSpend: number;
  rolloverAmount: number;
  baseDailyBudget: number;
  monthlyDiscretionaryPool: number;
  alreadySpent: number;
  spentBeforeToday: number;
  spentToday: number;
  remainingDaysInMonth: number;
  totalDaysInMonth: number;
  todayKey: string;
  utilizationPercent: number;
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateDailySummary({
  salaryConfig,
  fixedBills,
  expenses,
  referenceDate = new Date(),
}: DailySummaryInput): DailySummaryResult {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const currentDay = referenceDate.getDate();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const remainingDaysInMonth = Math.max(1, totalDaysInMonth - currentDay + 1);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const todayKey = toDateKey(referenceDate);

  const totalIncome =
    Math.max(0, salaryConfig.monthlySalary) +
    Math.max(0, salaryConfig.extraIncome);
  const totalFixedBills = fixedBills.reduce(
    (sum, b) => sum + Math.max(0, b.amount),
    0
  );
  const savingsTarget =
    (Math.max(0, salaryConfig.monthlySalary) *
      Math.max(0, salaryConfig.savingsPercent)) /
    100;

  let spentBeforeToday = 0;
  let spentToday = 0;

  for (const item of expenses) {
    if (!item.isPaid) continue;
    if (!item.date.startsWith(monthPrefix)) continue;

    if (item.date < todayKey) {
      spentBeforeToday += item.amount;
    } else if (item.date === todayKey) {
      spentToday += item.amount;
    }
  }

  const alreadySpent = spentBeforeToday + spentToday;
  const monthlyDiscretionaryPool = Math.max(
    0,
    totalIncome - totalFixedBills - savingsTarget
  );
  const baseDailyBudget = monthlyDiscretionaryPool / totalDaysInMonth;

  const elapsedDaysBeforeToday = Math.max(0, currentDay - 1);
  const expectedSpentBeforeToday = baseDailyBudget * elapsedDaysBeforeToday;
  const rolloverAmount = expectedSpentBeforeToday - spentBeforeToday;

  // Formula: (monthlySalary + extraIncome - sum(fixedBills) - (monthlySalary * savingsPercent) - sum(thisMonth's paid expenses)) / remainingDaysInMonth
  const formulaSafeToSpend =
    (totalIncome - totalFixedBills - savingsTarget - alreadySpent) /
    remainingDaysInMonth;

  // Start-of-day allowance incorporates prior days' rollover automatically
  const todayAllowance =
    (totalIncome - totalFixedBills - savingsTarget - spentBeforeToday) /
    remainingDaysInMonth;

  // Live remaining safe-to-spend for today
  const safeToSpendToday = todayAllowance - spentToday;

  // Projected tomorrow safe-to-spend after today's spending
  const futureDays = Math.max(1, remainingDaysInMonth - 1);
  const projectedTomorrowSafeToSpend =
    remainingDaysInMonth > 1
      ? (totalIncome - totalFixedBills - savingsTarget - alreadySpent) /
        futureDays
      : safeToSpendToday;

  const utilizationPercent =
    monthlyDiscretionaryPool > 0
      ? Math.round((alreadySpent / monthlyDiscretionaryPool) * 100)
      : 0;

  return {
    totalIncome,
    totalFixedBills,
    savingsTarget,
    formulaSafeToSpend,
    todayAllowance,
    safeToSpendToday,
    projectedTomorrowSafeToSpend,
    rolloverAmount,
    baseDailyBudget,
    monthlyDiscretionaryPool,
    alreadySpent,
    spentBeforeToday,
    spentToday,
    remainingDaysInMonth,
    totalDaysInMonth,
    todayKey,
    utilizationPercent,
  };
}
