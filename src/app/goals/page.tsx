"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Sparkles, Trophy, ArrowRight } from "lucide-react";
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
import { calculateDailySummary, GoalItem } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { triggerCelebration } from "@/lib/celebrate";
import { useClientDate } from "@/lib/use-client-date";
import { SleepingPiggyIllustration } from "@/components/cartoon-illustrations";
import { cn } from "@/lib/utils";

const EMOJI_OPTIONS = ["📱", "🏝️", "💻", "🚗", "🎓", "🎧", "🏠", "✨"];

function CircularGoalRing({
  percent,
  emoji,
  achieved,
  uid,
}: {
  percent: number;
  emoji: string;
  achieved: boolean;
  uid: string;
}) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const gradId = `grapeRing-${uid}`;

  return (
    <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="88" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={achieved ? "#10b981" : "#8b5cf6"} />
            <stop offset="100%" stopColor={achieved ? "#34d399" : "#d946ef"} />
          </linearGradient>
        </defs>
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="7"
        />
        <motion.circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </svg>
      <span className="absolute text-2xl select-none">{emoji}</span>
    </div>
  );
}

export default function GoalsPage() {
  const clientDate = useClientDate();
  const goals = useFinanceStore((s) => s.goals);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const expenses = useFinanceStore((s) => s.expenses);
  const addGoal = useFinanceStore((s) => s.addGoal);
  const contributeToGoal = useFinanceStore((s) => s.contributeToGoal);
  const deleteGoal = useFinanceStore((s) => s.deleteGoal);

  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [emoji, setEmoji] = useState("📱");

  const [activeGoal, setActiveGoal] = useState<GoalItem | null>(null);
  const [contributeAmount, setContributeAmount] = useState("");

  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
    referenceDate: clientDate ?? new Date(2026, 11, 22),
  });
  const flexibleRemaining = Math.max(
    0,
    summary.monthlyDiscretionaryPool - summary.alreadySpent
  );

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(targetAmount);
    if (!name.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    addGoal({
      name: name.trim(),
      targetAmount: Math.round(numeric),
      deadline: deadline || "2027-06-01",
      emoji,
    });
    setName("");
    setTargetAmount("");
    setDeadline("");
  };

  const handleContribute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGoal) return;
    const numeric = parseFloat(contributeAmount);
    if (Number.isNaN(numeric) || numeric <= 0) return;

    const willAchieve =
      activeGoal.currentAmount + numeric >= activeGoal.targetAmount;

    contributeToGoal(activeGoal.id, Math.round(numeric));
    if (willAchieve) {
      triggerCelebration();
    }

    setContributeAmount("");
    setActiveGoal(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-fuchsia-400 font-medium">
            Wishlists &amp; Milestones
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Visual Goal Tracker
          </h1>
        </div>
        <div className="rounded-2xl bg-zinc-900/50 border border-white/5 px-4 py-2 text-right">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">
            Available Flexible Spend
          </p>
          <p className="text-base font-semibold text-fuchsia-300 tabular-nums">
            {formatINR(Math.round(flexibleRemaining))}
          </p>
        </div>
      </header>

      {/* Create Goal Form */}
      <form
        onSubmit={handleCreateGoal}
        className="rounded-3xl bg-zinc-900/50 border border-white/5 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-semibold text-zinc-100">
            Create a New Goal
          </h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {EMOJI_OPTIONS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={cn(
                  "h-9 w-9 rounded-xl border text-base flex items-center justify-center transition-all cursor-pointer",
                  emoji === em
                    ? "bg-violet-500/20 border-fuchsia-400/50 scale-105"
                    : "bg-zinc-950/60 border-white/5 hover:border-white/20"
                )}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <Input
            placeholder="Goal Name (e.g., New iPhone, Goa Trip)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="sm:col-span-5 h-11 bg-zinc-950/70 border-white/10 text-zinc-100"
          />
          <Input
            type="number"
            min="1"
            placeholder="₹ Target Amount"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            required
            className="sm:col-span-3 h-11 bg-zinc-950/70 border-white/10 text-zinc-100 tabular-nums"
          />
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            aria-label="Goal Deadline"
            className="sm:col-span-2 h-11 bg-zinc-950/70 border-white/10 text-zinc-100 tabular-nums"
          />
          <Button
            type="submit"
            className="sm:col-span-2 min-h-[44px] h-11 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-medium gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Goal</span>
          </Button>
        </div>
      </form>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 py-14 px-6 text-center flex flex-col items-center justify-center">
          <SleepingPiggyIllustration className="h-24 w-28 mb-3" />
          <h2 className="text-lg font-semibold text-zinc-100">
            No savings goals yet
          </h2>
          <p className="text-sm text-zinc-500 mt-1 max-w-sm">
            Create a wishlist goal above and fund it directly from your flexible spend pool.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.round((goal.currentAmount / goal.targetAmount) * 100)
                : 0;
            const achieved = goal.currentAmount >= goal.targetAmount;

            return (
              <motion.section
                key={goal.id}
                layout
                className={cn(
                  "rounded-3xl bg-zinc-900/50 border p-6 flex flex-col justify-between gap-5 card-lift",
                  achieved ? "border-emerald-500/35" : "border-white/5"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-4 min-w-0">
                    <CircularGoalRing
                      percent={pct}
                      emoji={goal.emoji}
                      achieved={achieved}
                      uid={goal.id}
                    />
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-zinc-100 truncate">
                        {goal.name}
                      </h3>
                      <p className="text-xs text-zinc-400 tabular-nums mt-0.5">
                        {formatINR(goal.currentAmount)} of{" "}
                        {formatINR(goal.targetAmount)}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
                        {pct}% • Target {goal.deadline}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    aria-label="Delete goal"
                    className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/5">
                  {achieved ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                      <Trophy className="h-3.5 w-3.5" />
                      Goal Achieved!
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {formatINR(
                        Math.max(0, goal.targetAmount - goal.currentAmount)
                      )}{" "}
                      to go
                    </span>
                  )}

                  <Button
                    type="button"
                    onClick={() => setActiveGoal(goal)}
                    className="min-h-[40px] rounded-xl bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 hover:from-violet-500/35 hover:to-fuchsia-500/35 border border-fuchsia-400/30 text-fuchsia-200 text-xs font-medium gap-1.5 cursor-pointer"
                  >
                    <span>Contribute</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.section>
            );
          })}
        </div>
      )}

      {/* Contribute Sheet */}
      <Sheet
        open={Boolean(activeGoal)}
        onOpenChange={(open) => {
          if (!open) setActiveGoal(null);
        }}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-md bg-zinc-950/95 backdrop-blur-2xl border-white/10 text-zinc-50"
        >
          <SheetHeader className="pb-4 border-b border-white/5">
            <div className="flex items-center gap-2 text-fuchsia-400 text-xs font-medium uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Fund Goal</span>
            </div>
            <SheetTitle className="text-xl font-semibold text-zinc-50">
              {activeGoal
                ? `${activeGoal.emoji} ${activeGoal.name}`
                : "Contribute"}
            </SheetTitle>
            <SheetDescription className="text-zinc-400">
              Move money from your Flexible Spend pool ({formatINR(Math.round(flexibleRemaining))} available) into this goal.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleContribute} className="mt-6 space-y-5 px-1">
            <div className="space-y-2">
              <Label
                htmlFor="contribute-amount"
                className="text-xs uppercase tracking-wider text-zinc-300"
              >
                Contribution Amount (INR)
              </Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-lg">
                  ₹
                </span>
                <Input
                  id="contribute-amount"
                  type="number"
                  min="1"
                  required
                  placeholder="2000"
                  value={contributeAmount}
                  onChange={(e) => setContributeAmount(e.target.value)}
                  className="pl-8 h-12 text-xl font-semibold tabular-nums bg-zinc-900/70 border-white/10 text-zinc-50"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full min-h-[44px] h-11 rounded-xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-semibold cursor-pointer"
            >
              Move to Goal
            </Button>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
