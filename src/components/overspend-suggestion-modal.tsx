"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function OverspendSuggestionModal() {
  const overspendPrompt = useFinanceStore((s) => s.overspendPrompt);
  const setOverspendPrompt = useFinanceStore((s) => s.setOverspendPrompt);
  const setTomorrowLimitOverride = useFinanceStore(
    (s) => s.setTomorrowLimitOverride
  );
  const userName = useFinanceStore((s) => s.userName);

  const [confirmedLimit, setConfirmedLimit] = useState<number | null>(null);

  useEffect(() => {
    if (confirmedLimit === null) return;
    const t = window.setTimeout(() => setConfirmedLimit(null), 3200);
    return () => window.clearTimeout(t);
  }, [confirmedLimit]);

  const displayName = userName.trim() || "friend";

  const handleConfirm = () => {
    if (!overspendPrompt) return;
    const limit = Math.round(overspendPrompt.recommendedTomorrow);
    setTomorrowLimitOverride(limit);
    setOverspendPrompt(null);
    setConfirmedLimit(limit);
  };

  return (
    <>
      <AnimatePresence>
        {overspendPrompt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[65] flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="smart-overspend-title"
              className="w-full max-w-md rounded-3xl bg-zinc-950 border border-fuchsia-500/35 p-6 shadow-[0_0_40px_rgba(168,85,247,0.25)] space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-fuchsia-400/35 flex items-center justify-center text-fuchsia-300 shrink-0">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h3
                    id="smart-overspend-title"
                    className="text-base font-semibold text-zinc-100"
                  >
                    Smart Overspend Suggestion
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed tabular-nums">
                    Hey {displayName}, you overspent by{" "}
                    <span className="text-rose-300 font-semibold">
                      {formatINR(Math.round(overspendPrompt.overBy))}
                    </span>{" "}
                    today. To stay on track, I recommend limiting tomorrow&apos;s
                    spend to{" "}
                    <span className="text-fuchsia-300 font-semibold">
                      {formatINR(
                        Math.round(overspendPrompt.recommendedTomorrow)
                      )}
                    </span>
                    . Want me to update your limit?
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setOverspendPrompt(null)}
                  className="min-h-[44px] text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 cursor-pointer"
                >
                  No, keep as is
                </Button>
                <Button
                  type="button"
                  onClick={handleConfirm}
                  className="min-h-[44px] bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-medium cursor-pointer"
                >
                  Yes, Update Limit
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmedLimit !== null && (
          <motion.div
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -64, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2.5 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-fuchsia-500/35 px-4 py-3 text-sm font-medium text-fuchsia-200 shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 text-fuchsia-400 shrink-0" />
            <span className="tabular-nums">
              Tomorrow&apos;s limit updated to {formatINR(confirmedLimit)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
