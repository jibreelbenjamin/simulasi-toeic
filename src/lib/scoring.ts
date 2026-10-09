import type { Answers, Letter } from "./exam-types";

// Estimated scaled-score ranges for TOEIC practice tests (raw correct answers per section).
// Real TOEIC scores are equated per test form, so this is only an estimate.
const RANGES: Array<[minRaw: number, listening: [number, number], reading: [number, number]]> = [
  [96, [480, 495], [460, 495]],
  [91, [435, 495], [410, 475]],
  [86, [405, 475], [380, 430]],
  [81, [370, 450], [355, 400]],
  [76, [345, 420], [325, 375]],
  [71, [320, 390], [295, 345]],
  [66, [290, 360], [265, 315]],
  [61, [265, 335], [240, 285]],
  [56, [240, 310], [215, 260]],
  [51, [215, 280], [190, 235]],
  [46, [190, 255], [160, 210]],
  [41, [160, 230], [135, 180]],
  [36, [130, 205], [115, 150]],
  [31, [105, 175], [95, 125]],
  [26, [85, 145], [75, 105]],
  [21, [60, 115], [60, 85]],
  [16, [30, 90], [45, 65]],
  [11, [5, 70], [30, 45]],
  [6, [5, 60], [10, 30]],
  [1, [5, 30], [5, 15]],
  [0, [5, 5], [5, 5]],
];

export interface ScaledEstimate {
  low: number;
  high: number;
  mid: number;
}

export function estimateScaled(section: "listening" | "reading", raw: number): ScaledEstimate {
  const row = RANGES.find(([min]) => raw >= min) ?? RANGES[RANGES.length - 1];
  const [low, high] = section === "listening" ? row[1] : row[2];
  const mid = Math.round((low + high) / 2 / 5) * 5;
  return { low, high, mid };
}

export const PART_INFO: Record<number, { name: string; label: string; range: [number, number] }> = {
  1: { name: "Photographs", label: "Foto", range: [1, 6] },
  2: { name: "Question-Response", label: "Tanya-Jawab", range: [7, 31] },
  3: { name: "Conversations", label: "Percakapan", range: [32, 70] },
  4: { name: "Talks", label: "Monolog", range: [71, 100] },
  5: { name: "Incomplete Sentences", label: "Melengkapi Kalimat", range: [101, 130] },
  6: { name: "Text Completion", label: "Melengkapi Teks", range: [131, 146] },
  7: { name: "Reading Comprehension", label: "Pemahaman Bacaan", range: [147, 200] },
};

export const partOf = (n: number) =>
  Number(Object.entries(PART_INFO).find(([, p]) => n >= p.range[0] && n <= p.range[1])?.[0] ?? 0);

export interface PartScore {
  part: number;
  total: number;
  answered: number;
  correct: number;
  /** Questions in this part that have an answer key. */
  keyed: number;
}

export interface ScoreReport {
  parts: PartScore[];
  listening: { correct: number; keyed: number; answered: number; scaled: ScaledEstimate | null };
  reading: { correct: number; keyed: number; answered: number; scaled: ScaledEstimate | null };
  total: { low: number; high: number; mid: number } | null;
}

export function scoreAnswers(
  answers: Answers,
  key: Record<number, Letter>,
  numbers: number[],
): ScoreReport {
  const parts: PartScore[] = [];
  for (const [p, info] of Object.entries(PART_INFO)) {
    const part = Number(p);
    const inPart = numbers.filter((n) => n >= info.range[0] && n <= info.range[1]);
    if (!inPart.length) continue;
    parts.push({
      part,
      total: inPart.length,
      answered: inPart.filter((n) => answers[n]).length,
      keyed: inPart.filter((n) => key[n]).length,
      correct: inPart.filter((n) => key[n] && answers[n] === key[n]).length,
    });
  }

  const sum = (ps: PartScore[], f: keyof PartScore) => ps.reduce((a, p) => a + (p[f] as number), 0);
  const l = parts.filter((p) => p.part <= 4);
  const r = parts.filter((p) => p.part >= 5);
  // A scaled estimate only makes sense for a complete, fully keyed section.
  const fullL = sum(l, "total") === 100 && sum(l, "keyed") === 100;
  const fullR = sum(r, "total") === 100 && sum(r, "keyed") === 100;
  const listening = {
    correct: sum(l, "correct"),
    keyed: sum(l, "keyed"),
    answered: sum(l, "answered"),
    scaled: fullL ? estimateScaled("listening", sum(l, "correct")) : null,
  };
  const reading = {
    correct: sum(r, "correct"),
    keyed: sum(r, "keyed"),
    answered: sum(r, "answered"),
    scaled: fullR ? estimateScaled("reading", sum(r, "correct")) : null,
  };
  const total =
    listening.scaled && reading.scaled
      ? {
          low: listening.scaled.low + reading.scaled.low,
          high: Math.min(990, listening.scaled.high + reading.scaled.high),
          mid: listening.scaled.mid + reading.scaled.mid,
        }
      : null;
  return { parts, listening, reading, total };
}
