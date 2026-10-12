"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Copy, Download, Trash2, Upload } from "lucide-react";
import { ANSWER_KEY } from "@/data/answer-key";
import { PART_INFO, scoreAnswers } from "@/lib/scoring";
import {
  deleteHistory,
  exportHistory,
  importHistory,
  parseHistoryExport,
  type HistoryRecord,
} from "@/lib/session";
import { useHistory } from "@/hooks/useHistory";
import { ConfirmDialog } from "./exam/ConfirmDialog";

const numbersFor = (parts: number[]) =>
  parts.flatMap((p) => {
    const [a, b] = PART_INFO[p].range;
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  });

function summary(r: HistoryRecord) {
  const rep = scoreAnswers(r.answers, ANSWER_KEY, numbersFor(r.parts));
  if (rep.total) return { big: String(rep.total.mid), small: "estimasi skor" };
  const c = rep.listening.correct + rep.reading.correct;
  const k = rep.listening.keyed + rep.reading.keyed;
  return { big: `${c}/${k}`, small: "benar" };
}

const title = (r: HistoryRecord) =>
  (r.mode === "simulasi" ? "Simulasi penuh" : `Latihan Part ${r.parts.join(", ")}`) + (r.name ? ` · ${r.name}` : "");
const when = (r: HistoryRecord) =>
  new Date(r.finishedAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

function Modal({
  title: heading,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(92vw,520px)] rounded-xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/40"
    >
      <div className="p-5">
        <h2 className="text-lg font-semibold">{heading}</h2>
        <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line bg-surface-2 px-5 py-3">{footer}</div>
    </dialog>
  );
}

const secondary = "rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-2";
const primary =
  "inline-flex items-center gap-1.5 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-ink hover:opacity-90 disabled:opacity-50";

