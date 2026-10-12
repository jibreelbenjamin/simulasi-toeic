"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Headphones, Repeat, RotateCcw, Undo2 } from "lucide-react";
import transcripts from "@/data/transcripts.json";
import { ANSWER_KEY } from "@/data/answer-key";
import { REFERS } from "@/data/passages";
import { LETTERS, type Letter, type Question, type Step } from "@/lib/exam-types";
import { PASSAGES, STEPS, duration, question, stepIndexOfQuestion } from "@/lib/exam";
import { assetUrl } from "@/lib/audio";
import { buildPlaylist } from "@/lib/playlist";
import { PART_INFO } from "@/lib/scoring";
import { useAudioSequence, type Segment } from "@/hooks/useAudioSequence";
import { AudioStatus } from "./AudioStatus";
import { PassageView } from "./PassageView";
import { QuestionBlock } from "./QuestionBlock";
import { TranscriptPanel } from "./TranscriptPanel";

const T = transcripts as Record<string, string[]>;
const stepOf = (n: number): Step => STEPS[stepIndexOfQuestion.get(n) ?? 0];
const clip = (src: string, cue: string): Segment => ({
  kind: "audio",
  src,
  duration: duration(src),
  cue,
});

/** What a card plays: Parts 1-2 the item as narrated; Parts 3-4 the conversation and this question. */
function cardAudio(step: Step, q: Question): Segment[] {
  if (step.part === 1 || step.part === 2) return buildPlaylist(step, false);
  if (step.part === 3 || step.part === 4) {
    const segs: Segment[] = [];
    if (step.audio) segs.push(clip(step.audio, step.part === 3 ? "Percakapan diputar" : "Monolog diputar"));
    if (q.audio)
      segs.push({ kind: "pause", ms: 600, cue: `Soal ${q.number}` }, clip(q.audio, `Soal ${q.number} dibacakan`));
    return segs;
  }
  return [];
}

const answerText = (q: Question, l: Letter) => {
  const i = LETTERS.indexOf(l);
  return q.options[i] || (q.optionAudio?.[i] ? (T[q.optionAudio[i]] ?? []).join(" ") : "");
};

