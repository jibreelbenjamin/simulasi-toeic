"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Home, Printer, RotateCcw } from "lucide-react";
import type { Step } from "@/lib/exam-types";
import { ANSWER_KEY, ANSWER_KEY_NOTE } from "@/data/answer-key";
import { STEPS, stepIndexOfQuestion } from "@/lib/exam";
import { PART_INFO, scoreAnswers } from "@/lib/scoring";
import type { HistoryRecord } from "@/lib/session";
import { ReviewDialog } from "./ReviewDialog";

type Filter = "all" | "wrong" | "blank";

const fmtDate = (t: number) =>
  new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

const fmtDuration = (ms: number) => {
  const m = Math.round(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)} j ${m % 60} m` : `${m} menit`;
};

export function ResultScreen({ record, onRetry }: { record: HistoryRecord; onRetry?: () => void }) {
  const numbers = useMemo(
    () =>
      Object.values(PART_INFO)
        .filter((_, i) => record.parts.includes(i + 1))
        .flatMap((p) => Array.from({ length: p.range[1] - p.range[0] + 1 }, (_, i) => p.range[0] + i)),
    [record.parts],
  );
  const report = useMemo(() => scoreAnswers(record.answers, ANSWER_KEY, numbers), [record.answers, numbers]);
  const [filter, setFilter] = useState<Filter>("all");
  const [review, setReview] = useState<number | null>(null);

  // Screens that contain the reviewed questions, in test order.
  const reviewSteps = useMemo(() => {
    const ids = new Set(numbers.map((n) => stepIndexOfQuestion.get(n)!));
    return [...ids].sort((a, b) => a - b).map((i) => STEPS[i]);
  }, [numbers]);

  const status = (n: number) => {
    const a = record.answers[n];
    if (!a) return "blank";
    if (!ANSWER_KEY[n]) return "unknown";
    return a === ANSWER_KEY[n] ? "right" : "wrong";
  };
  const shown = numbers.filter((n) => filter === "all" || status(n) === filter);
  const simulasi = record.mode === "simulasi";
  const correct = report.listening.correct + report.reading.correct;
  const keyed = report.listening.keyed + report.reading.keyed;

  const openReview = (n: number) => {
    const idx = reviewSteps.findIndex((s: Step) => s.questions?.includes(n));
    if (idx >= 0) setReview(idx);
  };

  const downloadCsv = () => {
    const rows = [["nomor", "part", "jawaban", "kunci", "status"]];
    for (const n of numbers) {
      const st = status(n);
      rows.push([
        String(n),
        String(Object.entries(PART_INFO).find(([, p]) => n >= p.range[0] && n <= p.range[1])?.[0] ?? ""),
        record.answers[n] ?? "",
        ANSWER_KEY[n] ?? "",
        st === "right" ? "benar" : st === "wrong" ? "salah" : st === "blank" ? "kosong" : "-",
      ]);
    }
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hasil-toeic-${new Date(record.finishedAt).toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-accent">{simulasi ? "Simulasi selesai" : "Latihan selesai"}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {record.name ? `Hasil ${record.name}` : "Hasil Tes"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {fmtDate(record.finishedAt)} · durasi {fmtDuration(record.finishedAt - record.startedAt)}
            {record.timedOut ? " · waktu Reading habis" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-sm font-medium text-brand-ink hover:opacity-90"
            >
              <RotateCcw className="h-4 w-4" /> Ulangi
            </button>
          )}
          <button
            type="button"
            onClick={downloadCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3.5 py-2 text-sm font-medium hover:bg-surface-2"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3.5 py-2 text-sm font-medium hover:bg-surface-2"
          >
            <Printer className="h-4 w-4" /> Cetak
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3.5 py-2 text-sm font-medium hover:bg-surface-2"
          >
            <Home className="h-4 w-4" /> Beranda
          </Link>
        </div>
      </div>

      {/* Score cards */}
      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {report.total ? (
          <ScoreCard
            title="Estimasi Skor Total"
            big={String(report.total.mid)}
            sub={`kisaran ${report.total.low}–${report.total.high} dari 990`}
            highlight
          />
        ) : (
          <ScoreCard title="Jawaban Benar" big={`${correct}/${keyed}`} sub={`${keyed ? Math.round((correct / keyed) * 100) : 0}% benar`} highlight />
        )}
        {report.listening.keyed > 0 && (
          <ScoreCard
            title="Listening"
            big={report.listening.scaled ? String(report.listening.scaled.mid) : `${report.listening.correct}/${report.listening.keyed}`}
            sub={
              report.listening.scaled
                ? `${report.listening.correct}/100 benar · kisaran ${report.listening.scaled.low}–${report.listening.scaled.high}`
                : `${report.listening.answered} dijawab`
            }
          />
        )}
        {report.reading.keyed > 0 && (
          <ScoreCard
            title="Reading"
            big={report.reading.scaled ? String(report.reading.scaled.mid) : `${report.reading.correct}/${report.reading.keyed}`}
            sub={
              report.reading.scaled
                ? `${report.reading.correct}/100 benar · kisaran ${report.reading.scaled.low}–${report.reading.scaled.high}`
                : `${report.reading.answered} dijawab`
            }
          />
        )}
      </section>

      {/* Per part */}
      <section className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Part</th>
              <th className="px-4 py-2.5 font-semibold">Benar</th>
              <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Dijawab</th>
              <th className="w-[38%] px-4 py-2.5 font-semibold">Persentase</th>
            </tr>
          </thead>
          <tbody>
            {report.parts.map((p) => {
              const pct = p.keyed ? Math.round((p.correct / p.keyed) * 100) : 0;
              return (
                <tr key={p.part} className="border-t border-line">
                  <td className="px-4 py-3">
                    <span className="font-medium">Part {p.part}</span>
                    <span className="block text-xs text-muted">{PART_INFO[p.part].name}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {p.correct}/{p.total}
                  </td>
                  <td className="hidden px-4 py-3 tabular-nums text-muted sm:table-cell">{p.answered}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-10 text-right text-xs tabular-nums text-muted">{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Answer review */}
      <section className="mt-6 rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Pembahasan Jawaban</h2>
            <p className="text-xs text-muted">Klik nomor soal untuk melihat soal, kunci, audio, dan transkrip.</p>
          </div>
          <div className="flex rounded-lg border border-line p-0.5 text-sm print:hidden">
            {(
              [
                ["all", "Semua"],
                ["wrong", "Salah"],
                ["blank", "Kosong"],
              ] as const
            ).map(([f, label]) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1 ${filter === f ? "bg-brand text-brand-ink" : "text-muted hover:text-ink"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5">
          {shown.map((n) => {
            const st = status(n);
            const cls =
              st === "right"
                ? "border-ok/40 bg-ok-soft text-ok"
                : st === "wrong"
                  ? "border-bad/40 bg-bad-soft text-bad"
                  : "border-line bg-surface-2 text-muted";
            return (
              <button
                key={n}
                type="button"
                onClick={() => openReview(n)}
                className={`rounded-md border px-1 py-1.5 text-center text-xs tabular-nums transition hover:brightness-95 ${cls}`}
                title={`Soal ${n}: jawaban ${record.answers[n] ?? "-"}, kunci ${ANSWER_KEY[n] ?? "-"}`}
              >
                <span className="block font-semibold">{n}</span>
                <span className="block text-[11px]">
                  {record.answers[n] ?? "–"}
                  {st === "wrong" ? `→${ANSWER_KEY[n]}` : ""}
                </span>
              </button>
            );
          })}
          {shown.length === 0 && <p className="col-span-full py-4 text-center text-sm text-muted">Tidak ada soal.</p>}
        </div>
      </section>

      <p className="mt-6 text-xs leading-relaxed text-muted">
        {ANSWER_KEY_NOTE} Estimasi skor memakai tabel konversi skor latihan TOEIC dan hanya berlaku bila seluruh soal
        Listening/Reading dikerjakan; skor resmi TOEIC ditetapkan oleh ETS per formulir tes.
      </p>

      {review !== null && (
        <ReviewDialog
          steps={reviewSteps}
          index={review}
          answers={record.answers}
          onIndex={(i) => setReview(Math.max(0, Math.min(reviewSteps.length - 1, i)))}
          onClose={() => setReview(null)}
        />
      )}
    </main>
  );
}

function ScoreCard({ title, big, sub, highlight }: { title: string; big: string; sub: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-5 ${highlight ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface"}`}>
      <p className={`text-sm font-medium ${highlight ? "text-white/80" : "text-muted"}`}>{title}</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{big}</p>
      <p className={`mt-1 text-xs ${highlight ? "text-white/75" : "text-muted"}`}>{sub}</p>
    </div>
  );
}
