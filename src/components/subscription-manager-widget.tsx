"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Tv,
  Plus,
  Sparkles,
  Check,
  SearchCheck,
  Trash2,
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { formatINR } from "@/lib/format";
import { useClientDate } from "@/lib/use-client-date";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BRAND_PRESETS = [
  { name: "Netflix", amount: 649, brandColor: "#E50914" },
  { name: "Spotify", amount: 119, brandColor: "#1DB954" },
  { name: "Prime", amount: 299, brandColor: "#00A8E1" },
  { name: "Gym", amount: 1500, brandColor: "#F59E0B" },
];

function daysBetween(fromDateKey: string, toDate: Date): number {
  const [y, m, d] = fromDateKey.split("-").map(Number);
  if (!y || !m || !d) return 0;
  const from = new Date(y, m - 1, d);
  return Math.floor((toDate.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

export function SubscriptionManagerWidget() {
  const clientDate = useClientDate();
  const zenMode = useFinanceStore((s) => s.zenMode);
  const subscriptions = useFinanceStore((s) => s.subscriptions);
  const addSubscription = useFinanceStore((s) => s.addSubscription);
  const markSubscriptionUsed = useFinanceStore((s) => s.markSubscriptionUsed);
  const deleteSubscription = useFinanceStore((s) => s.deleteSubscription);

  const [reviewMode, setReviewMode] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customAmount, setCustomAmount] = useState("");

  const baseDate = clientDate ?? new Date(2026, 11, 23);
  const todayKey = `${baseDate.getFullYear()}-${String(
    baseDate.getMonth() + 1
  ).padStart(2, "0")}-${String(baseDate.getDate()).padStart(2, "0")}`;

  const totalMonthly = subscriptions.reduce((s, sub) => s + sub.amount, 0);

  const staleSubscriptions = subscriptions.filter(
    (s) => daysBetween(s.lastUsedDate, baseDate) >= 30
  );

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(customAmount);
    if (!customName.trim() || Number.isNaN(amt) || amt <= 0) return;

    addSubscription({
      name: customName.trim(),
      amount: Math.round(amt),
      brandColor: "#a855f7",
      lastUsedDate: todayKey,
    });
    setCustomName("");
    setCustomAmount("");
    setShowAdd(false);
  };

  return (
    <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Tv className="h-4 w-4 text-fuchsia-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Subscriptions
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Total Monthly Subscriptions:{" "}
            <strong
              className={cn(
                "text-zinc-100 font-semibold tabular-nums transition-all",
                zenMode && "blur-sm select-none"
              )}
            >
              {formatINR(totalMonthly)}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReviewMode((v) => !v)}
            className={cn(
              "min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              reviewMode
                ? "bg-violet-500/20 border-fuchsia-400/40 text-fuchsia-200"
                : "bg-zinc-950/60 border-white/10 text-zinc-300 hover:border-white/20"
            )}
          >
            <SearchCheck className="h-3.5 w-3.5" />
            <span>Review</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            aria-label="Add subscription"
            className="min-h-[38px] inline-flex items-center gap-1 rounded-xl bg-zinc-950/60 border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-zinc-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Quick Add Presets & Custom Form */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden space-y-3"
          >
            <div className="flex flex-wrap gap-2">
              {BRAND_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    addSubscription({
                      ...preset,
                      lastUsedDate: todayKey,
                    })
                  }
                  style={{ borderColor: `${preset.brandColor}55` }}
                  className="rounded-full bg-zinc-950/80 border px-3 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer tabular-nums"
                >
                  + {preset.name} ({formatINR(preset.amount)})
                </button>
              ))}
            </div>

            <form onSubmit={handleAddCustom} className="flex gap-2">
              <Input
                placeholder="Custom subscription"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="h-9 bg-zinc-950/70 border-white/10 text-xs text-zinc-100"
              />
              <Input
                type="number"
                min="1"
                placeholder="₹/mo"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-24 h-9 bg-zinc-950/70 border-white/10 text-xs text-zinc-100 tabular-nums"
              />
              <Button
                type="submit"
                size="sm"
                className="h-9 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white cursor-pointer"
              >
                Save
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Nudge Banner for 30+ day unused subscriptions */}
      <AnimatePresence>
        {reviewMode && staleSubscriptions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="space-y-2"
          >
            {staleSubscriptions.map((sub) => (
              <div
                key={`nudge-${sub.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 text-xs"
              >
                <span className="text-amber-200">
                  Haven&apos;t used <strong>{sub.name}</strong> in 30 days.
                  Cancel?
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => deleteSubscription(sub.id)}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/35 text-rose-200 font-medium hover:bg-rose-500/30 cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => markSubscriptionUsed(sub.id, todayKey)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 font-medium hover:bg-emerald-500/25 cursor-pointer"
                  >
                    No (Keep)
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        )}
        {reviewMode && staleSubscriptions.length === 0 && subscriptions.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-3.5 py-2"
          >
            All subscriptions were enjoyed within the last 30 days!
          </motion.p>
        )}
      </AnimatePresence>

      {/* Horizontal Scrolling Subscription Cards */}
      {subscriptions.length === 0 ? (
        <p className="text-xs text-zinc-500 py-4 text-center">
          No subscriptions tracked yet. Tap <strong>+ Add</strong> to add Netflix, Spotify, Prime, or Gym.
        </p>
      ) : (
        <div className="flex items-stretch gap-3 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {subscriptions.map((sub) => {
            const daysIdle = daysBetween(sub.lastUsedDate, baseDate);
            const isStale = daysIdle >= 30;

            return (
              <div
                key={sub.id}
                style={{
                  borderColor: `${sub.brandColor}45`,
                  boxShadow: `0 0 18px ${sub.brandColor}14`,
                }}
                className="shrink-0 w-44 rounded-2xl bg-zinc-950/75 border p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: sub.brandColor }}
                      />
                      <p className="text-xs font-semibold text-zinc-100 truncate">
                        {sub.name}
                      </p>
                    </div>
                    <p
                      className={cn(
                        "text-base font-bold text-zinc-50 tabular-nums mt-1 transition-all",
                        zenMode && "blur-sm select-none"
                      )}
                    >
                      {formatINR(sub.amount)}
                      <span className="text-[10px] font-normal text-zinc-500">
                        /mo
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteSubscription(sub.id)}
                    aria-label={`Remove ${sub.name}`}
                    className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => markSubscriptionUsed(sub.id, todayKey)}
                  className={cn(
                    "w-full rounded-xl py-1.5 px-2 text-[11px] font-medium border flex items-center justify-center gap-1 transition-colors cursor-pointer",
                    isStale
                      ? "bg-amber-500/15 border-amber-500/30 text-amber-200"
                      : "bg-zinc-900/80 border-white/10 text-zinc-300 hover:border-fuchsia-400/40"
                  )}
                >
                  {isStale ? (
                    <Sparkles className="h-3 w-3" />
                  ) : (
                    <Check className="h-3 w-3 text-emerald-400" />
                  )}
                  <span>Used/Enjoyed</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
