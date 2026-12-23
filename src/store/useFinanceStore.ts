"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  calculateDailySummary,
  CustomCategory,
  DailySummaryResult,
  DailyUsageItem,
  ExpenseItem,
  FixedBillItem,
  GoalItem,
  PaymentMode,
  SalaryConfig,
  SubscriptionItem,
  toDateKey,
} from "@/lib/finance";

export interface FinanceState {
  isConfigured: boolean;
  userName: string;
  salaryConfig: SalaryConfig;
  fixedBills: FixedBillItem[];
  dailyUsages: DailyUsageItem[];
  expenses: ExpenseItem[];
  goals: GoalItem[];
  subscriptions: SubscriptionItem[];
  customCategories: CustomCategory[];
  notifiedBillIds: string[];
  tomorrowLimitOverride: number | null;
  completedDailyTasks: Record<string, string[]>;
  zenMode: boolean;

  noSpendDeclaredDate: string | null;
  noSpendBrokenDate: string | null;
  noSpendStreak: number;
  noSpendBadges: number;

  sidebarCollapsed: boolean;
  quickAddOpen: boolean;
  aiChatOpen: boolean;
  reviewSheetOpen: boolean;
  overspendPrompt: { overBy: number; recommendedTomorrow: number } | null;

  setUserName: (name: string) => void;
  setSalaryConfig: (config: SalaryConfig) => void;
  setConfigured: (configured: boolean) => void;
  toggleZenMode: () => void;
  setTomorrowLimitOverride: (limit: number | null) => void;
  setOverspendPrompt: (
    prompt: { overBy: number; recommendedTomorrow: number } | null
  ) => void;
  toggleDailyTask: (dateKey: string, taskId: string) => void;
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

  addGoal: (goal: Omit<GoalItem, "id" | "currentAmount">) => void;
  contributeToGoal: (id: string, amount: number, date?: string) => void;
  deleteGoal: (id: string) => void;

  declareNoSpendDay: (todayKey: string) => void;
  clearNoSpendBroken: () => void;

  addSubscription: (sub: Omit<SubscriptionItem, "id">) => void;
  markSubscriptionUsed: (id: string, date: string) => void;
  deleteSubscription: (id: string) => void;

  addCustomCategory: (cat: Omit<CustomCategory, "id">) => void;
  deleteCustomCategory: (id: string) => void;

  getDailySummary: () => DailySummaryResult;
  resetAllData: () => void;
}

const EMPTY_STATE: Pick<
  FinanceState,
  | "isConfigured"
  | "userName"
  | "salaryConfig"
  | "fixedBills"
  | "dailyUsages"
  | "expenses"
  | "goals"
  | "subscriptions"
  | "customCategories"
  | "notifiedBillIds"
  | "tomorrowLimitOverride"
  | "completedDailyTasks"
  | "zenMode"
  | "noSpendDeclaredDate"
  | "noSpendBrokenDate"
  | "noSpendStreak"
  | "noSpendBadges"
