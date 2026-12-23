"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarRange,
  LayoutDashboard,
  Plus,
  ReceiptText,
  RotateCcw,
  Wallet,
  Target,
  ArrowLeftRight,
  Sparkles,
  Moon,
} from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useFinanceStore } from "@/store/useFinanceStore";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const setQuickAddOpen = useFinanceStore((s) => s.setQuickAddOpen);
  const setAiChatOpen = useFinanceStore((s) => s.setAiChatOpen);
  const setReviewSheetOpen = useFinanceStore((s) => s.setReviewSheetOpen);
  const resetFixedBillsMonth = useFinanceStore((s) => s.resetFixedBillsMonth);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const runAction = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Command Palette"
      description="Quickly jump between pages or run financial actions."
      className="sm:max-w-lg bg-zinc-950/90 border border-white/10 backdrop-blur-2xl shadow-2xl"
    >
      <Command className="bg-transparent text-zinc-100">
        <CommandInput
          placeholder="Type a command or search..."
          className="h-11 text-zinc-100 placeholder:text-zinc-500"
        />
        <CommandList className="p-2">
          <CommandEmpty className="text-zinc-500 py-8 text-sm">
            No matching commands found.
          </CommandEmpty>

          <CommandGroup heading="Quick Actions">
            <CommandItem onSelect={() => runAction(() => setQuickAddOpen(true))}>
              <Plus className="text-indigo-400" />
              <span>Add Expense</span>
              <CommandShortcut>Quick Add</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runAction(() => setAiChatOpen(true))}>
              <Sparkles className="text-emerald-400" />
              <span>Ask AI Assistant</span>
              <CommandShortcut>Advisor</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runAction(() => setReviewSheetOpen(true))}
            >
              <Moon className="text-indigo-400" />
              <span>Log Today&apos;s Spend</span>
              <CommandShortcut>Review</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runAction(() => {
                  resetFixedBillsMonth();
                  router.push("/bills");
                })
              }
            >
              <RotateCcw className="text-rose-400" />
              <span>Reset Month</span>
              <CommandShortcut>Bills</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator className="my-1.5 bg-white/5" />

          <CommandGroup heading="Navigation">
            <CommandItem onSelect={() => runAction(() => router.push("/"))}>
              <LayoutDashboard />
              <span>Go to Dashboard</span>
              <CommandShortcut>/</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runAction(() => router.push("/plan"))}>
              <CalendarRange />
              <span>Go to Daily Planner</span>
              <CommandShortcut>/plan</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runAction(() => router.push("/bills"))}>
              <ReceiptText />
              <span>Go to Fixed Bills</span>
              <CommandShortcut>/bills</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runAction(() => router.push("/salary"))}
            >
              <Wallet />
              <span>Go to Salary Setup</span>
              <CommandShortcut>/salary</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runAction(() => router.push("/goals"))}
            >
              <Target className="text-fuchsia-400" />
              <span>Go to Goals</span>
              <CommandShortcut>/goals</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runAction(() => router.push("/review"))}
            >
              <Moon />
              <span>Go to Nightly Review</span>
              <CommandShortcut>/review</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runAction(() => router.push("/reports"))}
            >
              <BarChart3 className="text-emerald-400" />
              <span>Go to Reports</span>
              <CommandShortcut>/reports</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() => runAction(() => router.push("/transactions"))}
            >
              <ArrowLeftRight />
              <span>Go to Transactions</span>
              <CommandShortcut>/transactions</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
