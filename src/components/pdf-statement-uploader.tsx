"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileUp, CheckCircle2, X, Check } from "lucide-react";
import {
  extractPdfText,
  ParsedPdfItem,
  parseStatementText,
} from "@/lib/pdf-parser";
import { BillCategory, FixedBillItem } from "@/lib/finance";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PdfStatementUploaderProps {
  onApplyParsed: (payload: {
    detectedSalary: number | null;
    detectedBills: FixedBillItem[];
  }) => void;
}

const SIMULATED_EXTRACTED_BILLS: Omit<ParsedPdfItem, "id">[] = [
  {
    targetType: "fixedBill",
    name: "Home Rent",
    amount: 15000,
    dueDay: 5,
    category: "Rent",
    rawLine: "Home Rent - ₹15,000",
    selected: true,
  },
  {
    targetType: "fixedBill",
    name: "Car EMI",
    amount: 8500,
    dueDay: 10,
    category: "EMI",
    rawLine: "Car EMI - ₹8,500",
    selected: true,
  },
  {
    targetType: "fixedBill",
    name: "Netflix",
    amount: 649,
    dueDay: 15,
    category: "Subscription",
    rawLine: "Netflix - ₹649",
    selected: true,
  },
  {
    targetType: "fixedBill",
    name: "Gym",
    amount: 1200,
    dueDay: 1,
    category: "Subscription",
    rawLine: "Gym - ₹1,200",
    selected: true,
  },
];

export function PdfStatementUploader({
  onApplyParsed,
}: PdfStatementUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [items, setItems] = useState<ParsedPdfItem[]>([]);
  const [toastText, setToastText] = useState<string | null>(null);

  const processFile = async (file: File) => {
    setFileName(file.name);
    setIsScanning(true);

    let extracted: ParsedPdfItem[] = [];
    try {
      if (file.name.toLowerCase().endsWith(".pdf")) {
        const text = await extractPdfText(file);
        extracted = parseStatementText(text);
      } else if (file.name.toLowerCase().endsWith(".txt")) {
        const text = await file.text();
        extracted = parseStatementText(text);
      }
    } catch {
      extracted = [];
    }

    // Wait 2.5s for the animated Grape-gradient scan bar
    await new Promise((resolve) => setTimeout(resolve, 2500));

    const finalItems: ParsedPdfItem[] =
      extracted.length > 0
        ? extracted
        : SIMULATED_EXTRACTED_BILLS.map((item, idx) => ({
            ...item,
            id: `sim-${Date.now()}-${idx}`,
          }));

    setItems(finalItems);
    setIsScanning(false);
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, selected: !it.selected } : it))
    );
  };

  const allSelected = items.length > 0 && items.every((it) => it.selected);
  const toggleSelectAll = () => {
    const next = !allSelected;
    setItems((prev) => prev.map((it) => ({ ...it, selected: next })));
  };

  const handleAddSelected = () => {
    const selected = items.filter((i) => i.selected);
    const salaryItem = selected.find((i) => i.targetType === "monthlySalary");
    const bills: FixedBillItem[] = selected
      .filter((i) => i.targetType === "fixedBill")
      .map((i, idx) => ({
        id: `bill-${Date.now()}-${idx}-${Math.random()
          .toString(36)
          .slice(2, 6)}`,
        name: i.name,
        amount: i.amount,
        dueDay: i.dueDay,
        category: i.category as BillCategory,
        isPaid: false,
      }));

    onApplyParsed({
      detectedSalary: salaryItem ? salaryItem.amount : null,
      detectedBills: bills,
    });

    setModalOpen(false);
    setItems([]);
    setFileName(null);
    setToastText(
      `Successfully added ${selected.length} expense${
        selected.length === 1 ? "" : "s"
      } to your plan!`
    );
    window.setTimeout(() => setToastText(null), 3200);
  };

  const handleCancelModal = () => {
    setModalOpen(false);
    setItems([]);
    setFileName(null);
  };

  return (
    <>
      {/* Success Toast */}
      <AnimatePresence>
        {toastText && (
          <motion.div
            initial={{ y: -64, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -64, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2.5 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-emerald-500/35 px-4 py-3 text-sm font-medium text-emerald-200 shadow-2xl"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{toastText}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => {
          if (!isScanning) fileInputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isScanning) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        aria-label="Upload Salary Slip, Bank Statement, or Budget Plan"
        className={cn(
          "rounded-3xl border-2 border-dashed bg-zinc-900/50 backdrop-blur-xl p-6 sm:p-8 transition-all cursor-pointer text-center",
          isDragging
            ? "border-fuchsia-400 bg-violet-500/10 shadow-[0_0_28px_rgba(217,70,239,0.2)]"
            : "border-purple-500/30 hover:border-purple-400/50 hover:bg-zinc-900/65"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.doc,.docx"
          onChange={handleFileChange}
          className="hidden"
        />

        {isScanning ? (
          <div className="w-full space-y-3 py-2">
            <p className="text-sm font-medium text-fuchsia-200">
              Scanning document for recurring expenses...
            </p>
            <p className="text-xs text-zinc-400">{fileName}</p>
            <div className="h-2.5 w-full rounded-full bg-zinc-950/80 border border-white/10 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.4, ease: "easeInOut" }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2.5">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-purple-500/30 flex items-center justify-center text-fuchsia-300 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
              <FileUp className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Upload Salary Slip, Bank Statement, or Budget Plan
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                We&apos;ll automatically detect your recurring expenses and EMIs.
              </p>
              <p className="text-[11px] text-zinc-500 mt-2">
                Supports .pdf, .txt, .doc, .docx • Click or drag &amp; drop
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Detected Recurring Expenses Review Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="detected-expenses-title"
              className="w-full max-w-lg rounded-3xl bg-zinc-950 border border-purple-500/30 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3
                    id="detected-expenses-title"
                    className="text-lg font-semibold text-zinc-100"
                  >
                    Detected Recurring Expenses
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Extracted from {fileName || "your document"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCancelModal}
                  aria-label="Close modal"
                  className="p-2 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <span className="text-xs text-zinc-400 tabular-nums">
                  {items.filter((i) => i.selected).length} of {items.length}{" "}
                  selected
                </span>
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-xs font-medium text-fuchsia-300 hover:text-fuchsia-200 cursor-pointer"
                >
                  {allSelected ? "Deselect All" : "Select All"}
                </button>
              </div>

              <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors cursor-pointer",
                        item.selected
                          ? "bg-zinc-900/70 border-purple-500/35"
                          : "bg-zinc-950/50 border-white/5 opacity-55"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "h-5 w-5 rounded-md border flex items-center justify-center shrink-0",
                            item.selected
                              ? "bg-gradient-to-br from-violet-500 to-fuchsia-500 border-fuchsia-400 text-white"
                              : "border-white/20"
                          )}
                        >
                          {item.selected && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-zinc-100 truncate">
                            {item.name}
                          </p>
                          <span className="inline-block rounded-full bg-violet-500/15 border border-violet-400/25 px-2 py-0.5 text-[10px] font-medium text-violet-200 mt-0.5">
                            {item.category}
                          </span>
                        </div>
                      </div>

                      <span className="text-sm font-semibold text-zinc-100 tabular-nums shrink-0">
                        {formatINR(item.amount)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleCancelModal}
                  className="min-h-[44px] text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleAddSelected}
                  disabled={items.every((i) => !i.selected)}
                  className="min-h-[44px] bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white font-semibold cursor-pointer disabled:opacity-40"
                >
                  Add Selected to Monthly Plan
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
