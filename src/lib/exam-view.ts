import { ANSWER_KEY } from "@/data/answer-key";
import { STEPS, question, stepIndexById, stepIndexOfQuestion } from "./exam";
import type { Answers, Letter, Question, Step } from "./exam-types";
import { buildForm, displayKey, displayQuestion, toOriginal, type Form } from "./form";

// How the practice mode sees the test: the original order, or one of the simulation's
// delivery forms (screen order A-J, option order 0-9) with questions renumbered by position
// and the narration's number and "Questions X through Y" clips following that order.

export interface ExamView {
  form: Form | null;
  step: (id: string) => Step;
  question: (n: number) => Question;
  key: (n: number) => Letter | undefined;
  /** Screen holding a question number. */
  stepIdOf: (n: number) => string;
  /** Answers as numbered and lettered on screen, in original numbers and letters. */
  toOriginal: (answers: Answers) => Answers;
}

const pad = (n: number) => String(n).padStart(3, "0");
const stepOf = (id: string) => STEPS[stepIndexById.get(id) ?? 0];

export const ORIGINAL_VIEW: ExamView = {
  form: null,
  step: stepOf,
  question,
  key: (n) => ANSWER_KEY[n],
  stepIdOf: (n) => STEPS[stepIndexOfQuestion.get(n) ?? 0].id,
  toOriginal: (a) => a,
};

const cache = new Map<string, ExamView>();

/** Short note on what a practice form shuffles, e.g. "soal & pilihan diacak". */
export function shuffleLabel(form?: { screenVariant: string; optionVariant: string }) {
  if (!form) return "";
  const what = [form.screenVariant !== "-" && "soal", form.optionVariant !== "-" && "pilihan"].filter(Boolean);
  return what.length ? `${what.join(" & ")} diacak` : "";
}

export function shuffledView(screenVariant: string, optionVariant: string): ExamView {
  const id = `${screenVariant}${optionVariant}`;
  const hit = cache.get(id);
  if (hit) return hit;

  const form = buildForm(screenVariant, optionVariant);
  const keys = displayKey(form);
  const steps = new Map<string, Step>();
  const stepOfQuestion = new Map<number, string>();
  for (const s of STEPS) {
    const nums = form.screenQuestions[s.id];
    if (!nums) continue;
    nums.forEach((n) => stepOfQuestion.set(n, s.id));
    const k = form.setIndex[s.id];
    const announce = `audio_pool/${s.part === 3 ? "pool_8" : "pool_9"}_${pad(k)}.mp3`;
    steps.set(s.id, { ...s, questions: nums, ...(k && s.introAudio && { introAudio: [announce, ...s.introAudio.slice(1)] }) });
  }
  const questions = new Map<number, Question>();
  const view: ExamView = {
    form,
    step: (sid) => steps.get(sid) ?? stepOf(sid),
    question: (n) => {
      let q = questions.get(n);
      if (!q) {
        const d = displayQuestion(form, n);
        const numberAudio = d.numberAudio && `audio_pool/${d.part === 1 ? "pool_6" : "pool_2"}_${pad(n)}.mp3`;
        q = { ...d, ...(numberAudio && { numberAudio }) };
        questions.set(n, q);
      }
      return q;
    },
    key: (n) => keys[n],
    stepIdOf: (n) => stepOfQuestion.get(n) ?? ORIGINAL_VIEW.stepIdOf(n),
    toOriginal: (a) => toOriginal(form, a),
  };
  cache.set(id, view);
  return view;
}
