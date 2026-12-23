"use client";

import React, { useState } from "react";
import { RotateCcw, Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { formatINR } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function BudgetPage() {
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const setSalaryConfig = useFinanceStore((s) => s.setSalaryConfig);
  const addFixedBill = useFinanceStore((s) => s.addFixedBill);
  const toggleFixedBillPaid = useFinanceStore((s) => s.toggleFixedBillPaid);
  const deleteFixedBill = useFinanceStore((s) => s.deleteFixedBill);
  const resetAllData = useFinanceStore((s) => s.resetAllData);

  const [billName, setBillName] = useState("");
  const [billAmount, setBillAmount] = useState("");

  const totalIncome = salaryConfig.monthlySalary + salaryConfig.extraIncome;
  const totalFixedBills = fixedBills.reduce((sum, b) => sum + b.amount, 0);
  const savingsTarget =
    (salaryConfig.monthlySalary * salaryConfig.savingsPercent) / 100;
  const discretionaryPool = Math.max(
    0,
    totalIncome - totalFixedBills - savingsTarget
  );

  const handleAddBill = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(billAmount);
    if (!billName.trim() || Number.isNaN(numeric) || numeric <= 0) return;
    addFixedBill({
      name: billName.trim(),
      amount: numeric,
      dueDay: 1,
      category: "Utility",
      isPaid: false,
    });
    setBillName("");
    setBillAmount("");
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-emerald-400 font-medium">
            Configuration
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50 mt-1">
            Budget &amp; Fixed Bills
          </h1>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={resetAllData}
          className="border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 gap-2 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Clear All Data</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-5">
          <h2 className="text-base font-semibold text-zinc-100">
            Monthly Targets
          </h2>

          <div className="space-y-2">
            <Label
              htmlFor="salary-input"
              className="text-xs uppercase tracking-wider text-zinc-400"
            >
              Monthly Salary (INR)
            </Label>
            <Input
              id="salary-input"
              type="number"
              min="0"
              value={salaryConfig.monthlySalary}
              onChange={(e) =>
                setSalaryConfig({
                  ...salaryConfig,
                  monthlySalary: Number(e.target.value) || 0,
                })
              }
              className="h-11 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums text-base font-semibold"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="savings-input"
              className="text-xs uppercase tracking-wider text-zinc-400"
            >
              Savings Percentage (%)
            </Label>
            <Input
              id="savings-input"
              type="number"
              min="0"
              max="100"
              value={salaryConfig.savingsPercent}
              onChange={(e) =>
                setSalaryConfig({
                  ...salaryConfig,
                  savingsPercent: Math.min(
                    100,
                    Math.max(0, Number(e.target.value) || 0)
                  ),
                })
              }
              className="h-11 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums text-base font-semibold"
            />
          </div>

          <div className="rounded-2xl bg-zinc-950/50 border border-white/5 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500">
                Discretionary Pool (Income − Bills − Savings)
              </p>
              <p className="text-xl font-bold text-emerald-400 tabular-nums mt-0.5">
                {formatINR(Math.round(discretionaryPool))}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-500">Total Fixed Bills</p>
              <p className="text-sm font-semibold text-zinc-200 tabular-nums mt-0.5">
                {formatINR(totalFixedBills)}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-100">
              Fixed Monthly Bills
            </h2>
            <span className="text-sm font-semibold text-zinc-200 tabular-nums">
              {formatINR(totalFixedBills)}
            </span>
          </div>

          <form onSubmit={handleAddBill} className="flex gap-2">
            <Input
              placeholder="Bill name (e.g., Gym)"
              value={billName}
              onChange={(e) => setBillName(e.target.value)}
              className="bg-zinc-950/60 border-white/10 text-zinc-100"
            />
            <Input
              type="number"
              min="1"
              placeholder="₹ Amount"
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              className="w-32 bg-zinc-950/60 border-white/10 text-zinc-100 tabular-nums"
            />
            <Button
              type="submit"
              size="icon"
              className="shrink-0 bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
              aria-label="Add fixed bill"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </form>

          <ul className="space-y-2.5">
            {fixedBills.map((bill) => (
              <li
                key={bill.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-zinc-950/40 border border-white/5 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleFixedBillPaid(bill.id)}
                    className="text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer"
                    aria-label={bill.isPaid ? "Mark unpaid" : "Mark paid"}
                  >
                    {bill.isPaid ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 text-zinc-600" />
                    )}
                  </button>
                  <span className="text-sm font-medium text-zinc-200 truncate">
                    {bill.name}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                    {formatINR(bill.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteFixedBill(bill.id)}
                    aria-label="Delete fixed bill"
                    className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
