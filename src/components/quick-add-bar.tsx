"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Zap, CheckCircle2, Send } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary, PaymentMode, toDateKey } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

interface SmartChipItem {
  name: string;
  amount: number;
  category: string;
  paymentMode: PaymentMode;
}

const STARTER_CHIPS: SmartChipItem[] = [
  { name: "Swiggy", amount: 200, category: "Food & Dining", paymentMode: "UPI" },
  { name: "Metro", amount: 40, category: "Transport", paymentMode: "UPI" },
  { name: "Coffee", amount: 120, category: "Food & Dining", paymentMode: "UPI" },
];

function inferCategoryAndMode(text: string): {
  category: string;
  paymentMode: PaymentMode;
} {
  const lower = text.toLowerCase();
  let paymentMode: PaymentMode = "UPI";
  if (lower.includes("card")) paymentMode = "Card";
  else if (lower.includes("cash")) paymentMode = "Cash";

  let category = "General";
  if (/grocer|blinkit|zepto|bigbasket|milk|veg/.test(lower)) {
    category = "Groceries";
  } else if (/swiggy|zomato|food|lunch|dinner|coffee|tea|chai/.test(lower)) {
    category = "Food & Dining";
  } else if (/metro|uber|ola|cab|auto|bus|fuel|petrol/.test(lower)) {
    category = "Transport";
  } else if (/amazon|flipkart|shop|clothes/.test(lower)) {
    category = "Shopping";
  } else if (/med|pharmacy|doctor|health/.test(lower)) {
    category = "Health";
  } else if (/movie|netflix|spotify|game/.test(lower)) {
    category = "Entertainment";
  }

  return { category, paymentMode };
}

function parseVoiceOrQuickText(raw: string): SmartChipItem | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const numMatch = trimmed.replace(/,/g, "").match(/\d+(?:\.\d{1,2})?/);
  if (!numMatch) return null;
  const amount = Math.round(parseFloat(numMatch[0]));
  if (Number.isNaN(amount) || amount <= 0) return null;

  const cleanedName = trimmed
    .replace(numMatch[0], "")
    .replace(/\b(rupees?|rs\.?|inr|via|by|on|for|using|upi|cash|card)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  const name = cleanedName
    ? cleanedName.charAt(0).toUpperCase() + cleanedName.slice(1)
    : "Quick Expense";

  const { category, paymentMode } = inferCategoryAndMode(trimmed);
  return { name, amount, category, paymentMode };
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function QuickAddBar() {
  const isConfigured = useFinanceStore((s) => s.isConfigured);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const dailyUsages = useFinanceStore((s) => s.dailyUsages);
  const expenses = useFinanceStore((s) => s.expenses);
  const addExpense = useFinanceStore((s) => s.addExpense);
  const setOverspendPrompt = useFinanceStore((s) => s.setOverspendPrompt);

  const [quickText, setQuickText] = useState("");
  const [listening, setListening] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Compute top 3 most frequent merchants from expenses + dailyUsages
  const smartChips = useMemo(() => {
    const freq = new Map<
      string,
      { count: number; item: SmartChipItem }
    >();

    for (const exp of expenses) {
      const key = exp.name.trim().toLowerCase();
      if (!key) continue;
      const existing = freq.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        freq.set(key, {
          count: 1,
          item: {
            name: exp.name.trim(),
            amount: exp.amount,
            category: exp.category,
            paymentMode: exp.paymentMode,
          },
        });
      }
    }

    for (const du of dailyUsages) {
      const key = du.name.trim().toLowerCase();
      if (!key || freq.has(key)) continue;
      freq.set(key, {
        count: 1,
        item: {
          name: du.name.trim(),
          amount: du.amount,
          category: du.category,
          paymentMode: du.paymentMode,
        },
      });
    }

    const sorted = [...freq.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map((entry) => entry.item);

    return sorted.length > 0 ? sorted : STARTER_CHIPS;
  }, [dailyUsages, expenses]);

  const instantLog = (item: SmartChipItem) => {
    const todayKey = toDateKey(new Date());
    addExpense({
      name: item.name,
      amount: item.amount,
      category: item.category,
      paymentMode: item.paymentMode,
      date: todayKey,
      isPaid: true,
    });

    if (isConfigured) {
      const nextExpenses = [
        {
          id: "temp",
          name: item.name,
          amount: item.amount,
          category: item.category,
          paymentMode: item.paymentMode,
          date: todayKey,
          isPaid: true,
        },
        ...expenses,
      ];
      const nextSummary = calculateDailySummary({
        salaryConfig,
        fixedBills,
        expenses: nextExpenses,
        referenceDate: new Date(),
      });
      if (nextSummary.safeToSpendToday < 0) {
        setOverspendPrompt({
          overBy: Math.abs(nextSummary.safeToSpendToday),
          recommendedTomorrow: Math.max(
            0,
            nextSummary.projectedTomorrowSafeToSpend
          ),
        });
      }
    }

    setFeedback(`Logged ${item.name} (${formatINR(item.amount)})`);
    window.setTimeout(() => setFeedback(null), 2400);
  };

  const handleVoiceShortcut = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setFeedback("Voice unsupported here — type e.g. '500 rupees groceries'");
      window.setTimeout(() => setFeedback(null), 3000);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      const parsed = parseVoiceOrQuickText(transcript);
      if (parsed) {
        instantLog(parsed);
      } else {
        setQuickText(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseVoiceOrQuickText(quickText);
    if (!parsed) return;
    instantLog(parsed);
    setQuickText("");
  };

  return (
    <section
      aria-label="Instant Quick Add Bar"
      className="rounded-3xl bg-zinc-900/60 border border-violet-500/20 p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Smart Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider text-fuchsia-300 font-semibold shrink-0 mr-1">
            <Zap className="h-3.5 w-3.5" />
            1-Tap
          </span>
          {smartChips.map((chip) => (
            <button
              key={`${chip.name}-${chip.amount}`}
              type="button"
              onClick={() => instantLog(chip)}
              className="shrink-0 min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-zinc-950/70 hover:bg-violet-500/15 border border-white/10 hover:border-fuchsia-400/40 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-all cursor-pointer active:scale-95 tabular-nums"
            >
              <span>{chip.name}</span>
              <span className="text-fuchsia-300 font-semibold">
                {formatINR(chip.amount)}
              </span>
            </button>
          ))}
        </div>

        {/* Voice Note & 1-Line Instant Input */}
        <form
          onSubmit={handleQuickSubmit}
          className="flex items-center gap-2 shrink-0 md:w-80"
        >
          <input
            type="text"
            value={quickText}
            onChange={(e) => setQuickText(e.target.value)}
            placeholder='Try "500 rupees groceries"'
            className="flex-1 h-10 rounded-xl bg-zinc-950/80 border border-white/10 px-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-fuchsia-500/50"
          />
          <button
            type="button"
            onClick={handleVoiceShortcut}
            aria-label="Voice Note Quick Add"
            title="Speak expense (e.g., 500 rupees groceries)"
            className={cn(
              "min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition-all cursor-pointer",
              listening
                ? "bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse"
                : "bg-violet-500/15 border-fuchsia-400/30 text-fuchsia-300 hover:bg-violet-500/25"
            )}
          >
            {listening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </button>
          {quickText.trim().length > 0 && (
            <button
              type="submit"
              aria-label="Log quick text expense"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white flex items-center justify-center cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>

      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-2 text-xs text-emerald-300 font-medium tabular-nums"
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{feedback}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
