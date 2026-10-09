import type { Letter } from "@/lib/exam-types";

// The source database had no answer key (ANSWERKEY = 0 for every item). This key was worked
// out item by item: Parts 1-4 from transcripts of the test audio, Parts 5-7 from the sentences
// and passages. It is not an official ETS key. Edit entries here if an official key becomes
// available; questions missing from this map are left out of scoring.
export const ANSWER_KEY_NOTE =
  "Kunci jawaban disusun dari analisis soal dan transkrip audio, bukan kunci resmi ETS.";

export const ANSWER_KEY: Record<number, Letter> = {
  // Part 1 — Photographs
  1: "A", 2: "D", 3: "A", 4: "B", 5: "D", 6: "D",
  // Part 2 — Question-Response
  7: "B", 8: "A", 9: "C", 10: "A",
  11: "C", 12: "C", 13: "A", 14: "B", 15: "B", 16: "C", 17: "A", 18: "B", 19: "B", 20: "C",
  21: "B", 22: "A", 23: "B", 24: "B", 25: "B", 26: "A", 27: "C", 28: "B", 29: "A", 30: "A",
  31: "C",
  // Part 3 — Conversations
  32: "A", 33: "A", 34: "B", 35: "A", 36: "B", 37: "D", 38: "A", 39: "C", 40: "B",
  41: "C", 42: "D", 43: "B", 44: "A", 45: "B", 46: "C", 47: "B", 48: "C", 49: "D", 50: "C",
  51: "D", 52: "B", 53: "A", 54: "B", 55: "D", 56: "B", 57: "A", 58: "D", 59: "B", 60: "B",
  61: "A", 62: "C", 63: "D", 64: "B", 65: "A", 66: "C", 67: "D", 68: "A", 69: "C", 70: "D",
  // Part 4 — Talks
  71: "A", 72: "D", 73: "B", 74: "B", 75: "C", 76: "A", 77: "C", 78: "A", 79: "B", 80: "A",
  81: "B", 82: "D", 83: "A", 84: "C", 85: "D", 86: "D", 87: "A", 88: "B", 89: "A", 90: "B",
  91: "D", 92: "B", 93: "D", 94: "B", 95: "C", 96: "A", 97: "D", 98: "A", 99: "C", 100: "B",
  // Part 5 — Incomplete Sentences
  101: "A", 102: "C", 103: "A", 104: "D", 105: "A", 106: "D", 107: "D", 108: "B", 109: "D", 110: "B",
  111: "C", 112: "D", 113: "C", 114: "A", 115: "B", 116: "A", 117: "C", 118: "A", 119: "B", 120: "A",
  121: "C", 122: "C", 123: "B", 124: "B", 125: "D", 126: "B", 127: "B", 128: "B", 129: "C", 130: "D",
  // Part 6 — Text Completion
  131: "A", 132: "C", 133: "A", 134: "B", 135: "C", 136: "C", 137: "B", 138: "C", 139: "D", 140: "A",
  141: "A", 142: "C", 143: "A", 144: "D", 145: "D", 146: "B",
  // Part 7 — Reading Comprehension
  147: "A", 148: "C", 149: "C", 150: "A",
  151: "B", 152: "C", 153: "A", 154: "B", 155: "D", 156: "A", 157: "D", 158: "C", 159: "D", 160: "D",
  161: "C", 162: "A", 163: "B", 164: "C", 165: "D", 166: "C", 167: "B", 168: "A", 169: "D", 170: "C",
  171: "B", 172: "A", 173: "C", 174: "B", 175: "D", 176: "B", 177: "D", 178: "B", 179: "A", 180: "D",
  181: "B", 182: "D", 183: "A", 184: "C", 185: "B", 186: "D", 187: "A", 188: "C", 189: "B", 190: "B",
  191: "B", 192: "C", 193: "C", 194: "B", 195: "A", 196: "C", 197: "D", 198: "B", 199: "A", 200: "D",
};
