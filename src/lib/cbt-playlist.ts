import type { Segment } from "@/hooks/useAudioSequence";
import { CBT } from "./cbt";
import { EXAM, STEPS, duration, stepIndexById } from "./exam";
import { displayQuestion, type Form } from "./form";

// Narration of one screen as the CBT plays it (MSTSUARA / DETSUARA): sound clips with the
// pause ("jedah", seconds) listed after each one. Question numbers and the "Questions 32
// through 34" announcement follow the delivery order; option clips follow the option order.

const pad = (n: number) => String(n).padStart(3, "0");
const clip = (src: string): Segment => ({ kind: "audio", src, duration: duration(src) });
const wait = (s: number): Segment => ({ kind: "pause", ms: s * 1000 });

export function cbtPlaylist(form: Form, screenId: string): Segment[] {
  const meta = CBT.screens[screenId];
  const step = STEPS[stepIndexById.get(screenId) ?? 0];
  const segs: Segment[] = [];
  if (meta.part > 4 && meta.form !== "E") return segs;

  if (meta.form !== "Q") {
    if (step.audio) segs.push(clip(step.audio));
    if (step.audio && meta.delay) segs.push(wait(meta.delay));
    return segs;
  }

  const nums = form.screenQuestions[screenId] ?? [];
  if (meta.part === 1 || meta.part === 2) {
    const q = displayQuestion(form, nums[0]);
    const orig = form.questions[nums[0]].orig;
    segs.push(clip(meta.part === 1 ? `audio_pool/pool_6_${pad(q.number)}.mp3` : `audio_pool/pool_2_${pad(q.number)}.mp3`));
    if (meta.part === 2 && step.audio) segs.push(clip(step.audio));
    q.optionAudio?.forEach((src, i) => {
      segs.push(clip(EXAM.letterAudio[i]));
      segs.push(clip(src));
    });
    segs.push(wait(CBT.pauseAfter[String(orig)] ?? 5));
    return segs;
  }

  // Parts 3 and 4: "Questions 32 through 34" / "refer to the following ..." / conversation
  const k = form.setIndex[screenId];
  segs.push(clip(`audio_pool/${meta.part === 3 ? "pool_8" : "pool_9"}_${pad(k)}.mp3`));
  if (step.introAudio?.[1]) segs.push(clip(step.introAudio[1]), wait(1));
  if (step.audio) segs.push(clip(step.audio), wait(1));
  for (const d of nums) {
    const q = displayQuestion(form, d);
    segs.push(clip(`audio_pool/pool_2_${pad(d)}.mp3`), wait(1));
    if (q.audio) segs.push(clip(q.audio));
    segs.push(wait(CBT.pauseAfter[String(form.questions[d].orig)] ?? 8));
  }
  return segs;
}
