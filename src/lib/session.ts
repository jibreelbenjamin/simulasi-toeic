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
const HISTORY_LIMIT = 100;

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

// ---- export / import: the history as base64 text that can be pasted elsewhere ----------

const EXPORT_APP = "simulasi-toeic";

function toBase64(text: string) {
  let bin = "";
  new TextEncoder().encode(text).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

function fromBase64(text: string) {
  return new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s+/g, "")), (c) => c.charCodeAt(0)));
}

export function exportHistory() {
  return toBase64(JSON.stringify({ app: EXPORT_APP, version: 1, exportedAt: Date.now(), records: loadHistory() }));
}

const isRecord = (r: unknown): r is HistoryRecord => {
  const x = r as HistoryRecord;
  return (
    !!x && typeof x.id === "string" && (x.mode === "simulasi" || x.mode === "latihan") &&
    Array.isArray(x.parts) && typeof x.answers === "object" && x.answers !== null &&
    typeof x.startedAt === "number" && typeof x.finishedAt === "number"
  );
};

/** Records in an exported text (base64, or the JSON itself); throws with a readable message. */
export function parseHistoryExport(text: string): HistoryRecord[] {
  const raw = text.trim();
  if (!raw) throw new Error("Kode riwayat masih kosong.");
  let data: unknown;
  try {
    data = JSON.parse(raw.startsWith("{") || raw.startsWith("[") ? raw : fromBase64(raw));
  } catch {
    throw new Error("Kode tidak dikenali. Pastikan seluruh kode ekspor tersalin utuh.");
  }
  const records = Array.isArray(data) ? data : (data as { records?: unknown })?.records;
  if (!Array.isArray(records)) throw new Error("Kode ini bukan ekspor riwayat simulasi.");
  const valid = records.filter(isRecord);
  if (records.length && !valid.length) throw new Error("Tidak ada riwayat yang valid di kode ini.");
  return valid;
}

/** Stack the records onto the current history (same id: the imported one wins), or replace it. */
export function importHistory(records: HistoryRecord[], mode: "merge" | "replace") {
  const ids = new Set(records.map((r) => r.id));
  const base = mode === "replace" ? [] : loadHistory().filter((r) => !ids.has(r.id));
  saveHistory([...records, ...base].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, HISTORY_LIMIT));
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
