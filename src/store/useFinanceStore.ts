"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  calculateDailySummary,
  DailySummaryResult,
  DailyUsageItem,
  ExpenseItem,
  FixedBillItem,
  PaymentMode,
  SalaryConfig,
  toDateKey,
} from "@/lib/finance";

export interface FinanceState {
  isConfigured: boolean;
  salaryConfig: SalaryConfig;
  fixedBills: FixedBillItem[];
  dailyUsages: DailyUsageItem[];
  expenses: ExpenseItem[];
  notifiedBillIds: string[];

  sidebarCollapsed: boolean;
  quickAddOpen: boolean;
  aiChatOpen: boolean;
  reviewSheetOpen: boolean;

  setSalaryConfig: (config: SalaryConfig) => void;
  setConfigured: (configured: boolean) => void;
  saveSetup: (payload: {
    salaryConfig: SalaryConfig;
    fixedBills: FixedBillItem[];
    dailyUsages: DailyUsageItem[];
  }) => void;

  toggleSidebar: () => void;
  setQuickAddOpen: (open: boolean) => void;
  setAiChatOpen: (open: boolean) => void;
  setReviewSheetOpen: (open: boolean) => void;

  addExpense: (input: {
    name: string;
    amount: number;
    category: string;
    paymentMode: PaymentMode;
    date?: string;
    isPaid?: boolean;
    dailyUsageId?: string;
  }) => void;
  addMultipleExpenses: (
    items: Array<{
      name: string;
      amount: number;
      category: string;
      paymentMode: PaymentMode;
      date?: string;
      isPaid?: boolean;
    }>
  ) => void;
  toggleExpensePaid: (id: string) => void;
  toggleDailyUsageForDate: (usageId: string, date: string) => void;
  moveExpenseToDate: (id: string, targetDate: string) => void;
  deleteExpense: (id: string) => void;

  addFixedBill: (bill: Omit<FixedBillItem, "id">) => void;
  toggleFixedBillPaid: (id: string) => void;
  markBillNotified: (id: string) => void;
  resetFixedBillsMonth: () => void;
  deleteFixedBill: (id: string) => void;

  addDailyUsage: (usage: Omit<DailyUsageItem, "id">) => void;
  deleteDailyUsage: (id: string) => void;

  getDailySummary: () => DailySummaryResult;
  resetAllData: () => void;
}

const EMPTY_STATE: Pick<
  FinanceState,
  | "isConfigured"
  | "salaryConfig"
  | "fixedBills"
  | "dailyUsages"
  | "expenses"
  | "notifiedBillIds"
