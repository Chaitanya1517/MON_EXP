import { CustomCategory } from "@/lib/finance";

export const DEFAULT_CATEGORIES: { name: string; emoji: string; color: string }[] = [
  { name: "Food & Dining", emoji: "🍔", color: "#f59e0b" },
  { name: "Groceries", emoji: "🛒", color: "#10b981" },
  { name: "Transport", emoji: "🚗", color: "#38bdf8" },
  { name: "Shopping", emoji: "🛍️", color: "#ec4899" },
  { name: "Health", emoji: "💊", color: "#f43f5e" },
  { name: "Entertainment", emoji: "🎬", color: "#a855f7" },
  { name: "Savings Goal", emoji: "🎯", color: "#d946ef" },
  { name: "General", emoji: "✨", color: "#8b5cf6" },
];

export function getCategoryMeta(
  name: string,
  customCategories: CustomCategory[]
): { emoji: string; color: string } {
  const custom = customCategories.find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
  if (custom) {
    return { emoji: custom.emoji, color: custom.color };
  }
  const builtIn = DEFAULT_CATEGORIES.find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
  );
  if (builtIn) {
    return { emoji: builtIn.emoji, color: builtIn.color };
  }
  return { emoji: "✨", color: "#8b5cf6" };
}

export function getAllCategoryNames(customCategories: CustomCategory[]): string[] {
  const base = DEFAULT_CATEGORIES.map((c) => c.name);
  const custom = customCategories
    .map((c) => c.name)
    .filter((n) => !base.some((b) => b.toLowerCase() === n.toLowerCase()));
  return [...base, ...custom];
}
