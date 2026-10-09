"use client";

import { Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import type { SequenceState } from "@/hooks/useAudioSequence";

const fmt = (s: number) => {
  const t = Math.max(0, Math.round(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/**
 * Narration progress. In simulation mode it is read-only; in practice mode it also
 * offers play/pause/replay controls.
 */
export function AudioStatus({
  state,
  controls,
  onPlay,
  onPause,
  onRestart,
  onUnblock,
}: {
  state: SequenceState;
  controls: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onRestart?: () => void;
  onUnblock?: () => void;
}) {
  const pct = state.total ? Math.min(100, (state.elapsed / state.total) * 100) : 0;
  const seg = state.segment;
  const label =
    state.status === "blocked"
      ? "Browser menahan audio. Klik tombol untuk melanjutkan."
      : state.status === "ended"
        ? "Audio selesai"
        : state.status === "paused"
          ? "Dijeda"
          : state.status === "idle"
            ? "Siap diputar"
            : (seg?.cue ?? "Audio diputar");

  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2.5">
      {controls ? (
        <div className="flex items-center gap-1">
          {state.status === "playing" ? (
            <button type="button" onClick={onPause} className="rounded-md p-2 text-ink hover:bg-surface-2" title="Jeda">
              <Pause className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={state.status === "ended" || state.status === "idle" ? onRestart : onPlay}
              className="rounded-md bg-brand p-2 text-brand-ink hover:opacity-90"
              title="Putar"
            >
              <Play className="h-4 w-4" />
            </button>
          )}
          <button type="button" onClick={onRestart} className="rounded-md p-2 text-ink hover:bg-surface-2" title="Ulangi dari awal">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <Volume2 className={`h-5 w-5 shrink-0 ${state.status === "playing" ? "pulse-dot text-accent" : "text-muted"}`} />
      )}

      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-ink">{label}</span>
          <span className="shrink-0 tabular-nums text-muted">
            {fmt(state.elapsed)} / {fmt(state.total)}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-line">
          <div
            className={`h-full rounded-full transition-[width] duration-200 ${seg?.kind === "pause" && seg.answerTime ? "bg-warn" : "bg-accent"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {state.status === "blocked" && (
        <button
          type="button"
          onClick={onUnblock}
          className="shrink-0 rounded-md bg-brand px-3 py-1.5 text-sm font-medium text-brand-ink"
        >
          Lanjutkan audio
        </button>
      )}
    </div>
  );
}
