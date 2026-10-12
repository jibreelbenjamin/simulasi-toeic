"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Eye, Flag, LayoutGrid, LogOut, Timer, Volume2 } from "lucide-react";
import type { Letter, Mode, Step } from "@/lib/exam-types";
import { LISTENING_END, READING_END, READING_MINUTES, STEPS, stepLabel } from "@/lib/exam";
import { ORIGINAL_VIEW, shuffleLabel, shuffledView } from "@/lib/exam-view";
import { practiceForm, shuffled } from "@/lib/form";
import { buildPlaylist } from "@/lib/playlist";
import { stopAudio, unlockAudio } from "@/lib/audio";
import { useAudioSequence } from "@/hooks/useAudioSequence";
import {
  addHistory,
  clearSession,
  loadSession,
  newId,
  saveSession,
  type HistoryRecord,
  type Session,
} from "@/lib/session";
import { AudioStatus } from "./AudioStatus";
import { ConfirmDialog } from "./ConfirmDialog";
import { Navigator } from "./Navigator";
import { ResultScreen } from "./ResultScreen";
import { Flashcards } from "./Flashcards";
import { SetupScreen, type StartOptions } from "./SetupScreen";
import { StepScreen } from "./StepScreen";

type Phase = "setup" | "exam" | "result" | "flash";

/** Step lookup for section checks (the same in every delivery order). */
const stepOf = (id: string): Step => ORIGINAL_VIEW.step(id);

/** Every screen from the confidentiality notice to "Stop! This is the end of the test." */
const simulationStepIds = () => STEPS.slice(0, READING_END + 1).map((s) => s.id);

/** Directions and question screens of the chosen parts. */
const practiceStepIds = (parts: number[]) =>
  STEPS.filter(
    (s, i) => (s.kind === "group" || s.kind === "directions") && parts.includes(s.part) && i !== LISTENING_END,
  ).map((s) => s.id);

