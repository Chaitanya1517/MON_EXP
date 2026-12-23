"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Smartphone,
  Banknote,
  CreditCard,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary, PaymentMode, toDateKey } from "@/lib/finance";
import { getAllCategoryNames, getCategoryMeta } from "@/lib/categories";
import { formatINR } from "@/lib/format";
import { useClientTodayKey } from "@/lib/use-client-date";
import { cn } from "@/lib/utils";

const PAYMENT_MODES: {
  id: PaymentMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "UPI", label: "UPI", icon: Smartphone },
  { id: "Cash", label: "Cash", icon: Banknote },
  { id: "Card", label: "Card", icon: CreditCard },
];

const KEYWORD_RULES: {
  keywords: string[];
  category: string;
  mode: PaymentMode;
}[] = [
  {
    keywords: [
      "swiggy",
      "zomato",
      "coffee",
      "cafe",
      "lunch",
      "dinner",
      "chai",
      "tea",
    ],
    category: "Food & Dining",
    mode: "UPI",
  },
  {
    keywords: ["uber", "ola", "metro", "rapido", "cab", "auto", "fuel"],
    category: "Transport",
    mode: "UPI",
  },
  {
    keywords: ["blinkit", "zepto", "bigbasket", "instamart", "grocer", "milk"],
    category: "Groceries",
    mode: "UPI",
  },
  {
    keywords: ["amazon", "flipkart", "myntra", "zara", "shopping"],
    category: "Shopping",
    mode: "Card",
  },
  {
    keywords: ["pharmacy", "apollo", "med", "doctor", "clinic"],
    category: "Health",
    mode: "UPI",
  },
  {
    keywords: ["netflix", "spotify", "movie", "pvr", "inox", "bookmyshow"],
    category: "Entertainment",
    mode: "Card",
  },
];

