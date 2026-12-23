"use client";

import React, { useState } from "react";
import { Search, Trash2, CheckCircle2, Circle } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { PaymentMode } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function TransactionsPage() {
  const expenses = useFinanceStore((s) => s.expenses);
  const toggleExpensePaid = useFinanceStore((s) => s.toggleExpensePaid);
  const deleteExpense = useFinanceStore((s) => s.deleteExpense);

  const [query, setQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<PaymentMode | "ALL">("ALL");

  const filtered = expenses.filter((e) => {
    const matchesQuery =
      e.name.toLowerCase().includes(query.toLowerCase()) ||
      e.category.toLowerCase().includes(query.toLowerCase());
    const matchesMode = modeFilter === "ALL" || e.paymentMode === modeFilter;
    return matchesQuery && matchesMode;
  });

  const filteredTotal = filtered
    .filter((e) => e.isPaid)
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-indigo-400 font-medium">
            Ledger
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Transactions
          </h1>
        </div>
        <div className="rounded-2xl bg-zinc-900/50 border border-white/5 px-4 py-2 text-right">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">
            Completed Total
          </p>
          <p className="text-lg font-semibold text-zinc-100 tabular-nums">
            {formatINR(filteredTotal)}
          </p>
        </div>
      </header>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by description or category..."
            className="pl-10 h-10 bg-zinc-900/50 border-white/10 text-zinc-100 placeholder:text-zinc-600"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-zinc-900/50 border border-white/5 rounded-xl p-1">
          {(["ALL", "UPI", "Card", "Cash"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setModeFilter(mode)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                modeFilter === mode
                  ? "bg-zinc-800 text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="rounded-3xl bg-zinc-900/50 border border-white/5 divide-y divide-white/5 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No matching transactions found.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-zinc-900/60 transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleExpensePaid(item.id)}
                  aria-label={
                    item.isPaid ? "Mark unpaid" : "Mark paid"
                  }
                  className="text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer shrink-0"
                >
                  {item.isPaid ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-zinc-600" />
                  )}
                </button>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-sm font-medium truncate",
                      item.isPaid
                        ? "text-zinc-100"
                        : "text-zinc-400 italic"
                    )}
                  >
                    {item.name}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500">
                    <span>{item.date}</span>
                    <span>•</span>
                    <span>{item.category}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Badge
                  variant="outline"
                  className="border-white/10 bg-zinc-950/60 text-zinc-300 text-[11px]"
                >
                  {item.paymentMode}
                </Badge>
                <span className="text-sm font-semibold text-zinc-100 tabular-nums min-w-[76px] text-right">
                  {formatINR(item.amount)}
                </span>
                <button
                  type="button"
                  onClick={() => deleteExpense(item.id)}
                  aria-label="Delete expense"
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