export function Flashcards({
  deck: initialDeck,
  volume,
  onVolume,
  onExit,
}: {
  deck: number[];
  volume: number;
  onVolume: (v: number) => void;
  onExit: () => void;
}) {
  const [deck, setDeck] = useState(initialDeck);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [guess, setGuess] = useState<Letter | undefined>();
  const [known, setKnown] = useState<number[]>([]);

  const done = index >= deck.length;
  const n = deck[Math.min(index, deck.length - 1)];
  const q = question(n);
  const step = stepOf(n);
  const key = ANSWER_KEY[n];
  const listening = step.section === "listening";

  const segments = useMemo(() => (done ? [] : cardAudio(step, q)), [done, step, q]);
  const audio = useAudioSequence({
    segments,
    sequenceKey: `flash:${n}`,
    autoplay: false,
    volume,
  });

  const go = (to: number) => {
    setIndex(Math.max(0, Math.min(deck.length, to)));
    setFlipped(false);
    setGuess(undefined);
  };
  const mark = (isKnown: boolean) => {
    setKnown((cur) => (isKnown ? (cur.includes(n) ? cur : [...cur, n]) : cur.filter((x) => x !== n)));
    go(index + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (done || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "Enter") setFlipped((f) => !f);
      else if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (flipped && e.key === "1") mark(false);
      else if (flipped && e.key === "2") mark(true);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const knownInDeck = deck.filter((x) => known.includes(x)).length;

  if (done) {
    const left = deck.filter((x) => !known.includes(x));
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Check className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">Dek selesai</h1>
        <p className="mt-2 text-muted">
          {knownInDeck} dari {deck.length} kartu ditandai sudah hafal.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {left.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setDeck(left);
                go(0);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink hover:opacity-90"
            >
              <Repeat className="h-4 w-4" /> Ulangi yang belum hafal ({left.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => go(0)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium hover:bg-surface-2"
          >
            <RotateCcw className="h-4 w-4" /> Ulangi dek ini
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium hover:bg-surface-2"
          >
            <ArrowLeft className="h-4 w-4" /> Pengaturan
          </button>
        </div>
      </main>
    );
  }

  const nums = step.questions ?? [];
  const block = (
    <QuestionBlock
      q={q}
      selected={guess}
      onSelect={flipped ? undefined : setGuess}
      disabled={flipped}
      reveal={flipped ? { correct: key } : null}
      hideUnanswered
    />
  );

  let stimulus: React.ReactNode = null;
  if (step.part === 1 && step.image) {
    stimulus = (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={assetUrl(step.image.src)}
        width={step.image.width}
        height={step.image.height}
        alt={`Foto soal ${n}`}
        className="mx-auto h-auto max-h-[42vh] w-auto max-w-full rounded-md border border-line object-contain"
      />
    );
  } else if (step.part === 2) {
    stimulus = (
      <p className="flex items-center gap-3 text-sm text-muted">
        <Headphones className="h-5 w-5 shrink-0 text-brand" /> Putar audio: pertanyaan/pernyataan dan tiga tanggapan.
      </p>
    );
  } else if ((step.part === 3 || step.part === 4 || step.part === 6) && step.image) {
    stimulus = (
      <div className="overflow-x-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl(step.image.src)}
          width={step.image.width}
          height={step.image.height}
          alt={step.part === 6 ? `Teks soal ${nums[0]}–${nums[nums.length - 1]}` : "Grafik"}
          className={`mx-auto h-auto w-full ${step.part === 6 ? "min-w-[520px] max-w-[960px]" : "max-w-md"}`}
        />
      </div>
    );
  } else if (step.part === 7) {
    stimulus = (
      <details className="rounded-lg border border-line bg-surface-2 p-3">
        <summary className="cursor-pointer text-sm font-medium">
          Tampilkan bacaan · Questions {nums[0]}–{nums[nums.length - 1]} refer to the following{" "}
          {REFERS[step.id] ?? "text"}.
        </summary>
        <div className="mt-3">
          <PassageView image={step.image} layout={PASSAGES[step.id]} />
        </div>
      </details>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Pengaturan
        </button>
        <span className="ml-auto text-sm tabular-nums text-muted">
          Kartu {index + 1} dari {deck.length} · hafal {knownInDeck}
        </span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{ width: `${(index / deck.length) * 100}%` }}
        />
      </div>

      <section
        key={`${n}-${flipped}`}
        className="flash-in mt-5 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted">
            Part {step.part} · {PART_INFO[step.part]?.name}
          </span>
          <span
            className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${flipped ? "bg-ok-soft text-ok" : "bg-surface-2 text-muted"}`}
          >
            {flipped ? "Jawaban" : "Soal"}
          </span>
        </div>

        {listening && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <AudioStatus
                state={audio.state}
                controls
                onPlay={audio.resume}
                onPause={audio.pause}
                onRestart={audio.start}
                onUnblock={audio.resume}
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolume(Number(e.target.value))}
                className="w-24 accent-[var(--brand)]"
                aria-label="Volume"
              />
            </label>
          </div>
        )}

        {stimulus && <div className="mt-4">{stimulus}</div>}
        <div className="mt-4">{block}</div>

        {flipped && key && (
          <div className="mt-4 rounded-xl border border-ok/40 bg-ok-soft p-4">
            <p className="text-sm font-semibold text-ok">Jawaban: ({key})</p>
            {answerText(q, key) && <p className="mt-1 text-[15px] text-ink">{answerText(q, key)}</p>}
          </div>
        )}
        {flipped && listening && (
          <div className="mt-4">
            <TranscriptPanel step={step} />
          </div>
        )}
      </section>

      <div className="mt-5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm font-medium hover:bg-surface-2 disabled:opacity-40"
          aria-label="Kartu sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {flipped ? (
          <>
            <button
              type="button"
              onClick={() => mark(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold hover:bg-surface-2"
            >
              <Undo2 className="h-4 w-4" /> Belum hafal
            </button>
            <button
              type="button"
              onClick={() => mark(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink hover:opacity-90"
            >
              <Check className="h-4 w-4" /> Sudah hafal
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink hover:opacity-90"
          >
            <RotateCcw className="h-4 w-4" /> Balik kartu
          </button>
        )}
        <button
          type="button"
          onClick={() => go(index + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm font-medium hover:bg-surface-2"
          aria-label="Kartu berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-3 text-center text-xs text-muted">
        Pilih jawaban dulu bila ingin menebak. Spasi: balik kartu · ← →: pindah kartu
        {flipped ? " · 1: belum hafal · 2: sudah hafal" : ""}
      </p>
    </main>
  );
}
