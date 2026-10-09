"use client";

import { useEffect, useState } from "react";
import { assetUrl, getAudio, stopAudio, warmAudio } from "@/lib/audio";

export type Segment =
  | { kind: "audio"; src: string; duration: number; cue?: string }
  | { kind: "pause"; ms: number; cue?: string; answerTime?: boolean };

export type SequenceStatus = "idle" | "playing" | "paused" | "blocked" | "ended";

export interface SequenceState {
  status: SequenceStatus;
  index: number;
  /** Seconds played so far and estimated total length of the sequence. */
  elapsed: number;
  total: number;
  segment: Segment | null;
}

const segSeconds = (s: Segment) => (s.kind === "audio" ? s.duration : s.ms / 1000);

/**
 * Plays a list of audio clips and silent pauses back to back on the shared audio element.
 * Lives outside React so timers and media events never see stale state.
 */
class SequencePlayer {
  segments: Segment[] = [];
  status: SequenceStatus = "idle";
  index = 0;

  private listener: () => void = () => {};
  private endHandler: () => void = () => {};

  private run = 0;
  private timer: number | null = null;
  // Pause segments: when the current wait started and how much of it was left.
  private wait: { started: number; remaining: number } | null = null;

  subscribe(fn: () => void) {
    this.listener = fn;
    return () => {
      if (this.listener === fn) this.listener = () => {};
    };
  }

  setEndHandler(fn: () => void) {
    this.endHandler = fn;
  }

  load(segments: Segment[]) {
    this.halt();
    this.segments = segments;
    this.index = 0;
    this.wait = null;
    this.set("idle");
  }

  start() {
    this.run += 1;
    this.play(0, this.run, 0);
  }

  pause() {
    const seg = this.segments[this.index];
    if (!seg || this.status !== "playing") return;
    if (seg.kind === "pause" && this.wait) {
      const w = this.wait;
      this.wait = { started: 0, remaining: Math.max(0, w.remaining - (performance.now() - w.started)) };
    }
    this.halt();
    this.set("paused");
  }

  /** Continue after pause() or a blocked autoplay. Call from a click handler for Safari. */
  resume() {
    const seg = this.segments[this.index];
    this.run += 1;
    if (!seg) return this.play(0, this.run, 0);
    const at = seg.kind === "pause" ? (this.wait?.remaining ?? seg.ms) : getAudio().currentTime;
    this.play(this.index, this.run, at);
  }

  stop() {
    this.halt();
    this.set("idle");
  }

  /** Seconds elapsed inside the current segment. */
  offset(): number {
    const seg = this.segments[this.index];
    if (!seg) return 0;
    if (seg.kind === "audio") return this.status === "idle" ? 0 : getAudio().currentTime || 0;
    if (!this.wait) return 0;
    const left = this.status === "playing" ? this.wait.remaining - (performance.now() - this.wait.started) : this.wait.remaining;
    return seg.ms / 1000 - Math.max(0, left) / 1000;
  }

  private halt() {
    this.run += 1;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    stopAudio();
  }

  private set(status: SequenceStatus) {
    this.status = status;
    this.listener();
  }

  private play(i: number, run: number, resumeAt: number) {
    if (run !== this.run) return;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;

    if (i >= this.segments.length) {
      this.index = this.segments.length;
      this.set("ended");
      this.endHandler();
      return;
    }

    this.index = i;
    const seg = this.segments[i];
    warmAudio(this.segments.slice(i + 1, i + 4).flatMap((s) => (s.kind === "audio" ? [assetUrl(s.src)] : [])));

    if (seg.kind === "pause") {
      // resumeAt is the remaining wait in ms for pause segments
      const remaining = resumeAt > 0 ? resumeAt : seg.ms;
      this.wait = { started: performance.now(), remaining };
      this.timer = window.setTimeout(() => this.play(i + 1, run, 0), remaining);
      this.set("playing");
      return;
    }

    // resumeAt is the playback position in seconds for audio segments
    this.wait = null;
    const a = getAudio();
    a.onended = () => this.play(i + 1, run, 0);
    a.onerror = () => {
      if (run !== this.run) return;
      console.warn("Audio gagal dimuat:", seg.src);
      if (this.timer !== null) window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.play(i + 1, run, 0), 400);
    };
    const url = assetUrl(seg.src);
    if (!a.src.endsWith(url)) a.src = url;
    a.currentTime = resumeAt;
    this.set("playing");
    a.play().catch((err: DOMException) => {
      if (run === this.run && err.name === "NotAllowedError") this.set("blocked");
    });
  }
}

/**
 * React binding for SequencePlayer. Changing `sequenceKey` reloads the segments and,
 * with `autoplay`, starts them from the beginning.
 */
export function useAudioSequence({
  segments,
  sequenceKey,
  autoplay,
  volume,
  onEnded,
}: {
  segments: Segment[];
  sequenceKey: string;
  autoplay: boolean;
  volume: number;
  onEnded?: () => void;
}) {
  const [player] = useState(() => new SequencePlayer());
  const [snap, setSnap] = useState({ status: "idle" as SequenceStatus, index: 0, offset: 0 });

  useEffect(
    () => player.subscribe(() => setSnap({ status: player.status, index: player.index, offset: player.offset() })),
    [player],
  );

  useEffect(() => {
    player.setEndHandler(() => onEnded?.());
  }, [player, onEnded]);

  useEffect(() => {
    player.load(segments);
    if (autoplay && segments.length) player.start();
    return () => player.stop();
  }, [player, segments, sequenceKey, autoplay]);

  useEffect(() => {
    getAudio().volume = volume;
  }, [volume]);

  // Progress ticker
  useEffect(() => {
    if (snap.status !== "playing") return;
    const id = window.setInterval(
      () => setSnap({ status: player.status, index: player.index, offset: player.offset() }),
      250,
    );
    return () => window.clearInterval(id);
  }, [player, snap.status]);

  const total = segments.reduce((a, s) => a + segSeconds(s), 0);
  const before = segments.slice(0, snap.index).reduce((a, s) => a + segSeconds(s), 0);
  const current = segments[snap.index];
  const elapsed =
    snap.status === "ended" ? total : Math.min(total, before + (current ? Math.min(snap.offset, segSeconds(current)) : 0));

  const state: SequenceState = { status: snap.status, index: snap.index, elapsed, total, segment: current ?? null };
  return {
    state,
    start: () => player.start(),
    pause: () => player.pause(),
    resume: () => player.resume(),
    stop: () => player.stop(),
  };
}
