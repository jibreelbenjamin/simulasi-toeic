"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Headphones,
  History,
  Layers,
  ListChecks,
  PlayCircle,
  Save,
  Shuffle,
  Timer,
  Volume2,
} from "lucide-react";
import type { Mode } from "@/lib/exam-types";
import type { Session } from "@/lib/session";
import { PART_INFO } from "@/lib/scoring";
import { assetUrl, getAudio, unlockAudio } from "@/lib/audio";
import { ORIGINAL_VIEW, shuffleLabel, shuffledView } from "@/lib/exam-view";

const SOUND_CHECK = "audio/listening_061_snd1.mp3"; // "This is the end of the Listening test."

export type PracticeKind = "soal" | "flashcard";

export interface StartOptions {
  name: string;
  parts: number[];
  kind: PracticeKind;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  shuffleCards: boolean;
}

function Switch({
  on,
  onChange,
  title,
  note,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  title: string;
  note: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition ${
        on ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2"
      }`}
    >
      <Shuffle className={`h-4 w-4 shrink-0 ${on ? "text-brand" : "text-muted"}`} />
      <span className="flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-xs text-muted">{note}</span>
      </span>
      <span
        aria-hidden
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-brand" : "bg-line-strong"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`}
        />
      </span>
    </button>
  );
}

