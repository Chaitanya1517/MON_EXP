"use client";

import React, { useState } from "react";
import { Palette, Plus, Trash2 } from "lucide-react";
import { useFinanceStore } from "@/store/useFinanceStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const EMOJI_CHOICES = ["🍔", "🚗", "🛒", "🛍️", "☕", "🎮", "💊", "✈️", "📚", "✨"];

const COLOR_SWATCHES = [
  "#8b5cf6", // Violet
  "#d946ef", // Fuchsia
  "#ec4899", // Pink
  "#f43f5e", // Rose
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#06b6d4", // Cyan
  "#3b82f6", // Blue
];

export function CustomCategoriesCard() {
  const customCategories = useFinanceStore((s) => s.customCategories);
  const addCustomCategory = useFinanceStore((s) => s.addCustomCategory);
  const deleteCustomCategory = useFinanceStore((s) => s.deleteCustomCategory);

  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🍔");
  const [color, setColor] = useState(COLOR_SWATCHES[0]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCustomCategory({
      name: name.trim(),
      emoji,
      color,
    });
    setName("");
  };

  return (
    <section className="rounded-3xl bg-zinc-900/50 border border-white/5 p-6 sm:p-7 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <Palette className="h-4 w-4 text-fuchsia-400" />
            <span>Custom Categories &amp; Emojis</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Personalize categories with emojis and accent colors across Dashboard, Planner, and Charts.
          </p>
        </div>
        <span className="text-xs text-zinc-400 tabular-nums">
          {customCategories.length} custom
        </span>
      </div>

      <form onSubmit={handleAdd} className="space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <Input
            placeholder="Category name (e.g., Pet Care, Side Hustle)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 h-11 bg-zinc-950/70 border-white/10 text-zinc-100"
          />
          <Button
            type="submit"
            className="min-h-[44px] h-11 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Category</span>
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          {/* Emoji Picker */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {EMOJI_CHOICES.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={cn(
                  "h-9 w-9 rounded-xl border text-base flex items-center justify-center transition-all cursor-pointer",
                  emoji === em
                    ? "bg-violet-500/20 border-fuchsia-400/50 scale-105"
                    : "bg-zinc-950/60 border-white/5 hover:border-white/20"
                )}
              >
                {em}
              </button>
            ))}
          </div>

          {/* Circular Color-Picker Swatch Grid */}
          <div className="flex items-center gap-2">
            {COLOR_SWATCHES.map((swatch) => {
              const selected = color === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label={`Select color ${swatch}`}
                  style={{ backgroundColor: swatch }}
                  className={cn(
                    "h-6 w-6 rounded-full transition-all cursor-pointer",
                    selected
                      ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-950 scale-110"
                      : "opacity-75 hover:opacity-100"
                  )}
                />
              );
            })}
          </div>
        </div>
      </form>

      {customCategories.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {customCategories.map((cat) => (
            <div
              key={cat.id}
              style={{ borderColor: `${cat.color}55` }}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950/70 border px-3 py-1.5 text-xs text-zinc-100"
            >
              <span>{cat.emoji}</span>
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              <span className="font-medium">{cat.name}</span>
              <button
                type="button"
                onClick={() => deleteCustomCategory(cat.id)}
                aria-label={`Delete ${cat.name}`}
                className="text-zinc-500 hover:text-rose-400 cursor-pointer ml-0.5"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
