"use client";

import React from "react";
import { motion } from "framer-motion";
import { Plus, CheckCircle2 } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary, PaymentMode } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { useClientTodayKey } from "@/lib/use-client-date";
import { cn } from "@/lib/utils";

function PlanCheckbox({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={cn(
        "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer",
        checked
          ? "bg-emerald-500/20 border-emerald-400/70 text-emerald-400"
          : "bg-zinc-950/60 border-white/15 hover:border-white/30"
      )}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <motion.path
          d="M3.5 8.5L6.5 11.5L12.5 4.5"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{
            pathLength: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{
            pathLength: { type: "spring", stiffness: 380, damping: 24 },
            opacity: { duration: 0.15 },
          }}
        />
      </svg>
    </button>
  );
}

interface UnifiedPlanRow {
  key: string;
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
  checked: boolean;
  overBy: number;
  onToggle: () => void;
}

function PlanItemRow({
  row,
  zenMode,
}: {
  row: UnifiedPlanRow;
  zenMode: boolean;
}) {
  const isOver = row.overBy > 0;

  return (
    <motion.li
      layout
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl bg-zinc-950/40 border border-white/5 px-3.5 py-2.5 hover:border-white/10 transition-colors",
        isOver && "border-l-2 border-l-rose-500"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <PlanCheckbox checked={row.checked} onToggle={row.onToggle} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            {isOver && (
              <span
                aria-label="Over plan"
                className="h-2 w-2 rounded-full bg-rose-500 shrink-0"
              />
            )}
            <div className="relative inline-block max-w-full">
              <motion.span
                animate={{
                  opacity: row.checked ? 0.45 : 1,
                }}
                transition={{ duration: 0.25 }}
                className="text-sm font-medium text-zinc-100 truncate block"
              >
                {row.name}
              </motion.span>
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  scaleX: row.checked ? 1 : 0,
                  opacity: row.checked ? 0.65 : 0,
                }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                style={{ originX: 0 }}
                className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1.5px] bg-zinc-400"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <p className="text-[11px] text-zinc-500">
              {row.paymentMode} • {row.category}
            </p>
            <span
              className={cn(
                "text-[10px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums",
                isOver
                  ? "bg-rose-500/15 text-rose-300"
                  : "bg-emerald-500/10 text-emerald-300"
              )}
            >
              {isOver
                ? `OVER PLAN ${formatINR(Math.round(row.overBy))}`
                : "ON TRACK"}
            </span>
          </div>
        </div>
      </div>

      <motion.span
        animate={{ opacity: row.checked ? 0.5 : 1 }}
        transition={{ duration: 0.25 }}
        className={cn(
          "text-sm font-semibold text-zinc-200 tabular-nums shrink-0 transition-all",
          zenMode && "blur-sm select-none"
        )}
      >
        {formatINR(row.amount)}
      </motion.span>
    </motion.li>
  );
}

export function TodaysPlanCard() {
  const todayKey = useClientTodayKey();
  const zenMode = useFinanceStore((s) => s.zenMode);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const dailyUsages = useFinanceStore((s) => s.dailyUsages);
  const expenses = useFinanceStore((s) => s.expenses);
  const toggleExpensePaid = useFinanceStore((s) => s.toggleExpensePaid);
  const toggleDailyUsageForDate = useFinanceStore(
    (s) => s.toggleDailyUsageForDate
  );
  const setQuickAddOpen = useFinanceStore((s) => s.setQuickAddOpen);

  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
  });
  const overBy =
    summary.safeToSpendToday < 0 ? Math.abs(summary.safeToSpendToday) : 0;

  const usageRows: UnifiedPlanRow[] = dailyUsages.map((usage) => {
    const matchedExpense = todayKey
      ? expenses.find(
          (e) => e.dailyUsageId === usage.id && e.date === todayKey
        )
      : undefined;
    const isChecked = Boolean(matchedExpense?.isPaid);
    return {
      key: `usage-${usage.id}`,
      name: usage.name,
      amount: usage.amount,
      category: usage.category,
      paymentMode: usage.paymentMode,
      checked: isChecked,
      overBy: isChecked ? overBy : 0,
      onToggle: () => {
        if (todayKey) toggleDailyUsageForDate(usage.id, todayKey);
      },
    };
  });

  const manualTodayRows: UnifiedPlanRow[] = todayKey
    ? expenses
        .filter((e) => e.date === todayKey && !e.dailyUsageId)
        .map((exp) => ({
          key: `exp-${exp.id}`,
          name: exp.name,
          amount: exp.amount,
          category: exp.category,
          paymentMode: exp.paymentMode,
          checked: exp.isPaid,
          overBy: exp.isPaid ? overBy : 0,
          onToggle: () => toggleExpensePaid(exp.id),
        }))
    : [];

  const allRows = [...usageRows, ...manualTodayRows];
  const completedCount = allRows.filter((r) => r.checked).length;

  return (
    <section className="lg:col-span-1 rounded-3xl bg-zinc-900/50 border border-white/5 p-6 flex flex-col justify-between min-h-[290px] card-lift">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Today&apos;s Plan
            </h2>
            <p className="text-xs text-zinc-500 tabular-nums">
              {completedCount} of {allRows.length} completed
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl bg-zinc-950/60 border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-zinc-50 hover:border-white/20 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>

        {allRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-10 px-4 rounded-2xl border border-dashed border-white/10">
            <CheckCircle2 className="h-7 w-7 text-zinc-600 mb-2" />
            <p className="text-sm text-zinc-400">No items planned for today</p>
            <p className="text-xs text-zinc-600 mt-1">
              Add Daily Usages in Salary Setup or use Quick Add.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
            {allRows.map((row) => (
              <PlanItemRow key={row.key} row={row} zenMode={zenMode} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
