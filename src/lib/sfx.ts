// System sound for the CBT pop-ups (Windows 11 error sound), played through Web Audio so it
// starts without delay and does not interrupt the narration's <audio> element.

const SRC = "/cbt/windows-error.mp3";

let ctx: AudioContext | null = null;
let sound: Promise<AudioBuffer | null> | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

function load(ac: AudioContext) {
  sound ??= fetch(SRC)
    .then((r) => r.arrayBuffer())
    .then((data) => ac.decodeAudioData(data))
    .catch(() => {
      sound = null;
      return null;
    });
  return sound;
}

// Safari only starts an AudioContext inside a user gesture: create it (and fetch the sound)
// on the first one, before any pop-up needs it.
if (typeof window !== "undefined") {
  const prime = () => {
    const ac = context();
    if (ac) void load(ac);
  };
  window.addEventListener("pointerdown", prime, { once: true, capture: true });
  window.addEventListener("keydown", prime, { once: true, capture: true });
}

export function playSystemSound() {
  const ac = context();
  if (!ac) {
    new Audio(SRC).play().catch(() => {});
    return;
  }
  void load(ac).then((buffer) => {
    if (!buffer) return;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.connect(ac.destination);
    src.start();
  });
}
