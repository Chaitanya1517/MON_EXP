"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Utensils,
  ShoppingBasket,
  Car,
  ShoppingBag,
  HeartPulse,
  Film,
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary, PaymentMode, toDateKey } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { useClientDate } from "@/lib/use-client-date";
import { LottieMascot } from "@/components/lottie-mascot";
import { cn } from "@/lib/utils";

const CATEGORY_STYLES: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    circleClass: string;
  }
> = {
  "Food & Dining": {
    icon: Utensils,
    circleClass: "bg-amber-500/15 text-amber-300 border-amber-500/25",
  },
  Groceries: {
    icon: ShoppingBasket,
    circleClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  },
  Transport: {
    icon: Car,
    circleClass: "bg-sky-500/15 text-sky-300 border-sky-500/25",
  },
  Shopping: {
    icon: ShoppingBag,
    circleClass: "bg-pink-500/15 text-pink-300 border-pink-500/25",
  },
  Health: {
    icon: HeartPulse,
    circleClass: "bg-rose-500/15 text-rose-300 border-rose-500/25",
  },
  Entertainment: {
    icon: Film,
    circleClass: "bg-violet-500/15 text-violet-300 border-violet-500/25",
  },
  General: {
    icon: Sparkles,
    circleClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25",
  },
};

const MODE_PILL_STYLES: Record<PaymentMode, string> = {
  UPI: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25",
  Card: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  Cash: "bg-amber-500/15 text-amber-300 border-amber-500/25",
};

function FloatingCoinEmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col items-center justify-center rounded-3xl bg-zinc-900/50 border border-white/5 py-14 px-6 text-center"
    >
      <LottieMascot variant="coin" className="h-24 w-24 mb-3" />
      <h2 className="text-lg font-semibold text-zinc-100">
        Enjoy your free day
      </h2>
      <p className="text-sm text-zinc-500 mt-1 max-w-xs">
        No expenses yet! Tap + to add your first one.
      </p>
    </motion.div>
  );
}