export function SetupScreen({
  mode,
  saved,
  volume,
  onVolume,
  onStart,
  onResume,
  onDiscard,
}: {
  mode: Mode;
  saved: Session | null;
  volume: number;
  onVolume: (v: number) => void;
  onStart: (opts: StartOptions) => void;
  onResume: () => void;
  onDiscard: () => void;
}) {
  const [name, setName] = useState("");
  const [parts, setParts] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [kind, setKind] = useState<PracticeKind>("soal");
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [shuffleCards, setShuffleCards] = useState(true);
  const [checking, setChecking] = useState(false);

  const soundCheck = () => {
    unlockAudio();
    const a = getAudio();
    a.onended = () => setChecking(false);
    a.onerror = () => setChecking(false);
    a.src = assetUrl(SOUND_CHECK);
    a.volume = volume;
    a.currentTime = 0;
    setChecking(true);
    a.play().catch(() => setChecking(false));
  };

  const togglePart = (p: number) =>
    setParts((cur) => (cur.includes(p) ? cur.filter((x) => x !== p) : [...cur, p].sort()));

  const savedView = saved?.form ? shuffledView(saved.form.screenVariant, saved.form.optionVariant) : ORIGINAL_VIEW;
  const savedStep = saved ? savedView.step(saved.stepIds[saved.pos]) : null;
  const savedAnswered = saved ? Object.keys(saved.answers).length : 0;

  const simulasi = mode === "simulasi";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Beranda
      </Link>

      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {simulasi ? "Simulasi Ujian TOEIC" : "Mode Latihan"}
      </h1>
      <p className="mt-2 text-muted">
        {simulasi
          ? "200 soal Listening & Reading dengan alur seperti tes berbasis komputer yang sebenarnya."
          : "Kerjakan Part tertentu dengan bebas: putar ulang audio, pindah soal, dan cek jawaban kapan saja."}
      </p>

      {saved && kind === "soal" && (
        <div className="mt-6 rounded-xl border border-accent/40 bg-brand-soft p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <History className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <div className="flex-1">
              <p className="font-medium">Ada sesi yang belum selesai</p>
              <p className="mt-0.5 text-sm text-muted">
                {saved.name ? `${saved.name} · ` : ""}
                {savedAnswered} soal terjawab
                {savedStep?.questions?.length ? ` · terakhir di soal ${savedStep.questions[0]}` : ""}
                {saved.form && shuffleLabel(saved.form) ? ` · ${shuffleLabel(saved.form)}` : ""}
                {simulasi && saved.readingDeadline ? " · timer Reading tetap berjalan" : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onResume}
                  className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-ink hover:opacity-90"
                >
                  Lanjutkan sesi
                </button>
                <button
                  type="button"
                  onClick={onDiscard}
                  className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-2"
                >
                  Hapus & mulai baru
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-5 rounded-xl border border-line bg-surface p-5 sm:p-6">
        {simulasi ? (
          <div>
            <label htmlFor="name" className="text-sm font-medium">
              Nama peserta <span className="font-normal text-muted">(opsional)</span>
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              autoComplete="name"
              placeholder="mis. Budi Santoso"
              className="mt-1.5 w-full rounded-md border border-line-strong bg-white px-3 py-2 text-[15px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
        ) : (
          <>
            <div>
              <p className="text-sm font-medium">Tipe latihan</p>
              <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tipe latihan">
                {(
                  [
                    ["soal", ListChecks, "Soal", "Kerjakan soal, cek jawaban, lalu lihat skor."],
                    ["flashcard", Layers, "Flashcard", "Balik kartu untuk melihat kunci dan transkrip."],
                  ] as const
                ).map(([k, Icon, title, note]) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={kind === k}
                    onClick={() => setKind(k)}
                    className={`flex items-start gap-3 rounded-lg border px-3 py-3 text-left transition ${
                      kind === k ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2"
                    }`}
                  >
                    <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${kind === k ? "text-brand" : "text-muted"}`} />
                    <span>
                      <span className={`block text-sm font-semibold ${kind === k ? "text-brand" : ""}`}>{title}</span>
                      <span className="block text-xs text-muted">{note}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium">Pilih Part</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {Object.entries(PART_INFO).map(([p, info]) => {
                  const part = Number(p);
                  const on = parts.includes(part);
                  return (
                    <label
                      key={p}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${
                        on ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => togglePart(part)}
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      <span className="flex-1">
                        <span className="font-medium">Part {part}</span> · {info.name}
                        <span className="block text-xs text-muted">
                          Soal {info.range[0]}–{info.range[1]}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-3 space-y-2">
                {kind === "soal" ? (
                  <>
                    <Switch
                      on={shuffleQuestions}
                      onChange={setShuffleQuestions}
                      title="Acak soal"
                      note="Urutan soal diacak seperti simulasi asli; nomor soal mengikuti urutan tampil."
                    />
                    <Switch
                      on={shuffleOptions}
                      onChange={setShuffleOptions}
                      title="Acak pilihan jawaban"
                      note="Urutan pilihan (A–D) diacak seperti simulasi asli, termasuk audio pilihan di Listening."
                    />
                  </>
                ) : (
                  <Switch
                    on={shuffleCards}
                    onChange={setShuffleCards}
                    title="Acak urutan kartu"
                    note="Kartu muncul dalam urutan acak, bukan berurutan per nomor."
                  />
                )}
              </div>
            </div>
          </>
        )}

        <div>
          <p className="text-sm font-medium">Cek suara</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={soundCheck}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-md border border-line-strong bg-white px-3 py-2 text-sm font-medium hover:bg-surface-2 disabled:opacity-60"
            >
              <Volume2 className="h-4 w-4" />
              {checking ? "Memutar…" : "Putar contoh audio"}
            </button>
            <label className="flex flex-1 items-center gap-2 text-sm text-muted">
              Volume
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolume(Number(e.target.value))}
                className="w-full max-w-48 accent-[var(--brand)]"
                aria-label="Volume"
              />
            </label>
          </div>
        </div>

        {simulasi && (
          <ul className="space-y-2 rounded-lg bg-surface-2 p-4 text-sm leading-relaxed text-ink/90">
            <li className="flex gap-2.5">
              <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                Gunakan headphone. Audio Listening (±45 menit) diputar <b>satu kali</b> dan berpindah soal otomatis —
                tidak bisa dijeda atau diulang.
              </span>
            </li>
            <li className="flex gap-2.5">
              <Timer className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                Reading (soal 101–200) berlangsung <b>75 menit</b>. Anda bebas berpindah soal dan menandai soal untuk
                ditinjau.
              </span>
            </li>
            <li className="flex gap-2.5">
              <Save className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                Jawaban tersimpan otomatis di browser ini. Jika halaman tertutup, sesi bisa dilanjutkan; audio mengulang
                dari awal layar terakhir.
              </span>
            </li>
          </ul>
        )}

        <button
          type="button"
          disabled={!simulasi && parts.length === 0}
          onClick={() => {
            unlockAudio();
            onStart({
              name: name.trim(),
              parts: simulasi ? [1, 2, 3, 4, 5, 6, 7] : parts,
              kind: simulasi ? "soal" : kind,
              shuffleQuestions: !simulasi && shuffleQuestions,
              shuffleOptions: !simulasi && shuffleOptions,
              shuffleCards,
            });
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-base font-semibold text-brand-ink hover:opacity-90 disabled:opacity-50"
        >
          <PlayCircle className="h-5 w-5" />
          {simulasi ? "Mulai Simulasi" : kind === "flashcard" ? "Mulai Flashcard" : "Mulai Latihan"}
        </button>
      </div>
    </main>
  );
}
