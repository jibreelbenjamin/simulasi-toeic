import { FileText } from "lucide-react";
import transcripts from "@/data/transcripts.json";
import { LETTERS, type Question, type Step } from "@/lib/exam-types";
import { question } from "@/lib/exam";

const T = transcripts as Record<string, string[]>;
const text = (src?: string) => (src ? (T[src] ?? []).join(" ") : "");

export function TranscriptPanel({ step, questionOf = question }: { step: Step; questionOf?: (n: number) => Question }) {
  const nums = step.questions ?? [];
  let body: React.ReactNode = null;

  if (step.part === 1 || step.part === 2) {
    const q = questionOf(nums[0]);
    body = (
      <div className="space-y-2">
        {step.part === 2 && <p className="font-medium text-ink">{text(step.audio)}</p>}
        <ol className="space-y-1">
          {q.optionAudio?.map((src, i) => (
            <li key={src} className="flex gap-2">
              <span className="font-semibold text-muted">({LETTERS[i]})</span>
              <span>{text(src)}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  } else if (step.audio) {
    const lines = T[step.audio] ?? [];
    body = (
      <div className="space-y-1.5">
        {lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
    );
  }

  if (!body) return null;
  return (
    <details className="group rounded-xl border border-line bg-surface p-4 sm:p-5" open>
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink">
        <FileText className="h-4 w-4 text-accent" />
        Transkrip audio
        <span className="ml-auto text-xs font-normal text-muted group-open:hidden">Tampilkan</span>
      </summary>
      <div className="mt-3 text-[15px] leading-relaxed text-ink/90">{body}</div>
      <p className="mt-3 text-xs text-muted">Transkrip dibuat otomatis dari audio; mungkin ada sedikit perbedaan ejaan.</p>
    </details>
  );
}
