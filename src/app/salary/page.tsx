"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import {
  Wallet,
  PiggyBank,
  Sparkles,
  ReceiptText,
  Plus,
  Trash2,
  Repeat,
  ArrowRight,
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import {
  BillCategory,
  DailyUsageItem,
  FixedBillItem,
  PaymentMode,
} from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { triggerCelebration } from "@/lib/celebrate";
import { PdfStatementUploader } from "@/components/pdf-statement-uploader";
import { CustomCategoriesCard } from "@/components/custom-categories-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PRESETS = [10, 20, 30] as const;

const BILL_CATEGORIES: BillCategory[] = [
  "Rent",
  "EMI",
  "Subscription",
  "Utility",
  "Insurance",
];

const USAGE_CATEGORIES = [
  "Transport",
  "Food & Dining",
  "Fuel",
  "Groceries",
  "General",
];

const PAYMENT_MODES: PaymentMode[] = ["UPI", "Cash", "Card"];

export default function SalarySetupPage() {
  const router = useRouter();
  const storeSalaryConfig = useFinanceStore((s) => s.salaryConfig);
  const storeFixedBills = useFinanceStore((s) => s.fixedBills);
  const storeDailyUsages = useFinanceStore((s) => s.dailyUsages);
  const saveSetup = useFinanceStore((s) => s.saveSetup);
  const addFixedBill = useFinanceStore((s) => s.addFixedBill);

  // Local editable draft initialized from store
  const [monthlySalary, setMonthlySalary] = useState<string>(
    storeSalaryConfig.monthlySalary > 0
      ? String(storeSalaryConfig.monthlySalary)
      : ""
  );
  const [extraIncome, setExtraIncome] = useState<string>(
    storeSalaryConfig.extraIncome > 0
      ? String(storeSalaryConfig.extraIncome)
      : ""
  );
  const [savingsPercent, setSavingsPercent] = useState<number>(
    storeSalaryConfig.savingsPercent || 20
  );
  const [bouncedPreset, setBouncedPreset] = useState<number | null>(null);

  const [bills, setBills] = useState<FixedBillItem[]>(storeFixedBills);
  const [billName, setBillName] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billDueDay, setBillDueDay] = useState("5");
  const [billCategory, setBillCategory] = useState<BillCategory>("Rent");

  const [usages, setUsages] = useState<DailyUsageItem[]>(storeDailyUsages);
  const [usageName, setUsageName] = useState("");
  const [usageAmount, setUsageAmount] = useState("");
  const [usageCategory, setUsageCategory] = useState("Transport");
  const [usageMode, setUsageMode] = useState<PaymentMode>("UPI");

  const numericSalary = Math.max(0, parseFloat(monthlySalary) || 0);
  const numericExtra = Math.max(0, parseFloat(extraIncome) || 0);
  const totalIncome = numericSalary + numericExtra;
  const totalFixed = bills.reduce((sum, b) => sum + b.amount, 0);
  const savingsAmount = (numericSalary * savingsPercent) / 100;
  const flexible = Math.max(0, totalIncome - totalFixed - savingsAmount);

  const denom = Math.max(1, totalIncome);
  const fixedRatio =
    totalIncome > 0 ? Math.min(100, (totalFixed / denom) * 100) : 0;
  const savingsRatio =
    totalIncome > 0
      ? Math.min(100 - fixedRatio, (savingsAmount / denom) * 100)
      : 0;
  const flexibleRatio =
    totalIncome > 0 ? Math.max(0, 100 - fixedRatio - savingsRatio) : 0;

  const handlePresetClick = (pct: number) => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(10);
    }
    setSavingsPercent(pct);
    setBouncedPreset(pct);
    setTimeout(() => setBouncedPreset(null), 350);
  };

  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(billAmount);
    const due = Math.min(31, Math.max(1, parseInt(billDueDay, 10) || 1));
    if (!billName.trim() || Number.isNaN(amt) || amt <= 0) return;

    setBills((prev) => [
      ...prev,
      {
        id: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: billName.trim(),
        amount: amt,
        dueDay: due,
        category: billCategory,
        isPaid: false,
      },
    ]);
    setBillName("");
    setBillAmount("");
  };

  const handleAddUsage = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(usageAmount);
    if (!usageName.trim() || Number.isNaN(amt) || amt <= 0) return;

    setUsages((prev) => [
      ...prev,
      {
        id: `du-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: usageName.trim(),
        amount: amt,
        category: usageCategory,
        paymentMode: usageMode,
      },
    ]);
    setUsageName("");
    setUsageAmount("");
  };

  const handleSaveAndCalculate = () => {
    saveSetup({
      salaryConfig: {
        monthlySalary: numericSalary,
        extraIncome: numericExtra,
        savingsPercent,
      },
      fixedBills: bills,
      dailyUsages: usages,
    });
    triggerCelebration();
    setTimeout(() => {
      router.push("/");
    }, 320);
  };

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-6">
      <header className="text-center space-y-1.5">
        <p className="text-xs uppercase tracking-widest text-indigo-400 font-medium">
          Financial Blueprint
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
          Salary &amp; Commitments Setup
        </h1>
        <p className="text-sm text-zinc-400">
          Enter your real monthly income, fixed EMIs/bills, and recurring daily usages. Everything computes live from your numbers.
        </p>
      </header>

      <PdfStatementUploader
        onApplyParsed={({ detectedSalary, detectedBills }) => {
          if (detectedSalary !== null && detectedSalary > 0) {
            setMonthlySalary(String(detectedSalary));
          }
          if (detectedBills.length > 0) {
            for (const bill of detectedBills) {
              addFixedBill({
                name: bill.name,
                amount: bill.amount,
                dueDay: bill.dueDay,
                category: bill.category,
                isPaid: bill.isPaid,
              });
            }
            setBills((prev) => [...prev, ...detectedBills]);
          }
        }}
      />

      {/* Section A: Income */}
      <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <Wallet className="h-4 w-4 text-indigo-400" />
            <span>Section A — Income &amp; Savings</span>
          </h2>
          <span className="text-xs text-zinc-400 tabular-nums">
            Total: {formatINR(totalIncome)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="monthly-salary"
              className="text-xs uppercase tracking-wider text-zinc-400"
            >
              Monthly Salary (INR)
            </Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-medium">
                ₹
              </span>
              <Input
                id="monthly-salary"
                type="number"
                min="0"
                placeholder="e.g., 120000"
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(e.target.value)}
                className="pl-8 h-12 text-lg font-semibold tabular-nums bg-zinc-950/70 border-white/10 text-zinc-50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="extra-income"
              className="text-xs uppercase tracking-wider text-zinc-400"
            >
              Extra Income (INR)
            </Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-medium">
                ₹
              </span>
              <Input
                id="extra-income"
                type="number"
                min="0"
                placeholder="0"
                value={extraIncome}
                onChange={(e) => setExtraIncome(e.target.value)}
                className="pl-8 h-12 text-lg font-semibold tabular-nums bg-zinc-950/70 border-white/10 text-zinc-50"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <PiggyBank className="h-4 w-4 text-emerald-400" />
            <span>
              Savings Target:{" "}
              <strong className="text-emerald-300 tabular-nums">
                {formatINR(Math.round(savingsAmount))}
              </strong>{" "}
              ({savingsPercent}% of salary)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {PRESETS.map((pct) => {
              const isActive = savingsPercent === pct;
              const isBouncing = bouncedPreset === pct;

              return (
                <motion.button
                  key={pct}
                  type="button"
                  onClick={() => handlePresetClick(pct)}
                  whileTap={{ scale: 0.88 }}
                  animate={
                    isBouncing
                      ? { scale: [1, 1.18, 0.95, 1.04, 1] }
                      : { scale: 1 }
                  }
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  className={cn(
                    "min-h-[36px] rounded-full px-3.5 py-1 text-xs font-semibold border transition-colors tabular-nums cursor-pointer",
                    isActive
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
                      : "bg-zinc-950/60 border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
                  )}
                >
                  {pct}%
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section B: Fixed Bills & EMIs */}
      <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-rose-400" />
            <span>Section B — Fixed Bills &amp; EMIs</span>
          </h2>
          <span className="text-sm font-semibold text-zinc-200 tabular-nums">
            {formatINR(totalFixed)}
          </span>
        </div>

        <form
          onSubmit={handleAddBill}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <Input
            placeholder="Name (e.g., Home Rent, Car EMI)"
            value={billName}
            onChange={(e) => setBillName(e.target.value)}
            className="sm:col-span-4 h-11 bg-zinc-950/60 border-white/10 text-zinc-100"
          />
          <Input
            type="number"
            min="1"
            placeholder="₹ Amount"
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
            className="sm:col-span-3 h-11 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums"
          />
          <Input
            type="number"
            min="1"
            max="31"
            placeholder="Due day"
            value={billDueDay}
            onChange={(e) => setBillDueDay(e.target.value)}
            className="sm:col-span-2 h-11 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums"
          />
          <select
            value={billCategory}
            onChange={(e) => setBillCategory(e.target.value as BillCategory)}
            aria-label="Bill category"
            className="sm:col-span-2 h-11 rounded-md bg-zinc-950/80 border border-white/10 px-2.5 text-xs text-zinc-100 outline-none"
          >
            {BILL_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-zinc-950">
                {c}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            className="sm:col-span-1 h-11 bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            aria-label="Add bill"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        {bills.length === 0 ? (
          <p className="text-xs text-zinc-500 py-2">
            No fixed bills added yet. Add Rent, EMIs, Subscriptions, or Utilities above.
          </p>
        ) : (
          <ul className="space-y-2">
            {bills.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-950/50 border border-white/5 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-100 truncate">
                    {b.name}
                  </p>
                  <p className="text-[11px] text-zinc-500 tabular-nums">
                    {b.category} • Due day {b.dueDay}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                    {formatINR(b.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setBills((prev) => prev.filter((item) => item.id !== b.id))
                    }
                    aria-label="Delete bill"
                    className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section C: Daily Usages */}
      <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <Repeat className="h-4 w-4 text-emerald-400" />
              <span>Section C — Daily Usages</span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Auto-populates your Today&apos;s Plan checklist every day (e.g., Metro, Coffee, Fuel).
            </p>
          </div>
          <span className="text-sm font-semibold text-zinc-200 tabular-nums">
            {formatINR(usages.reduce((s, u) => s + u.amount, 0))}/day
          </span>
        </div>

        <form
          onSubmit={handleAddUsage}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
        >
          <Input
            placeholder="Daily item (e.g., Metro, Lunch)"
            value={usageName}
            onChange={(e) => setUsageName(e.target.value)}
            className="sm:col-span-4 h-11 bg-zinc-950/60 border-white/10 text-zinc-100"
          />
          <Input
            type="number"
            min="1"
            placeholder="₹ Amount"
            value={usageAmount}
            onChange={(e) => setUsageAmount(e.target.value)}
            className="sm:col-span-3 h-11 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums"
          />
          <select
            value={usageCategory}
            onChange={(e) => setUsageCategory(e.target.value)}
            aria-label="Daily usage category"
            className="sm:col-span-2 h-11 rounded-md bg-zinc-950/80 border border-white/10 px-2.5 text-xs text-zinc-100 outline-none"
          >
            {USAGE_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-zinc-950">
                {c}
              </option>
            ))}
          </select>
          <select
            value={usageMode}
            onChange={(e) => setUsageMode(e.target.value as PaymentMode)}
            aria-label="Default payment mode"
            className="sm:col-span-2 h-11 rounded-md bg-zinc-950/80 border border-white/10 px-2.5 text-xs text-zinc-100 outline-none"
          >
            {PAYMENT_MODES.map((m) => (
              <option key={m} value={m} className="bg-zinc-950">
                {m}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            className="sm:col-span-1 h-11 bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            aria-label="Add daily usage"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        {usages.length === 0 ? (
          <p className="text-xs text-zinc-500 py-2">
            No daily recurring items added yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {usages.map((u) => (
              <li
                key={u.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-950/50 border border-white/5 px-4 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-100 truncate">
                    {u.name}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {u.category} • {u.paymentMode}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                    {formatINR(u.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setUsages((prev) =>
                        prev.filter((item) => item.id !== u.id)
                      )
                    }
                    aria-label="Delete daily item"
                    className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <CustomCategoriesCard />

      {/* Live Split Bar Card */}
      <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-100">
            Live Split Bar
          </h2>
          <span className="text-xs text-zinc-400 tabular-nums">
            Total Income: {formatINR(totalIncome)}
          </span>
        </div>

        <LayoutGroup>
          <div className="h-5 w-full rounded-full bg-zinc-950/80 border border-white/5 p-1 flex items-center gap-1 overflow-hidden">
            {fixedRatio > 0 && (
              <motion.div
                layout
                layoutId="split-fixed"
                style={{ width: `${fixedRatio}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="h-full rounded-full bg-rose-500/85"
              />
            )}
            {savingsRatio > 0 && (
              <motion.div
                layout
                layoutId="split-savings"
                style={{ width: `${savingsRatio}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="h-full rounded-full bg-emerald-500/85"
              />
            )}
            {flexibleRatio > 0 && (
              <motion.div
                layout
                layoutId="split-flexible"
                style={{ width: `${flexibleRatio}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                className="h-full rounded-full bg-indigo-500/85"
              />
            )}
          </div>
        </LayoutGroup>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="rounded-2xl bg-zinc-950/50 border border-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs text-rose-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <ReceiptText className="h-3.5 w-3.5" />
                Fixed
              </span>
              <span className="tabular-nums">{fixedRatio.toFixed(0)}%</span>
            </div>
            <p className="text-base font-semibold text-zinc-100 tabular-nums mt-1.5">
              {formatINR(totalFixed)}
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-950/50 border border-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs text-emerald-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <PiggyBank className="h-3.5 w-3.5" />
                Savings
              </span>
              <span className="tabular-nums">{savingsRatio.toFixed(0)}%</span>
            </div>
            <p className="text-base font-semibold text-zinc-100 tabular-nums mt-1.5">
              {formatINR(Math.round(savingsAmount))}
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-950/50 border border-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs text-indigo-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Flexible
              </span>
              <span className="tabular-nums">{flexibleRatio.toFixed(0)}%</span>
            </div>
            <p className="text-base font-semibold text-zinc-100 tabular-nums mt-1.5">
              {formatINR(Math.round(flexible))}
            </p>
          </div>
        </div>
      </section>

      {/* Save & Calculate CTA */}
      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleSaveAndCalculate}
          disabled={totalIncome <= 0}
          className="w-full sm:w-auto min-h-[48px] px-8 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-semibold shadow-[0_0_24px_rgba(168,85,247,0.45)] gap-2 cursor-pointer disabled:opacity-40"
        >
          <span>Save &amp; Calculate</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
