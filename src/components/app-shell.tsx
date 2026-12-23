"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  CalendarRange,
  ReceiptText,
  Wallet,
  BarChart3,
  ArrowLeftRight,
  PanelLeftClose,
  PanelLeftOpen,
  IndianRupee,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useFinanceStore } from "@/store/useFinanceStore";
import { QuickAddFabAndSheet } from "@/components/quick-add-sheet";
import { CommandPalette } from "@/components/command-palette";
import { AiChatWidget } from "@/components/ai-chat-widget";
import { DueNotifications } from "@/components/due-notifications";
import { NightlyReviewSheet } from "@/components/nightly-review";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/plan", label: "Daily Planner", shortLabel: "Plan", icon: CalendarRange },
  { href: "/bills", label: "Fixed Bills", shortLabel: "Bills", icon: ReceiptText },
  { href: "/salary", label: "Salary Setup", shortLabel: "Salary", icon: Wallet },
  { href: "/reports", label: "Reports", shortLabel: "Reports", icon: BarChart3 },
  { href: "/transactions", label: "Transactions", shortLabel: "Ledger", icon: ArrowLeftRight },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const collapsed = useFinanceStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useFinanceStore((s) => s.toggleSidebar);

  return (
    <div className="min-h-screen flex bg-zinc-950 text-zinc-50">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 border-r border-white/5 bg-zinc-950/90 backdrop-blur-xl transition-all duration-300 sticky top-0 h-screen",
          collapsed ? "w-[72px]" : "w-[250px]"
        )}
      >
        <div
          className={cn(
            "flex items-center h-16 px-4 border-b border-white/5",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="h-8 w-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <IndianRupee className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <span className="font-semibold tracking-tight text-zinc-100 block text-sm">
                  MonExp
                </span>
                <span className="text-[11px] text-zinc-500">
                  Daily Safe-to-Spend
                </span>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/80 transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-indigo-500/10 text-zinc-50 border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/40 border border-transparent"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    active ? "text-indigo-400" : "text-zinc-400"
                  )}
                />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-4 border-t border-white/5 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(
                  new KeyboardEvent("keydown", { key: "k", metaKey: true })
                );
              }}
              className="w-full flex items-center justify-between rounded-xl bg-zinc-900/60 border border-white/5 px-3 py-2 text-xs text-zinc-400 hover:text-zinc-200 hover:border-white/15 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span>Command</span>
              </span>
              <kbd className="rounded bg-zinc-950 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 border border-white/10">
                ⌘K
              </kbd>
            </button>
            <div className="rounded-xl bg-zinc-900/50 border border-white/5 p-3 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 border border-emerald-400/25 flex items-center justify-center text-emerald-300 shadow-[0_0_14px_rgba(16,185,129,0.2)] shrink-0">
                <IndianRupee className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">
                  Currency &amp; Precision
                </p>
                <p className="text-xs text-zinc-300 mt-0.5 tabular-nums truncate">
                  INR (₹) • Tabular Numerals
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content with Framer Motion page transition */}
      <main className="flex-1 min-w-0 pb-28 md:pb-12">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8"
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Fixed Bottom Glassmorphism Nav (44x44px+ touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl border border-white/10 bg-zinc-900/75 backdrop-blur-xl shadow-2xl px-1.5 py-1.5"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl min-h-[44px] min-w-[44px] py-1.5 text-[10px] font-medium transition-all",
                  active
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 transition-transform duration-200",
                    active && "scale-110 text-indigo-400"
                  )}
                />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <CommandPalette />
      <AiChatWidget />
      <DueNotifications />
      <NightlyReviewSheet />
      <QuickAddFabAndSheet />
    </div>
  );
}