const fmtClock = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(s).padStart(2, "0")}`;
};

export default function ExamApp({ mode }: { mode: Mode }) {
  const router = useRouter();
  const simulasi = mode === "simulasi";
  const [phase, setPhase] = useState<Phase>("setup");
  const [saved, setSaved] = useState<Session | null>(() => loadSession(mode));
  const [session, setSession] = useState<Session | null>(null);
  const [record, setRecord] = useState<HistoryRecord | null>(null);
  const [volume, setVolume] = useState(0.9);
  const [navOpen, setNavOpen] = useState(false);
  const [confirm, setConfirm] = useState<null | "finish" | "exit">(null);
  const [now, setNow] = useState(() => Date.now());
  const [deck, setDeck] = useState<number[]>([]);

  // ---- persistence -------------------------------------------------------
  useEffect(() => {
    if (phase === "exam" && session) saveSession(session);
  }, [phase, session]);

  // ---- derived -------------------------------------------------------------
  const sv = session?.form?.screenVariant;
  const ov = session?.form?.optionVariant;
  const view = sv && ov ? shuffledView(sv, ov) : ORIGINAL_VIEW;
  const step = session ? view.step(session.stepIds[session.pos]) : null;
  const readingStartPos = session ? session.stepIds.findIndex((id) => stepOf(id).section === "reading") : -1;
  const inReading = !!step && step.section === "reading";
  // Simulation: everything after the notice and before Reading plays by itself.
  const autoAdvance = simulasi && !!session && session.pos > 0 && !inReading;
  const revealed = !!step && !!session && session.revealed.includes(step.id);

  const numbers = useMemo(
    () => (session ? session.stepIds.flatMap((id) => view.step(id).questions ?? []) : []),
    [session, view],
  );

  // ---- clock ---------------------------------------------------------------
  const deadline = session?.readingDeadline ?? null;
  const remaining = deadline ? deadline - now : null;

  // ---- actions ------------------------------------------------------------
  const finish = useCallback(
    (timedOut = false) => {
      if (!session) return;
      stopAudio();
      const rec: HistoryRecord = {
        id: session.id,
        mode,
        name: session.name,
        parts: session.parts,
        answers: view.toOriginal(session.answers),
        startedAt: session.startedAt,
        finishedAt: Date.now(),
        ...(timedOut && { timedOut }),
      };
      addHistory(rec);
      clearSession(mode);
      setSaved(null);
      setRecord(rec);
      setSession(null);
      setConfirm(null);
      setNavOpen(false);
      setPhase("result");
      window.scrollTo({ top: 0 });
    },
    [session, mode, view],
  );

  // Clock tick; ends the test when the Reading time is up.
  useEffect(() => {
    if (phase !== "exam") return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (deadline && t >= deadline) finish(true);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, deadline, finish]);

  const goTo = useCallback((pos: number) => {
    setSession((s) => {
      if (!s) return s;
      const p = Math.max(0, Math.min(s.stepIds.length - 1, pos));
      const enteringReading =
        s.mode === "simulasi" && !s.readingDeadline && stepOf(s.stepIds[p]).section === "reading";
      return {
        ...s,
        pos: p,
        readingDeadline: enteringReading ? Date.now() + READING_MINUTES * 60_000 : s.readingDeadline,
      };
    });
    window.scrollTo({ top: 0 });
  }, []);

  const next = useCallback(() => session && goTo(session.pos + 1), [session, goTo]);
  const prev = useCallback(() => session && goTo(session.pos - 1), [session, goTo]);

  const answer = useCallback((n: number, l: Letter) => {
    setSession((s) => (s ? { ...s, answers: { ...s.answers, [n]: l } } : s));
  }, []);

  const toggleFlag = useCallback((n: number) => {
    setSession((s) =>
      s ? { ...s, flagged: s.flagged.includes(n) ? s.flagged.filter((x) => x !== n) : [...s.flagged, n] } : s,
    );
  }, []);

  const jumpToQuestion = (n: number) => {
    if (!session) return;
    const id = view.stepIdOf(n);
    const pos = session.stepIds.indexOf(id);
    if (pos >= 0) goTo(pos);
    setNavOpen(false);
    window.setTimeout(() => document.getElementById(`q-${n}`)?.scrollIntoView({ block: "center" }), 50);
  };

  const reveal = () => {
    if (!step) return;
    setSession((s) => (s && !s.revealed.includes(step.id) ? { ...s, revealed: [...s.revealed, step.id] } : s));
  };

  // ---- audio ----------------------------------------------------------------
  const segments = useMemo(
    () => (step && step.section !== "reading" ? buildPlaylist(step, simulasi, view.question) : []),
    [step, simulasi, view],
  );
  const onSequenceEnd = useCallback(() => {
    if (autoAdvance) next();
  }, [autoAdvance, next]);
  const audio = useAudioSequence({
    segments,
    sequenceKey: `${session?.id}:${step?.id}`,
    autoplay: phase === "exam" && segments.length > 0 && (autoAdvance || !simulasi),
    volume,
    onEnded: onSequenceEnd,
  });
  // A listening screen without narration (should not happen) must not stall the test.
  useEffect(() => {
    if (phase === "exam" && autoAdvance && segments.length === 0) {
      const id = window.setTimeout(next, 1500);
      return () => window.clearTimeout(id);
    }
  }, [phase, autoAdvance, segments.length, next]);

  const activeLetter = (() => {
    const cue = audio.state.status === "playing" ? audio.state.segment?.cue : undefined;
    const m = cue?.match(/\(([ABCD])\)/);
    return (m?.[1] as Letter | undefined) ?? null;
  })();

  // ---- keyboard ---------------------------------------------------------
  const canBack = !!session && (simulasi ? inReading && session.pos > readingStartPos : session.pos > 0);
  const canNext =
    !!session && (simulasi ? inReading && session.pos < session.stepIds.length - 1 : session.pos < session.stepIds.length - 1);
  const locked = simulasi ? false : revealed;

  useEffect(() => {
    if (phase !== "exam" || !step) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const qs = step.questions ?? [];
      const key = e.key.toUpperCase();
      if (qs.length === 1 && ["A", "B", "C", "D"].includes(key) && !locked) {
        const opts = step.part === 2 ? 3 : 4;
        if ("ABCD".indexOf(key) < opts) answer(qs[0], key as Letter);
      } else if (e.key === "ArrowRight" && canNext) next();
      else if (e.key === "ArrowLeft" && canBack) prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, step, locked, canNext, canBack, next, prev, answer]);

  // ---- start / resume -----------------------------------------------------
  const start = ({ name, parts, kind, shuffleQuestions, shuffleOptions, shuffleCards }: StartOptions) => {
    const ids = simulasi ? simulationStepIds() : practiceStepIds(parts);
    if (kind === "flashcard") {
      const numbers = ids.flatMap((id) => stepOf(id).questions ?? []);
      setDeck(shuffleCards ? shuffled(numbers) : numbers);
      setPhase("flash");
      window.scrollTo({ top: 0 });
      return;
    }
    const form = shuffleQuestions || shuffleOptions ? practiceForm(shuffleQuestions, shuffleOptions) : null;
    const s: Session = {
      version: 1,
      id: newId(),
      mode,
      name,
      parts,
      // A shuffled form keeps every directions screen in place and reorders the screens of each part.
      stepIds: form ? form.order.filter((id) => ids.includes(id)) : ids,
      ...(form && { form: { screenVariant: form.screenVariant, optionVariant: form.optionVariant } }),
      pos: 0,
      answers: {},
      flagged: [],
      revealed: [],
      startedAt: Date.now(),
      readingDeadline: null,
    };
    setSession(s);
    setPhase("exam");
    window.scrollTo({ top: 0 });
  };

  const resume = () => {
    if (!saved) return;
    setSession(saved);
    setPhase("exam");
  };

  const discard = () => {
    clearSession(mode);
    setSaved(null);
  };

  // ---- render ---------------------------------------------------------------
  if (phase === "flash") {
    return <Flashcards deck={deck} volume={volume} onVolume={setVolume} onExit={() => setPhase("setup")} />;
  }

  if (phase === "result" && record) {
    return (
      <ResultScreen
        record={record}
        onRetry={() => {
          setRecord(null);
          setPhase("setup");
        }}
      />
    );
  }

  if (phase === "setup" || !session || !step) {
    return (
      <SetupScreen
        mode={mode}
        saved={saved}
        volume={volume}
        onVolume={setVolume}
        onStart={start}
        onResume={resume}
        onDiscard={discard}
      />
    );
  }

  const isListeningStep = step.section !== "reading" && segments.length > 0;
  const unanswered = numbers.filter((n) => !session.answers[n]).length;
  const sectionLabel =
    step.section === "intro" ? "Pendahuluan" : step.section === "listening" ? "Listening" : "Reading";
  const warnTime = remaining !== null && remaining < 5 * 60_000;
  const isLastScreen = session.pos === session.stepIds.length - 1;

  const audioBar = isListeningStep ? (
    <AudioStatus
      state={audio.state}
      controls={!simulasi}
      onPlay={audio.resume}
      onPause={audio.pause}
      onRestart={audio.start}
      onUnblock={audio.resume}
    />
  ) : null;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-brand text-brand-ink">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="hidden rounded bg-white/15 px-2 py-1 text-xs font-bold tracking-wider sm:inline">TOEIC</span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold">
                {sectionLabel}
                {step.part ? ` · Part ${step.part}` : ""}
              </p>
              <p className="truncate text-xs text-white/75">
                {stepLabel(step)} · {simulasi ? "Simulasi" : "Latihan"}
                {session.name ? ` · ${session.name}` : ""}
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {remaining !== null && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-semibold tabular-nums ${
                  warnTime ? "bg-warn text-white" : "bg-white/15"
                }`}
                title="Sisa waktu Reading"
              >
                <Timer className="h-4 w-4" />
                {fmtClock(remaining)}
              </span>
            )}
            {!simulasi && (
              <span className="hidden items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1.5 text-sm tabular-nums sm:inline-flex" title="Waktu berjalan">
                <Timer className="h-4 w-4" />
                {fmtClock(now - session.startedAt)}
              </span>
            )}
            {isListeningStep && (
              <label className="hidden items-center gap-1.5 rounded-md bg-white/10 px-2 py-1.5 md:flex" title="Volume">
                <Volume2 className="h-4 w-4" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-20 accent-white"
                  aria-label="Volume"
                />
              </label>
            )}
            {(inReading || !simulasi) && (
              <button
                type="button"
                onClick={() => setNavOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1.5 text-sm font-medium hover:bg-white/25"
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Daftar Soal</span>
              </button>
            )}
            {(inReading || !simulasi) && (
              <button
                type="button"
                onClick={() => setConfirm("finish")}
                className="rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-brand hover:bg-white/90"
              >
                {simulasi ? "Akhiri Tes" : "Selesai"}
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirm("exit")}
              className="rounded-md p-2 text-white/80 hover:bg-white/15 hover:text-white"
              title="Keluar (progres tersimpan)"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-3 py-5 sm:px-5 sm:py-6">
        <StepScreen
          step={step}
          answers={session.answers}
          onAnswer={answer}
          disabled={locked}
          revealFor={revealed ? view.key : undefined}
          questionOf={view.question}
          showTranscript={revealed}
          activeLetter={activeLetter}
          flagged={session.flagged}
          onToggleFlag={inReading || !simulasi ? toggleFlag : undefined}
          audioBar={audioBar}
        />

        {simulasi && step.id === "114" && (
          <div className="mx-auto mt-4 max-w-4xl rounded-xl border border-line bg-surface p-5 text-sm">
            <p>
              Terjawab <b>{numbers.length - unanswered}</b> dari {numbers.length} soal
              {session.flagged.length ? (
                <>
                  {" "}
                  · <b>{session.flagged.length}</b> ditandai
                </>
              ) : null}
              . Gunakan <b>Daftar Soal</b> untuk memeriksa kembali jawaban Reading, lalu klik <b>Akhiri Tes</b>.
            </p>
          </div>
        )}
      </main>

      {/* Footer navigation */}
      <footer className="sticky bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-3 py-2.5 sm:px-5">
          {step.kind === "notice" ? (
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                next();
              }}
              className="ml-auto rounded-md bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink hover:opacity-90"
            >
              Continue
            </button>
          ) : autoAdvance ? (
            <p className="flex items-center gap-2 text-sm text-muted">
              <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-accent" />
              {step.kind === "group"
                ? "Audio berjalan otomatis — jawab sebelum audio berpindah ke soal berikutnya."
                : "Petunjuk dibacakan — layar berikutnya muncul otomatis setelah audio selesai."}
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={prev}
                disabled={!canBack}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-3 py-2 text-sm font-medium hover:bg-surface-2 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Sebelumnya</span>
              </button>
              <span className="mx-auto hidden text-xs text-muted sm:block">
                Layar {session.pos + 1} dari {session.stepIds.length}
                {shuffleLabel(session.form) ? ` · ${shuffleLabel(session.form)}` : ""}
                {unanswered ? ` · ${unanswered} soal belum dijawab` : " · semua soal terjawab"}
              </span>
              {!simulasi && step.kind === "group" && !revealed && (
                <button
                  type="button"
                  onClick={reveal}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-brand px-3 py-2 text-sm font-medium text-brand hover:bg-brand-soft sm:ml-0"
                >
                  <Eye className="h-4 w-4" /> Cek Jawaban
                </button>
              )}
              {isLastScreen ? (
                <button
                  type="button"
                  onClick={() => setConfirm("finish")}
                  className="ml-auto inline-flex items-center gap-1 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-ink hover:opacity-90 sm:ml-0"
                >
                  {simulasi ? "Akhiri Tes" : "Selesai"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={next}
                  disabled={!canNext}
                  className="ml-auto inline-flex items-center gap-1 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-brand-ink hover:opacity-90 disabled:opacity-40 sm:ml-0"
                >
                  <span className="hidden sm:inline">Berikutnya</span> <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </>
          )}
        </div>
      </footer>

      <Navigator
        open={navOpen}
        onClose={() => setNavOpen(false)}
        numbers={numbers}
        answers={session.answers}
        flagged={session.flagged}
        current={step.questions ?? []}
        isEnabled={(n) => !simulasi || n > 100}
        onJump={jumpToQuestion}
        note={simulasi ? "Soal Listening (1–100) sudah ditutup. Anda dapat meninjau soal Reading 101–200." : undefined}
      />

      <ConfirmDialog
        open={confirm === "finish"}
        title={simulasi ? "Akhiri tes sekarang?" : "Selesaikan latihan?"}
        confirmLabel={simulasi ? "Akhiri & lihat skor" : "Selesai & lihat hasil"}
        onConfirm={() => finish(false)}
        onCancel={() => setConfirm(null)}
      >
        {unanswered > 0 ? (
          <p>
            Masih ada <b className="text-ink">{unanswered}</b> soal yang belum dijawab
            {session.flagged.length ? (
              <>
                {" "}
                dan <b className="text-ink">{session.flagged.length}</b> soal ditandai{" "}
                <Flag className="inline h-3.5 w-3.5 text-warn" />
              </>
            ) : null}
            . Jawaban tidak bisa diubah setelah tes diakhiri.
          </p>
        ) : (
          <p>Semua soal sudah dijawab. Jawaban tidak bisa diubah setelah tes diakhiri.</p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={confirm === "exit"}
        title="Keluar dari tes?"
        confirmLabel="Keluar"
        tone="danger"
        onConfirm={() => {
          stopAudio();
          setConfirm(null);
          router.push("/");
        }}
        onCancel={() => setConfirm(null)}
      >
        <p>
          Progres tersimpan di browser ini dan bisa dilanjutkan nanti.
          {simulasi && deadline ? " Timer Reading tetap berjalan selama Anda keluar." : ""}
          {simulasi && !inReading ? " Audio Listening akan diputar ulang dari awal layar ini." : ""}
        </p>
      </ConfirmDialog>

    </div>
  );
}
