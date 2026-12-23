"use client";

import React from "react";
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
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { SafeToSpendHero } from "@/components/safe-to-spend-hero";
import { TodaysPlanCard } from "@/components/todays-plan-card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";
import { calculateDailySummary } from "@/lib/finance";
import { getBillsDueWithin12Hours } from "@/lib/bill-alerts";
import { useClientDate } from "@/lib/use-client-date";
import { LottieMascot } from "@/components/lottie-mascot";

export default function DashboardPage() {
  const referenceDate = useClientDate();
  const isConfigured = useFinanceStore((s) => s.isConfigured);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const setAiChatOpen = useFinanceStore((s) => s.setAiChatOpen);
  const setReviewSheetOpen = useFinanceStore((s) => s.setReviewSheetOpen);

  const baseDate = referenceDate ?? new Date(2026, 11, 22);
  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
    referenceDate: baseDate,
  });

  const dueWithin12h = referenceDate
    ? getBillsDueWithin12Hours(fixedBills, referenceDate)
    : [];

  const modeTotals = expenses
    .filter((e) => e.isPaid)
    .reduce(
      (acc, e) => {
        acc[e.paymentMode] = (acc[e.paymentMode] || 0) + e.amount;
        return acc;
      },
      { UPI: 0, Card: 0, Cash: 0 } as Record<"UPI" | "Card" | "Cash", number>
    );

  const recentExpenses = expenses.slice(0, 4);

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
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-medium">
            {todayFormatted}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Welcome to MonExp
          </h1>
        </header>

        <section className="relative overflow-hidden rounded-3xl bg-zinc-900/50 border border-white/5 p-8 sm:p-12 text-center flex flex-col items-center justify-center min-h-[380px] card-lift">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl"
          />
          <div className="relative z-10 mb-3">
            <LottieMascot variant="piggy" className="h-24 w-24" />
          </div>
          <h2 className="relative z-10 text-xl sm:text-2xl font-semibold text-zinc-50 max-w-md">
            Set up your salary to unlock your daily safe-to-spend
          </h2>
          <p className="relative z-10 text-sm text-zinc-400 mt-2 max-w-md">
            Enter your monthly income, fixed bills/EMIs, and recurring daily usages once. Every metric on your dashboard will compute live from your numbers.
          </p>
          <Link
            href="/salary"
            className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.4)] transition-all hover:scale-[1.02]"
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
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-medium">
            {todayFormatted}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Financial Overview
          </h1>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setReviewSheetOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-zinc-900/70 hover:bg-zinc-800 border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors cursor-pointer"
          >
            <Moon className="h-3.5 w-3.5 text-indigo-400" />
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

      {/* Primary Bento Grid: 2-col Hero + 1-col Today's Plan + 1-col AI Insight Teaser */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <SafeToSpendHero summary={summary} />
        <TodaysPlanCard />

        {/* AI Insight Teaser Card */}
        <section className="md:col-span-3 lg:col-span-1 rounded-3xl bg-gradient-to-br from-zinc-900/70 via-zinc-900/50 to-indigo-950/30 border border-white/5 p-6 flex flex-col justify-between min-h-[290px] card-lift">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 border border-indigo-400/25 px-2.5 py-1 text-[11px] font-medium text-indigo-300">
                <Sparkles className="h-3 w-3" />
                AI Insight
              </span>
            </div>
            <h2 className="text-base font-semibold text-zinc-100 leading-snug tabular-nums">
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
            className="mt-4 w-full min-h-[44px] rounded-2xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Ask AI Advisor</span>
          </button>
        </section>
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
            <p className="text-2xl font-bold text-zinc-50 tabular-nums">
              {formatINR(
                Math.max(
                  0,
                  summary.monthlyDiscretionaryPool - summary.alreadySpent
                )
              )}
            </p>
            <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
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
              <span className="text-zinc-200 font-medium tabular-nums">
                {formatINR(summary.totalFixedBills)}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 block">Savings Target</span>
              <span className="text-emerald-400 font-medium tabular-nums inline-flex items-center gap-1">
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
            <span className="text-xs text-zinc-500 tabular-nums">
              {formatINR(summary.alreadySpent)} total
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
                  <span className="text-sm font-semibold text-zinc-100 tabular-nums">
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
              <LottieMascot variant="coin" className="h-14 w-14 mx-auto mb-1" />
              <p className="text-xs text-zinc-500">
                No expenses yet! Tap + to add your first one.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentExpenses.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-white/5 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="text-zinc-200 font-medium truncate">
                      {exp.name}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {exp.paymentMode} • {exp.date}
                    </p>
                  </div>
                  <span className="text-zinc-100 font-semibold tabular-nums shrink-0">
                    {formatINR(exp.amount)}
                  </span>
                </div>
              ))}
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
                  <span className="text-sm font-semibold text-amber-100 tabular-nums shrink-0">
                    {formatINR(bill.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