> = {
  isConfigured: false,
  userName: "",
  salaryConfig: {
    monthlySalary: 0,
    extraIncome: 0,
    savingsPercent: 20,
  },
  fixedBills: [],
  dailyUsages: [],
  expenses: [],
  goals: [],
  subscriptions: [],
  customCategories: [],
  notifiedBillIds: [],
  tomorrowLimitOverride: null,
  completedDailyTasks: {},
  zenMode: false,
  noSpendDeclaredDate: null,
  noSpendBrokenDate: null,
  noSpendStreak: 0,
  noSpendBadges: 0,
};

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set, get) => ({
      ...EMPTY_STATE,
      sidebarCollapsed: false,
      quickAddOpen: false,
      aiChatOpen: false,
      reviewSheetOpen: false,
      overspendPrompt: null,

      setUserName: (userName) => set({ userName }),
      setSalaryConfig: (salaryConfig) => set({ salaryConfig }),
      setConfigured: (isConfigured) => set({ isConfigured }),
      toggleZenMode: () => set((state) => ({ zenMode: !state.zenMode })),
      setTomorrowLimitOverride: (tomorrowLimitOverride) =>
        set({ tomorrowLimitOverride }),
      setOverspendPrompt: (overspendPrompt) => set({ overspendPrompt }),
      toggleDailyTask: (dateKey, taskId) =>
        set((state) => {
          const current = state.completedDailyTasks[dateKey] ?? [];
          const next = current.includes(taskId)
            ? current.filter((id) => id !== taskId)
            : [...current, taskId];
          return {
            completedDailyTasks: {
              ...state.completedDailyTasks,
              [dateKey]: next,
            },
          };
        }),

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
        set((state) => {
          const usedDate = date || toDateKey(new Date());
          const brokeChallenge =
            isPaid && state.noSpendDeclaredDate === usedDate;
          return {
            noSpendDeclaredDate: brokeChallenge
              ? null
              : state.noSpendDeclaredDate,
            noSpendBrokenDate: brokeChallenge
              ? usedDate
              : state.noSpendBrokenDate,
            expenses: [
              {
                id: `exp-${Date.now()}-${Math.random()
                  .toString(36)
                  .slice(2, 6)}`,
                name: name.trim() || "Untitled Expense",
                amount: Math.max(0, amount),
                category: category || "General",
                paymentMode,
                date: usedDate,
                isPaid,
                dailyUsageId,
              },
              ...state.expenses,
            ],
          };
        }),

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
          const brokeChallenge = created.some(
            (c) => c.isPaid && c.date === state.noSpendDeclaredDate
          );
          return {
            noSpendDeclaredDate: brokeChallenge
              ? null
              : state.noSpendDeclaredDate,
            noSpendBrokenDate: brokeChallenge
              ? state.noSpendDeclaredDate
              : state.noSpendBrokenDate,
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
          const brokeChallenge = state.noSpendDeclaredDate === date;
          return {
            noSpendDeclaredDate: brokeChallenge
              ? null
              : state.noSpendDeclaredDate,
            noSpendBrokenDate: brokeChallenge
              ? date
              : state.noSpendBrokenDate,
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

      addGoal: (goal) =>
        set((state) => ({
          goals: [
            ...state.goals,
            {
              ...goal,
              id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              currentAmount: 0,
            },
          ],
        })),

      contributeToGoal: (id, amount, date) =>
        set((state) => {
          const safeAmount = Math.max(0, amount);
          const targetGoal = state.goals.find((g) => g.id === id);
          if (!targetGoal || safeAmount <= 0) return state;

          const usedDate = date || toDateKey(new Date());
          return {
            goals: state.goals.map((g) =>
              g.id === id
                ? { ...g, currentAmount: g.currentAmount + safeAmount }
                : g
            ),
            expenses: [
              {
                id: `exp-goal-${Date.now()}-${Math.random()
                  .toString(36)
                  .slice(2, 6)}`,
                date: usedDate,
                name: `Goal: ${targetGoal.name}`,
                amount: safeAmount,
                category: "Savings Goal",
                paymentMode: "UPI",
                isPaid: true,
              },
              ...state.expenses,
            ],
          };
        }),

      deleteGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),

      declareNoSpendDay: (todayKey) =>
        set((state) => {
          const hasPaidToday = state.expenses.some(
            (e) => e.isPaid && e.date === todayKey
          );
          if (hasPaidToday) {
            return {
              noSpendDeclaredDate: null,
              noSpendBrokenDate: todayKey,
            };
          }
          if (state.noSpendDeclaredDate === todayKey) {
            return state;
          }
          return {
            noSpendDeclaredDate: todayKey,
            noSpendBrokenDate: null,
            noSpendStreak: state.noSpendStreak + 1,
            noSpendBadges: state.noSpendBadges + 1,
          };
        }),

      clearNoSpendBroken: () => set({ noSpendBrokenDate: null }),

      addSubscription: (sub) =>
        set((state) => ({
          subscriptions: [
            ...state.subscriptions,
            {
              ...sub,
              id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),

      markSubscriptionUsed: (id, date) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((s) =>
            s.id === id ? { ...s, lastUsedDate: date } : s
          ),
        })),

      deleteSubscription: (id) =>
        set((state) => ({
          subscriptions: state.subscriptions.filter((s) => s.id !== id),
        })),

      addCustomCategory: (cat) =>
        set((state) => ({
          customCategories: [
            ...state.customCategories,
            {
              ...cat,
              id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            },
          ],
        })),

      deleteCustomCategory: (id) =>
        set((state) => ({
          customCategories: state.customCategories.filter((c) => c.id !== id),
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
        userName: state.userName,
        salaryConfig: state.salaryConfig,
        fixedBills: state.fixedBills,
        dailyUsages: state.dailyUsages,
        expenses: state.expenses,
        goals: state.goals,
        subscriptions: state.subscriptions,
        customCategories: state.customCategories,
        notifiedBillIds: state.notifiedBillIds,
        tomorrowLimitOverride: state.tomorrowLimitOverride,
        completedDailyTasks: state.completedDailyTasks,
        zenMode: state.zenMode,
        noSpendDeclaredDate: state.noSpendDeclaredDate,
        noSpendBrokenDate: state.noSpendBrokenDate,
        noSpendStreak: state.noSpendStreak,
        noSpendBadges: state.noSpendBadges,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
