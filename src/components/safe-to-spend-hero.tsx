"use client";

import React from "react";
import { TrendingUp, TrendingDown, CalendarDays, Sparkles } from "lucide-react";
import { OdometerNumber } from "@/components/odometer-number";
import { formatINR } from "@/lib/format";
import { DailySummaryResult } from "@/lib/finance";
import { useFinanceStore } from "@/store/useFinanceStore";
import { cn } from "@/lib/utils";

interface SafeToSpendHeroProps {
  summary: DailySummaryResult;
}

export function SafeToSpendHero({ summary }: SafeToSpendHeroProps) {
  const tomorrowLimitOverride = useFinanceStore(
    (s) => s.tomorrowLimitOverride
  );
  const zenMode = useFinanceStore((s) => s.zenMode);
  const isPositiveRollover = summary.rolloverAmount >= 0;
  const isNegativeRemaining = summary.safeToSpendToday < 0;
  const displayTomorrow =
    tomorrowLimitOverride !== null
      ? tomorrowLimitOverride
      : summary.projectedTomorrowSafeToSpend;

  return (
    <section className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-zinc-900/50 border border-white/5 p-6 sm:p-8 flex flex-col justify-between min-h-[290px] card-lift">
      {/* Subtle, slow-moving Grape mesh gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className={cn(
            "animate-mesh-slow absolute -top-24 -left-16 h-80 w-80 rounded-full blur-3xl",
            isNegativeRemaining ? "bg-rose-500/18" : "bg-violet-500/20"
          )}
        />
        <div
          className={cn(
            "animate-mesh-slow absolute -bottom-28 right-0 h-96 w-96 rounded-full blur-3xl",
            isNegativeRemaining ? "bg-amber-500/12" : "bg-fuchsia-500/15"
          )}
          style={{ animationDelay: "-6s" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/[0.06] via-transparent to-fuchsia-500/[0.04]" />
      </div>

      {/* Top Row */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 rounded-full bg-zinc-950/60 border border-white/10 px-3 py-1 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>Safe to Spend Today</span>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border tabular-nums",
              isNegativeRemaining
                ? "bg-rose-500/15 border-rose-500/35 text-rose-300"
                : "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isNegativeRemaining ? "bg-rose-400" : "bg-emerald-400"
              )}
            />
            {isNegativeRemaining
              ? `OVER PLAN ${formatINR(
                  Math.round(Math.abs(summary.safeToSpendToday))
                )}`
              : "ON TRACK"}
          </span>
        </div>

        <div
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border tabular-nums transition-all",
            zenMode && "blur-sm select-none",
            isPositiveRollover
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
              : "bg-rose-500/10 border-rose-500/25 text-rose-300"
          )}
        >
          {isPositiveRollover ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" />
          )}
          <span>
            {formatINR(Math.round(summary.rolloverAmount), { signed: true })}{" "}
            rollover
          </span>
        </div>
      </div>

      {/* Hero Number */}
      <div className="relative z-10 my-6">
        <div className="flex items-center flex-wrap gap-3">
          <OdometerNumber
            value={summary.safeToSpendToday}
            className={cn(
              "text-5xl sm:text-6xl font-bold tracking-tight transition-all duration-200",
              zenMode && "blur-sm select-none",
              isNegativeRemaining ? "text-rose-400" : "text-zinc-50"
            )}
          />
          {zenMode && (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium border",
                isNegativeRemaining
                  ? "bg-amber-500/15 border-amber-400/35 text-amber-200"
                  : "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
              )}
            >
              {isNegativeRemaining
                ? "Slow down today 🍃"
                : "You are safe & on track 🌿"}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-zinc-400">
          Out of{" "}
          <span
            className={cn(
              "text-zinc-200 font-medium tabular-nums transition-all",
              zenMode && "blur-sm select-none"
            )}
          >
            {formatINR(Math.round(summary.todayAllowance))}
          </span>{" "}
          daily allowance •{" "}
          <span
            className={cn(
              "text-zinc-200 font-medium tabular-nums transition-all",
              zenMode && "blur-sm select-none"
            )}
          >
            {formatINR(Math.round(summary.spentToday))}
          </span>{" "}
          spent today
        </p>
      </div>

      {/* Bottom Formula Metrics */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-white/5">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
            <span>Tomorrow&apos;s Est.</span>
            {tomorrowLimitOverride !== null && (
              <span className="rounded-full bg-fuchsia-500/15 border border-fuchsia-400/30 px-1.5 py-0.5 text-[9px] text-fuchsia-300">
                Adjusted
              </span>
            )}
          </p>
          <p
            className={cn(
              "text-sm sm:text-base font-semibold text-zinc-200 mt-0.5 tabular-nums transition-all",
              zenMode && "blur-sm select-none"
            )}
          >
            {formatINR(Math.round(displayTomorrow))}
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">
            Base Daily Pace
          </p>
          <p
            className={cn(
              "text-sm sm:text-base font-semibold text-zinc-200 mt-0.5 tabular-nums transition-all",
              zenMode && "blur-sm select-none"
            )}
          >
            {formatINR(Math.round(summary.baseDailyBudget))}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 flex items-center sm:justify-end gap-2 text-zinc-400">
          <CalendarDays className="h-4 w-4 text-emerald-400/80" />
          <span className="text-xs sm:text-sm tabular-nums">
            <strong className="text-zinc-200 font-semibold">
              {summary.remainingDaysInMonth}
            </strong>{" "}
            days left this month
          </span>
        </div>
      </div>
    </section>
  );
}
