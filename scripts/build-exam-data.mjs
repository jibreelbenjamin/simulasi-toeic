#!/usr/bin/env node
// Converts the extracted TOEIC CBT data (data_soal.json + gambar/ + audio/ + audio_pool/)
// into src/data/exam.json and copies every referenced asset into public/assets.
//
// Usage: node scripts/build-exam-data.mjs <path/to/TOEIC_200_Soal_HTML_dan_Semua_Aset_Offline>
//
// The source was extracted from a Visual FoxPro CBT and contains encoding artefacts
// (missing apostrophes, swapped quotes, duplicated lines) and, for Part 6, stem text that
// belongs to another test form. The fixes below are applied on top of the raw data; the
// passage images remain the authority for Part 6. Part 7 passage text lives in
// src/data/passages.ts because it needs hand-made layout (line breaks, tables, columns).

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const srcDir = process.argv[2];
if (!srcDir) {
  console.error("Usage: node scripts/build-exam-data.mjs <source-dir>");
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, "..");
const outJson = path.join(root, "src/data/exam.json");
const assetsDir = path.join(root, "public/assets");
const raw = JSON.parse(fs.readFileSync(path.join(srcDir, "data_soal.json"), "utf8"));

// ---------------------------------------------------------------------------
// Directions / notice screens (cleaned from the RTF text of the intro records)
// ---------------------------------------------------------------------------
const DIRECTIONS = {
  "001": {
    kind: "notice",
    blocks: [
      ["h1", "Confidentiality Agreement"],
      ["p", "The contents of this test are confidential and the property of ETS. Unauthorized disclosure or reproduction in part or in whole of this test is prohibited. Violators of this policy will be banned from future testing and any scores earned will be cancelled. Violator will also be prosecuted to the fullest extent of applicable laws."],
      ["p", "I understand that by clicking on the “Continue” button below, I will be given access to this confidential material only for the purpose of taking the test. I agree that I will not disclose to any person or entity, reproduce or otherwise use, the test questions, instructions, or other material revealed to me in the course of taking the test."],
    ],
  },
  "002": {
    kind: "directions",
    blocks: [
      ["h1", "Test of English for International Communication"],
      ["h2", "General Directions"],
      ["p", "This test is designed to measure your English language ability. The test is divided into two sections: Listening and Reading."],
      ["p", "You must mark all of your answers in the answer spaces provided. For each question, you should select the best answer from the answer choices given. Then, fill in the space that corresponds to the letter of the answer that you have selected. If you decide to change an answer, click on the new answer."],
      ["small", "Read the directions on the back cover. Do not break the seal until you are told to do so. This test book and the answer sheet must be handed in separately as instructed at the end of the test."],
      ["small", "Copyright © 2026 by Educational Testing Service. All rights reserved. ETS, the ETS logo, and TOEIC are registered trademarks of Educational Testing Service."],
    ],
  },
  "003": {
    kind: "directions",
    blocks: [
      ["h1", "Listening Test"],
      ["p", "In the Listening test, you will be asked to demonstrate how well you understand spoken English. The entire Listening test will last approximately 45 minutes. There are four parts, and directions are given for each part."],
      ["h2", "Part 1"],
      ["p", "Directions: For each question in this part, you will hear four statements about a picture on the screen. When you hear the statements, you must select the one statement that best describes what you see in the picture. Then click on the letter (A), (B), (C) or (D) in the answer space provided. The statements will not appear on the screen and will be spoken only one time. Look at the example item on the screen."],
      ["p", "Now listen to the four statements."],
      ["caption", "Example"],
      ["p", "Statement (C), “They’re sitting at a table,” is the best description of the picture, so you should select answer (C) and mark it in the answer space provided."],
    ],
  },
  "010": {
    kind: "directions",
    blocks: [
      ["h1", "Part 2"],
      ["p", "Directions: You will hear a question or statement and three responses spoken in English. They will not appear on your screen and will be spoken only one time. Select the best response to the question or statement and click on the letter (A), (B), or (C) in the answer space provided."],
    ],
  },
  "036": {
    kind: "directions",
    blocks: [
      ["h1", "Part 3"],
      ["p", "Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and click on the letter (A), (B), (C), or (D) in the answer space provided. The conversations will not appear on the screen and will be spoken only one time."],
    ],
  },
  "050": {
    kind: "directions",
    blocks: [
      ["h1", "Part 4"],
      ["p", "Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and click on the letter (A), (B), (C), or (D) in the answer space provided. The talks will not appear on the screen and will be spoken only one time."],
    ],
  },
  "061": {
    kind: "directions",
    blocks: [["h1", "This is the end of the Listening test."]],
  },
  "062": {
    kind: "directions",
    blocks: [
      ["h1", "Reading Test"],
      ["p", "In the Reading test, you will read a variety of texts and answer several different types of reading comprehension questions. The entire Reading test will last 75 minutes. There are three parts, and directions are given for each part. You are encouraged to answer as many questions as possible within the time allowed."],
      ["h2", "Part 5"],
      ["p", "Directions: A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence. Then click on the letter (A), (B), (C), or (D) in the answer space provided."],
    ],
  },
  "093": {
    kind: "directions",
    blocks: [
      ["h1", "Part 6"],
      ["p", "Directions: Read the texts that follow. A word, phrase, or sentence is missing in parts of each text. Four answer choices are given below each of the sentences. Select the best answer to complete the text. Then click on the letter (A), (B), (C), or (D) in the answer space provided."],
    ],
  },
  "098": {
    kind: "directions",
    blocks: [
      ["h1", "Part 7"],
      ["p", "Directions: In this part you will read a selection of texts, such as magazine and newspaper articles, e-mails, and instant messages. Each text or set of texts is followed by several questions. Select the best answer for each question and click on the letter (A), (B), (C), or (D) in the answer space provided."],
    ],
  },
  "114": {
    kind: "end",
    blocks: [
      ["h1", "Stop! This is the end of the test."],
      ["p", "If you finish before time is called, you may go back to Part 5, 6, and 7 and check your work."],
    ],
  },
  "115": {
    kind: "end",
    blocks: [
      ["h1", "End of Test"],
      ["p", "Your test session is now complete. Click on Continue to go on."],
    ],
  },
};

