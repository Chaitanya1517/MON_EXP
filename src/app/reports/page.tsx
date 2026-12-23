"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { Download, Sparkles, CheckCircle2, Share2 } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary, toDateKey } from "@/lib/finance";
import { getCategoryMeta } from "@/lib/categories";
import { formatINR } from "@/lib/format";
import { useClientDate } from "@/lib/use-client-date";
import { Button } from "@/components/ui/button";
import { LottieMascot } from "@/components/lottie-mascot";
import { SleepingPiggyIllustration } from "@/components/cartoon-illustrations";
import { MonthlyStoryModal } from "@/components/monthly-story-modal";
import Link from "next/link";

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

function GlassTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-2xl bg-zinc-950/85 backdrop-blur-xl border border-white/10 px-3.5 py-2.5 shadow-2xl text-xs space-y-1.5">
      <p className="font-semibold text-zinc-200">{label}</p>
      {payload.map((entry, idx) => (
        <div
          key={`${entry.name}-${idx}`}
          className="flex items-center justify-between gap-4"
        >
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || "#a1a1aa" }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-zinc-100 tabular-nums">
            {formatINR(Number(entry.value || 0))}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ReportsPage() {
  const clientDate = useClientDate();
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const customCategories = useFinanceStore((s) => s.customCategories);
  const userName = useFinanceStore((s) => s.userName);

  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);

  const baseDate = useMemo(
    () => clientDate ?? new Date(2026, 11, 22),
    [clientDate]
  );

  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
    referenceDate: baseDate,
  });

  const paidExpenses = useMemo(
    () => expenses.filter((e) => e.isPaid),
    [expenses]
  );

  // Build last 7 days dataset for Bar Chart & Area Chart
  const chartData = useMemo(() => {
    const safeLimit = Math.round(summary.baseDailyBudget);
    const rows: {
      day: string;
      safeLimit: number;
      actual: number;
      UPI: number;
      Card: number;
      Cash: number;
    }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - i);
      const key = toDateKey(d);
      const label = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
      }).format(d);

      let actual = 0;
      let upi = 0;
      let card = 0;
      let cash = 0;

      for (const exp of paidExpenses) {
        if (exp.date !== key) continue;
        actual += exp.amount;
        if (exp.paymentMode === "UPI") upi += exp.amount;
        else if (exp.paymentMode === "Card") card += exp.amount;
        else cash += exp.amount;
      }

      rows.push({
        day: label,
        safeLimit,
        actual,
        UPI: upi,
        Card: card,
        Cash: cash,
      });
    }

    return rows;
  }, [baseDate, paidExpenses, summary.baseDailyBudget]);

  // Dynamic Smart Insight computation
  const smartInsight = useMemo(() => {
    if (paidExpenses.length === 0) {
      return "No completed transactions yet. Add your first expense to unlock spending pattern insights.";
    }

    const total = paidExpenses.reduce((s, e) => s + e.amount, 0);
    const upiTotal = paidExpenses
      .filter((e) => e.paymentMode === "UPI")
      .reduce((s, e) => s + e.amount, 0);
    const upiShare = total > 0 ? Math.round((upiTotal / total) * 100) : 0;

    const categoryTotals = new Map<string, number>();
    for (const e of paidExpenses) {
      categoryTotals.set(
        e.category,
        (categoryTotals.get(e.category) || 0) + e.amount
      );
    }
    let topCategory = "General";
    let topAmount = 0;
    for (const [cat, amt] of categoryTotals.entries()) {
      if (amt > topAmount) {
        topCategory = cat;
        topAmount = amt;
      }
    }
    const topShare = total > 0 ? Math.round((topAmount / total) * 100) : 0;

    return `UPI drives ${upiShare}% of your spending (${formatINR(
      upiTotal
    )}), while ${topCategory} is your top category at ${topShare}% (${formatINR(
      topAmount
    )}) of monthly discretionary spend.`;
  }, [paidExpenses]);

  const biggestCategorySummary = useMemo(() => {
    const totals = new Map<string, number>();
    for (const e of paidExpenses) {
      totals.set(e.category, (totals.get(e.category) || 0) + e.amount);
    }
    let name = "General";
    let amount = 0;
    for (const [cat, amt] of totals.entries()) {
      if (amt > amount) {
        name = cat;
        amount = amt;
      }
    }
    const meta = getCategoryMeta(name, customCategories);
    return { name, emoji: meta.emoji, amount };
  }, [customCategories, paidExpenses]);

  const monthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  }).format(baseDate);
  const safeScore = Math.max(
    0,
    Math.min(100, 100 - summary.utilizationPercent)
  );

  const handleExportCSV = () => {
    if (isExporting) return;
    setIsExporting(true);

    setTimeout(() => {
      const headers = [
        "Date",
        "Name",
        "Category",
        "PaymentMode",
        "AmountINR",
        "Status",
      ];
      const lines = [
        headers.join(","),
        ...expenses.map((e) =>
          [
            e.date,
            `"${e.name.replace(/"/g, '""')}"`,
            `"${e.category.replace(/"/g, '""')}"`,
            e.paymentMode,
            e.amount,
            e.isPaid ? "Paid" : "Planned",
          ].join(",")
        ),
      ];

      const blob = new Blob([lines.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `monexp-report-${toDateKey(baseDate)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setIsExporting(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3200);
    }, 750);
  };

  return (
    <div className="space-y-6 relative">
      {/* Top-sliding Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -64, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-emerald-500/30 px-4 py-3 text-sm font-medium text-emerald-200 shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>CSV report exported successfully</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-medium">
            Analytics &amp; Insights
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Reports
          </h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            onClick={() => setStoryOpen(true)}
            className="min-h-[44px] rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white gap-2 cursor-pointer card-lift"
          >
            <Share2 className="h-4 w-4" />
            <span>Share this Month</span>
          </Button>
          {isExporting ? (
            <div className="h-11 px-4 rounded-2xl bg-zinc-900/70 border border-white/10 flex items-center gap-2">
              <LottieMascot variant="thinking" className="h-7 w-7" />
              <span className="text-xs text-zinc-300">Exporting...</span>
            </div>
          ) : (
            <Button
              type="button"
              onClick={handleExportCSV}
              className="min-h-[44px] rounded-2xl bg-zinc-900/70 hover:bg-zinc-800 border border-white/10 text-zinc-100 gap-2 cursor-pointer card-lift"
            >
              <Download className="h-4 w-4 text-indigo-400" />
              <span>Export CSV</span>
            </Button>
          )}
        </div>
      </header>

      {/* Smart Insight Card (Spans 2 columns) */}
      {paidExpenses.length === 0 ? (
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 py-14 px-6 text-center flex flex-col items-center justify-center">
          <SleepingPiggyIllustration className="h-24 w-28 mb-3" />
          <h2 className="text-lg font-semibold text-zinc-100">No data yet</h2>
          <p className="text-sm text-zinc-500 mt-1 max-w-sm">
            No expenses yet! Tap + to add your first one.
          </p>
          <Link
            href="/salary"
            className="mt-5 inline-flex items-center rounded-xl bg-zinc-950 border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:border-white/20 transition-colors"
          >
            Go to Salary Setup
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900/90 via-zinc-900/60 to-indigo-950/35 border border-white/10 p-6 card-lift">
          <div className="flex items-start gap-4">
            <motion.div
              animate={{
                rotate: [0, 8, -8, 0],
                scale: [1, 1.08, 1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-11 w-11 rounded-2xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0"
            >
              <Sparkles className="h-5 w-5" />
            </motion.div>
            <div>
              <p className="text-xs uppercase tracking-wider text-indigo-300 font-semibold">
                Smart Insight
              </p>
              <p className="text-sm sm:text-base text-zinc-100 mt-1 leading-relaxed tabular-nums">
                {smartInsight}
              </p>
            </div>
          </div>
        </section>

        {/* Chart 1: Daily Safe Limit vs Actual Spent */}
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Daily Safe Limit vs Actual
              </h2>
              <p className="text-xs text-zinc-500">
                Emerald = under limit • Rose = over limit
              </p>
            </div>
            <span className="text-xs text-zinc-400 tabular-nums">
              Limit: {formatINR(Math.round(summary.baseDailyBudget))}
            </span>
          </div>

          {!clientDate ? (
            <div className="h-64 w-full rounded-2xl shimmer-skeleton" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip
                    content={<GlassTooltip />}
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  />
                  <Bar
                    dataKey="safeLimit"
                    name="Safe Limit"
                    fill="#3f3f46"
                    radius={[6, 6, 0, 0]}
                    barSize={14}
                  />
                  <Bar
                    dataKey="actual"
                    name="Actual Spent"
                    radius={[6, 6, 0, 0]}
                    barSize={14}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={`cell-${idx}`}
                        fill={
                          entry.actual > entry.safeLimit ? "#f43f5e" : "#10b981"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Chart 2: Payment Mode Split (Stacked Area Chart) */}
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Payment Mode Split
              </h2>
              <p className="text-xs text-zinc-500">
                UPI vs Card vs Cash over the last 7 days
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                UPI
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Card
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Cash
              </span>
            </div>
          </div>

          {!clientDate ? (
            <div className="h-64 w-full rounded-2xl shimmer-skeleton" />
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradUPI" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradCard" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradCash" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#71717a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip content={<GlassTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="UPI"
                    stackId="1"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="url(#gradUPI)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Card"
                    stackId="1"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#gradCard)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Cash"
                    stackId="1"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    fill="url(#gradCash)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
        </div>
      )}

      <MonthlyStoryModal
        open={storyOpen}
        onClose={() => setStoryOpen(false)}
        userName={userName}
        monthLabel={monthLabel}
        totalSpent={summary.alreadySpent}
        biggestCategory={biggestCategorySummary}
        safeScore={safeScore}
      />
    </div>
  );
}
