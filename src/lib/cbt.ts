import raw from "@/data/cbt.json";

// Layout, timing and randomisation tables of the ITC TOEIC CBT (see scripts/build-cbt-data.py).

export interface CbtScreen {
  /** C confidentiality, I directions, Q questions, E end of section, X end of test */
  form: "C" | "I" | "Q" | "E" | "X";
  part: number;
  hdr1: string;
  hdr2: string;
  /** Width (%) of the left window; 65 splits the screen into picture/passage + questions. */
  leftWind: number;
  skipBefore: boolean;
  skipAfter: boolean;
  /** Shows the "Mark for Review" check box. */
  mark: boolean;
  /** Seconds before the screen moves on by itself (after the narration, if any). */
  delay: number;
  /** Starts the section timer. */
  setTime: boolean;
}

export interface Box {
  t: number;
  l: number;
  w: number;
  h: number;
}

export interface QLayout {
  /** [top, left] of the question number label */
  no: [number, number];
  /** [top, left, width, height] of the question text */
  ms: [number, number, number, number];
  /** [top, left, width] of the options group */
  ht: [number, number, number];
  /** Row height of each option */
  lines: number[];
  showNo: boolean;
}

export interface QuestionnaireItem {
  no: number;
  section: string;
  desc: string;
  question: string;
  options: { key: string; text: string }[];
}

interface CbtData {
  adminNo: string;
  screens: Record<string, CbtScreen>;
  pictures: Record<string, Box>;
  texts: Record<string, (Box & { seq: string })[]>;
  labels: Record<string, string>;
  qlayout: Record<string, QLayout>;
  screenVariants: Record<string, Record<string, string>>;
  optionVariants: Record<string, Record<string, string>>;
  pauseAfter: Record<string, number>;
  questionnaire: QuestionnaireItem[];
  lists: Record<"custcd1" | "custcd2" | "groupcd", { code: string; name: string }[]>;
}

export const CBT = raw as unknown as CbtData;

/** The CBT form is laid out on a 1024-pixel wide stage. */
export const STAGE_WIDTH = 1024;

export const LISTENING_LIMIT_MS = 45 * 60_000;
export const READING_LIMIT_MS = 75 * 60_000;

export const SCREEN_IDS = Object.keys(CBT.screens).sort();
