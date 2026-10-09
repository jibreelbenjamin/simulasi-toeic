import type { Answers } from "./exam-types";
import { readJSON, removeKey, writeJSON } from "./storage";

export interface Identity {
  name: string;
  idNo: string;
  dobDay: string;
  dobMonth: string;
  dobYear: string;
  sex: "M" | "F" | "";
  phone: string;
  email: string;
  countryCode: string;
  languageCode: string;
  group: string;
  custom1: string;
  custom2: string;
  custom3: string;
}

export type CbtStage = "regulation" | "identity" | "questionnaire" | "about" | "test";

export interface CbtSession {
  version: 2;
  id: string;
  authKey: string;
  /** Admin No. shown at login (absent in sessions saved before it was randomised). */
  adminNo?: string;
  stage: CbtStage;
  identity: Identity | null;
  questionnaire: Record<number, string>;
  questionnairePos: number;
  screenVariant: string;
  optionVariant: string;
  /** Index into the form's screen order. */
  pos: number;
  /** Answers by display number and display letter. */
  answers: Answers;
  /** Screen ids ticked "Mark for Review". */
  marked: string[];
  listeningDeadline: number | null;
  readingDeadline: number | null;
  /** The Reading time ran out. */
  timedOut?: boolean;
  startedAt: number;
}

const KEY = "toeic-cbt:session";

export const loadCbtSession = () => {
  const s = readJSON<CbtSession>(KEY);
  return s?.version === 2 ? s : null;
};
export const saveCbtSession = (s: CbtSession) => writeJSON(KEY, s);
export const clearCbtSession = () => removeKey(KEY);

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
