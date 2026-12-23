"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  PiggyBank,
  Receipt,
  Smartphone,
  CreditCard,
  Banknote,
  Wallet,
  Sparkles,
  ArrowRight,
  Moon,
  BellRing,
  Eye,
  EyeOff,
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { SafeToSpendHero } from "@/components/safe-to-spend-hero";
import { TodaysPlanCard } from "@/components/todays-plan-card";
import { DailyTasksCard } from "@/components/daily-tasks-card";
import { QuickAddBar } from "@/components/quick-add-bar";
import { NoSpendChallengeCard } from "@/components/no-spend-challenge-card";
import { SubscriptionManagerWidget } from "@/components/subscription-manager-widget";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";
import { calculateDailySummary, PaymentMode, toDateKey } from "@/lib/finance";
import { getAllCategoryNames, getCategoryMeta } from "@/lib/categories";
import { getBillsDueWithin12Hours } from "@/lib/bill-alerts";
import { useClientDate } from "@/lib/use-client-date";
import { cn } from "@/lib/utils";
import {
  PurpleOwlMascot,
  SleepingPiggyIllustration,
  FloatingRocketIllustration,
} from "@/components/cartoon-illustrations";

export default function DashboardPage() {
  const referenceDate = useClientDate();
  const isConfigured = useFinanceStore((s) => s.isConfigured);
  const userName = useFinanceStore((s) => s.userName);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const customCategories = useFinanceStore((s) => s.customCategories);
  const setAiChatOpen = useFinanceStore((s) => s.setAiChatOpen);
  const setReviewSheetOpen = useFinanceStore((s) => s.setReviewSheetOpen);
  const zenMode = useFinanceStore((s) => s.zenMode);
  const toggleZenMode = useFinanceStore((s) => s.toggleZenMode);

  const [categoryFilter, setCategoryFilter] = useState<string>("All Categories");
  const [modeFilter, setModeFilter] = useState<PaymentMode | "ALL">("ALL");
  const [dateRange, setDateRange] = useState<"month" | "week">("month");

  const baseDate = useMemo(
    () => referenceDate ?? new Date(2026, 11, 22),
    [referenceDate]
  );
  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
    referenceDate: baseDate,
  });

  const dueWithin12h = referenceDate
    ? getBillsDueWithin12Hours(fixedBills, referenceDate)
    : [];

  const filteredExpenses = useMemo(() => {
    const year = baseDate.getFullYear();
    const month = String(baseDate.getMonth() + 1).padStart(2, "0");
    const monthPrefix = `${year}-${month}-`;

    const weekStart = new Date(baseDate);
    weekStart.setDate(baseDate.getDate() - 6);
    const weekStartKey = toDateKey(weekStart);
    const todayKey = toDateKey(baseDate);

    return expenses.filter((e) => {
      if (!e.isPaid) return false;
      if (dateRange === "month" && !e.date.startsWith(monthPrefix)) return false;
      if (dateRange === "week" && (e.date < weekStartKey || e.date > todayKey)) {
        return false;
      }
      if (
        categoryFilter !== "All Categories" &&
        e.category !== categoryFilter
      ) {
        return false;
      }
      if (modeFilter !== "ALL" && e.paymentMode !== modeFilter) {
        return false;
      }
      return true;
    });
  }, [baseDate, categoryFilter, dateRange, expenses, modeFilter]);

  const filteredTotal = filteredExpenses.reduce((s, e) => s + e.amount, 0);

  const modeTotals = filteredExpenses.reduce(
    (acc, e) => {
      acc[e.paymentMode] = (acc[e.paymentMode] || 0) + e.amount;
      return acc;
    },
    { UPI: 0, Card: 0, Cash: 0 } as Record<"UPI" | "Card" | "Cash", number>
  );

  const recentExpenses = filteredExpenses.slice(0, 4);

  const todayFormatted = referenceDate
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(referenceDate)
    : "Today";

  if (!isConfigured) {
    return (
      <div className="space-y-6">
        <header>
          <p className="text-xs uppercase tracking-widest text-fuchsia-400 font-medium">
            {todayFormatted}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            {userName.trim() ? `Welcome, ${userName.trim()}` : "Welcome to MonExp"}
          </h1>
        </header>

        <section className="relative overflow-hidden rounded-3xl bg-zinc-900/50 border border-white/5 p-8 sm:p-12 text-center flex flex-col items-center justify-center min-h-[380px] card-lift">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-72 rounded-full bg-fuchsia-500/15 blur-3xl"
          />
          <div className="relative z-10 mb-3">
            <SleepingPiggyIllustration className="h-24 w-28" />
          </div>
          <h2 className="relative z-10 text-xl sm:text-2xl font-semibold text-zinc-50 max-w-md">
            Set up your salary to unlock your daily safe-to-spend
          </h2>
          <p className="relative z-10 text-sm text-zinc-400 mt-2 max-w-md">
            Enter your monthly income, fixed bills/EMIs, and recurring daily usages once. Every metric on your dashboard will compute live from your numbers.
          </p>
          <Link
            href="/salary"
            className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(168,85,247,0.4)] transition-all hover:scale-[1.02]"
          >
            <span>Configure Salary &amp; Bills</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-fuchsia-400 font-medium">
            {todayFormatted}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            {userName.trim()
              ? `Hi ${userName.trim()}, Financial Overview`
              : "Financial Overview"}
          </h1>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={toggleZenMode}
            aria-label={zenMode ? "Disable Zen Mode" : "Enable Zen Mode"}
            title="Zen Mode (Blur numbers)"
            className={cn(
              "min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer",
              zenMode
                ? "bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 border-fuchsia-400/40 text-fuchsia-200 shadow-[0_0_16px_rgba(217,70,239,0.2)]"
                : "bg-zinc-900/70 border-white/10 text-zinc-300 hover:bg-zinc-800"
            )}
          >
            {zenMode ? (
              <EyeOff className="h-3.5 w-3.5 text-fuchsia-300" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span>{zenMode ? "Zen On" : "Zen Mode"}</span>
          </button>
          <button
            type="button"
            onClick={() => setReviewSheetOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors cursor-pointer"
          >
            <Moon className="h-3.5 w-3.5 text-fuchsia-400" />
            <span>Log Today&apos;s Spend</span>
          </button>
          <Link
            href="/salary"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <span>Edit Salary &amp; Setup</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Super Easy 1-Tap & Voice Quick Add Bar */}
      <QuickAddBar />

      {/* Primary Bento Grid: 2-col Hero + 1-col Today's Plan + 1-col AI Insight Teaser */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <SafeToSpendHero summary={summary} />
        <TodaysPlanCard />

        {/* AI Insight Teaser Card with Purple Owl Mascot */}
        <section className="md:col-span-3 lg:col-span-1 relative rounded-3xl bg-gradient-to-br from-zinc-900/75 via-zinc-900/50 to-fuchsia-950/30 border border-violet-500/20 p-6 flex flex-col justify-between min-h-[290px] card-lift">
          <div className="absolute -top-4 -right-2 pointer-events-none">
            <PurpleOwlMascot className="h-14 w-14 drop-shadow-[0_6px_14px_rgba(168,85,247,0.35)]" />
          </div>
          <div className="space-y-3 pr-8">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 border border-fuchsia-400/25 px-2.5 py-1 text-[11px] font-medium text-fuchsia-300">
                <Sparkles className="h-3 w-3" />
                AI Insight
              </span>
            </div>
            <h2
              className={cn(
                "text-base font-semibold text-zinc-100 leading-snug tabular-nums transition-all",
                zenMode && "blur-sm select-none"
              )}
            >
              {summary.rolloverAmount >= 0
                ? `On track to save ${formatINR(
                    Math.round(summary.rolloverAmount)
                  )} extra this month`
                : `Trim ${formatINR(
                    Math.round(Math.abs(summary.rolloverAmount))
                  )} to rebalance your pace`}
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {summary.rolloverAmount >= 0
                ? "Your daily spending is below pace. Unused budget is compounding into tomorrow's safe limit."
                : "Recent spending exceeded your base daily pace. Ask the AI advisor for a quick recovery plan."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAiChatOpen(true)}
            className="mt-4 w-full min-h-[44px] rounded-2xl bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 hover:from-violet-500/30 hover:to-fuchsia-500/30 border border-fuchsia-400/30 text-fuchsia-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask AI Advisor</span>
          </button>
        </section>
      </div>

      {/* Subtle Divider + Dashboard Filters */}
      <div className="border-t border-white/5 pt-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="h-9 rounded-xl bg-zinc-900/70 border border-white/10 px-3 text-xs text-zinc-200 outline-none"
            >
              {[
                "All Categories",
                ...getAllCategoryNames(customCategories),
              ].map((cat) => (
                <option key={cat} value={cat} className="bg-zinc-950">
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 rounded-xl bg-zinc-900/60 border border-white/5 p-1">
              {(["ALL", "UPI", "Cash", "Card"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter(m)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer",
                    modeFilter === m
                      ? "bg-gradient-to-r from-violet-500/25 to-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/30"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {m === "ALL" ? "All Modes" : m}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-zinc-900/60 border border-white/5 p-1">
              {(
                [
                  { id: "week", label: "This Week" },
                  { id: "month", label: "This Month" },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setDateRange(r.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer",
                    dateRange === r.id
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-zinc-400 tabular-nums">
            Filtered Spend:{" "}
            <strong
              className={cn(
                "text-zinc-100 font-semibold transition-all",
                zenMode && "blur-sm select-none"
              )}
            >
              {formatINR(filteredTotal)}
            </strong>{" "}
            ({filteredExpenses.length} items)
          </div>
        </div>

        {/* Secondary Bento Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Monthly Pool & Burn Card */}
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-zinc-300">
              <Wallet className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-semibold">Monthly Discretionary</h2>
            </div>
            <Badge
              variant="secondary"
              className="bg-zinc-950/60 text-zinc-300 border border-white/10 tabular-nums"
            >
              {summary.utilizationPercent}% used
            </Badge>
          </div>

          <div>
            <p
              className={cn(
                "text-2xl font-bold text-zinc-50 tabular-nums transition-all",
                zenMode && "blur-sm select-none"
              )}
            >
              {formatINR(
                Math.max(
                  0,
                  summary.monthlyDiscretionaryPool - summary.alreadySpent
                )
              )}
            </p>
            <p
              className={cn(
                "text-xs text-zinc-500 mt-0.5 tabular-nums transition-all",
                zenMode && "blur-sm select-none"
              )}
            >
              remaining of {formatINR(summary.monthlyDiscretionaryPool)} pool
            </p>
          </div>

          <Progress
            value={Math.min(100, summary.utilizationPercent)}
            className="h-2 bg-zinc-950"
          />

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5 text-xs">
            <div>
              <span className="text-zinc-500 block">Fixed Bills</span>
              <span
                className={cn(
                  "text-zinc-200 font-medium tabular-nums transition-all",
                  zenMode && "blur-sm select-none"
                )}
              >
                {formatINR(summary.totalFixedBills)}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 block">Savings Target</span>
              <span
                className={cn(
                  "text-emerald-400 font-medium tabular-nums inline-flex items-center gap-1 transition-all",
                  zenMode && "blur-sm select-none"
                )}
              >
                <PiggyBank className="h-3 w-3" />
                {formatINR(Math.round(summary.savingsTarget))}
              </span>
            </div>
          </div>
        </section>

        {/* Payment Mode Split */}
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-200">
              Spend by Mode
            </h2>
            <span
              className={cn(
                "text-xs text-zinc-500 tabular-nums transition-all",
                zenMode && "blur-sm select-none"
              )}
            >
              {formatINR(filteredTotal)} filtered
            </span>
          </div>

          <div className="space-y-3">
            {[
              {
                label: "UPI",
                amount: modeTotals.UPI,
                icon: Smartphone,
                color: "text-indigo-400",
              },
              {
                label: "Card",
                amount: modeTotals.Card,
                icon: CreditCard,
                color: "text-emerald-400",
              },
              {
                label: "Cash",
                amount: modeTotals.Cash,
                icon: Banknote,
                color: "text-amber-400",
              },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <div
                  key={mode.label}
                  className="flex items-center justify-between rounded-2xl bg-zinc-950/40 border border-white/5 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`h-4 w-4 ${mode.color}`} />
                    <span className="text-sm text-zinc-300">{mode.label}</span>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold text-zinc-100 tabular-nums transition-all",
                      zenMode && "blur-sm select-none"
                    )}
                  >
                    {formatINR(mode.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-200">
                Recent Activity
              </h2>
            </div>
            <Link
              href="/transactions"
              className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              View all
            </Link>
          </div>

          {recentExpenses.length === 0 ? (
            <div className="py-4 text-center">
              <FloatingRocketIllustration className="h-16 w-16 mx-auto mb-1" />
              <p className="text-xs text-zinc-500">
                No expenses yet! Tap + to add your first one.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentExpenses.map((exp) => {
                const meta = getCategoryMeta(exp.category, customCategories);
                return (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-white/5 last:border-0"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        style={{
                          backgroundColor: `${meta.color}22`,
                          borderColor: `${meta.color}55`,
                        }}
                        className="h-8 w-8 rounded-full border flex items-center justify-center text-sm shrink-0"
                      >
                        {meta.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="text-zinc-200 font-medium truncate">
                          {exp.name}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {exp.paymentMode} • {exp.date}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "text-zinc-100 font-semibold tabular-nums shrink-0 transition-all",
                        zenMode && "blur-sm select-none"
                      )}
                    >
                      {formatINR(exp.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming in 12h Mini-List */}
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-zinc-200">
                Upcoming in 12h
              </h2>
            </div>
            <Link
              href="/bills"
              className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              All bills
            </Link>
          </div>

          {dueWithin12h.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">
              No unpaid bills due in the next 12 hours.
            </p>
          ) : (
            <div className="space-y-2.5">
              {dueWithin12h.map(({ bill, hoursUntilDue }) => (
                <div
                  key={bill.id}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-amber-200 truncate">
                      {bill.name}
                    </p>
                    <p className="text-[11px] text-amber-300/70 tabular-nums">
                      Due in ~{hoursUntilDue}h
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold text-amber-100 tabular-nums shrink-0 transition-all",
                      zenMode && "blur-sm select-none"
                    )}
                  >
                    {formatINR(bill.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Daily Tasks Widget */}
        <DailyTasksCard />
      </div>

      {/* Gamification & Subscriptions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-1">
          <NoSpendChallengeCard />
        </div>
        <div className="lg:col-span-2">
          <SubscriptionManagerWidget />
        </div>
      </div>
      </div>
    </div>
  );
}
