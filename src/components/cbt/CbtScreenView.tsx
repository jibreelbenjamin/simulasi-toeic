"use client";

import type { CSSProperties, ReactNode } from "react";
import { CBT, STAGE_WIDTH, type Box } from "@/lib/cbt";
import { STEPS, stepIndexById } from "@/lib/exam";
import { assetUrl } from "@/lib/audio";
import { LETTERS, type Answers, type Letter, type TextBlock } from "@/lib/exam-types";
import { displayQuestion, type Form } from "@/lib/form";
import { CBT_PASSAGE_HTML } from "@/data/cbt-passages";
import { Stage, useStageZoom } from "./Shell";

/* eslint-disable @next/next/no-img-element -- test artwork is stretched into fixed CBT boxes */

const LEFT_WINDOW = Math.round(STAGE_WIDTH * 0.65);
const Q_FONT = 16;

export interface ScreenViewProps {
  form: Form;
  screenId: string;
  answers: Answers;
  onAnswer?: (display: number, l: Letter) => void;
  /** Review mode: correct letters by display number. */
  keyFor?: Record<number, Letter>;
  /** Slot rendered under the confidentiality text (Yes/No + Continue). */
  children?: ReactNode;
}

const abs = (b: { t: number; l: number; w?: number; h?: number }, extra?: CSSProperties): CSSProperties => ({
  position: "absolute",
  top: b.t,
  left: b.l,
  ...(b.w ? { width: b.w } : {}),
  ...(b.h ? { height: b.h } : {}),
  ...extra,
});

function blocksHtml(blocks: TextBlock[]) {
  return blocks
    .map((b) => {
      const t = b.text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      if (b.type === "h1" || b.type === "h2") return `<p class="dh">${t}</p>`;
      if (b.type === "small") return `<p class="ds">${t}</p>`;
      if (b.type === "caption") return `<p class="dh">${t}</p>`;
      return `<p>${t.replace(/^Directions:/, "<b>Directions:</b>")}</p>`;
    })
    .join("");
}

const DIRECTION_CLASS =
  "text-[15px] leading-[1.25] [&_p]:mb-[12px] [&_.dh]:font-bold [&_.dh]:text-[16px] [&_.ds]:text-[12px] [&_.ds]:mb-[6px]";

/** Directions / notices: CBT text boxes (MSTXTADI) and picture (MSTGAMBAR). */
function DirectionsView({ screenId, children }: { screenId: string; children?: ReactNode }) {
  const step = STEPS[stepIndexById.get(screenId) ?? 0];
  const boxes = CBT.texts[screenId] ?? [];
  const pic = CBT.pictures[screenId];
  const blocks = step.blocks ?? [];

  const html: Record<string, string> = {};
  if (screenId === "001") {
    html["1"] = `<p class="text-center font-bold text-[18px] mb-[24px]">Confidentiality Agreement</p>
<p>The contents of this test are confidential and the property of ETS. Unauthorized disclosure or reproduction in part or in whole of this test is prohibited. Violators of this policy will be banned from future testing and any scores earned will be cancelled. Violator will also be prosecuted to the fullest extent of applicable laws.</p>
<p>I understand that by clicking on the <b>"Continue"</b>&nbsp; button below, I will be given access to this confidential material only for the purpose of taking the test. I agree that I will not disclose to any person or entity, reproduce or otherwise use, the test questions, instructions, or other material revealed to me in the course of taking the test.</p>`;
  } else if (screenId === "002") {
    html["3"] = blocksHtml(blocks.filter((b) => b.type !== "small"));
    html["2"] = blocksHtml(blocks.filter((b) => b.type === "small"));
  } else if (screenId === "114") {
    html["1"] = `<p class="text-center font-bold text-[16px]">Stop!&nbsp; This is the end of the test.&nbsp; If you finish before time is called, you may go back to Part 5, 6, and 7 and check your work.</p>`;
  } else if (screenId === "115") {
    html["1"] = `<p class="font-bold text-[20px] underline mb-[18px]">End of Test.</p><p>Your test session is now complete.</p><p>Click on Continue to go on.</p>`;
  } else {
    html["1"] = blocksHtml(blocks);
  }

  const height = Math.max(...boxes.map((b) => b.t + b.h), pic ? pic.t + pic.h : 0, 420) + 20;
  return (
    <Stage height={height}>
      {pic && step.image && (
        <img src={assetUrl(step.image.src)} alt="" style={abs(pic, { objectFit: "fill" })} draggable={false} />
      )}
      {boxes.map((b) =>
        html[b.seq] ? (
          <div key={b.seq} className={DIRECTION_CLASS} style={abs(b)} dangerouslySetInnerHTML={{ __html: html[b.seq] }} />
        ) : null,
      )}
      {children}
    </Stage>
  );
}

