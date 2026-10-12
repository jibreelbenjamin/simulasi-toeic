import { ANSWER_KEY } from "@/data/answer-key";
import { CBT, SCREEN_IDS } from "./cbt";
import { STEPS, question } from "./exam";
import { LETTERS, type Answers, type Letter, type Question } from "./exam-types";

// A test form as the CBT delivers it to one candidate: one of 10 screen orders (A-J,
// MSTRANDOM) and one of 10 option orders (0-9, DETRANDOM). Question numbers follow the
// order on screen, so the same item can be number 101 for one candidate and 105 for another.

export const SCREEN_VARIANTS = Object.keys(CBT.screenVariants).sort();
export const OPTION_VARIANTS = Object.keys(CBT.optionVariants).sort();

export interface FormQuestion {
  display: number;
  orig: number;
  /** perm[slot] = index of the original option shown in that slot */
  perm: number[];
}

export interface Form {
  screenVariant: string;
  optionVariant: string;
  /** Screen ids in delivery order. */
  order: string[];
  /** Display numbers on each screen. */
  screenQuestions: Record<string, number[]>;
  questions: Record<number, FormQuestion>;
  /** Part 3/4 set index within its part (1-based), for "Questions 32 through 34". */
  setIndex: Record<string, number>;
}

const origQuestionsOf = new Map(STEPS.map((s) => [s.id, s.questions ?? []]));

const cache = new Map<string, Form>();

export function buildForm(screenVariant: string, optionVariant: string): Form {
  const key = `${screenVariant}${optionVariant}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const shift = CBT.screenVariants[screenVariant] ?? {};
  const codes = CBT.optionVariants[optionVariant] ?? {};
  const order = SCREEN_IDS.map((pos) => shift[pos] ?? pos);

  const screenQuestions: Record<string, number[]> = {};
  const questions: Record<number, FormQuestion> = {};
  const setIndex: Record<string, number> = {};
  const setsSeen: Record<number, number> = {};
  let next = 1;
  for (const id of order) {
    const origs = origQuestionsOf.get(id) ?? [];
    if (!origs.length) continue;
    const part = CBT.screens[id].part;
    if (part === 3 || part === 4) setIndex[id] = setsSeen[part] = (setsSeen[part] ?? 0) + 1;
    screenQuestions[id] = origs.map((orig) => {
      const display = next++;
      const n = question(orig).options.length;
      const code = codes[String(orig)];
      const perm =
        code && code.length === n ? [...code].map((c) => Number(c) - 1) : Array.from({ length: n }, (_, i) => i);
      questions[display] = { display, orig, perm };
      return display;
    });
  }

  const form = { screenVariant, optionVariant, order, screenQuestions, questions, setIndex };
  cache.set(key, form);
  return form;
}

/** Variant name that keeps the original screen or option order. */
export const NO_SHUFFLE = "-";

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

/** A delivery form with the screen order, the option order, or both drawn at random. */
export function practiceForm(shuffleScreens: boolean, shuffleOptions: boolean): Form {
  return buildForm(shuffleScreens ? pick(SCREEN_VARIANTS) : NO_SHUFFLE, shuffleOptions ? pick(OPTION_VARIANTS) : NO_SHUFFLE);
}

export const randomForm = (): Form => practiceForm(true, true);

/** Fisher-Yates shuffle (returns a new array). */
export function shuffled<T>(xs: T[]): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The question as the candidate sees it: renumbered, options in delivery order. */
export function displayQuestion(form: Form, display: number): Question {
  const fq = form.questions[display];
  const q = question(fq.orig);
  return {
    ...q,
    number: display,
    options: fq.perm.map((i) => q.options[i]),
    ...(q.optionAudio && { optionAudio: fq.perm.map((i) => q.optionAudio![i]) }),
  };
}

/** Key in display terms (letter of the slot that holds the original correct option). */
export function displayKey(form: Form): Record<number, Letter> {
  const key: Record<number, Letter> = {};
  for (const fq of Object.values(form.questions)) {
    const correct = ANSWER_KEY[fq.orig];
    if (!correct) continue;
    key[fq.display] = LETTERS[fq.perm.indexOf(LETTERS.indexOf(correct))];
  }
  return key;
}

/** Answers translated back to original numbers and letters. */
export function toOriginal(form: Form, answers: Answers): Answers {
  const out: Answers = {};
  for (const [d, l] of Object.entries(answers)) {
    const fq = form.questions[Number(d)];
    if (fq) out[fq.orig] = LETTERS[fq.perm[LETTERS.indexOf(l)]];
  }
  return out;
}
