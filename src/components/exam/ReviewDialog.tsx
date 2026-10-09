"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import type { Answers, Step } from "@/lib/exam-types";
import { ANSWER_KEY } from "@/data/answer-key";
import { buildPlaylist } from "@/lib/playlist";
import { stepLabel } from "@/lib/exam";
import { useAudioSequence } from "@/hooks/useAudioSequence";
import { AudioStatus } from "./AudioStatus";
import { StepScreen } from "./StepScreen";

/** Read-only view of one screen with the key, the candidate's answers and transcripts. */
export function ReviewDialog({
  steps,
  index,
  answers,
  onIndex,
  onClose,
}: {
  steps: Step[];
  index: number;
  answers: Answers;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const step = steps[index];
  const segments = useMemo(() => (step.section === "listening" ? buildPlaylist(step, false) : []), [step]);
  const audio = useAudioSequence({
    segments,
    sequenceKey: step.id,
    autoplay: false,
    volume: 0.9,
  });

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  useEffect(() => {
    ref.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0 });
  }, [index]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg p-0 text-ink backdrop:bg-black/40 sm:m-auto sm:h-[92dvh] sm:w-[min(96vw,1400px)] sm:rounded-xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">Pembahasan · {stepLabel(step)}</p>
            <p className="text-xs text-muted">Part {step.part}</p>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => onIndex(index - 1)}
              disabled={index === 0}
              className="rounded-md border border-line p-2 hover:bg-surface-2 disabled:opacity-40"
              aria-label="Sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onIndex(index + 1)}
              disabled={index === steps.length - 1}
              className="rounded-md border border-line p-2 hover:bg-surface-2 disabled:opacity-40"
              aria-label="Berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={onClose} className="ml-1 rounded-md p-2 hover:bg-surface-2" aria-label="Tutup">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div data-scroll className="flex-1 overflow-y-auto px-3 py-5 sm:px-5">
          <StepScreen
            step={step}
            answers={answers}
            disabled
            revealFor={(n) => ANSWER_KEY[n]}
            showTranscript
            audioBar={
              segments.length ? (
                <AudioStatus
                  state={audio.state}
                  controls
                  onPlay={audio.resume}
                  onPause={audio.pause}
                  onRestart={audio.start}
                  onUnblock={audio.resume}
                />
              ) : null
            }
          />
        </div>
      </div>
    </dialog>
  );
}