function QuestionAt({
  form,
  display,
  offset = 0,
  answers,
  onAnswer,
  keyFor,
}: {
  form: Form;
  display: number;
  offset?: number;
  answers: Answers;
  onAnswer?: (d: number, l: Letter) => void;
  keyFor?: Record<number, Letter>;
}) {
  const fq = form.questions[display];
  const q = displayQuestion(form, display);
  const lay = CBT.qlayout[String(fq.orig)];
  const part = q.part;
  const prompt = part <= 2 ? "Choose the correct answer." : q.prompt;
  const hasText = lay.ms[2] > 0;
  const numberWidth = hasText ? lay.ms[1] - lay.no[1] - 8 : 36;
  const optLeft = lay.ht[1] - 50 + offset;
  const optWidth = (lay.ht[2] || 380) + 50;
  const correct = keyFor?.[display];
  const tops = fq.perm.map((_, i) => lay.ht[0] + fq.perm.slice(0, i).reduce((a, p) => a + (lay.lines[p] || 27), 0));

  return (
    <>
      {lay.showNo && (
        <div className="font-bold" style={abs({ t: lay.no[0], l: lay.no[1] + offset, w: numberWidth }, { textAlign: "right", fontSize: Q_FONT })}>
          {display}.
        </div>
      )}
      {hasText && (
        <div
          className="whitespace-pre-line font-bold leading-[19px]"
          style={abs({ t: lay.ms[0] + 4, l: lay.ms[1] + offset, w: lay.ms[2] }, { fontSize: Q_FONT })}
        >
          {prompt}
        </div>
      )}
      {LETTERS.slice(0, q.options.length).map((l, i) => {
        const rowTop = tops[i];
        const chosen = answers[display] === l;
        const isKey = correct === l;
        return (
          <label
            key={l}
            className="flex items-start gap-[7px] leading-[19px]"
            style={abs({ t: rowTop + 4, l: optLeft, w: optWidth }, { fontSize: Q_FONT })}
          >
            <input
              type="radio"
              name={`q${display}`}
              className="mt-[3px] shrink-0"
              checked={chosen}
              disabled={!onAnswer}
              onChange={() => onAnswer?.(display, l)}
            />
            <span
              className={
                correct
                  ? isKey
                    ? "font-bold text-[#008000]"
                    : chosen
                      ? "text-[#c00000] line-through"
                      : ""
                  : ""
              }
            >
              ({l}) {q.options[i]}
              {correct && isKey ? "  ✓" : ""}
            </span>
          </label>
        );
      })}
    </>
  );
}

const questionsBottom = (form: Form, nums: number[]) =>
  Math.max(
    ...nums.map((d) => {
      const fq = form.questions[d];
      const lay = CBT.qlayout[String(fq.orig)];
      return lay.ht[0] + lay.lines.reduce((a, b) => a + (b || 27), 0);
    }),
  );

