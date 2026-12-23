"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  Send,
  X,
  AlertTriangle,
  TrendingUp,
  BellRing,
  Volume2,
  VolumeX,
  Square,
} from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { calculateDailySummary } from "@/lib/finance";
import { getBillsDueWithin12Hours } from "@/lib/bill-alerts";
import { formatINR } from "@/lib/format";
import { useClientDate } from "@/lib/use-client-date";
import { Input } from "@/components/ui/input";
import { LottieMascot } from "@/components/lottie-mascot";
import { RobotGirlAvatar } from "@/components/cartoon-illustrations";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SHORTCUT_CHIPS = [
  "How much did I spend today?",
  "This month total?",
  "Am I on track?",
  "Biggest category?",
  "Can I afford ₹3000?",
  "Upcoming bills?",
];

interface ParsedAssistantReply {
  direct: string;
  bullets: string[];
  tipTone: "emerald" | "rose";
  tip: string;
  chips: string[];
}

function parseStructuredReply(raw: string): ParsedAssistantReply {
  const lines = raw.split("\n").filter((l) => l.trim().length > 0);
  let direct = "";
  const bullets: string[] = [];
  let tipTone: "emerald" | "rose" = "emerald";
  let tip = "";
  let chips: string[] = [];

  for (const line of lines) {
    if (line.startsWith("DIRECT|")) {
      direct = line.slice(7);
    } else if (line.startsWith("BULLET|")) {
      bullets.push(line.slice(7));
    } else if (line.startsWith("TIP|")) {
      const rest = line.slice(4);
      const sep = rest.indexOf("|");
      if (sep !== -1) {
        const tone = rest.slice(0, sep);
        tipTone = tone === "rose" ? "rose" : "emerald";
        tip = rest.slice(sep + 1);
      } else {
        tip = rest;
      }
    } else if (line.startsWith("CHIPS|")) {
      chips = line
        .slice(6)
        .split("||")
        .map((c) => c.trim())
        .filter(Boolean);
    } else if (!direct) {
      direct = line;
    }
  }

  return { direct, bullets, tipTone, tip, chips };
}

