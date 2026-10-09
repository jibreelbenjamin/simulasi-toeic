"use client";

import { useMemo, useSyncExternalStore } from "react";
import { historySnapshot, subscribeHistory, type HistoryRecord } from "@/lib/session";

/** Saved results, kept in sync with localStorage (also across tabs). */
export function useHistory(): HistoryRecord[] {
  const raw = useSyncExternalStore(subscribeHistory, historySnapshot, () => "");
  return useMemo(() => {
    try {
      return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
    } catch {
      return [];
    }
  }, [raw]);
}
