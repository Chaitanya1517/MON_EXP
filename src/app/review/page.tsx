"use client";

import React from "react";
import { Moon } from "lucide-react";
import { NightlyReviewForm } from "@/components/nightly-review";

export default function NightlyReviewPage() {
  return (
    <div className="max-w-3xl mx-auto py-4 space-y-6">
      <header className="space-y-1.5">
        <p className="text-xs uppercase tracking-widest text-indigo-400 font-medium inline-flex items-center gap-1.5">
          <Moon className="h-3.5 w-3.5" />
          <span>Nightly Review Loop</span>
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
          Log Today&apos;s Spend
        </h1>
        <p className="text-sm text-zinc-400">
          Record today&apos;s actual transactions to get instant adjustment tips and update tomorrow&apos;s safe limit.
        </p>
      </header>

      <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-5 sm:p-7">
        <NightlyReviewForm />
      </section>
    </div>
  );
}
