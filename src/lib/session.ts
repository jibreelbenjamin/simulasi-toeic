import type { Answers, Mode } from "./exam-types";
import { readJSON, removeKey, writeJSON } from "./storage";

export interface Session {
  version: 1;
  id: string;
  mode: Mode;
  name: string;
  /** Practice mode: the parts being practised. Simulation: all parts. */
  parts: number[];
  /** Ordered step ids the candidate goes through. */
  stepIds: string[];
  pos: number;
  answers: Answers;
  flagged: number[];
  /** Practice mode: step ids whose answers have been revealed. */
  revealed: string[];
  startedAt: number;
  /** Simulation: wall-clock deadline of the 75-minute Reading section. */
  readingDeadline: number | null;
  /** Practice mode with shuffled questions: the simulation's delivery form in use. */
  form?: { screenVariant: string; optionVariant: string };
}

export interface HistoryRecord {
  id: string;
  mode: Mode;
  name: string;
  parts: number[];
  answers: Answers;
  startedAt: number;
  finishedAt: number;
  /** True when the Reading timer ran out. */
  timedOut?: boolean;
  /** CBT delivery: form variants and answers as numbered on screen. */
  cbt?: { screenVariant: string; optionVariant: string; displayAnswers: Answers; authKey: string };
}

const SESSION_KEY = (mode: Mode) => `toeic-sim:session:${mode}`;
const HISTORY_KEY = "toeic-sim:history";
const HISTORY_LIMIT = 30;

export const loadSession = (mode: Mode) => {
  const s = readJSON<Session>(SESSION_KEY(mode));
  return s?.version === 1 ? s : null;
};
export const saveSession = (s: Session) => writeJSON(SESSION_KEY(s.mode), s);
export const clearSession = (mode: Mode) => removeKey(SESSION_KEY(mode));

export const HISTORY_EVENT = "toeic-sim:history";

export const loadHistory = () => readJSON<HistoryRecord[]>(HISTORY_KEY) ?? [];
function saveHistory(list: HistoryRecord[]) {
  writeJSON(HISTORY_KEY, list);
  window.dispatchEvent(new Event(HISTORY_EVENT));
}
export function addHistory(rec: HistoryRecord) {
  saveHistory([rec, ...loadHistory().filter((r) => r.id !== rec.id)].slice(0, HISTORY_LIMIT));
}
export function deleteHistory(id: string) {
  saveHistory(loadHistory().filter((r) => r.id !== id));
}

/** Raw history string, for useSyncExternalStore (strings compare by value). */
export function historySnapshot() {
  try {
    return window.localStorage.getItem(HISTORY_KEY) ?? "";
  } catch {
    return "";
  }
}
export function subscribeHistory(cb: () => void) {
  window.addEventListener(HISTORY_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(HISTORY_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
