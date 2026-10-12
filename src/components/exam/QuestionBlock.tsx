"use client";

import { Check, Flag, X } from "lucide-react";
import { LETTERS, type Letter, type Question } from "@/lib/exam-types";

export interface Reveal {
  correct?: Letter;
}

export function QuestionBlock({
  q,
  selected,
  onSelect,
  disabled,
  reveal,
  activeLetter,
  flagged,
  onToggleFlag,
  compact,
  hideUnanswered,
}: {
  q: Question;
  selected?: Letter;
  onSelect?: (l: Letter) => void;
  disabled?: boolean;
  reveal?: Reveal | null;
  activeLetter?: Letter | null;
  flagged?: boolean;
  onToggleFlag?: () => void;
  compact?: boolean;
  /** With the key shown, say nothing when the question was not answered. */
  hideUnanswered?: boolean;
}) {
  const letters = LETTERS.slice(0, q.options.length);
  const audioOnly = q.options.every((o) => !o);
  const correct = reveal?.correct;

  return (
    <fieldset className={compact ? "" : "rounded-lg border border-line bg-surface p-4 sm:p-5"} id={`q-${q.number}`}>
      <legend className="sr-only">Soal {q.number}</legend>
      <div className="mb-3 flex items-start gap-3">
        <span className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-md bg-brand px-2 text-sm font-semibold text-brand-ink tabular-nums">
          {q.number}
        </span>
        <p className="flex-1 whitespace-pre-line pt-1 text-[15px] leading-relaxed text-ink">
          {q.prompt || (audioOnly ? "Mark your answer." : "")}
        </p>
        {onToggleFlag && (
          <button
            type="button"
            onClick={onToggleFlag}
            aria-pressed={flagged}
            title="Tandai untuk ditinjau"
            className={`shrink-0 rounded-md border p-1.5 transition ${
              flagged ? "border-warn bg-warn-soft text-warn" : "border-line text-muted hover:text-ink"
            }`}
          >
            <Flag className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className={audioOnly ? "flex flex-wrap gap-2.5 pl-11" : "grid gap-2 sm:pl-11"} role="radiogroup">
        {letters.map((l, i) => {
          const isSel = selected === l;
          const isCorrect = correct === l;
          const isWrongSel = !!correct && isSel && !isCorrect;
          const state = correct
            ? isCorrect
              ? "border-ok bg-ok-soft text-ink"
              : isWrongSel
                ? "border-bad bg-bad-soft text-ink"
                : "border-line bg-surface text-muted"
            : isSel
              ? "border-brand bg-brand-soft text-ink ring-1 ring-brand"
              : "border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2";
          const speaking = activeLetter === l;
          return (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={isSel}
              disabled={disabled}
              onClick={() => onSelect?.(l)}
              className={`group relative flex items-center gap-3 rounded-lg border text-left transition disabled:cursor-default ${state} ${
                audioOnly ? "h-14 w-20 justify-center sm:w-24" : "min-h-12 px-3 py-2.5"
              } ${speaking ? "outline outline-2 outline-offset-2 outline-accent/60" : ""}`}
            >
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                  isSel && !correct
                    ? "border-brand bg-brand text-brand-ink"
                    : isCorrect
                      ? "border-ok bg-ok text-white"
                      : isWrongSel
                        ? "border-bad bg-bad text-white"
                        : "border-line-strong bg-white text-ink"
                }`}
              >
                {l}
              </span>
              {!audioOnly && <span className="flex-1 text-[15px] leading-snug">{q.options[i]}</span>}
              {(isCorrect || isWrongSel) && (
                <span
                  className={`${audioOnly ? "absolute -right-1.5 -top-1.5 rounded-full bg-white" : "shrink-0"} ${isCorrect ? "text-ok" : "text-bad"}`}
                  aria-label={isCorrect ? "kunci jawaban" : "jawaban salah"}
                >
                  {isCorrect ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" strokeWidth={3} />}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {correct && !(hideUnanswered && !selected) && (
        <p className="mt-3 text-sm sm:pl-11">
          {selected === correct ? (
            <span className="font-medium text-ok">Benar.</span>
          ) : selected ? (
            <span className="font-medium text-bad">
              Jawaban Anda {selected}, kunci {correct}.
            </span>
          ) : (
            <span className="font-medium text-muted">Tidak dijawab — kunci {correct}.</span>
          )}
        </p>
      )}
    </fieldset>
  );
}