// ---------------------------------------------------------------------------
// Question-level corrections (keyed by question number)
// ---------------------------------------------------------------------------
const Q_FIX = {
  33: { prompt: "What is the man’s concern about an item?" },
  39: { prompt: "What problem does the woman report?" },
  43: { prompt: "What does the woman mean when she says, “Not with the traffic in our city”?" },
  51: { prompt: "What does the woman mean when she says, “I could have eaten more”?" },
  63: { prompt: "What does the woman mean when she says, “Well, it doesn’t look good”?" },
  76: { prompt: "What does the speaker imply when he says, “I won’t be here much longer”?" },
  78: { options: { 2: "Publish a cookbook" } },
  85: { prompt: "What does the speaker imply when he says, “Why don’t we see how things are going at the end of the month”?" },
  93: { options: { 1: "President’s speech" } },
  101: { prompt: "Birch Diner’s blueberry pie is ------- more delicious than its famous apple pie." },
  104: { prompt: "------- the mix-up with Mr. Ito’s room, please compensate him for one night’s stay." },
  108: { prompt: "The ------- version of Peakman Corporation’s employee guidelines will be available next week." },
  110: { prompt: "Xespial Tours ------- its refund policy on the “Frequently Asked Questions” page of its Web site." },
  112: { prompt: "The hospital’s board of trustees consists of ------- physicians and community leaders." },
  115: { prompt: "Ms. Liu reported that the recent ------- with JBW Metal Corporation’s aluminum suppliers progressed smoothly." },
  121: { prompt: "Almost 3,000 people attended yesterday’s folk festival, ------- the heavy rains that soaked the area." },
  125: { prompt: "Gara Taxi Service’s CEO has a unique ------- on the company because he started his career there as a driver." },
  127: { prompt: "Ms. Spiegel, the director of operations, ------- the company’s guidelines for recruitment at tomorrow’s meeting." },
  146: { options: { 2: "Membership in the IAA must be renewed every year." } },
  151: { options: { 2: "He was not sure about Samuelsons’ location." } },
  154: { prompt: "In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n“This means we will not be able to include the detergent with your regular Wednesday delivery.”" },
  160: { options: { 2: "By calling the resort’s front desk" } },
  163: { prompt: "At 9:16 A.M., what does Ms. Rosen most likely mean when she writes, “We should’ve done more”?" },
  167: { prompt: "In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n“This would involve handing out literature and enrolling people in the nutrition workshops that your department offers.”" },
  168: { prompt: "At 3:36 P.M., what does Ms. Esosa mean when she writes, “That’s a lot to ask”?" },
  174: { prompt: "The word “critical” in paragraph 3, line 3, is closest in meaning to" },
  176: { options: { 2: "To answer a question about a hotel’s amenities" } },
  178: { options: { 0: "That Dr. Everett has organized the conference", 2: "That Dr. Everett has paid for all the rooms", 3: "That Dr. Everett will depart before the conference finishes" } },
  180: { prompt: "In the second e-mail, the word “matter” in paragraph 3, line 1, is closest in meaning to" },
  181: { options: { 3: "To explain a change in the company’s travel policy" } },
  182: { prompt: "In the memo, the word “sensitive” in paragraph 2, line 3, is closest in meaning to" },
  183: { prompt: "What is a stated benefit of Docu-Find?" },
  187: { prompt: "In the advertisement, the word “covering” in paragraph 1, line 9, is closest in meaning to" },
  190: { prompt: "How will the e-mail attachment support Ms. Jacobi’s article?", options: { 1: "By validating residents’ concerns" } },
  193: { prompt: "In the second e-mail, the word “line” in paragraph 1, line 3, is closest in meaning to" },
  195: { options: { 2: "It primarily sells men’s clothing." } },
};

