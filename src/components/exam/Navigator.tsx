"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import type { Answers } from "@/lib/exam-types";
import { PART_INFO, partOf } from "@/lib/scoring";

export function Navigator({
  open,
  onClose,
  numbers,
  answers,
  flagged,
  current,
  isEnabled,
  onJump,
  note,
}: {
  open: boolean;
  onClose: () => void;
  numbers: number[];
  answers: Answers;
  flagged: number[];
  current: number[];
  isEnabled: (n: number) => boolean;
  onJump: (n: number) => void;
  note?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const byPart = new Map<number, number[]>();
  for (const n of numbers) {
    const p = partOf(n);
    byPart.set(p, [...(byPart.get(p) ?? []), n]);
  }
  const answered = numbers.filter((n) => answers[n]).length;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Daftar soal">
      <button type="button" aria-label="Tutup" className="absolute inset-0 bg-black/30" onClick={onClose} />
      <aside className="relative flex h-full w-[min(100vw,420px)] flex-col bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="font-semibold">Daftar Soal</h2>
            <p className="text-xs text-muted">
              {answered} dari {numbers.length} terjawab
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-2 hover:bg-surface-2" aria-label="Tutup">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 border-b border-line px-5 py-3 text-xs text-muted">
          <Legend className="border-brand bg-brand" label="Terjawab" />
          <Legend className="border-line-strong bg-white" label="Belum" />
          <Legend className="border-warn bg-warn-soft" label="Ditandai" />
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {note && <p className="rounded-md bg-warn-soft px-3 py-2 text-xs text-warn">{note}</p>}
          {[...byPart.entries()].map(([part, nums]) => (
            <section key={part}>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Part {part} · {PART_INFO[part]?.name}
              </h3>
              <div className="grid grid-cols-8 gap-1.5">
                {nums.map((n) => {
                  const enabled = isEnabled(n);
                  const isCur = current.includes(n);
                  const isFlag = flagged.includes(n);
                  const isAns = !!answers[n];
                  return (
                    <button
                      key={n}
                      type="button"
                      disabled={!enabled}
                      onClick={() => onJump(n)}
                      className={`relative h-9 rounded-md border text-xs font-medium tabular-nums transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        isAns ? "border-brand bg-brand text-brand-ink" : isFlag ? "border-warn bg-warn-soft text-ink" : "border-line-strong bg-white text-ink hover:bg-surface-2"
                      } ${isCur ? "ring-2 ring-accent ring-offset-1" : ""}`}
                      aria-label={`Soal ${n}${isAns ? ", terjawab" : ""}${isFlag ? ", ditandai" : ""}`}
                    >
                      {n}
                      {isFlag && isAns && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-warn" />}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-3 w-3 rounded-sm border ${className}`} />
      {label}
    </span>
  );
}
