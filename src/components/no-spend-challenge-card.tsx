"use client";

import React from "react";
import { motion } from "framer-motion";
import { Flame, Award, ShieldCheck, Sparkles } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { useClientTodayKey } from "@/lib/use-client-date";
import { triggerCelebration } from "@/lib/celebrate";
import { ShruggingMascot } from "@/components/cartoon-illustrations";

export function NoSpendChallengeCard() {
  const todayKey = useClientTodayKey();
  const noSpendDeclaredDate = useFinanceStore((s) => s.noSpendDeclaredDate);
  const noSpendBrokenDate = useFinanceStore((s) => s.noSpendBrokenDate);
  const noSpendStreak = useFinanceStore((s) => s.noSpendStreak);
  const noSpendBadges = useFinanceStore((s) => s.noSpendBadges);
  const declareNoSpendDay = useFinanceStore((s) => s.declareNoSpendDay);
  const clearNoSpendBroken = useFinanceStore((s) => s.clearNoSpendBroken);

  const isDeclaredToday = Boolean(todayKey && noSpendDeclaredDate === todayKey);
  const isBrokenToday = Boolean(todayKey && noSpendBrokenDate === todayKey);

  const handleDeclare = () => {
    if (!todayKey) return;
    declareNoSpendDay(todayKey);
    // Celebrate if no paid expenses blocked it
    const state = useFinanceStore.getState();
    if (state.noSpendDeclaredDate === todayKey) {
      triggerCelebration();
    }
  };

  return (
    <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 flex flex-col justify-between gap-4 card-lift">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-fuchsia-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            No-Spend Challenge
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs tabular-nums">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 border border-violet-400/25 px-2.5 py-0.5 text-violet-200 font-medium">
            <Flame className="h-3 w-3 text-amber-400" />
            {noSpendStreak}d streak
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/15 border border-fuchsia-400/25 px-2.5 py-0.5 text-fuchsia-200 font-medium">
            <Award className="h-3 w-3 text-fuchsia-300" />
            {noSpendBadges}
          </span>
        </div>
      </div>

      {isBrokenToday ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center text-center py-2 space-y-2"
        >
          <ShruggingMascot className="h-16 w-20" />
          <p className="text-xs text-zinc-300 leading-relaxed">
            Oops, an expense was logged today! Daily challenge reset —{" "}
            <span className="text-fuchsia-300 font-medium">
              your {noSpendStreak}d streak stays intact.
            </span>
          </p>
          <button
            type="button"
            onClick={clearNoSpendBroken}
            className="text-[11px] text-zinc-400 hover:text-zinc-200 underline underline-offset-2 cursor-pointer"
          >
            Dismiss
          </button>
        </motion.div>
      ) : isDeclaredToday ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-br from-violet-500/15 to-fuchsia-500/15 border border-fuchsia-400/30 p-4 text-center space-y-1.5"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-fuchsia-200">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            <span>No-Spend Badge Earned Today!</span>
          </div>
          <p className="text-[11px] text-zinc-400">
            Keep ₹0 spent until midnight to lock in your streak.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-zinc-400 leading-relaxed">
            Challenge yourself to zero discretionary spends today to earn a badge and grow your streak.
          </p>
          <button
            type="button"
            onClick={handleDeclare}
            className="w-full min-h-[46px] rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white text-xs sm:text-sm font-semibold shadow-[0_0_24px_rgba(168,85,247,0.45)] hover:shadow-[0_0_32px_rgba(217,70,239,0.6)] transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
          >
            Declare Today a No-Spend Day
          </button>
        </div>
      )}
    </section>
  );
}
