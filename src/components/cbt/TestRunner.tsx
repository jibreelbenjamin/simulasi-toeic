"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CBT, LISTENING_LIMIT_MS, READING_LIMIT_MS } from "@/lib/cbt";
import { cbtPlaylist } from "@/lib/cbt-playlist";
import { buildForm } from "@/lib/form";
import { unlockAudio } from "@/lib/audio";
import { useAudioSequence } from "@/hooks/useAudioSequence";
import type { Letter } from "@/lib/exam-types";
import type { CbtSession } from "@/lib/cbt-session";
import { CbtButton, MessageBox } from "./Controls";
import { CbtScreenView } from "./CbtScreenView";
import { Shell } from "./Shell";
import { ReviewOptions, VolumeBar, type ReviewTarget } from "./TestWidgets";

const clock = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
};

export function TestRunner({
  session,
  update,
  volume,
  onVolume,
  onFinished,
  onQuit,
}: {
  session: CbtSession;
  update: (fn: (s: CbtSession) => CbtSession) => void;
  volume: number;
  onVolume: (v: number) => void;
  onFinished: (timedOut: boolean) => void;
  onQuit: () => void;
}) {
  const form = buildForm(session.screenVariant, session.optionVariant);
  const pos = session.pos;
  const screenId = form.order[pos];
  const meta = CBT.screens[screenId];
  const readingStart = form.order.indexOf("062");
  const stopPos = form.order.indexOf("114");
  const endPos = form.order.indexOf("115");
  const listening = pos < readingStart;
  const reading = pos >= readingStart && pos < endPos;

  const [now, setNow] = useState(() => Date.now());
  const [confidential, setConfidential] = useState<"yes" | "no">("yes");
  const [dialog, setDialog] = useState<null | "finish" | "review" | "disagree">(null);

  const goTo = useCallback(
    (p: number) => {
      update((s) => {
        const id = form.order[p];
        const m = CBT.screens[id];
        const t = Date.now();
        return {
          ...s,
          pos: p,
          listeningDeadline: m.setTime && m.part < 5 && !s.listeningDeadline ? t + LISTENING_LIMIT_MS : s.listeningDeadline,
          readingDeadline: m.setTime && m.part >= 5 && !s.readingDeadline ? t + READING_LIMIT_MS : s.readingDeadline,
        };
      });
    },
    [update, form],
  );
  const next = useCallback(() => goTo(Math.min(pos + 1, endPos)), [goTo, pos, endPos]);

  // ---- narration -----------------------------------------------------------------
  const segments = useMemo(() => (listening && pos > 0 ? cbtPlaylist(form, screenId) : []), [listening, pos, form, screenId]);
  useAudioSequence({
    segments,
    sequenceKey: `${session.id}:${pos}`,
    autoplay: segments.length > 0,
    volume,
    onEnded: next,
  });

  // ---- clock, reading time limit, auto-advancing directions ----------------------
  const deadline = session.readingDeadline;
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (deadline && t >= deadline && pos < endPos) update((s) => ({ ...s, pos: endPos, timedOut: true }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [deadline, pos, endPos, update]);

  useEffect(() => {
    if (!reading || meta.form !== "I" || !meta.delay) return;
    const id = window.setTimeout(next, meta.delay * 1000);
    return () => window.clearTimeout(id);
  }, [reading, meta, next]);

  // ---- answers / marks --------------------------------------------------------------
  const answer = useCallback(
    (d: number, l: Letter) => update((s) => ({ ...s, answers: { ...s.answers, [d]: l } })),
    [update],
  );
  const marked = session.marked.includes(screenId);
  const toggleMark = () =>
    update((s) => ({
      ...s,
      marked: s.marked.includes(screenId) ? s.marked.filter((x) => x !== screenId) : [...s.marked, screenId],
    }));

  const prevId = form.order[pos - 1];
  const canBack =
    reading && pos > readingStart && !!prevId && CBT.screens[prevId].form === "Q" && CBT.screens[prevId].part === meta.part;

  const readingNumbers = useMemo(
    () => form.order.slice(readingStart, stopPos).flatMap((id) => form.screenQuestions[id] ?? []),
    [form, readingStart, stopPos],
  );
  const screenOf = useMemo(() => {
    const m = new Map<number, string>();
    for (const [id, nums] of Object.entries(form.screenQuestions)) nums.forEach((n) => m.set(n, id));
    return m;
  }, [form]);

  const review = (t: ReviewTarget) => {
    setDialog(null);
    goTo(t.kind === "end" ? stopPos : form.order.indexOf(screenOf.get(t.display)!));
  };

  // ---- keyboard accelerators (Alt+N, Alt+B, Alt+F) --------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || dialog) return;
      if (e.code === "KeyN" && reading && pos < stopPos) next();
      else if (e.code === "KeyB" && canBack) goTo(pos - 1);
      else if (e.code === "KeyF" && pos === stopPos) setDialog("finish");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dialog, reading, pos, stopPos, canBack, next, goTo]);

  // ---- render -------------------------------------------------------------------------
  const name = session.identity?.name ?? "";
  const timer = session.readingDeadline && reading ? clock(session.readingDeadline - now) : null;

  let bottom: React.ReactNode = null;
  if (screenId === "002" || screenId === "003") bottom = <VolumeBar volume={volume} onChange={onVolume} />;
  else if (pos === stopPos)
    bottom = (
      <>
        <CbtButton label="Back" accel="B" className="absolute left-[9px] top-[10px] w-[108px]" onClick={() => goTo(pos - 1)} />
        <CbtButton label="Review" variant="review" className="absolute left-[773px] top-[10px] w-[108px]" onClick={() => setDialog("review")} />
        <CbtButton label="Finish" accel="F" variant="default" className="absolute left-[903px] top-[10px] w-[108px]" onClick={() => setDialog("finish")} />
      </>
    );
  else if (reading)
    bottom = (
      <>
        <CbtButton label="Back" accel="B" disabled={!canBack} className="absolute left-[9px] top-[10px] w-[108px]" onClick={() => goTo(pos - 1)} />
        {meta.mark && (
          <label className="absolute left-1/2 top-[17px] flex -translate-x-1/2 items-center gap-[3px] text-[16px] font-bold">
            <input type="checkbox" checked={marked} onChange={toggleMark} />
            <span className="border border-dotted border-transparent px-px hover:border-black">Mark for Review</span>
          </label>
        )}
        <CbtButton label="Next" accel="N" className="absolute left-[903px] top-[10px] w-[108px]" onClick={next} />
      </>
    );

  return (
    <Shell
      section={meta.hdr1}
      name={pos > 0 || name ? name : ""}
      part={meta.hdr2}
      authKey={session.authKey}
      timer={timer}
      bottom={bottom ?? <span />}
    >
      <CbtScreenView form={form} screenId={screenId} answers={session.answers} onAnswer={pos < endPos ? answer : undefined}>
        {screenId === "001" && (
          <>
            <label className="absolute left-[211px] top-[386px] flex items-center gap-[4px] text-[16px]">
              <input type="radio" name="conf" checked={confidential === "yes"} onChange={() => setConfidential("yes")} /> Yes
            </label>
            <label className="absolute left-[211px] top-[416px] flex items-center gap-[4px] text-[16px]">
              <input type="radio" name="conf" checked={confidential === "no"} onChange={() => setConfidential("no")} /> No
            </label>
            <CbtButton
              label="Continue"
              variant="default"
              className="absolute left-[307px] top-[380px] w-[177px] !h-[33px]"
              onClick={() => {
                if (confidential === "no") return setDialog("disagree");
                unlockAudio();
                next();
              }}
            />
          </>
        )}
        {screenId === "115" && (
          <CbtButton
            label="Continue"
            variant="default"
            className="absolute left-[395px] top-[318px] w-[222px] !h-[42px]"
            onClick={() => onFinished(!!session.timedOut)}
          />
        )}
      </CbtScreenView>

      {dialog === "review" && (
        <ReviewOptions
          numbers={readingNumbers}
          answered={(n) => !!session.answers[n]}
          marked={(n) => session.marked.includes(screenOf.get(n) ?? "")}
          onSelect={review}
          onCancel={() => setDialog(null)}
        />
      )}
      {dialog === "finish" && (
        <MessageBox
          title="WARNING"
          lines={["Are you sure you want to END the test?", "Please check your work if you still have time."]}
          buttons={[
            {
              label: "Yes",
              onClick: () => {
                setDialog(null);
                goTo(endPos);
              },
            },
            { label: "No", isDefault: true, onClick: () => setDialog(null) },
          ]}
        />
      )}
      {dialog === "disagree" && (
        <MessageBox
          title="Confidentiality Agreement"
          icon="warning"
          lines={["You must agree to the Confidentiality Agreement to take the test."]}
          buttons={[
            { label: "OK", isDefault: true, onClick: () => setDialog(null) },
            { label: "Exit", onClick: onQuit },
          ]}
        />
      )}
    </Shell>
  );
}
