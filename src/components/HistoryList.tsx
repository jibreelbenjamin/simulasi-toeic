"use client";

import Link from "next/link";
import { ChevronRight, Trash2 } from "lucide-react";
import { ANSWER_KEY } from "@/data/answer-key";
import { PART_INFO, scoreAnswers } from "@/lib/scoring";
import { deleteHistory, type HistoryRecord } from "@/lib/session";
import { useHistory } from "@/hooks/useHistory";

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

export default function HistoryList() {
  const items = useHistory();
  if (!items.length) return null;

  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold">Riwayat di perangkat ini</h2>
      <p className="mt-1 text-sm text-muted">Hasil tersimpan di browser ini saja.</p>
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {items.slice(0, 12).map((r) => {
          const s = summary(r);
          return (
            <li key={r.id} className="flex items-center gap-3 px-4 py-3">
              <Link href={`/hasil?id=${encodeURIComponent(r.id)}`} className="flex min-w-0 flex-1 items-center gap-4">
                <span className="w-16 shrink-0 text-right">
                  <span className="block text-lg font-semibold tabular-nums">{s.big}</span>
                  <span className="block text-[11px] text-muted">{s.small}</span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {r.mode === "simulasi" ? "Simulasi penuh" : `Latihan Part ${r.parts.join(", ")}`}
                    {r.name ? ` · ${r.name}` : ""}
                  </span>
                  <span className="block text-xs text-muted">
                    {new Date(r.finishedAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </span>
                <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-muted" />
              </Link>
              <button
                type="button"
                onClick={() => deleteHistory(r.id)}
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
    </section>
  );
}
