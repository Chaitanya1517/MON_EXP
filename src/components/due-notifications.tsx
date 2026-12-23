"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, X } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { getBillsDueWithin12Hours } from "@/lib/bill-alerts";
import { formatINR } from "@/lib/format";

// Note: True background push (when the app is closed) requires a Service Worker + Push Server later;
// this is the in-tab Notification API version with an in-app toast fallback.

export function DueNotifications() {
  const fixedBills = useFinanceStore((s) => s.fixedBills);
  const notifiedBillIds = useFinanceStore((s) => s.notifiedBillIds);
  const markBillNotified = useFinanceStore((s) => s.markBillNotified);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const permissionRequestedRef = useRef(false);

  // Request browser Notification permission once on app load
  useEffect(() => {
    if (permissionRequestedRef.current) return;
    permissionRequestedRef.current = true;
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  // Poll every 60s for unpaid bills due within 12 hours
  useEffect(() => {
    const checkDueBills = () => {
      const dueSoon = getBillsDueWithin12Hours(fixedBills, new Date());
      for (const { bill } of dueSoon) {
        if (notifiedBillIds.includes(bill.id)) continue;

        const message = `${bill.name} of ${formatINR(
          bill.amount
        )} is due in 12h`;

        if (
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          try {
            new Notification("MonExp Bill Due Soon", { body: message });
          } catch {
            // Fallback handled by in-app toast below
          }
        }

        // Always show in-app toast fallback so alerts work even if notifications are blocked
        setToastMessage(message);
        markBillNotified(bill.id);
      }
    };

    checkDueBills();
    const intervalId = window.setInterval(checkDueBills, 60_000);
    return () => window.clearInterval(intervalId);
  }, [fixedBills, markBillNotified, notifiedBillIds]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 5000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -64, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
          role="status"
          className="fixed top-5 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-amber-500/35 px-4 py-3 text-sm font-medium text-amber-200 shadow-2xl max-w-[92vw]"
        >
          <BellRing className="h-4 w-4 text-amber-400 shrink-0" />
          <span className="tabular-nums">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