function Passage({ screenId, pic }: { screenId: string; pic?: Box }) {
  const step = STEPS[stepIndexById.get(screenId) ?? 0];
  const boxes = CBT.texts[screenId] ?? [];
  const html = CBT_PASSAGE_HTML[screenId] ?? {};
  return (
    <>
      {pic && step.image && <img src={assetUrl(step.image.src)} alt="" style={abs(pic, { objectFit: "fill" })} draggable={false} />}
      {boxes.map((b) =>
        html[b.seq] ? (
          <div
            key={b.seq}
            className="cbt-rtf cbt-thin-scroll overflow-y-auto px-[3px]"
            style={abs(b)}
            dangerouslySetInnerHTML={{ __html: html[b.seq] }}
          />
        ) : null,
      )}
    </>
  );
}

function referLabel(screenId: string, nums: number[]) {
  const what = CBT.labels[screenId];
  if (!what || !nums.length) return null;
  return `Questions ${nums[0]}-${nums[nums.length - 1]} refer to the following ${what}.`;
}

export function CbtScreenView({ form, screenId, answers, onAnswer, keyFor, children }: ScreenViewProps) {
  const zoom = useStageZoom();
  const meta = CBT.screens[screenId];
  if (meta.form !== "Q") return <DirectionsView screenId={screenId}>{children}</DirectionsView>;

  const nums = form.screenQuestions[screenId] ?? [];
  const pic = CBT.pictures[screenId];
  const step = STEPS[stepIndexById.get(screenId) ?? 0];
  const label = referLabel(screenId, nums);
  const qProps = { form, answers, onAnswer, keyFor };

  // Part 7 (and Part 1): left window with the passage/picture, right window with questions.
  if (meta.leftWind > 0 && meta.leftWind < 100) {
    const leftHeight = Math.max(pic ? pic.t + pic.h : 0, ...(CBT.texts[screenId] ?? []).map((b) => b.t + b.h)) + 30;
    const rightHeight = questionsBottom(form, nums) + 30;
    // Scroll panes stay unzoomed (full height); only their content is scaled.
    return (
      <div className="absolute inset-0 overflow-hidden" style={{ paddingTop: 15 * zoom }}>
        <div className="mx-auto flex h-full" style={{ width: STAGE_WIDTH * zoom }}>
          <div className="cbt-thin-scroll h-full overflow-y-auto" style={{ width: LEFT_WINDOW * zoom }}>
            <div className="relative" style={{ height: leftHeight, width: LEFT_WINDOW, zoom }}>
              {label && (
                <div className="font-bold" style={abs({ t: 0, l: 28, w: 600, h: 30 }, { fontSize: 15 })}>
                  {label}
                </div>
              )}
              {meta.part === 7 ? (
                <Passage screenId={screenId} pic={pic} />
              ) : (
                pic &&
                step.image && <img src={assetUrl(step.image.src)} alt="" style={abs(pic, { objectFit: "fill" })} draggable={false} />
              )}
            </div>
          </div>
          <div className="cbt-thin-scroll h-full overflow-y-auto" style={{ width: (STAGE_WIDTH - LEFT_WINDOW) * zoom }}>
            <div className="relative" style={{ height: rightHeight, width: STAGE_WIDTH - LEFT_WINDOW, zoom }}>
              {nums.map((d) => (
                <QuestionAt key={d} display={d} {...qProps} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const height = Math.max(questionsBottom(form, nums), pic ? pic.t + pic.h : 0) + 30;
  return (
    <Stage height={height}>
      {label && (
        <div className="font-bold" style={abs({ t: 0, l: 28, w: 900, h: 30 }, { fontSize: 15 })}>
          {label}
        </div>
      )}
      {pic && step.image && <img src={assetUrl(step.image.src)} alt="" style={abs(pic, { objectFit: "fill" })} draggable={false} />}
      {nums.map((d) => (
        <QuestionAt key={d} display={d} {...qProps} />
      ))}
    </Stage>
  );
}
