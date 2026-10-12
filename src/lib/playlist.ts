import type { Segment } from "@/hooks/useAudioSequence";
import type { Question, Step } from "./exam-types";
import { LETTERS } from "./exam-types";
import { EXAM, duration, question } from "./exam";

const LETTER_AUDIO = EXAM.letterAudio;

const clip = (src: string, cue?: string): Segment => ({ kind: "audio", src, duration: duration(src), cue });
const wait = (ms: number, cue?: string): Segment => ({ kind: "pause", ms, cue });
const answerTime = (ms: number, cue: string): Segment => ({ kind: "pause", ms, cue, answerTime: true });

// Answer time after each item, as in the paper-based TOEIC.
const ANSWER_MS = { 1: 5000, 2: 5000, 3: 8000, 4: 8000 } as Record<number, number>;
const GRAPHIC_ANSWER_MS = 12000;

/**
 * The full narration for a listening step, in the order a candidate hears it.
 * `withAnswerTime` adds the silent answering pauses (simulation mode).
 */
export function buildPlaylist(step: Step, withAnswerTime: boolean, questionOf: (n: number) => Question = question): Segment[] {
  const segs: Segment[] = [];

  if (step.kind !== "group") {
    if (step.audio) segs.push(clip(step.audio, "Petunjuk dibacakan"));
    if (withAnswerTime && step.audio) segs.push(wait(1500, "Bersiap ke layar berikutnya"));
    return segs;
  }

  const nums = step.questions ?? [];
  const part = step.part;

  if (part === 1 || part === 2) {
    const q = questionOf(nums[0]);
    if (q.numberAudio) segs.push(clip(q.numberAudio, `Soal ${q.number}`));
    if (part === 2 && step.audio) segs.push(clip(step.audio, "Pertanyaan dibacakan"));
    q.optionAudio?.forEach((src, i) => {
      const cue = `Pilihan (${LETTERS[i]})`;
      // Practice: a one-second gap before each option is read.
      segs.push(wait(withAnswerTime ? 350 : 1000, cue));
      segs.push(clip(LETTER_AUDIO[i], cue));
      segs.push(clip(src, cue));
    });
    if (withAnswerTime) segs.push(answerTime(ANSWER_MS[part], "Waktu menjawab"));
    return segs;
  }

  if (part === 3 || part === 4) {
    step.introAudio?.forEach((src) => segs.push(clip(src, `Soal ${nums[0]}–${nums[nums.length - 1]}`)));
    if (step.audio) {
      const cue = part === 3 ? "Percakapan diputar" : "Monolog diputar";
      segs.push(wait(500, cue));
      segs.push(clip(step.audio, cue));
    }
    for (const n of nums) {
      const q = questionOf(n);
      segs.push(wait(withAnswerTime ? 900 : 500, `Soal ${n}`));
      if (q.numberAudio) segs.push(clip(q.numberAudio, `Soal ${n}`));
      if (q.audio) segs.push(clip(q.audio, `Soal ${n} dibacakan`));
      if (withAnswerTime) {
        const graphic = /look at the graphic/i.test(q.prompt);
        segs.push(answerTime(graphic ? GRAPHIC_ANSWER_MS : ANSWER_MS[part], `Waktu menjawab soal ${n}`));
      }
    }
    return segs;
  }

  return segs;
}

/** All asset paths a step will play (used to warm the cache ahead of time). */
export const playlistSources = (segs: Segment[]) =>
  segs.flatMap((s) => (s.kind === "audio" ? [s.src] : []));
