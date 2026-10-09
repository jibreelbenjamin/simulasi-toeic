// One shared <audio> element for the whole exam. Safari only lets a page play sound from an
// element that was first started inside a user gesture, so the element is "unlocked" once on
// a click and then reused for every clip.

let element: HTMLAudioElement | null = null;

export function getAudio(): HTMLAudioElement {
  if (!element) {
    element = new Audio();
    element.preload = "auto";
  }
  return element;
}

// 0.05 s of silence (16-bit mono PCM WAV), used to unlock playback inside a click handler.
const SILENT_WAV = (() => {
  const samples = 2205;
  const bytes = new Uint8Array(44 + samples * 2);
  const view = new DataView(bytes.buffer);
  const write = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 44100, true);
  view.setUint32(28, 88200, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples * 2, true);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return typeof btoa === "function" ? `data:audio/wav;base64,${btoa(bin)}` : "";
})();

/** Call synchronously inside a click handler before any programmatic playback. */
export function unlockAudio() {
  const a = getAudio();
  if (a.src && !a.paused) return;
  a.src = SILENT_WAV;
  a.play().catch(() => {});
}

export function stopAudio() {
  const a = getAudio();
  a.onended = null;
  a.onerror = null;
  a.pause();
}

const warmed = new Set<string>();
/** Fetch upcoming clips into the HTTP cache so the next segment starts without a gap. */
export function warmAudio(srcs: string[]) {
  for (const src of srcs) {
    if (warmed.has(src)) continue;
    warmed.add(src);
    fetch(src).catch(() => warmed.delete(src));
  }
}

export const assetUrl = (rel: string) => `/assets/${rel}`;
