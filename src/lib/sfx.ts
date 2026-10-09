// Windows-like system sounds for the CBT pop-ups, synthesised with Web Audio (soft mallet
// chimes), so no sound files are needed.

export type SystemSound = "background" | "exclamation" | "ding";

interface Note {
  /** Frequency in Hz. */
  f: number;
  /** Start offset in seconds. */
  at: number;
  /** Decay time in seconds. */
  dur: number;
  gain: number;
}

const SOUNDS: Record<SystemSound, Note[]> = {
  // Information / question message box: two quick rising notes.
  background: [
    { f: 1318.5, at: 0, dur: 0.42, gain: 0.5 },
    { f: 1760, at: 0.07, dur: 0.65, gain: 0.42 },
  ],
  // Warning message box: a falling "ding-dong".
  exclamation: [
    { f: 1046.5, at: 0, dur: 0.5, gain: 0.55 },
    { f: 784, at: 0.12, dur: 0.85, gain: 0.5 },
  ],
  // Clicking outside a modal window.
  ding: [{ f: 880, at: 0, dur: 0.38, gain: 0.45 }],
};

// Mallet-like timbre: [frequency multiple, amplitude]; higher partials die away faster.
const PARTIALS: [number, number][] = [
  [1, 1],
  [2, 0.16],
  [3.01, 0.05],
];

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

// Safari only starts an AudioContext inside a user gesture: create it on the first one.
if (typeof window !== "undefined") {
  const prime = () => context();
  window.addEventListener("pointerdown", prime, { once: true, capture: true });
  window.addEventListener("keydown", prime, { once: true, capture: true });
}

function strike(ac: AudioContext, out: AudioNode, { f, at, dur, gain }: Note) {
  const t = ac.currentTime + 0.01 + at;
  for (const [mult, amp] of PARTIALS) {
    const decay = dur / mult;
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain * amp, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    const osc = ac.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f * mult;
    osc.connect(env).connect(out);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }
}

export function playSystemSound(kind: SystemSound) {
  const ac = context();
  if (!ac) return;
  const out = ac.createGain();
  out.gain.value = 0.22;
  const tone = ac.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 5200;
  out.connect(tone).connect(ac.destination);
  for (const note of SOUNDS[kind]) strike(ac, out, note);
}
