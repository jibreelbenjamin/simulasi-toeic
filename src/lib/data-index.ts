// The /data inspection page: every test-content table of the CBT, as built by
// scripts/build-data-index.py into public/data/pusat-data.json.

export interface DataField {
  name: string;
  label: string;
  type: string;
  size?: number;
  /** Added by the reconstruction, not stored in the source table. */
  derived?: boolean;
}

export interface DataExtra {
  /** Value as stored, when the table shows it decoded. */
  stored?: string;
  /** Audio or picture held in the field. */
  file?: "audio" | "gambar";
  /** The simulation's copy of that file, if it ships one. */
  src?: string | null;
  bytes?: number;
}

export interface DataRow {
  /** Record number in the source table. */
  n: number;
  v: string[];
  deleted?: boolean;
  x?: Record<string, DataExtra>;
}

export interface DataTable {
  name: string;
  label: string;
  desc: string;
  fields: DataField[];
  rows: DataRow[];
}

export interface DataIndex {
  summary: { tables: number; records: number; texts: number; audio: number; images: number; files_shipped: number };
  excluded: { name: string; label: string; rows: number }[];
  tables: DataTable[];
}

let request: Promise<DataIndex | null> | null = null;

/** Fetched once per page load; null when the file cannot be loaded. */
export function loadDataIndex() {
  request ??= fetch("/data/pusat-data.json")
    .then((r) => (r.ok ? (r.json() as Promise<DataIndex>) : null))
    .catch(() => null);
  return request;
}

const csvCell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

export function tableCsv(table: DataTable) {
  const head = ["#", ...table.fields.map((f) => f.name)];
  const lines = [head, ...table.rows.map((r) => [String(r.n), ...r.v])].map((cells) => cells.map(csvCell).join(","));
  return "﻿" + lines.join("\r\n");
}