export default function HistoryList() {
  const items = useHistory();
  const [showAll, setShowAll] = useState(false);
  const [toDelete, setToDelete] = useState<HistoryRecord | null>(null);
  const [exported, setExported] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [importing, setImporting] = useState(false);
  const [code, setCode] = useState("");
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const shown = showAll ? items : items.slice(0, 12);

  const copy = async () => {
    if (!exported) return;
    try {
      await navigator.clipboard.writeText(exported);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const doImport = () => {
    try {
      const records = parseHistoryExport(code);
      importHistory(records, importMode);
      setImporting(false);
      setCode("");
      setError("");
      setNotice(
        `${records.length} riwayat diimpor${importMode === "replace" ? "; riwayat lama diganti" : " dan ditumpuk dengan riwayat yang ada"}.`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kode tidak dapat diimpor.");
    }
  };

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Riwayat di perangkat ini</h2>
          <p className="mt-1 text-sm text-muted">Hasil tersimpan di browser ini saja; pindahkan lewat ekspor dan impor.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setExported(exportHistory());
              setCopied(false);
            }}
            disabled={!items.length}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:border-line-strong disabled:opacity-50"
          >
            <Download className="h-4 w-4" /> Ekspor
          </button>
          <button
            type="button"
            onClick={() => {
              setImporting(true);
              setError("");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium hover:border-line-strong"
          >
            <Upload className="h-4 w-4" /> Impor
          </button>
        </div>
      </div>

      {notice && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-ok-soft px-3 py-2 text-sm text-ok">
          <Check className="h-4 w-4" /> {notice}
        </p>
      )}

      {items.length ? (
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {shown.map((r) => {
            const s = summary(r);
            return (
              <li key={r.id} className="flex items-center gap-3 px-4 py-3">
                <Link href={`/hasil?id=${encodeURIComponent(r.id)}`} className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="w-16 shrink-0 text-right">
                    <span className="block text-lg font-semibold tabular-nums">{s.big}</span>
                    <span className="block text-[11px] text-muted">{s.small}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{title(r)}</span>
                    <span className="block text-xs text-muted">{when(r)}</span>
                  </span>
                  <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted" />
                </Link>
                <button
                  type="button"
                  onClick={() => setToDelete(r)}
                  className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-bad"
                  aria-label="Hapus riwayat"
                  title="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-line-strong bg-surface px-4 py-6 text-center text-sm text-muted">
          Belum ada riwayat. Selesaikan simulasi atau latihan, atau impor riwayat dari perangkat lain.
        </p>
      )}
      {items.length > 12 && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 text-sm font-medium text-brand">
          {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua (${items.length})`}
        </button>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Hapus riwayat ini?"
        confirmLabel="Hapus"
        tone="danger"
        onConfirm={() => {
          if (toDelete) deleteHistory(toDelete.id);
          setToDelete(null);
        }}
        onCancel={() => setToDelete(null)}
      >
        {toDelete && (
          <p>
            <b className="text-ink">{title(toDelete)}</b> ({when(toDelete)}) akan dihapus dari browser ini dan tidak bisa
            dikembalikan, kecuali Anda punya kode ekspornya.
          </p>
        )}
      </ConfirmDialog>

      {exported !== null && (
        <Modal
          title="Ekspor riwayat"
          onClose={() => setExported(null)}
          footer={
            <>
              <button type="button" onClick={() => setExported(null)} className={secondary}>
                Tutup
              </button>
              <button type="button" onClick={copy} className={primary}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Tersalin" : "Salin kode"}
              </button>
            </>
          }
        >
          <p>
            {items.length} riwayat dalam bentuk kode base64. Salin, lalu tempel di menu <b className="text-ink">Impor</b>{" "}
            pada browser atau perangkat lain.
          </p>
          <textarea
            readOnly
            value={exported}
            onFocus={(e) => e.currentTarget.select()}
            rows={6}
            className="mt-3 w-full resize-none break-all rounded-lg border border-line bg-surface-2 p-3 font-mono text-xs text-ink"
            aria-label="Kode ekspor riwayat"
          />
        </Modal>
      )}

      {importing && (
        <Modal
          title="Impor riwayat"
          onClose={() => setImporting(false)}
          footer={
            <>
              <button type="button" onClick={() => setImporting(false)} className={secondary}>
                Batal
              </button>
              <button type="button" onClick={doImport} disabled={!code.trim()} className={primary}>
                <Upload className="h-4 w-4" /> Impor
              </button>
            </>
          }
        >
          <p>Tempel kode hasil ekspor riwayat.</p>
          <textarea
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
            rows={5}
            placeholder="eyJhcHAiOiJzaW11bGFzaS10b2VpYyIs…"
            className="mt-3 w-full resize-none break-all rounded-lg border border-line bg-surface p-3 font-mono text-xs text-ink outline-none focus:border-accent"
            aria-label="Kode impor riwayat"
          />
          <fieldset className="mt-3 space-y-2">
            <legend className="sr-only">Cara impor</legend>
            {(
              [
                ["merge", "Tumpuk", "Gabungkan dengan riwayat yang ada; riwayat yang sama diperbarui."],
                ["replace", "Ganti semua", "Hapus riwayat yang ada, lalu pakai riwayat dari kode ini."],
              ] as const
            ).map(([m, label, note]) => (
              <label
                key={m}
                className={`flex cursor-pointer gap-3 rounded-lg border px-3 py-2.5 ${
                  importMode === m ? (m === "replace" ? "border-bad bg-bad-soft" : "border-brand bg-brand-soft") : "border-line"
                }`}
              >
                <input
                  type="radio"
                  name="import-mode"
                  checked={importMode === m}
                  onChange={() => setImportMode(m)}
                  className="mt-0.5 accent-[var(--brand)]"
                />
                <span>
                  <span className="block font-medium text-ink">{label}</span>
                  <span className="block text-xs">{note}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {error && <p className="mt-3 rounded-md bg-bad-soft px-3 py-2 text-sm text-bad">{error}</p>}
        </Modal>
      )}
    </section>
  );
}
