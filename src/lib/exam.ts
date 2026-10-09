import raw from "@/data/exam.json";
import { PASSAGES } from "@/data/passages";
import type { ExamData, Question, Step } from "./exam-types";

export const EXAM = raw as ExamData;
export const STEPS: Step[] = EXAM.steps;
export const QUESTIONS: Question[] = EXAM.questions;
export { PASSAGES };

export const question = (n: number): Question => QUESTIONS[n - 1];
export const duration = (src: string) => EXAM.durations[src] ?? 2;

export const stepIndexById = new Map(STEPS.map((s, i) => [s.id, i]));
export const stepIndexOfQuestion = new Map<number, number>();
STEPS.forEach((s, i) => s.questions?.forEach((n) => stepIndexOfQuestion.set(n, i)));

/** First step of the Reading section ("Reading Test / Part 5" directions). */
export const READING_START = STEPS.findIndex((s) => s.section === "reading");
/** Last step before the reading timer starts ("This is the end of the Listening test."). */
export const LISTENING_END = READING_START - 1;
/** "Stop! This is the end of the test." — the last screen the candidate navigates to. */
export const READING_END = STEPS.findIndex((s) => s.id === "114");

export const ALL_NUMBERS = QUESTIONS.map((q) => q.number);
export const LISTENING_NUMBERS = ALL_NUMBERS.filter((n) => n <= 100);
export const READING_NUMBERS = ALL_NUMBERS.filter((n) => n > 100);

export const READING_MINUTES = 75;

export function stepLabel(step: Step): string {
  if (step.kind === "group" && step.questions?.length) {
    const qs = step.questions;
    return qs.length === 1 ? `Soal ${qs[0]}` : `Soal ${qs[0]}–${qs[qs.length - 1]}`;
  }
  if (step.part) return `Part ${step.part} · Petunjuk`;
  return step.kind === "notice" ? "Pernyataan Kerahasiaan" : "Petunjuk Umum";
}
