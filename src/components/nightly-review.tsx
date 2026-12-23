"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Moon,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary, PaymentMode, toDateKey } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DraftRow {
  id: string;
  name: string;
  amount: string;
  category: string;
  paymentMode: PaymentMode;
}

const CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Shopping",
  "Health",
  "Entertainment",
  "General",
];

const PAYMENT_MODES: PaymentMode[] = ["UPI", "Cash", "Card"];

interface ReviewOutcome {
  totalTodayAfterSave: number;
  safeLimit: number;
  delta: number; // positive = saved, negative = over
  tomorrowLimit: number;
  newlyLoggedTotal: number;
  tips: string[];
}

export function NightlyReviewForm({
  onClose,
}: {
  onClose?: () => void;
}) {
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const addMultipleExpenses = useFinanceStore((s) => s.addMultipleExpenses);
  const setOverspendPrompt = useFinanceStore((s) => s.setOverspendPrompt);

  const [rows, setRows] = useState<DraftRow[]>([
    {
      id: "row-1",
      name: "",
      amount: "",
      category: "Food & Dining",
      paymentMode: "UPI",
    },
  ]);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        name: "",
        amount: "",
        category: "Food & Dining",
        paymentMode: "UPI",
      },
    ]);
  };

  const updateRow = (id: string, patch: Partial<DraftRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = rows
      .map((r) => ({
        name: r.name.trim(),
        amount: parseFloat(r.amount),
        category: r.category,
        paymentMode: r.paymentMode,
      }))
      .filter((r) => r.name.length > 0 && !Number.isNaN(r.amount) && r.amount > 0);

    if (valid.length === 0) return;

    const now = new Date();
    const todayKey = toDateKey(now);

    const beforeSummary = calculateDailySummary({
      salaryConfig,
      fixedBills,
      expenses,
      referenceDate: now,
    });

    const newlyLoggedTotal = valid.reduce((s, r) => s + r.amount, 0);

    addMultipleExpenses(
      valid.map((v) => ({
        ...v,
        date: todayKey,
        isPaid: true,
      }))
    );

    const totalTodayAfterSave = beforeSummary.spentToday + newlyLoggedTotal;
    const safeLimit = Math.max(0, beforeSummary.todayAllowance);
    const delta = safeLimit - totalTodayAfterSave;

    const futureDays = Math.max(1, beforeSummary.remainingDaysInMonth - 1);
    const remainingPoolAfterToday =
      beforeSummary.totalIncome -
      beforeSummary.totalFixedBills -
      beforeSummary.savingsTarget -
      (beforeSummary.spentBeforeToday + totalTodayAfterSave);
    const tomorrowLimit =
      beforeSummary.remainingDaysInMonth > 1
        ? remainingPoolAfterToday / futureDays
        : safeLimit - totalTodayAfterSave;

    const tips: string[] = [];
    if (delta < 0) {
      const overBy = Math.abs(delta);
      const foodSpend = valid
        .filter((v) => v.category === "Food & Dining")
        .reduce((s, v) => s + v.amount, 0);

      if (foodSpend > 0) {
        tips.push(
          `Reduce food delivery by ${formatINR(
            Math.min(foodSpend, Math.round(overBy))
          )} tomorrow to offset today's spike.`
        );
      } else {
        tips.push(
          `Trim ${formatINR(
            Math.round(overBy / Math.min(3, futureDays))
          )}/day over the next ${Math.min(3, futureDays)} days to recover.`
        );
      }

      const subBill = fixedBills.find(
        (b) => b.category === "Subscription" && !b.isPaid
      );
      if (subBill) {
        tips.push(
          `Consider pausing ${subBill.name} (${formatINR(
            subBill.amount
          )}/mo) to free up flexible cash.`
        );
      } else {
        tips.push(
          `Tomorrow's safe limit automatically adjusts down to ${formatINR(
            Math.round(Math.max(0, tomorrowLimit))
          )}.`
        );
      }
    }

    setOutcome({
      totalTodayAfterSave,
      safeLimit,
      delta,
      tomorrowLimit,
      newlyLoggedTotal,
      tips,
    });

    if (delta < 0) {
      setOverspendPrompt({
        overBy: Math.abs(delta),
        recommendedTomorrow: Math.max(0, tomorrowLimit),
      });
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleSave} className="space-y-3">
        {rows.map((row, index) => (
          <div
            key={row.id}
            className="rounded-2xl bg-zinc-900/60 border border-white/5 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
                Entry #{index + 1}
              </span>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  aria-label="Remove entry"
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <Input
                placeholder="What did you spend on?"
                value={row.name}
                onChange={(e) => updateRow(row.id, { name: e.target.value })}
                className="sm:col-span-5 h-10 bg-zinc-950/70 border-white/10 text-zinc-100"
              />
              <Input
                type="number"
                min="1"
                step="any"
                placeholder="₹ Amount"
                value={row.amount}
                onChange={(e) => updateRow(row.id, { amount: e.target.value })}
                className="sm:col-span-3 h-10 bg-zinc-950/70 border-white/10 text-zinc-100 tabular-nums"
              />
              <select
                value={row.category}
                onChange={(e) =>
                  updateRow(row.id, { category: e.target.value })
                }
                aria-label="Category"
                className="sm:col-span-2 h-10 rounded-md bg-zinc-950/80 border border-white/10 px-2 text-xs text-zinc-100 outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-zinc-950">
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={row.paymentMode}
                onChange={(e) =>
                  updateRow(row.id, {
                    paymentMode: e.target.value as PaymentMode,
                  })
                }
                aria-label="Payment mode"
                className="sm:col-span-2 h-10 rounded-md bg-zinc-950/80 border border-white/10 px-2 text-xs text-zinc-100 outline-none"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m} className="bg-zinc-950">
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={addRow}
            className="min-h-[44px] border-white/10 bg-zinc-900/50 text-zinc-200 hover:bg-zinc-800 gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add another</span>
          </Button>

          <Button
            type="submit"
            className="min-h-[44px] px-6 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-medium cursor-pointer"
          >
            Save Today&apos;s Spend
          </Button>
        </div>
      </form>

      {/* Adjustment Tips Panel */}
      {outcome && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "rounded-3xl border p-5 space-y-3",
            outcome.delta >= 0
              ? "bg-emerald-500/10 border-emerald-500/30"
              : "bg-rose-500/10 border-rose-500/30"
          )}
        >
          <div className="flex items-start gap-3">
            {outcome.delta >= 0 ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p
                className={cn(
                  "text-sm font-semibold tabular-nums",
                  outcome.delta >= 0 ? "text-emerald-200" : "text-rose-200"
                )}
              >
                {outcome.delta >= 0
                  ? `ON TRACK — you saved ${formatINR(
                      Math.round(outcome.delta)
                    )}; tomorrow's limit rises to ${formatINR(
                      Math.round(outcome.tomorrowLimit)
                    )}.`
                  : `OVER PLAN by ${formatINR(
                      Math.round(Math.abs(outcome.delta))
                    )}`}
              </p>
              <p className="text-xs text-zinc-400 tabular-nums">
                Today&apos;s total: {formatINR(Math.round(outcome.totalTodayAfterSave))}{" "}
                vs Safe Limit: {formatINR(Math.round(outcome.safeLimit))}
              </p>
            </div>
          </div>

          {outcome.tips.length > 0 && (
            <ul className="space-y-1.5 pl-8 text-xs text-zinc-200 list-disc tabular-nums">
              {outcome.tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          )}

          {onClose && (
            <div className="flex justify-end pt-1">
              <Button
                type="button"
                variant="ghost"
                onClick={onClose}
                className="text-xs text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Done
              </Button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

export function NightlyReviewSheet() {
  const reviewSheetOpen = useFinanceStore((s) => s.reviewSheetOpen);
  const setReviewSheetOpen = useFinanceStore((s) => s.setReviewSheetOpen);

  return (
    <Sheet open={reviewSheetOpen} onOpenChange={setReviewSheetOpen}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl bg-zinc-950/95 backdrop-blur-2xl border-white/10 text-zinc-50 overflow-y-auto"
      >
        <SheetHeader className="pb-4 border-b border-white/5">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-medium uppercase tracking-wider">
            <Moon className="h-3.5 w-3.5" />
            <span>Nightly Review Loop</span>
          </div>
          <SheetTitle className="text-xl font-semibold text-zinc-50 flex items-center gap-2">
            <span>Log Today&apos;s Spend</span>
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </SheetTitle>
          <SheetDescription className="text-zinc-400">
            Batch-log everything you actually spent today to calibrate tomorrow&apos;s rollover limit.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          <NightlyReviewForm onClose={() => setReviewSheetOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