export function QuickAddFabAndSheet() {
  const quickAddOpen = useFinanceStore((s) => s.quickAddOpen);
  const setQuickAddOpen = useFinanceStore((s) => s.setQuickAddOpen);
  const addExpense = useFinanceStore((s) => s.addExpense);
  const isConfigured = useFinanceStore((s) => s.isConfigured);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const customCategories = useFinanceStore((s) => s.customCategories);
  const setOverspendPrompt = useFinanceStore((s) => s.setOverspendPrompt);
  const allCategories = getAllCategoryNames(customCategories);

  const todayKey = useClientTodayKey();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food & Dining");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("UPI");
  const [customDate, setCustomDate] = useState("");
  const effectiveDate = customDate || todayKey;
  const [isPlannedOnly, setIsPlannedOnly] = useState(false);
  const [autoSuggested, setAutoSuggested] = useState(false);
  const [wastageWarning, setWastageWarning] = useState<{
    overBy: number;
    numericAmount: number;
  } | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    const lower = val.toLowerCase().trim();
    if (!lower) {
      setAutoSuggested(false);
      return;
    }

    const pastMatch = expenses.find(
      (e) =>
        e.name.toLowerCase().includes(lower) ||
        lower.includes(e.name.toLowerCase().split(" ")[0])
    );
    if (pastMatch && lower.length >= 3) {
      setCategory(pastMatch.category);
      setPaymentMode(pastMatch.paymentMode);
      setAutoSuggested(true);
      return;
    }

    for (const rule of KEYWORD_RULES) {
      if (rule.keywords.some((kw) => lower.includes(kw))) {
        setCategory(rule.category);
        setPaymentMode(rule.mode);
        setAutoSuggested(true);
        return;
      }
    }

    setAutoSuggested(false);
  };

  const commitExpense = (numericAmount: number) => {
    const usedDate = effectiveDate || toDateKey(new Date());
    addExpense({
      name: name.trim(),
      amount: numericAmount,
      category,
      paymentMode,
      date: usedDate,
      isPaid: !isPlannedOnly,
    });

    if (!isPlannedOnly && isConfigured) {
      const nextExpenses = [
        {
          id: "temp",
          name: name.trim(),
          amount: numericAmount,
          category,
          paymentMode,
          date: usedDate,
          isPaid: true,
        },
        ...expenses,
      ];
      const nextSummary = calculateDailySummary({
        salaryConfig,
        fixedBills,
        expenses: nextExpenses,
        referenceDate: new Date(),
      });
      if (nextSummary.safeToSpendToday < 0) {
        setOverspendPrompt({
          overBy: Math.abs(nextSummary.safeToSpendToday),
          recommendedTomorrow: Math.max(
            0,
            nextSummary.projectedTomorrowSafeToSpend
          ),
        });
      }
    }

    setName("");
    setAmount("");
    setCategory("Food & Dining");
    setPaymentMode("UPI");
    setCustomDate("");
    setIsPlannedOnly(false);
    setAutoSuggested(false);
    setWastageWarning(null);
    setQuickAddOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!name.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }

    if (!isPlannedOnly && isConfigured) {
      const summary = calculateDailySummary({
        salaryConfig,
        fixedBills,
        expenses,
        referenceDate: new Date(),
      });

      if (numericAmount > summary.safeToSpendToday) {
        const overBy = Math.max(1, numericAmount - summary.safeToSpendToday);
        setWastageWarning({ overBy, numericAmount });
        return;
      }
    }

    commitExpense(numericAmount);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        aria-label="Quick add expense"
        className={cn(
          "fixed z-40 right-5 bottom-24 md:bottom-8 md:right-8",
          "min-h-[44px] flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium text-white",
          "bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500",
          "shadow-[0_0_28px_rgba(168,85,247,0.5)] hover:shadow-[0_0_36px_rgba(217,70,239,0.7)]",
          "border border-fuchsia-400/35 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]",
          "cursor-pointer"
        )}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-fuchsia-500/30 animate-ping opacity-20 pointer-events-none"
        />
        <Plus className="h-4 w-4 relative z-10" />
        <span className="relative z-10">Quick Add</span>
      </button>

      <Sheet open={quickAddOpen} onOpenChange={setQuickAddOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md bg-zinc-950/95 backdrop-blur-2xl border-white/10 text-zinc-50 overflow-y-auto"
        >
          <SheetHeader className="pb-4 border-b border-white/5">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-medium uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Instant Expense</span>
            </div>
            <SheetTitle className="text-xl font-semibold text-zinc-50">
              Log an Expense
            </SheetTitle>
            <SheetDescription className="text-zinc-400">
              Updates your Safe-to-Spend balance and rollover projection in real time.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5 px-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label
                  htmlFor="expense-amount"
                  className="text-zinc-300 text-xs uppercase tracking-wider"
                >
                  Amount (INR)
                </Label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-medium text-lg">
                    ₹
                  </span>
                  <Input
                    id="expense-amount"
                    type="number"
                    inputMode="decimal"
                    min="1"
                    step="any"
                    required
                    placeholder="450"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8 h-12 text-xl font-semibold tabular-nums bg-zinc-900/70 border-white/10 text-zinc-50 placeholder:text-zinc-600 focus-visible:ring-indigo-500/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="expense-date"
                  className="text-zinc-300 text-xs uppercase tracking-wider"
                >
                  Date
                </Label>
                <Input
                  id="expense-date"
                  type="date"
                  value={effectiveDate}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="h-12 bg-zinc-900/70 border-white/10 text-zinc-50 tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="expense-title"
                  className="text-zinc-300 text-xs uppercase tracking-wider"
                >
                  Description
                </Label>
                {autoSuggested && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-indigo-300 font-medium">
                    <Sparkles className="h-3 w-3" />
                    Auto-suggested
                  </span>
                )}
              </div>
              <Input
                id="expense-title"
                type="text"
                required
                placeholder="e.g., Swiggy Dinner or Metro Pass"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="h-11 bg-zinc-900/70 border-white/10 text-zinc-50 placeholder:text-zinc-600 focus-visible:ring-indigo-500/50"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300 text-xs uppercase tracking-wider">
                Payment Mode
              </Label>
              <div className="grid grid-cols-3 gap-2.5">
                {PAYMENT_MODES.map((mode) => {
                  const Icon = mode.icon;
                  const active = paymentMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPaymentMode(mode.id)}
                      className={cn(
                        "min-h-[44px] flex flex-col items-center justify-center gap-1.5 rounded-xl py-3 px-2 border text-xs font-medium transition-all cursor-pointer",
                        active
                          ? "bg-indigo-500/15 border-indigo-400/50 text-indigo-200 shadow-[0_0_16px_rgba(99,102,241,0.2)]"
                          : "bg-zinc-900/50 border-white/5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-300 text-xs uppercase tracking-wider">
                Category
              </Label>
              <div className="flex flex-wrap gap-2">
                {allCategories.map((cat) => {
                  const meta = getCategoryMeta(cat, customCategories);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "min-h-[36px] inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
                        category === cat
                          ? "bg-zinc-100 text-zinc-950 border-zinc-100"
                          : "bg-zinc-900/60 text-zinc-400 border-white/5 hover:border-white/15 hover:text-zinc-200"
                      )}
                    >
                      <span>{meta.emoji}</span>
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-zinc-900/50 border border-white/5 p-3.5">
              <div>
                <p className="text-sm font-medium text-zinc-200">
                  Save as Planned (Unpaid)
                </p>
                <p className="text-xs text-zinc-500">
                  Add to checklist without deducting until ticked
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isPlannedOnly}
                onClick={() => setIsPlannedOnly((v) => !v)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-white/10 transition-colors",
                  isPlannedOnly ? "bg-indigo-500" : "bg-zinc-800"
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200",
                    isPlannedOnly ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>
            </div>

            <Button
              type="submit"
              className="w-full min-h-[44px] h-11 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-medium shadow-[0_0_20px_rgba(168,85,247,0.4)] cursor-pointer"
            >
              {isPlannedOnly ? "Add to Plan" : "Record Expense"}
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <AnimatePresence>
        {wastageWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              role="alertdialog"
              aria-modal="true"
              className="w-full max-w-md rounded-3xl bg-zinc-950 border border-amber-500/30 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-zinc-100">
                    Daily Safe Limit Exceeded
                  </h3>
                  <p className="text-sm text-zinc-400 mt-1 tabular-nums">
                    This will put you{" "}
                    <span className="text-amber-300 font-semibold">
                      {formatINR(Math.round(wastageWarning.overBy))}
                    </span>{" "}
                    over your daily safe limit. Proceed anyway?
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setWastageWarning(null)}
                  className="min-h-[44px] text-zinc-300 hover:bg-zinc-900 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => commitExpense(wastageWarning.numericAmount)}
                  className="min-h-[44px] bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
                >
                  Adjust Tomorrow&apos;s Limit
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
