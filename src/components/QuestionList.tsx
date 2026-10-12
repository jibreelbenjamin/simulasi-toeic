"use client";

import { useMemo, useState } from "react";
import { Check, Eye, EyeOff, FileText, Search } from "lucide-react";
import transcripts from "@/data/transcripts.json";
import { ANSWER_KEY } from "@/data/answer-key";
import { REFERS } from "@/data/passages";
import { LETTERS, type Question, type Step } from "@/lib/exam-types";
import { PASSAGES, STEPS, question } from "@/lib/exam";
import { assetUrl } from "@/lib/audio";
import { PART_INFO } from "@/lib/scoring";
import { PassageView } from "./exam/PassageView";

const T = transcripts as Record<string, string[]>;
const said = (src?: string) => (src ? (T[src] ?? []).join(" ") : "");
const SETS = STEPS.filter((s) => s.kind === "group" && s.questions?.length);

/** Option texts as shown (Parts 1-2 are spoken, so their transcript stands in). */
const optionTexts = (q: Question) => q.options.map((o, i) => o || said(q.optionAudio?.[i]));

function searchText(step: Step) {
  const qs = (step.questions ?? []).map(question);
  return [said(step.audio), ...qs.flatMap((q) => [q.prompt, ...optionTexts(q)])].join(" ").toLocaleLowerCase("id-ID");
}

function Options({ q, showKey }: { q: Question; showKey: boolean }) {
  const key = ANSWER_KEY[q.number];
  return (
    <ul className="mt-2 space-y-1">
      {optionTexts(q).map((text, i) => {
        const right = showKey && key === LETTERS[i];
        return (
          <li
            key={i}
            className={`flex gap-2 rounded-md px-2 py-1 text-sm ${right ? "bg-ok-soft font-medium text-ink" : "text-ink/90"}`}
          >
            <span className={`w-6 shrink-0 font-semibold ${right ? "text-ok" : "text-muted"}`}>({LETTERS[i]})</span>
            <span className="flex-1">{text}</span>
            {right && <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" strokeWidth={3} aria-label="kunci" />}
          </li>
        );
      })}
    </ul>
  );
}

function SetCard({ step, showKey, showTranscript }: { step: Step; showKey: boolean; showTranscript: boolean }) {
  const nums = step.questions ?? [];
  const range = nums.length > 1 ? `Soal ${nums[0]}–${nums[nums.length - 1]}` : `Soal ${nums[0]}`;
  const img = step.image && (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={assetUrl(step.image.src)}
      width={step.image.width}
      height={step.image.height}
      alt={range}
      loading="lazy"
      className={`h-auto rounded-md border border-line bg-white ${step.part === 6 ? "w-full max-w-3xl" : "max-h-56 w-auto max-w-full"}`}
    />
  );
  const conversation = (step.part === 3 || step.part === 4) && step.audio && (
    <details open={showTranscript} className="rounded-lg bg-surface-2 p-3">
      <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
        <FileText className="h-4 w-4 text-muted" /> Transkrip {step.part === 3 ? "percakapan" : "monolog"}
      </summary>
      <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-ink/90">
        {(T[step.audio] ?? []).map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    </details>
  );

  return (
    <article id={`soal-${nums[0]}`} className="scroll-mt-24 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="font-semibold">{range}</h3>
        <span className="text-xs text-muted">
          Part {step.part} · {PART_INFO[step.part]?.name}
        </span>
      </div>

      {(step.part === 2 || step.part === 3 || step.part === 4) && step.audio && (
        <audio controls preload="none" src={assetUrl(step.audio)} className="mt-3 h-9 w-full max-w-md" />
      )}
      {step.part === 2 && <p className="mt-3 text-sm font-medium">{said(step.audio)}</p>}
      {step.part >= 6 && (
        <p className="mt-2 text-sm text-muted">
          Questions {nums[0]}–{nums[nums.length - 1]} refer to the following {REFERS[step.id] ?? "text"}.
        </p>
      )}

      <div className="mt-3 space-y-3">
        {step.part === 1 && img}
        {conversation}
        {(step.part === 3 || step.part === 4) && img}
        {step.part === 6 && <div className="overflow-x-auto">{img}</div>}
        {step.part === 7 && (
          <details className="rounded-lg border border-line p-3">
            <summary className="cursor-pointer text-sm font-medium">Tampilkan bacaan</summary>
            <div className="mt-3">
              <PassageView image={step.image} layout={PASSAGES[step.id]} />
            </div>
          </details>
        )}
      </div>

      <div className="mt-3 divide-y divide-line">
        {nums.map((n) => {
          const q = question(n);
          return (
            <div key={n} className="py-3 first:pt-0 last:pb-0">
              <p className="text-sm">
                <b className="tabular-nums">{n}.</b>{" "}
                {q.prompt || (step.part <= 2 ? <span className="text-muted">Pilihan yang dibacakan:</span> : null)}
              </p>
              <Options q={q} showKey={showKey} />
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default function QuestionList() {
  const [part, setPart] = useState(0);
  const [query, setQuery] = useState("");
  const [showKey, setShowKey] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);

  const index = useMemo(() => SETS.map((s) => ({ step: s, text: searchText(s) })), []);
  const q = query.trim().toLocaleLowerCase("id-ID");
  const sets = index.filter((x) => (!part || x.step.part === part) && (!q || x.text.includes(q))).map((x) => x.step);
  const count = sets.reduce((a, s) => a + (s.questions?.length ?? 0), 0);

  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 mt-6 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Part">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={part === p}
              onClick={() => setPart(p)}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                part === p ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              {p ? `Part ${p}` : "Semua"}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Cari soal</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kata di soal, pilihan, atau transkrip…"
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-accent"
            />
          </label>
          <button
            type="button"
            aria-pressed={showKey}
            onClick={() => setShowKey((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm hover:border-line-strong"
          >
            {showKey ? <Eye className="h-4 w-4 text-brand" /> : <EyeOff className="h-4 w-4 text-muted" />} Kunci
          </button>
          <button
            type="button"
            aria-pressed={showTranscript}
            onClick={() => setShowTranscript((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm hover:border-line-strong"
          >
            <FileText className={`h-4 w-4 ${showTranscript ? "text-brand" : "text-muted"}`} /> Buka transkrip
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          {count ? `${count} soal ditampilkan` : "Tidak ada soal yang cocok."}
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {sets.map((s) => (
          <SetCard key={`${s.id}-${showTranscript}`} step={s} showKey={showKey} showTranscript={showTranscript} />
        ))}
      </div>
    </>
  );
}