function formatSpeechText(raw: string): string {
  const parsed = parseStructuredReply(raw);
  const parts: string[] = [];
  if (parsed.direct) parts.push(parsed.direct);
  if (parsed.bullets.length > 0) parts.push(parsed.bullets.join(". "));
  if (parsed.tip) parts.push(parsed.tip);
  const combined = parts.join(". ");
  // Strip markdown formatting (asterisks, underscores, backticks, hashes)
  return combined
    .replace(/[*_`#>~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

type VoicePresetId = "voice1" | "voice2" | "voice3";

function getEnglishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  return en.length > 0 ? en : voices;
}

function resolveVoicePreset(
  voices: SpeechSynthesisVoice[],
  preset: VoicePresetId
): { voice: SpeechSynthesisVoice | null; pitch: number; rate: number } {
  const enVoices = getEnglishVoices(voices);
  if (enVoices.length === 0) {
    return {
      voice: null,
      pitch: preset === "voice1" ? 1.35 : preset === "voice2" ? 1.0 : 0.72,
      rate: preset === "voice1" ? 1.05 : preset === "voice2" ? 1.0 : 0.94,
    };
  }

  const femaleMatch = enVoices.find((v) =>
    /female|samantha|victoria|karen|zira|aria|jenny|neerja|heera|hazel|susan/i.test(
      v.name
    )
  );
  const maleMatch = enVoices.find((v) =>
    /male|david|mark|rishi|prabhat|daniel|alex|george|ryan|guy/i.test(v.name)
  );

  if (preset === "voice1") {
    return {
      voice: femaleMatch ?? enVoices[0] ?? null,
      pitch: 1.35,
      rate: 1.05,
    };
  }

  if (preset === "voice2") {
    return {
      voice: maleMatch ?? enVoices[1] ?? enVoices[0] ?? null,
      pitch: 1.0,
      rate: 1.0,
    };
  }

  // voice3: Deep
  return {
    voice: maleMatch ?? enVoices[2] ?? enVoices[enVoices.length - 1] ?? null,
    pitch: 0.72,
    rate: 0.94,
  };
}

const TTS_STORAGE_KEY = "monexp-tts-enabled";
const TTS_VOICE_STORAGE_KEY = "monexp-tts-voice";

export function AiChatWidget() {
  const clientDate = useClientDate();
  const isConfigured = useFinanceStore((s) => s.isConfigured);
  const userName = useFinanceStore((s) => s.userName);
  const aiChatOpen = useFinanceStore((s) => s.aiChatOpen);
  const setAiChatOpen = useFinanceStore((s) => s.setAiChatOpen);
  const salaryConfig = useFinanceStore((s) => s.salaryConfig);
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const dailyUsages = useFinanceStore((s) => s.dailyUsages);
  const expenses = useFinanceStore((s) => s.expenses);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    const saved = window.localStorage.getItem(TTS_STORAGE_KEY);
    return saved === null ? true : saved === "true";
  });
  const [selectedVoiceId, setSelectedVoiceId] = useState<VoicePresetId>(() => {
    if (typeof window === "undefined") return "voice1";
    const saved = window.localStorage.getItem(TTS_VOICE_STORAGE_KEY);
    if (saved === "voice1" || saved === "voice2" || saved === "voice3") {
      return saved;
    }
    return "voice1";
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const msgIdRef = useRef(0);
  const spokenIdsRef = useRef<Set<string>>(new Set());

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const toggleTts = () => {
    const next = !ttsEnabled;
    setTtsEnabled(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(TTS_STORAGE_KEY, String(next));
    }
    if (!next) {
      stopSpeech();
    }
  };

  const speakText = (rawContent: string) => {
    if (
      !ttsEnabled ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }

    const clean = formatSpeechText(rawContent);
    if (!clean) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const resolved = resolveVoicePreset(voices, selectedVoiceId);
    if (resolved.voice) {
      utterance.voice = resolved.voice;
    }
    utterance.pitch = resolved.pitch;
    utterance.rate = resolved.rate;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // Preload voices & clean up speech on unmount
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const warmVoices = () => window.speechSynthesis.getVoices();
    warmVoices();
    window.speechSynthesis.addEventListener("voiceschanged", warmVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", warmVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  // Escape key & outside-click listener to close chat panel
  useEffect(() => {
    if (!aiChatOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAiChatOpen(false);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      const clickedInsidePanel = panelRef.current?.contains(target) ?? false;
      const clickedTrigger = triggerRef.current?.contains(target) ?? false;
      if (!clickedInsidePanel && !clickedTrigger) {
        setAiChatOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [aiChatOpen, setAiChatOpen]);

  const baseDate = useMemo(
    () => clientDate ?? new Date(2026, 11, 22),
    [clientDate]
  );

  const summary = calculateDailySummary({
    salaryConfig,
    fixedBills,
    expenses,
    referenceDate: baseDate,
  });
  const rolloverAmount = summary.rolloverAmount;

  // Proactive 2 insight cards when panel opens with no messages
  const proactiveInsights = useMemo(() => {
    if (!isConfigured) {
      return [
        {
          id: "ins-setup",
          tone: "indigo" as const,
          text: "Configure your salary and bills on /salary to unlock live AI insights.",
          prompt: "Am I on track?",
        },
      ];
    }

    const due12h = getBillsDueWithin12Hours(fixedBills, baseDate);
    const cards: {
      id: string;
      tone: "emerald" | "amber" | "indigo";
      text: string;
      prompt: string;
    }[] = [];

    if (rolloverAmount >= 0) {
      cards.push({
        id: "ins-pace",
        tone: "emerald",
        text: `You're ${formatINR(Math.round(rolloverAmount))} under pace this month.`,
        prompt: "Am I on track?",
      });
    } else {
      cards.push({
        id: "ins-pace",
        tone: "amber",
        text: `You're ${formatINR(
          Math.round(Math.abs(rolloverAmount))
        )} over pace this month.`,
        prompt: "Why am I over?",
      });
    }

    if (due12h.length > 0) {
      const first = due12h[0];
      cards.push({
        id: "ins-due12h",
        tone: "amber",
        text: `${first.bill.name} (${formatINR(
          first.bill.amount
        )}) due in ${first.hoursUntilDue}h.`,
        prompt: "Upcoming bills?",
      });
    } else {
      cards.push({
        id: "ins-today",
        tone: "indigo",
        text: `Today's Safe-to-Spend is ${formatINR(
          Math.round(summary.safeToSpendToday)
        )}.`,
        prompt: "How much did I spend today?",
      });
    }

    return cards.slice(0, 2);
  }, [baseDate, fixedBills, isConfigured, rolloverAmount, summary.safeToSpendToday]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming) return;

    msgIdRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgIdRef.current}`,
      role: "user",
      content: trimmed,
    };
    msgIdRef.current += 1;
    const assistantId = `a-${msgIdRef.current}`;
    const nextMessages = [...messages, userMsg];

    setMessages([
      ...nextMessages,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    setIsStreaming(true);

    const paidExpenses = expenses.filter((e) => e.isPaid);
    const todayExpenses = paidExpenses.filter((e) => e.date === summary.todayKey);
    const monthPrefix = summary.todayKey.slice(0, 8);
    const monthExpenses = paidExpenses.filter((e) =>
      e.date.startsWith(monthPrefix)
    );

    const catTotals = new Map<string, number>();
    const modeTotals = { UPI: 0, Card: 0, Cash: 0 };
    for (const e of monthExpenses) {
      catTotals.set(e.category, (catTotals.get(e.category) || 0) + e.amount);
      modeTotals[e.paymentMode] += e.amount;
    }
    let topCategory = { name: "General", amount: 0 };
    for (const [name, amount] of catTotals.entries()) {
      if (amount > topCategory.amount) topCategory = { name, amount };
    }

    const currentDay = baseDate.getDate();
    const upcomingBills12h = getBillsDueWithin12Hours(fixedBills, baseDate).map(
      (d) => d.bill
    );
    const upcomingBillsWeek = fixedBills.filter(
      (b) => !b.isPaid && b.dueDay - currentDay >= 0 && b.dueDay - currentDay <= 7
    );

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          financeContext: {
            userName,
            clientNowISO: new Date().toISOString(),
            salary: summary.totalIncome,
            fixedBillsTotal: summary.totalFixedBills,
            fixedBills,
            dailyUsagesTotal: dailyUsages.reduce((s, u) => s + u.amount, 0),
            savingsGoal: summary.savingsTarget,
            safeToSpendToday: summary.safeToSpendToday,
            todayAllowance: summary.todayAllowance,
            spentToday: summary.spentToday,
            alreadySpent: summary.alreadySpent,
            remainingDaysInMonth: summary.remainingDaysInMonth,
            rolloverAmount: summary.rolloverAmount,
            projectedTomorrowSafeToSpend: summary.projectedTomorrowSafeToSpend,
            topCategory,
            modeTotals,
            upcomingBills12h,
            upcomingBillsWeek,
            todayExpensesCount: todayExpenses.length,
            monthExpensesCount: monthExpenses.length,
          },
        }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let finalAccumulated = "";
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          finalAccumulated += chunk;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + chunk } : m
            )
          );
          if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
          }
        }
      }
      if (finalAccumulated && !spokenIdsRef.current.has(assistantId)) {
        spokenIdsRef.current.add(assistantId);
        speakText(finalAccumulated);
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  "DIRECT|Unable to reach advisor right now.\nTIP|rose|Tip: Check your connection and try again.",
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <>
      {/* Full-screen transparent backdrop behind panel */}
      <AnimatePresence>
        {aiChatOpen && (
          <motion.div
            key="ai-chat-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAiChatOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-transparent"
          />
        )}
      </AnimatePresence>

      {/* Floating Chat Trigger Toggle (56x56px with 32x32px Robot Girl Avatar) */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setAiChatOpen(!aiChatOpen)}
        aria-label={
          aiChatOpen
            ? "Close AI Financial Assistant"
            : "Open AI Financial Assistant"
        }
        aria-expanded={aiChatOpen}
        className={cn(
          "fixed z-40 right-5 bottom-40 md:bottom-24 md:right-8",
          "h-14 w-14 rounded-full flex items-center justify-center",
          "bg-zinc-900/90 backdrop-blur-xl border border-fuchsia-400/40",
          "shadow-[0_0_26px_rgba(168,85,247,0.45)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        )}
      >
        {/* Subtle active AI pulse ring behind avatar */}
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.24, 1], opacity: [0.45, 0, 0.45] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-violet-500/40 to-fuchsia-500/40"
        />
        <RobotGirlAvatar isOpen={aiChatOpen} className="relative z-10 h-8 w-8" />
      </button>

      {/* Glassmorphic Chat Panel */}
      <AnimatePresence>
        {aiChatOpen && (
          <motion.aside
            ref={panelRef}
            key="ai-chat-panel"
            initial={{ opacity: 0, y: 24, x: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, x: 24, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            aria-label="AI Financial Assistant"
            className="fixed z-50 inset-0 sm:inset-auto sm:bottom-24 sm:right-8 sm:w-[400px] sm:h-[590px] sm:rounded-3xl bg-zinc-950/90 backdrop-blur-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-fuchsia-400/30 flex items-center justify-center text-fuchsia-300">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-100">
                    AI Financial Advisor
                  </h2>
                  <p className="text-[11px] text-zinc-400 tabular-nums">
                    Hi {userName.trim() || "friend"} •{" "}
                    {isConfigured
                      ? `Safe: ${formatINR(
                          Math.round(summary.safeToSpendToday)
                        )}`
                      : "Setup required"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Voice"
                  value={selectedVoiceId}
                  onChange={(e) => {
                    const next = e.target.value as VoicePresetId;
                    setSelectedVoiceId(next);
                    if (typeof window !== "undefined") {
                      window.localStorage.setItem(TTS_VOICE_STORAGE_KEY, next);
                    }
                  }}
                  className="h-8 rounded-lg bg-zinc-900/80 border border-white/10 px-2 text-[11px] text-zinc-200 outline-none cursor-pointer max-w-[118px]"
                >
                  <option value="voice1" className="bg-zinc-950">
                    Voice 1 (Female)
                  </option>
                  <option value="voice2" className="bg-zinc-950">
                    Voice 2 (Male)
                  </option>
                  <option value="voice3" className="bg-zinc-950">
                    Voice 3 (Deep)
                  </option>
                </select>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeech}
                    aria-label="Stop speaking"
                    title="Stop speaking"
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 transition-colors cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleTts}
                  aria-label={ttsEnabled ? "Mute AI voice" : "Enable AI voice"}
                  title={ttsEnabled ? "Voice ON" : "Voice OFF"}
                  className={cn(
                    "min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer",
                    ttsEnabled
                      ? "bg-indigo-500/15 border-indigo-400/30 text-indigo-300 hover:bg-indigo-500/25"
                      : "bg-zinc-900/60 border-white/5 text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {ttsEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setAiChatOpen(false)}
                  aria-label="Close AI Assistant"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {/* Proactive Insight Cards (when no messages yet) */}
              {messages.length === 0 && (
                <div className="space-y-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-500 font-medium">
                    Proactive Insights
                  </p>
                  {proactiveInsights.map((ins) => (
                    <div
                      key={ins.id}
                      className={cn(
                        "rounded-2xl border p-3.5 text-xs space-y-2 card-lift",
                        ins.tone === "emerald" &&
                          "bg-emerald-500/10 border-emerald-500/20 text-emerald-200",
                        ins.tone === "amber" &&
                          "bg-amber-500/10 border-amber-500/20 text-amber-200",
                        ins.tone === "indigo" &&
                          "bg-indigo-500/10 border-indigo-500/20 text-indigo-200"
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        {ins.tone === "amber" ? (
                          <BellRing className="h-4 w-4 shrink-0 mt-0.5" />
                        ) : (
                          <TrendingUp className="h-4 w-4 shrink-0 mt-0.5" />
                        )}
                        <span className="tabular-nums leading-relaxed">
                          {ins.text}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => sendMessage(ins.prompt)}
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-950/60 border border-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-white/25 transition-colors cursor-pointer"
                      >
                        <span>Ask about this</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Messages */}
              {messages.map((msg) => {
                if (msg.role === "user") {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white tabular-nums">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                if (!msg.content) {
                  return (
                    <div
                      key={msg.id}
                      className="rounded-2xl bg-zinc-900/80 border border-white/5 px-3.5 py-2.5 flex items-center gap-2.5 max-w-[75%]"
                    >
                      <LottieMascot variant="thinking" className="h-10 w-10 shrink-0" />
                      <span className="text-xs text-zinc-400">Thinking...</span>
                    </div>
                  );
                }

                const parsed = parseStructuredReply(msg.content);

                return (
                  <div key={msg.id} className="space-y-2 max-w-[94%]">
                    <div className="rounded-2xl bg-zinc-900/85 border border-white/5 p-3.5 space-y-2.5 text-xs">
                      {parsed.direct && (
                        <motion.p
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-sm font-semibold text-zinc-50 tabular-nums leading-snug"
                        >
                          {parsed.direct}
                        </motion.p>
                      )}

                      {parsed.bullets.length > 0 && (
                        <ul className="space-y-1 pl-4 list-disc text-zinc-300 tabular-nums">
                          {parsed.bullets.map((b, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.18 }}
                            >
                              {b}
                            </motion.li>
                          ))}
                        </ul>
                      )}

                      {parsed.tip && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={cn(
                            "rounded-xl px-2.5 py-2 border text-[11px] font-medium tabular-nums flex items-start gap-1.5",
                            parsed.tipTone === "rose"
                              ? "bg-rose-500/10 border-rose-500/25 text-rose-200"
                              : "bg-emerald-500/10 border-emerald-500/25 text-emerald-200"
                          )}
                        >
                          {parsed.tipTone === "rose" && (
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          )}
                          <span>{parsed.tip}</span>
                        </motion.div>
                      )}
                    </div>

                    {parsed.chips.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {parsed.chips.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            disabled={isStreaming}
                            onClick={() => sendMessage(chip)}
                            className="rounded-full bg-zinc-900/80 border border-white/10 hover:border-indigo-400/40 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-indigo-200 transition-colors cursor-pointer"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Shortcut Question Chips (scrollable pill row above input) */}
            <div className="px-3 pt-2 pb-1 border-t border-white/5 bg-zinc-950/80">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {SHORTCUT_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => sendMessage(chip)}
                    className="shrink-0 rounded-full bg-zinc-900/80 border border-white/10 hover:border-indigo-400/40 px-3 py-1 text-[11px] font-medium text-zinc-300 hover:text-indigo-200 transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 pt-1.5 bg-zinc-950/80 flex items-center gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about your budget or a spend..."
                className="h-11 bg-zinc-900/70 border-white/10 text-zinc-100 placeholder:text-zinc-500"
              />
              <button
                type="submit"
                disabled={isStreaming || !input.trim()}
                aria-label="Send message"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
