"use client";

import { Headphones } from "lucide-react";
import type { Answers, Letter, Question, Step, TextBlock } from "@/lib/exam-types";
import { PASSAGES, question } from "@/lib/exam";
import { REFERS } from "@/data/passages";
import { assetUrl } from "@/lib/audio";
import { PART_INFO } from "@/lib/scoring";
import { QuestionBlock } from "./QuestionBlock";
import { PassageView } from "./PassageView";
import { TranscriptPanel } from "./TranscriptPanel";

export interface StepScreenProps {
  step: Step;
  answers: Answers;
  onAnswer?: (n: number, l: Letter) => void;
  disabled?: boolean;
  /** Returns the key for a question when answers should be shown. */
  revealFor?: (n: number) => Letter | undefined;
  showTranscript?: boolean;
  activeLetter?: Letter | null;
  flagged?: number[];
  onToggleFlag?: (n: number) => void;
  audioBar?: React.ReactNode;
  /** Question as shown on this screen (renumbered and reordered when the test is shuffled). */
  questionOf?: (n: number) => Question;
}

export function StepScreen(props: StepScreenProps) {
  const { step } = props;
  if (step.kind !== "group") return <DirectionsScreen step={step} audioBar={props.audioBar} />;
  return <GroupScreen {...props} />;
}

function Blocks({ blocks, image }: { blocks: TextBlock[]; image?: Step["image"] }) {
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h1":
            return (
              <h2 key={i} className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                {b.text}
              </h2>
            );
          case "h2":
            return (
              <h3 key={i} className="pt-2 text-lg font-semibold text-brand">
                {b.text}
              </h3>
            );
          case "small":
            return (
              <p key={i} className="text-xs leading-relaxed text-muted">
                {b.text}
              </p>
            );
          case "caption":
            return (
              <figure key={i} className="py-2">
                <figcaption className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{b.text}</figcaption>
                {image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={assetUrl(image.src)}
                    width={image.width}
                    height={image.height}
                    alt="Contoh gambar Part 1"
                    className="h-auto w-full max-w-md rounded-md border border-line"
                  />
                )}
              </figure>
            );
          default:
            return (
              <p key={i} className="text-[15px] leading-relaxed text-ink">
                {b.text}
              </p>
            );
        }
      })}
    </div>
  );
}

function DirectionsScreen({ step, audioBar }: { step: Step; audioBar?: React.ReactNode }) {
  const hasCaption = step.blocks?.some((b) => b.type === "caption");
  const sideImage = step.image && !hasCaption;
  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      {audioBar}
      <div className="rounded-xl border border-line bg-surface p-5 sm:p-8">
        <div className={sideImage ? "grid items-start gap-6 md:grid-cols-[260px_1fr]" : ""}>
          {sideImage && step.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={assetUrl(step.image.src)}
              width={step.image.width}
              height={step.image.height}
              alt="Sampul buku tes TOEIC"
              className="mx-auto h-auto w-full max-w-[260px] rounded-md border border-line"
            />
          )}
          <Blocks blocks={step.blocks ?? []} image={step.image} />
        </div>
      </div>
    </div>
  );
}

function GroupScreen({
  step,
  answers,
  onAnswer,
  disabled,
  revealFor,
  showTranscript,
  activeLetter,
  flagged,
  onToggleFlag,
  audioBar,
  questionOf = question,
}: StepScreenProps) {
  const nums = step.questions ?? [];
  const block = (n: number, compact = false) => (
    <QuestionBlock
      key={n}
      q={questionOf(n)}
      selected={answers[n]}
      onSelect={onAnswer ? (l) => onAnswer(n, l) : undefined}
      disabled={disabled}
      reveal={revealFor ? { correct: revealFor(n) } : null}
      activeLetter={step.part <= 2 ? activeLetter : null}
      flagged={flagged?.includes(n)}
      onToggleFlag={onToggleFlag ? () => onToggleFlag(n) : undefined}
      compact={compact}
    />
  );
  const transcript = showTranscript && step.section === "listening" && <TranscriptPanel step={step} questionOf={questionOf} />;
  const partName = PART_INFO[step.part];

  const heading = (
    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
      Part {step.part} · {partName?.name}
    </p>
  );

  // Part 1 — photograph
  if (step.part === 1) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4">
        {audioBar}
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-6">
          {heading}
          {step.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={assetUrl(step.image.src)}
              width={step.image.width}
              height={step.image.height}
              alt={`Foto soal ${nums[0]}`}
              className="mx-auto mt-3 h-auto max-h-[52vh] w-auto max-w-full rounded-md border border-line object-contain"
            />
          )}
          <div className="mt-5">{nums.map((n) => block(n, true))}</div>
        </div>
        {transcript}
      </div>
    );
  }

  // Part 2 — question & response (audio only)
  if (step.part === 2) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        {audioBar}
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-8">
          {heading}
          <div className="my-6 flex items-center gap-4 text-muted">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Headphones className="h-7 w-7" />
            </span>
            <p className="text-sm leading-relaxed">
              Dengarkan pertanyaan/pernyataan dan tiga tanggapan, lalu pilih tanggapan terbaik.
            </p>
          </div>
          {nums.map((n) => block(n, true))}
        </div>
        {transcript}
      </div>
    );
  }

  // Part 3 / 4 — conversation or talk with three questions
  if (step.part === 3 || step.part === 4) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4">
        {audioBar}
        <div className={step.image ? "grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" : ""}>
          {step.image && (
            <div className="rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Grafik</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetUrl(step.image.src)}
                width={step.image.width}
                height={step.image.height}
                alt="Grafik untuk soal"
                className="mx-auto h-auto w-full max-w-md"
              />
            </div>
          )}
          <div className="space-y-3">
            {heading}
            {nums.map((n) => block(n))}
          </div>
        </div>
        {transcript}
      </div>
    );
  }

  // Part 5 — incomplete sentence
  if (step.part === 5) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-3">
        {heading}
        {nums.map((n) => block(n))}
      </div>
    );
  }

  // Part 6 — wide passage image, questions below
  if (step.part === 6) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4">
        {heading}
        <p className="text-sm text-muted">
          Questions {nums[0]}–{nums[nums.length - 1]} refer to the following {REFERS[step.id] ?? "text"}.
        </p>
        {step.image && (
          <div className="overflow-x-auto rounded-xl border border-line bg-white p-2 sm:p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl(step.image.src)}
              width={step.image.width}
              height={step.image.height}
              alt={`Teks soal ${nums[0]}–${nums[nums.length - 1]}`}
              className="mx-auto h-auto w-full min-w-[560px] max-w-[1040px]"
            />
          </div>
        )}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">{nums.map((n) => block(n))}</div>
      </div>
    );
  }

  // Part 7 — passage(s) left, questions right
  const layout = PASSAGES[step.id];
  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-10.5rem)] lg:overflow-y-auto lg:pr-1">
          <p className="text-sm text-muted">
            Questions {nums[0]}–{nums[nums.length - 1]} refer to the following {REFERS[step.id] ?? "text"}.
          </p>
          <PassageView image={step.image} layout={layout} />
        </div>
        <div className="space-y-3">
          {heading}
          {nums.map((n) => block(n))}
        </div>
      </div>
    </div>
  );
}
