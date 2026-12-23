"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";

interface MonthlyStoryModalProps {
  open: boolean;
  onClose: () => void;
  userName: string;
  monthLabel: string;
  totalSpent: number;
  biggestCategory: { name: string; emoji: string; amount: number };
  safeScore: number;
}

export function MonthlyStoryModal({
  open,
  onClose,
  userName,
  monthLabel,
  totalSpent,
  biggestCategory,
  safeScore,
}: MonthlyStoryModalProps) {
  const storyRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!storyRef.current || downloading) return;
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(storyRef.current, {
        scale: 2,
        backgroundColor: "#09090b",
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `monexp-story-${monthLabel.toLowerCase().replace(/\s+/g, "-")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-xl p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="flex flex-col items-center gap-4 max-w-sm w-full"
          >
            {/* Close bar */}
            <div className="w-full flex items-center justify-between text-zinc-200">
              <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">
                9:16 Story Preview
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close story preview"
                className="p-2 rounded-xl bg-zinc-900/80 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 9:16 Capture Card (explicit hex/rgba styles for html2canvas compatibility) */}
            <div
              ref={storyRef}
              style={{
                background:
                  "linear-gradient(155deg, #2e1065 0%, #6d28d9 48%, #c026d3 100%)",
                color: "#ffffff",
                borderRadius: "28px",
                border: "1px solid rgba(255,255,255,0.18)",
                boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
              }}
              className="aspect-[9/16] w-[295px] sm:w-[320px] p-6 flex flex-col justify-between relative overflow-hidden"
            >
              {/* Top Header */}
              <div className="flex items-center justify-between">
                <span
                  style={{
                    backgroundColor: "rgba(9,9,11,0.45)",
                    border: "1px solid rgba(255,255,255,0.16)",
                    color: "#f5d0fe",
                  }}
                  className="rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide"
                >
                  MonExp • {monthLabel}
                </span>
                <span className="text-xs font-medium opacity-85">
                  @{userName.trim() || "friend"}
                </span>
              </div>

              {/* Mascot + Headline */}
              <div className="flex flex-col items-center text-center my-2">
                <svg
                  viewBox="0 0 72 72"
                  fill="none"
                  className="h-20 w-20 mb-2"
                  aria-hidden="true"
                >
                  <path d="M20 20L15 10L27 16Z" fill="#7e22ce" />
                  <path d="M52 20L57 10L45 16Z" fill="#a21caf" />
                  <rect
                    x="16"
                    y="15"
                    width="40"
                    height="44"
                    rx="20"
                    fill="#a855f7"
                  />
                  <ellipse
                    cx="36"
                    cy="45"
                    rx="12"
                    ry="11"
                    fill="rgba(245,208,254,0.24)"
                  />
                  <circle cx="27" cy="30" r="7.5" fill="#09090b" />
                  <circle cx="45" cy="30" r="7.5" fill="#09090b" />
                  <circle cx="28" cy="29.5" r="3" fill="#ffffff" />
                  <circle cx="46" cy="29.5" r="3" fill="#ffffff" />
                  <path d="M33 35L36 40L39 35Z" fill="#fbbf24" />
                </svg>

                <p
                  style={{ color: "#f5d0fe" }}
                  className="text-xs uppercase tracking-widest font-semibold"
                >
                  Monthly Wrapped
                </p>
                <p className="text-4xl font-bold tracking-tight tabular-nums mt-1">
                  {formatINR(totalSpent)}
                </p>
                <p className="text-xs opacity-80 mt-1">Total Spent This Month</p>
              </div>

              {/* Metrics */}
              <div className="space-y-2.5">
                <div
                  style={{
                    backgroundColor: "rgba(9,9,11,0.45)",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                  className="rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-75">
                      Biggest Category
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {biggestCategory.emoji} {biggestCategory.name}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {formatINR(biggestCategory.amount)}
                  </span>
                </div>

                <div
                  style={{
                    backgroundColor: "rgba(9,9,11,0.45)",
                    border: "1px solid rgba(255,255,255,0.14)",
                  }}
                  className="rounded-2xl p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-75">
                      Safe-to-Spend Score
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {safeScore >= 70 ? "Steady Pace 🌿" : "Keep Watching 🍃"}
                    </p>
                  </div>
                  <span
                    style={{ color: "#6ee7b7" }}
                    className="text-xl font-bold tabular-nums"
                  >
                    {safeScore}/100
                  </span>
                </div>
              </div>

              <p className="text-center text-[10px] opacity-70 pt-2">
                Tracked with MonExp • Daily Safe-to-Spend
              </p>
            </div>

            <Button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="w-full max-w-[320px] min-h-[46px] rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-semibold gap-2 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{downloading ? "Rendering..." : "Download Image"}</span>
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
