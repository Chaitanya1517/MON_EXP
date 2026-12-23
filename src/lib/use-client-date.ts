"use client";

import { useSyncExternalStore } from "react";
import { toDateKey } from "@/lib/finance";

const emptySubscribe = () => () => {};

let cachedClientDate: Date | null = null;
let cachedTodayKey: string | null = null;

function getClientDateSnapshot(): Date | null {
  if (typeof window === "undefined") return null;
  if (!cachedClientDate) {
    cachedClientDate = new Date();
  }
  return cachedClientDate;
}

function getTodayKeySnapshot(): string {
  if (typeof window === "undefined") return "";
  if (!cachedTodayKey) {
    cachedTodayKey = toDateKey(new Date());
  }
  return cachedTodayKey;
}

export function useClientDate(): Date | null {
  return useSyncExternalStore(emptySubscribe, getClientDateSnapshot, () => null);
}

export function useClientTodayKey(): string {
  return useSyncExternalStore(emptySubscribe, getTodayKeySnapshot, () => "");
}
