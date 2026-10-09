export type Section = "intro" | "listening" | "reading";
export type Letter = "A" | "B" | "C" | "D";
export const LETTERS: Letter[] = ["A", "B", "C", "D"];

export interface ImageRef {
  src: string;
  width: number;
  height: number;
}

export interface TextBlock {
  type: "h1" | "h2" | "p" | "small" | "caption";
  text: string;
}

export interface Step {
  id: string;
  kind: "notice" | "directions" | "group" | "end";
  section: Section;
  /** 0 for the opening screens, otherwise the TOEIC part (1-7). */
  part: number;
  blocks?: TextBlock[];
  image?: ImageRef;
  /** Directions narration, Part 2 question, or Part 3/4 conversation/talk. */
  audio?: string;
  /** Part 3/4: ["Questions 32 through 34", "refer to the following conversation."] */
  introAudio?: string[];
  questions?: number[];
}

export interface Question {
  number: number;
  part: number;
  stepId: string;
  prompt: string;
  /** 4 entries (3 for Part 2). Empty strings for audio-only options (Parts 1-2). */
  options: string[];
  optionAudio?: string[];
  /** Part 3/4: the question read aloud. */
  audio?: string;
  /** Listening: "Number 7." (Part 1: "Number 1. Look at the picture marked number 1...") */
  numberAudio?: string;
}

export interface ExamData {
  steps: Step[];
  questions: Question[];
  /** Spoken "A".."D" played before each Part 1-2 option. */
  letterAudio: string[];
  /** Audio length in seconds, keyed by asset path. */
  durations: Record<string, number>;
}

export type Answers = Record<number, Letter>;

export type Mode = "simulasi" | "latihan";
