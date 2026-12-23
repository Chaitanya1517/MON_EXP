"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { BillCategory } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { triggerCelebration } from "@/lib/celebrate";
import { useClientDate } from "@/lib/use-client-date";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FixedBillsPage() {
  const clientDate = useClientDate();
  const currentDay = clientDate ? clientDate.getDate() : 22;

  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const addFixedBill = useFinanceStore((s) => s.addFixedBill);
  const toggleFixedBillPaid = useFinanceStore((s) => s.toggleFixedBillPaid);
  const resetFixedBillsMonth = useFinanceStore((s) => s.resetFixedBillsMonth);
  const deleteFixedBill = useFinanceStore((s) => s.deleteFixedBill);

  const [billName, setBillName] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [billDueDay, setBillDueDay] = useState("25");
  const [billCategory, setBillCategory] = useState<BillCategory>("Rent");
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const sortedBills = useMemo(
    () => [...fixedBills].sort((a, b) => a.dueDay - b.dueDay),
    [fixedBills]
  );

  const paidBills = sortedBills.filter((b) => b.isPaid);
  const pendingBills = sortedBills.filter((b) => !b.isPaid);
  const paidTotal = paidBills.reduce((sum, b) => sum + b.amount, 0);
  const pendingTotal = pendingBills.reduce((sum, b) => sum + b.amount, 0);

  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(billAmount);
    const due = Math.min(31, Math.max(1, parseInt(billDueDay, 10) || 1));
    if (!billName.trim() || Number.isNaN(numeric) || numeric <= 0) return;

    addFixedBill({
      name: billName.trim(),
      amount: numeric,
      dueDay: due,
      category: billCategory,
      isPaid: false,
    });
    setBillName("");
    setBillAmount("");
  };

  return (
    <div className="space-y-6">
      {/* Header with Paid vs Pending Summary */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-rose-400 font-medium">
            Recurring Commitments
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Fixed Bills
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-4 rounded-2xl bg-zinc-900/50 border border-white/5 px-4 py-2.5">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-emerald-400 font-medium">
                Paid ({paidBills.length})
              </p>
              <p className="text-base font-semibold text-zinc-100 tabular-nums">
                {formatINR(paidTotal)}
              </p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-amber-400 font-medium">
                Pending ({pendingBills.length})
              </p>
              <p className="text-base font-semibold text-zinc-100 tabular-nums">
                {formatINR(pendingTotal)}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmResetOpen(true)}
            className="border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 gap-2 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Month</span>
          </Button>
        </div>
      </header>

      {/* Add Bill Bar */}
      <form
        onSubmit={handleAddBill}
        className="rounded-3xl bg-zinc-900/50 border border-white/5 p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <Input
          placeholder="Bill title (e.g., Cloud Storage)"
          value={billName}
          onChange={(e) => setBillName(e.target.value)}
          className="flex-1 bg-zinc-950/60 border-white/10 text-zinc-100"
        />
        <Input
          type="number"
          min="1"
          placeholder="₹ Amount"
          value={billAmount}
          onChange={(e) => setBillAmount(e.target.value)}
          className="sm:w-36 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums"
        />
        <Input
          type="number"
          min="1"
          max="31"
          placeholder="Due day"
          value={billDueDay}
          onChange={(e) => setBillDueDay(e.target.value)}
          className="sm:w-28 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums"
        />
        <select
          value={billCategory}
          onChange={(e) => setBillCategory(e.target.value as BillCategory)}
          aria-label="Bill category"
          className="h-10 rounded-md bg-zinc-950/80 border border-white/10 px-2.5 text-xs text-zinc-100 outline-none"
        >
          {(["Rent", "EMI", "Subscription", "Utility", "Insurance"] as const).map(
            (cat) => (
              <option key={cat} value={cat} className="bg-zinc-950">
                {cat}
              </option>
            )
          )}
        </select>
        <Button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Bill</span>
        </Button>
      </form>

      {/* Sorted Bills List */}
      <div className="space-y-3">
        {sortedBills.map((bill) => {
          const daysUntilDue = bill.dueDay - currentDay;
          const isDueSoon = !bill.isPaid && daysUntilDue >= 0 && daysUntilDue < 3;

          return (
            <motion.div
              key={bill.id}
              layout
              animate={{
                opacity: bill.isPaid ? 0.55 : 1,
                borderColor: isDueSoon
                  ? [
                      "rgba(245, 158, 11, 0.35)",
                      "rgba(244, 63, 94, 0.55)",
                      "rgba(245, 158, 11, 0.35)",
                    ]
                  : "rgba(255, 255, 255, 0.05)",
              }}
              transition={
                isDueSoon
                  ? {
                      opacity: { duration: 0.25 },
                      borderColor: {
                        duration: 2.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      },
                    }
                  : { duration: 0.25 }
              }
              className={cn(
                "flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-zinc-900/50 border p-5 transition-colors",
                isDueSoon && "shadow-[0_0_24px_rgba(244,63,94,0.1)]"
              )}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={cn(
                    "h-11 w-11 rounded-2xl border flex flex-col items-center justify-center shrink-0 tabular-nums",
                    bill.isPaid
                      ? "bg-zinc-950/60 border-white/5 text-zinc-500"
                      : isDueSoon
                      ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
                      : "bg-zinc-950/60 border-white/10 text-zinc-300"
                  )}
                >
                  <span className="text-[9px] uppercase tracking-wider opacity-70">
                    Day
                  </span>
                  <span className="text-sm font-bold leading-none">
                    {bill.dueDay}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2
                      className={cn(
                        "text-base font-medium truncate",
                        bill.isPaid ? "text-zinc-400 line-through" : "text-zinc-100"
                      )}
                    >
                      {bill.name}
                    </h2>
                    <span className="text-[11px] text-zinc-500">
                      {bill.category}
                    </span>
                    {bill.isPaid ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Cleared
                      </span>
                    ) : isDueSoon ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                        <CalendarClock className="h-3 w-3" />
                        {daysUntilDue === 0
                          ? "Due today"
                          : `Due in ${daysUntilDue}d`}
                      </span>
                    ) : null}
                  </div>
                  <p className="text-lg font-semibold text-zinc-100 tabular-nums mt-0.5">
                    {formatINR(bill.amount)}
                  </p>
                </div>
              </div>

              {/* Mark Auto-Paid Snap Toggle + Delete */}
              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <button
                  type="button"
                  role="switch"
                  aria-checked={bill.isPaid}
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.vibrate) {
                      navigator.vibrate(10);
                    }
                    if (!bill.isPaid) {
                      triggerCelebration();
                    }
                    toggleFixedBillPaid(bill.id);
                  }}
                  className={cn(
                    "min-h-[44px] inline-flex items-center gap-2.5 rounded-2xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                    bill.isPaid
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                      : "bg-zinc-950/70 border-white/10 text-zinc-300 hover:border-white/20"
                  )}
                >
                  <span>{bill.isPaid ? "Auto-Paid" : "Mark Auto-Paid"}</span>
                  <span
                    className={cn(
                      "relative inline-flex h-5 w-9 items-center rounded-full transition-colors p-0.5",
                      bill.isPaid ? "bg-emerald-500" : "bg-zinc-800"
                    )}
                  >
                    <motion.span
                      layout
                      transition={{
                        type: "spring",
                        stiffness: 550,
                        damping: 30,
                      }}
                      className={cn(
                        "h-4 w-4 rounded-full bg-white shadow-sm",
                        bill.isPaid ? "ml-auto" : "mr-auto"
                      )}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteFixedBill(bill.id)}
                  aria-label="Delete bill"
                  className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Red Warning Confirmation Dialog for Reset Month */}
      <AnimatePresence>
        {confirmResetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="reset-bills-title"
              className="w-full max-w-md rounded-3xl bg-zinc-950 border border-rose-500/30 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="reset-bills-title"
                    className="text-base font-semibold text-zinc-100"
                  >
                    Reset all bills for the new month?
                  </h3>
                  <p className="text-sm text-zinc-400 mt-1">
                    This will mark every fixed bill back to{" "}
                    <span className="text-rose-300 font-medium">Pending</span>.
                    Your bill amounts and due dates will remain intact.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setConfirmResetOpen(false)}
                  className="text-zinc-300 hover:bg-zinc-900 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    resetFixedBillsMonth();
                    setConfirmResetOpen(false);
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                >
                  Yes, Reset Month
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