export default function DailyPlannerPage() {
  const clientDate = useClientDate();
  const baseDate = useMemo(
    () => clientDate ?? new Date(2026, 11, 22),
    [clientDate]
  );
  const todayKey = toDateKey(baseDate);

  const [selectedOffset, setSelectedOffset] = useState<number>(0);

  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const moveExpenseToDate = useFinanceStore((s) => s.moveExpenseToDate);
  const deleteExpense = useFinanceStore((s) => s.deleteExpense);
  const setQuickAddOpen = useFinanceStore((s) => s.setQuickAddOpen);

  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
    referenceDate: baseDate,
  });

  const dateStrip = useMemo(() => {
    const days: {
      offset: number;
      key: string;
      weekday: string;
      dayNum: number;
      isToday: boolean;
      isFuture: boolean;
    }[] = [];

    for (let offset = -3; offset <= 10; offset++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + offset);
      days.push({
        offset,
        key: toDateKey(d),
        weekday: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(
          d
        ),
        dayNum: d.getDate(),
        isToday: offset === 0,
        isFuture: offset > 0,
      });
    }
    return days;
  }, [baseDate]);

  const selectedDay =
    dateStrip.find((d) => d.offset === selectedOffset) ?? dateStrip[3];
  const selectedKey = selectedDay.key;

  const dayExpenses = expenses.filter((e) => e.date === selectedKey);
  const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
  const dailyLimit =
    selectedKey === todayKey ? summary.todayAllowance : summary.baseDailyBudget;
  const dayOverBy = Math.max(0, dayTotal - Math.max(0, dailyLimit));

  const handleMoveToTomorrow = (id: string, currentKey: string) => {
    const [y, m, d] = currentKey.split("-").map(Number);
    const next = new Date(y, m - 1, d + 1);
    moveExpenseToDate(id, toDateKey(next));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-indigo-400 font-medium">
            Schedule &amp; Rollover
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Daily Planner
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-zinc-900/50 border border-white/5 px-4 py-2 text-right">
            <p className="text-[11px] uppercase tracking-wider text-zinc-500">
              {selectedKey === todayKey ? "Today's Total" : "Planned Total"}
            </p>
            <p className="text-base font-semibold text-zinc-100 tabular-nums">
              {formatINR(dayTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-zinc-900/70 border border-white/10 px-3.5 py-2.5 text-xs font-medium text-zinc-200 hover:border-white/20 hover:bg-zinc-900 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Plan</span>
          </button>
        </div>
      </header>

      {/* Horizontal Swipeable Date Strip */}
      <div className="relative">
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {dateStrip.map((day) => {
            const isSelected = day.key === selectedKey;
            const hasPlans = expenses.some((e) => e.date === day.key);
            const showFutureDot = day.isFuture && hasPlans;

            return (
              <button
                key={day.key}
                type="button"
                onClick={() => setSelectedOffset(day.offset)}
                className={cn(
                  "snap-center shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-2xl border transition-all cursor-pointer relative",
                  day.isToday
                    ? isSelected
                      ? "bg-indigo-600 border-indigo-400/60 text-white shadow-[0_0_24px_rgba(99,102,241,0.4)]"
                      : "bg-indigo-500/15 border-indigo-400/40 text-indigo-200"
                    : isSelected
                    ? "bg-zinc-800/90 border-white/20 text-zinc-50"
                    : "bg-zinc-900/50 border-white/5 text-zinc-400 hover:border-white/15 hover:text-zinc-200"
                )}
              >
                <span className="text-[11px] uppercase tracking-wider opacity-80">
                  {day.isToday ? "Today" : day.weekday}
                </span>
                <span className="text-lg font-semibold tabular-nums mt-0.5">
                  {day.dayNum}
                </span>
                {showFutureDot && (
                  <span
                    aria-label="Has planned expenses"
                    className="absolute bottom-2 h-1.5 w-1.5 rounded-full bg-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expense Cards List */}
      {dayExpenses.length === 0 ? (
        <FloatingCoinEmptyState />
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence mode="popLayout">
            {dayExpenses.map((item) => {
              const cat =
                CATEGORY_STYLES[item.category] ?? CATEGORY_STYLES.General;
              const Icon = cat.icon;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.85,
                    x: 64,
                    transition: { duration: 0.25, ease: "easeInOut" },
                  }}
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="relative overflow-hidden rounded-3xl"
                >
                  {/* Swipe-revealed action buttons on mobile */}
                  <div className="sm:hidden absolute inset-y-0 right-0 flex items-center gap-1.5 pr-2">
                    <button
                      type="button"
                      onClick={() => handleMoveToTomorrow(item.id, item.date)}
                      aria-label="Move to tomorrow"
                      className="min-h-[44px] min-w-[56px] rounded-2xl bg-indigo-600 text-white text-xs font-medium flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                      <span>Move</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExpense(item.id)}
                      aria-label="Delete expense"
                      className="min-h-[44px] min-w-[56px] rounded-2xl bg-rose-600 text-white text-xs font-medium flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  <motion.div
                    drag="x"
                    dragConstraints={{ left: -132, right: 0 }}
                    dragElastic={0.1}
                    className={cn(
                      "relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-zinc-900/90 sm:bg-zinc-900/50 border border-white/5 p-4 sm:px-5 card-lift touch-pan-y",
                      dayOverBy > 0 && "border-l-2 border-l-rose-500"
                    )}
                  >
                    {/* Left + Middle */}
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={cn(
                          "h-11 w-11 rounded-full border flex items-center justify-center shrink-0",
                          cat.circleClass
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {dayOverBy > 0 && (
                            <span
                              aria-label="Over plan"
                              className="h-2 w-2 rounded-full bg-rose-500 shrink-0"
                            />
                          )}
                          <p className="text-sm sm:text-base font-medium text-zinc-100 truncate">
                            {item.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <p className="text-base sm:text-lg font-semibold text-zinc-50 tabular-nums">
                            {formatINR(item.amount)}
                          </p>
                          <span
                            className={cn(
                              "text-[10px] font-semibold px-2 py-0.5 rounded-full tabular-nums",
                              dayOverBy > 0
                                ? "bg-rose-500/15 text-rose-300"
                                : "bg-emerald-500/10 text-emerald-300"
                            )}
                          >
                            {dayOverBy > 0
                              ? `OVER PLAN ${formatINR(Math.round(dayOverBy))}`
                              : "ON TRACK"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Payment Mode Pill + Move to Tomorrow */}
                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
                          MODE_PILL_STYLES[item.paymentMode]
                        )}
                      >
                        {item.paymentMode}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleMoveToTomorrow(item.id, item.date)}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-zinc-950/60 border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-zinc-50 hover:border-indigo-400/40 hover:bg-indigo-500/10 transition-colors cursor-pointer"
                      >
                        <span>Move to Tomorrow</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