> = {
  isConfigured: false,
  salaryConfig: {
    monthlySalary: 0,
    extraIncome: 0,
    savingsPercent: 20,
  },
  fixedBills: [],
  dailyUsages: [],
  expenses: [],
  notifiedBillIds: [],
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      ...EMPTY_STATE,
      sidebarCollapsed: false,
      quickAddOpen: false,
      aiChatOpen: false,
      reviewSheetOpen: false,

      setSalaryConfig: (salaryConfig) => set({ salaryConfig }),
      setConfigured: (isConfigured) => set({ isConfigured }),

      saveSetup: ({ salaryConfig, fixedBills, dailyUsages }) =>
        set({
          salaryConfig,
          fixedBills,
          dailyUsages,
          isConfigured: salaryConfig.monthlySalary > 0 || salaryConfig.extraIncome > 0,
        }),

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setQuickAddOpen: (open) => set({ quickAddOpen: open }),
      setAiChatOpen: (open) => set({ aiChatOpen: open }),
      setReviewSheetOpen: (open) => set({ reviewSheetOpen: open }),

      addExpense: ({
        name,
        amount,
        category,
        paymentMode,
        date,
        isPaid = true,
        dailyUsageId,
      }) =>
        set((state) => ({
          expenses: [
            {
              id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name: name.trim() || "Untitled Expense",
              amount: Math.max(0, amount),
              category: category || "General",
              paymentMode,
              date: date || toDateKey(new Date()),
              isPaid,
              dailyUsageId,
            },
            ...state.expenses,
          ],
        })),

      addMultipleExpenses: (items) =>
        set((state) => {
          const fallbackDate = toDateKey(new Date());
          const created: ExpenseItem[] = items.map((item, idx) => ({
            id: `exp-${Date.now()}-${idx}-${Math.random()
              .toString(36)
              .slice(2, 6)}`,
            name: item.name.trim() || "Untitled Expense",
            amount: Math.max(0, item.amount),
            category: item.category || "General",
            paymentMode: item.paymentMode,
            date: item.date || fallbackDate,
            isPaid: item.isPaid ?? true,
          }));
          return {
            expenses: [...created, ...state.expenses],
          };
        }),

      toggleExpensePaid: (id) =>
        set((state) => ({
          expenses: state.expenses.map((item) =>
            item.id === id ? { ...item, isPaid: !item.isPaid } : item
          ),
        })),

      toggleDailyUsageForDate: (usageId, date) =>
        set((state) => {
          const existing = state.expenses.find(
            (e) => e.dailyUsageId === usageId && e.date === date
          );
          if (existing) {
            return {
              expenses: state.expenses.map((e) =>
                e.id === existing.id ? { ...e, isPaid: !e.isPaid } : e
              ),
            };
          }
          const usage = state.dailyUsages.find((u) => u.id === usageId);
          if (!usage) return state;
          return {
            expenses: [
              {
                id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                date,
                name: usage.name,
                amount: usage.amount,
                category: usage.category,
                paymentMode: usage.paymentMode,
                isPaid: true,
                dailyUsageId: usage.id,
              },
              ...state.expenses,
            ],
          };
        }),

      moveExpenseToDate: (id, targetDate) =>
        set((state) => ({
          expenses: state.expenses.map((item) =>
            item.id === id ? { ...item, date: targetDate } : item
          ),
        })),

      deleteExpense: (id) =>
        set((state) => ({
          expenses: state.expenses.filter((item) => item.id !== id),
        })),

      addFixedBill: (bill) =>
        set((state) => ({
          fixedBills: [
            ...state.fixedBills,
            {
              ...bill,
              id: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),

      toggleFixedBillPaid: (id) =>
        set((state) => ({
          fixedBills: state.fixedBills.map((b) =>
            b.id === id ? { ...b, isPaid: !b.isPaid } : b
          ),
        })),

      markBillNotified: (id) =>
        set((state) => ({
          notifiedBillIds: state.notifiedBillIds.includes(id)
            ? state.notifiedBillIds
            : [...state.notifiedBillIds, id],
        })),

      resetFixedBillsMonth: () =>
        set((state) => ({
          fixedBills: state.fixedBills.map((b) => ({ ...b, isPaid: false })),
          notifiedBillIds: [],
        })),

      deleteFixedBill: (id) =>
        set((state) => ({
          fixedBills: state.fixedBills.filter((b) => b.id !== id),
        })),

      addDailyUsage: (usage) =>
        set((state) => ({
          dailyUsages: [
            ...state.dailyUsages,
            {
              ...usage,
              id: `du-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),

      deleteDailyUsage: (id) =>
        set((state) => ({
          dailyUsages: state.dailyUsages.filter((u) => u.id !== id),
        })),

      getDailySummary: () => {
        const state = get();
        return calculateDailySummary({
          salaryConfig: state.salaryConfig,
          fixedBills: state.fixedBills,
          expenses: state.expenses,
        });
      },

      resetAllData: () => set({ ...EMPTY_STATE }),
    }),
    {
      name: "mon-exp-finance-store-v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        isConfigured: state.isConfigured,
        salaryConfig: state.salaryConfig,
        fixedBills: state.fixedBills,
        dailyUsages: state.dailyUsages,
        expenses: state.expenses,
        notifiedBillIds: state.notifiedBillIds,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