const PART_SECTION = (part) => (part <= 4 ? "listening" : "reading");

const clean = (s) =>
  (s ?? "")
    .replace(/\r/g, "")
    .replace(/[ \t]*\n[ \t]*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

// ---------------------------------------------------------------------------
// Assets
// ---------------------------------------------------------------------------
const usedAssets = new Set();
const asset = (rel) => {
  if (!rel) return undefined;
  const file = path.join(srcDir, rel);
  if (!fs.existsSync(file)) throw new Error(`Missing asset ${rel}`);
  usedAssets.add(rel);
  return publicPath(rel);
};

// Photographs (Part 1 and the test-book cover) are stored as large PNGs; they ship as JPEG.
const PHOTOS = new Set(["002", "004", "005", "006", "007", "008", "009"]);
const isPhoto = (rel) => rel.startsWith("gambar/") && PHOTOS.has(path.basename(rel, path.extname(rel)));
const publicPath = (rel) => {
  const p = rel.replace(/^gambar\//, "img/");
  return isPhoto(rel) ? p.replace(/\.png$/, ".jpg") : p;
};

const imageMeta = async (rel) => {
  if (!rel) return undefined;
  const meta = await sharp(path.join(srcDir, rel)).metadata();
  return { src: asset(rel), width: meta.width, height: meta.height };
};

// The CBT assembled the listening narration from a pool of short clips. They were
// identified by transcribing the whole pool:
//   pool_2_NNN  "Number N."
//   pool_3_00N  "A" / "B" / "C" / "D"
//   pool_5_NNN  "...refer to the following conversation / talk / broadcast ..."
//   pool_6_00N  "Number N. Look at the picture marked number N on your screen." (Part 1)
//   pool_8_0NN  "Questions 32 through 34" (Part 3 sets)
//   pool_9_0NN  "Questions 71 through 73" (Part 4 sets)
const pad = (n) => String(n).padStart(3, "0");
const POOL = {
  number: (n) => `audio_pool/pool_2_${pad(n)}.mp3`,
  picture: (n) => `audio_pool/pool_6_${pad(n)}.mp3`,
  letter: (i) => `audio_pool/pool_3_${pad(i + 1)}.mp3`,
  setRange: (part, i) => `audio_pool/${part === 3 ? "pool_8" : "pool_9"}_${pad(i + 1)}.mp3`,
  refer: (n) => `audio_pool/pool_5_${pad(n)}.mp3`,
};

// "...refer to the following ___." chosen per set from the conversation/talk content.
// 023-027 are clips the test centre recorded specifically for this form's graphic sets.
const REFER_CLIP = {
  "037": 2, "038": 9, "039": 2, "040": 2, "041": 2, "042": 2, "043": 2, // 9 = with three speakers
  "044": 2, "045": 2, "046": 2, "047": 2, "048": 23, "049": 19, // 23 = and chart, 19 = and list
  "051": 1, // announcement
  "052": 8, // telephone message
  "053": 14, // introduction
  "054": 24, // broadcast
  "055": 8, // telephone message
  "056": 13, // excerpt from a meeting
  "057": 13, // excerpt from a meeting
  "058": 27, // excerpt from a meeting and event schedule
  "059": 25, // talk and graph
  "060": 26, // excerpt from a meeting and map
};

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
const steps = [];
const questions = [];

for (const rec of raw) {
  const part = rec.part;
  const id = rec.id;
  const image = await imageMeta(rec.img);
  const mainAudio = rec.audio[0] ? asset(rec.audio[0].file) : undefined;

  if (rec.intro) {
    const d = DIRECTIONS[id];
    if (!d) throw new Error(`No directions text for intro record ${id}`);
    steps.push({
      id,
      kind: d.kind,
      section: id === "001" || id === "002" ? "intro" : PART_SECTION(part),
      part: id === "001" || id === "002" ? 0 : part,
      blocks: d.blocks.map(([type, text]) => ({ type, text })),
      ...(image && { image }),
      ...(mainAudio && { audio: mainAudio }),
    });
    continue;
  }

  const numbers = [];
  for (const q of rec.questions) {
    const n = q.no;
    if (!n) continue;
    const fix = Q_FIX[n] ?? {};
    const choiceCount = part === 2 ? 3 : 4;
    let prompt = fix.prompt ?? clean(q.prompt);
    if (part === 1 || part === 2 || part === 6) prompt = "";
    const options = q.options.slice(0, choiceCount).map((o, i) => fix.options?.[i] ?? clean(o));
    const optionAudio =
      part === 1 || part === 2 ? rec.optionaudio.slice(0, choiceCount).map((o) => asset(o.file)) : undefined;

    const numberAudio =
      part === 1 ? asset(POOL.picture(n)) : part <= 4 ? asset(POOL.number(n)) : undefined;

    questions.push({
      number: n,
      part,
      stepId: id,
      prompt,
      options,
      ...(optionAudio && { optionAudio }),
      ...(q.audio && { audio: asset(q.audio) }),
      ...(numberAudio && { numberAudio }),
    });
    numbers.push(n);
  }

  steps.push({
    id,
    kind: "group",
    section: PART_SECTION(part),
    part,
    questions: numbers,
    ...(image && { image }),
    ...(mainAudio && { audio: mainAudio }),
  });
}

questions.sort((a, b) => a.number - b.number);
if (questions.length !== 200 || questions.some((q, i) => q.number !== i + 1)) {
  throw new Error(`Expected questions 1..200, got ${questions.length}`);
}

// Set introductions: "Questions 32 through 34" + "refer to the following conversation."
for (const part of [3, 4]) {
  steps
    .filter((s) => s.kind === "group" && s.part === part)
    .forEach((s, i) => {
      if (!REFER_CLIP[s.id]) throw new Error(`No "refer to" clip for set ${s.id}`);
      s.introAudio = [asset(POOL.setRange(part, i)), asset(POOL.refer(REFER_CLIP[s.id]))];
    });
}

// Spoken option letters for Parts 1-2.
const letterAudio = [0, 1, 2, 3].map((i) => asset(POOL.letter(i)));

// Copy assets and measure audio durations (used for the listening progress bar).
fs.rmSync(assetsDir, { recursive: true, force: true });
const durations = {};
for (const rel of [...usedAssets].sort()) {
  const dest = path.join(assetsDir, publicPath(rel));
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (isPhoto(rel) && rel.endsWith(".png")) {
    await sharp(path.join(srcDir, rel)).jpeg({ quality: 84, mozjpeg: true }).toFile(dest);
  } else {
    fs.copyFileSync(path.join(srcDir, rel), dest);
  }
  if (rel.endsWith(".mp3")) durations[rel] = Math.round(mp3Duration(fs.readFileSync(dest)) * 100) / 100;
}

fs.mkdirSync(path.dirname(outJson), { recursive: true });
fs.writeFileSync(outJson, JSON.stringify({ steps, questions, letterAudio, durations }, null, 1) + "\n");
console.log(`steps=${steps.length} questions=${questions.length} assets=${usedAssets.size}`);

// Sum of MPEG audio frame lengths (works for CBR and VBR files).
function mp3Duration(buf) {
  const BITRATES = {
    1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0],
    2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0],
  };
  const RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  let i = 0;
  if (buf.toString("latin1", 0, 3) === "ID3") {
    const size = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9];
    i = 10 + size + (buf[5] & 0x10 ? 10 : 0);
  }
  let seconds = 0;
  while (i + 4 <= buf.length) {
    if (buf[i] !== 0xff || (buf[i + 1] & 0xe0) !== 0xe0) {
      i++;
      continue;
    }
    const version = (buf[i + 1] >> 3) & 3; // 3 = MPEG1, 2 = MPEG2, 0 = MPEG2.5
    const layer = (buf[i + 1] >> 1) & 3; // 1 = Layer III
    const bitrateIdx = buf[i + 2] >> 4;
    const rateIdx = (buf[i + 2] >> 2) & 3;
    const padding = (buf[i + 2] >> 1) & 1;
    if (version === 1 || layer !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || rateIdx === 3) {
      i++;
      continue;
    }
    const bitrate = BITRATES[version === 3 ? 1 : 2][bitrateIdx] * 1000;
    const rate = RATES[version][rateIdx];
    const samples = version === 3 ? 1152 : 576;
    const length = Math.floor(((samples / 8) * bitrate) / rate) + padding;
    if (length < 4) {
      i++;
      continue;
    }
    seconds += samples / rate;
    i += length;
  }
  return seconds;
}
