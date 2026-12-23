"use client";

import React from "react";
import { motion } from "framer-motion";
import { ListChecks } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { useClientTodayKey } from "@/lib/use-client-date";
import { cn } from "@/lib/utils";

const DAILY_TASKS = [
  { id: "task-log-yesterday", label: "1. Log yesterday's expenses" },
  { id: "task-review-bills", label: "2. Review upcoming bills" },
];

export function DailyTasksCard() {
  const todayKey = useClientTodayKey();
  const completedDailyTasks = useFinanceStore((s) => s.completedDailyTasks);
  const toggleDailyTask = useFinanceStore((s) => s.toggleDailyTask);

  const completedIds = todayKey ? completedDailyTasks[todayKey] ?? [] : [];

  return (
    <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-4 card-lift">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-fuchsia-400" />
          <h2 className="text-sm font-semibold text-zinc-200">Daily Tasks</h2>
        </div>
        <span className="text-xs text-zinc-500 tabular-nums">
          {completedIds.length}/{DAILY_TASKS.length} done
        </span>
      </div>

      <ul className="space-y-2.5">
        {DAILY_TASKS.map((task) => {
          const checked = completedIds.includes(task.id);
          return (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => {
                  if (todayKey) toggleDailyTask(todayKey, task.id);
                }}
                className={cn(
                  "w-full min-h-[44px] flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer",
                  checked
                    ? "bg-violet-500/10 border-fuchsia-500/25"
                    : "bg-zinc-950/40 border-white/5 hover:border-white/15"
                )}
              >
                <span
                  className={cn(
                    "relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all",
                    checked
                      ? "bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 border-fuchsia-400 text-fuchsia-300 shadow-[0_0_12px_rgba(217,70,239,0.4)]"
                      : "bg-zinc-950/60 border-white/15"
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
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{
                        pathLength: checked ? 1 : 0,
                        opacity: checked ? 1 : 0,
                      }}
                      transition={{
                        pathLength: {
                          type: "spring",
                          stiffness: 420,
                          damping: 22,
                        },
                        opacity: { duration: 0.15 },
                      }}
                    />
                  </svg>
                </span>

                <motion.span
                  animate={{ opacity: checked ? 0.5 : 1 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "text-xs sm:text-sm font-medium transition-colors",
                    checked ? "text-zinc-400 line-through" : "text-zinc-100"
                  )}
                >
                  {task.label}
                </motion.span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
