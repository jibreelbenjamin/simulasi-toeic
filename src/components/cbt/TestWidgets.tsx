"use client";

import { useState } from "react";
import { CbtButton, useWindowsModal } from "./Controls";

/* eslint-disable @next/next/no-img-element */

/** Volume track bar shown at the bottom centre before the Listening section. */
export function VolumeBar({ volume, onChange }: { volume: number; onChange: (v: number) => void }) {
  const [drag, setDrag] = useState(false);
  const pct = Math.round(volume * 100);
  return (
    <div className="cbt-volume absolute left-1/2 top-[10px] flex -translate-x-1/2 items-center gap-2">
      <img src="/cbt/speaker-left.png" width={21} height={21} alt="" />
      <div className="relative w-[290px]">
        {drag && (
          <span
            className="absolute -top-[24px] -translate-x-1/2 border border-[#767676] bg-[#ffffe1] px-1 text-[12px]"
            style={{ left: `${pct}%` }}
          >
            {pct}
          </span>
        )}
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          aria-label="Volume"
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          onPointerDown={() => setDrag(true)}
          onPointerUp={() => setDrag(false)}
          onBlur={() => setDrag(false)}
          className="w-full"
        />
        <div
          className="mx-[7px] h-[4px] border-x border-[#767676]"
          style={{ background: "repeating-linear-gradient(90deg,#767676 0 1px,transparent 1px 10%)" }}
        />
      </div>
      <img src="/cbt/speaker-right.png" width={25} height={21} alt="" />
    </div>
  );
}

export type ReviewTarget = { kind: "question"; display: number } | { kind: "end" };

/** "Review Options" dialog of the Reading section. */
export function ReviewOptions({
  numbers,
  answered,
  marked,
  onSelect,
  onCancel,
}: {
  numbers: number[];
  answered: (n: number) => boolean;
  marked: (n: number) => boolean;
  onSelect: (t: ReviewTarget) => void;
  onCancel: () => void;
}) {
  const cats = [
    { label: "Answered", list: numbers.filter(answered), title: "List of Answered" },
    { label: "Unanswered", list: numbers.filter((n) => !answered(n)), title: "List of Unanswered" },
    { label: "Marked for Review", list: numbers.filter(marked), title: "List of Marked of Review" },
    { label: "End of Test", list: [] as number[], title: "" },
  ];
  const [cat, setCat] = useState(1);
  const [item, setItem] = useState<number | null>(null);
  const cur = cats[cat];

  const modal = useWindowsModal("background");
  const select = () => {
    const target: ReviewTarget | null =
      cat === 3 ? { kind: "end" } : item !== null ? { kind: "question", display: item } : null;
    if (target) modal.close(() => onSelect(target));
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center" onMouseDown={modal.onBackdropMouseDown}>
      <div className={`w-[665px] bg-[#c0c0c0] text-[15px] ${modal.popClass}`} role="dialog" aria-label="Review Options">
        <div className="cbt-dialog-title">Review Options</div>
        <div className="relative h-[268px]">
          <table className="absolute left-[40px] top-[36px] w-[186px] border border-[#a0a0a0] bg-white">
            <tbody>
              {cats.map((c, i) => (
                <tr
                  key={c.label}
                  onClick={() => {
                    setCat(i);
                    setItem(null);
                  }}
                  className={i === cat ? "bg-[#0078d7] text-white" : ""}
                >
                  <td className="h-[20px] whitespace-nowrap border-r border-black px-1 leading-[20px]">{c.label}</td>
                  <td className="w-[40px] px-1 text-left leading-[20px]">{i < 3 ? c.list.length : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {cur.title && <span className="absolute left-[283px] top-[16px] text-[14px]">{cur.title}</span>}
          <ul
            className="cbt-thin-scroll absolute left-[283px] top-[36px] h-[198px] w-[195px] overflow-y-scroll border border-[#a0a0a0] bg-white"
            role="listbox"
          >
            {cur.list.map((n) => (
              <li
                key={n}
                role="option"
                aria-selected={item === n}
                onClick={() => setItem(n)}
                onDoubleClick={() => modal.close(() => onSelect({ kind: "question", display: n }))}
                className={`px-1 leading-[20px] ${item === n ? "bg-[#0078d7] text-white" : ""}`}
              >
                Number {n}
              </li>
            ))}
          </ul>
          <CbtButton label="Select" small variant="default" className="absolute left-[531px] top-[66px] w-[75px] !h-[22px]" onClick={select} />
          <CbtButton label="Cancel" accel="C" small className="absolute left-[531px] top-[106px] w-[75px] !h-[22px]" onClick={() => modal.close(onCancel)} />
        </div>
      </div>
    </div>
  );
}
