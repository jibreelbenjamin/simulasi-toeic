"use client";

import { useMemo, useState } from "react";
import transcripts from "@/data/transcripts.json";
import { ANSWER_KEY_NOTE } from "@/data/answer-key";
import { CBT } from "@/lib/cbt";
import { cbtPlaylist } from "@/lib/cbt-playlist";
import { STEPS, stepIndexById } from "@/lib/exam";
import { LETTERS } from "@/lib/exam-types";
import { buildForm, displayKey, displayQuestion, type Form } from "@/lib/form";
import { PART_INFO, scoreAnswers } from "@/lib/scoring";
import type { HistoryRecord } from "@/lib/session";
import { useAudioSequence } from "@/hooks/useAudioSequence";
import { CbtButton } from "./Controls";
import { CbtScreenView } from "./CbtScreenView";
import { Shell } from "./Shell";

const T = transcripts as Record<string, string[]>;
const say = (src?: string) => (src ? (T[src] ?? []).join(" ") : "");

const fmtDate = (t: number) => new Date(t).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });

/** Score report after "End of Test" (the CBT itself only uploads the answers). */
export function CbtResult({ record, onDone }: { record: HistoryRecord; onDone?: () => void }) {
  const cbt = record.cbt!;
  const form = buildForm(cbt.screenVariant, cbt.optionVariant);
  const key = useMemo(() => displayKey(form), [form]);
  const report = useMemo(
    () => scoreAnswers(cbt.displayAnswers, key, Array.from({ length: 200 }, (_, i) => i + 1)),
    [cbt.displayAnswers, key],
  );
  const [review, setReview] = useState<string | null>(null);

  const screenOf = (n: number) => Object.entries(form.screenQuestions).find(([, ns]) => ns.includes(n))?.[0];
  const td = "border border-[#808080] px-2 py-[3px]";

  return (
    <Shell section="TEST RESULT" name={record.name} part="SCORE REPORT" authKey={cbt.authKey} bottom={
      <>
        <CbtButton label="Print" accel="P" className="absolute left-[9px] top-[10px] w-[108px]" onClick={() => window.print()} />
        {onDone && <CbtButton label="Finish" accel="F" variant="default" className="absolute left-[903px] top-[10px] w-[108px]" onClick={onDone} />}
      </>
    }>
      <div className="mx-auto w-full max-w-[1024px] px-3 pb-10 pt-8 select-text">
        <div className="cbt-dialog mb-8">
          <div className="cbt-dialog-title">Score Report</div>
          <div className="p-4 text-[15px]">
            <p className="mb-3">
              {record.name} · {fmtDate(record.finishedAt)}
              {record.timedOut ? " · Reading time is over" : ""}
            </p>
            <table className="w-full border-collapse">
              <thead className="bg-[#f0f0f0]">
                <tr>
                  <th className={`${td} text-left`}>Section</th>
                  <th className={`${td} text-left`}>Correct answers</th>
                  <th className={`${td} text-left`}>Estimated score</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={td}>Listening</td>
                  <td className={td}>{report.listening.correct} / 100</td>
                  <td className={td}>
                    <b>{report.listening.scaled?.mid}</b> ({report.listening.scaled?.low}–{report.listening.scaled?.high})
                  </td>
                </tr>
                <tr>
                  <td className={td}>Reading</td>
                  <td className={td}>{report.reading.correct} / 100</td>
                  <td className={td}>
                    <b>{report.reading.scaled?.mid}</b> ({report.reading.scaled?.low}–{report.reading.scaled?.high})
                  </td>
                </tr>
                <tr className="bg-[#e0eef9] font-bold">
                  <td className={td}>Total</td>
                  <td className={td}>{report.listening.correct + report.reading.correct} / 200</td>
                  <td className={td}>
                    {report.total?.mid} ({report.total?.low}–{report.total?.high}) / 990
                  </td>
                </tr>
              </tbody>
            </table>

            <table className="mt-4 w-full border-collapse text-[14px]">
              <thead className="bg-[#f0f0f0]">
                <tr>
                  {report.parts.map((p) => (
                    <th key={p.part} className={td}>
                      PART {p.part}
                      <span className="block text-[11px] font-normal">{PART_INFO[p.part].name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {report.parts.map((p) => (
                    <td key={p.part} className={`${td} text-center`}>
                      {p.correct}/{p.total}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-[12px] text-[#555]">
              {ANSWER_KEY_NOTE} Skor adalah estimasi dari tabel konversi skor latihan TOEIC.
            </p>
          </div>
        </div>

        <div className="cbt-dialog">
          <div className="cbt-dialog-title">Answer Sheet</div>
          <div className="p-4">
            <p className="mb-3 text-[14px]">Klik nomor soal untuk melihat layar soal, jawaban Anda, dan kuncinya.</p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(52px,1fr))] gap-[3px] text-[13px]">
              {Array.from({ length: 200 }, (_, i) => i + 1).map((n) => {
                const a = cbt.displayAnswers[n];
                const ok = a && a === key[n];
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReview(screenOf(n) ?? null)}
                    className={`border px-1 py-[2px] text-left tabular-nums ${
                      !a ? "border-[#c0c0c0] bg-[#f0f0f0] text-[#666]" : ok ? "border-[#7fbf7f] bg-[#e5f5e5]" : "border-[#e08080] bg-[#fde8e8]"
                    }`}
                    title={`Number ${n}: ${a ?? "-"} / key ${key[n]}`}
                  >
                    <b>{n}</b> {a ?? "–"}
                    {a && !ok ? <span className="text-[#c00000]">→{key[n]}</span> : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {review && <ReviewScreen form={form} record={record} keyFor={key} screenId={review} onClose={() => setReview(null)} onGo={setReview} />}
    </Shell>
  );
}

function ReviewScreen({
  form,
  record,
  keyFor,
  screenId,
  onClose,
  onGo,
}: {
  form: Form;
  record: HistoryRecord;
  keyFor: Record<number, (typeof LETTERS)[number]>;
  screenId: string;
  onClose: () => void;
  onGo: (id: string) => void;
}) {
  const order = form.order.filter((id) => form.screenQuestions[id]?.length);
  const i = order.indexOf(screenId);
  const meta = CBT.screens[screenId];
  const nums = form.screenQuestions[screenId];
  const step = STEPS[stepIndexById.get(screenId) ?? 0];
  const segments = useMemo(() => (meta.part <= 4 ? cbtPlaylist(form, screenId) : []), [form, screenId, meta.part]);
  const audio = useAudioSequence({ segments, sequenceKey: screenId, autoplay: false, volume: 0.9 });

  const transcript: string[] = [];
  if (meta.part <= 2) {
    const q = displayQuestion(form, nums[0]);
    if (meta.part === 2) transcript.push(say(step.audio));
    q.optionAudio?.forEach((src, k) => transcript.push(`(${LETTERS[k]}) ${say(src)}`));
  } else if (meta.part <= 4 && step.audio) transcript.push(...(T[step.audio] ?? []));

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white">
      <div className="flex h-[40px] shrink-0 items-center gap-2 bg-[#0000b4] px-3 text-white">
        <span className="font-bold">
          {meta.hdr1} · {meta.hdr2} · Number {nums[0]}
          {nums.length > 1 ? `–${nums[nums.length - 1]}` : ""}
        </span>
        <span className="ml-auto flex gap-2">
          {segments.length > 0 && (
            <CbtButton
              label={audio.state.status === "playing" ? "Stop" : "Play"}
              small
              className="!h-[28px]"
              onClick={() => (audio.state.status === "playing" ? audio.stop() : audio.start())}
            />
          )}
          <CbtButton label="Back" small className="!h-[28px]" disabled={i <= 0} onClick={() => onGo(order[i - 1])} />
          <CbtButton label="Next" small className="!h-[28px]" disabled={i >= order.length - 1} onClick={() => onGo(order[i + 1])} />
          <CbtButton label="Close" small variant="default" className="!h-[28px]" onClick={onClose} />
        </span>
      </div>
      <div className="relative min-h-0 flex-1 overflow-auto">
        <CbtScreenView form={form} screenId={screenId} answers={record.cbt!.displayAnswers} keyFor={keyFor} />
      </div>
      {transcript.length > 0 && (
        <div className="cbt-thin-scroll max-h-[28vh] shrink-0 overflow-y-auto border-t-2 border-[#0000b4] bg-[#f7f7f7] px-4 py-2 text-[14px] leading-snug select-text">
          <b>Transcript</b>
          {transcript.map((l, k) => (
            <p key={k}>{l}</p>
          ))}
        </div>
      )}
    </div>
  );
}
