import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Clock,
  Database,
  Headphones,
  KeyRound,
  ListChecks,
  Monitor,
  Repeat,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { HistoryView } from "@/components/ClientViews";

/** Onboarding: choose the original CBT simulation or free practice. */
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center gap-2.5 px-4 py-3.5">
          <span className="rounded bg-brand px-2 py-1 text-xs font-bold tracking-wider text-brand-ink">TOEIC</span>
          <span className="text-sm font-semibold">Simulasi Listening &amp; Reading</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:py-14">
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Pilih mode tes</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          200 soal TOEIC Listening &amp; Reading lengkap dengan audio, foto, dan teks bacaan. Coba ujian seperti aslinya,
          atau latih Part tertentu dulu.
        </p>

        <div className="mt-6 flex gap-3 rounded-xl border border-warn/30 bg-warn-soft p-4 text-sm text-ink md:hidden">
          <Monitor className="mt-0.5 h-5 w-5 shrink-0 text-warn" />
          <p>
            Kamu membuka dari layar kecil. Simulasi asli paling nyaman di <b>desktop/laptop</b>; di ponsel tampilannya
            diperkecil.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/simulasi"
            className="group flex flex-col rounded-2xl border border-brand bg-brand p-6 text-brand-ink shadow-sm transition hover:shadow-md"
          >
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium">
                <Clock className="h-3.5 w-3.5" /> ±2 jam
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-brand">
                <Monitor className="h-3.5 w-3.5" /> Disarankan pakai desktop*
              </span>
            </div>
            <h2 className="mt-4 text-xl font-semibold">Simulasi Asli</h2>
            <p className="mt-1 text-sm text-white/85">Tampilan dan alur program TOEIC CBT yang dipakai saat ujian.</p>
            <ul className="mt-4 space-y-1.5 text-sm text-white/85">
              <li className="flex gap-2">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0" /> Login, identitas peserta, dan kuesioner
              </li>
              <li className="flex gap-2">
                <Headphones className="mt-0.5 h-4 w-4 shrink-0" /> Listening 100 soal, audio berjalan otomatis
              </li>
              <li className="flex gap-2">
                <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0" /> Reading 100 soal dalam 75 menit
              </li>
              <li className="flex gap-2">
                <ListChecks className="mt-0.5 h-4 w-4 shrink-0" /> Score report + pembahasan per soal
              </li>
            </ul>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">
              Mulai simulasi <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            href="/latihan"
            className="group flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:border-line-strong hover:shadow-md"
          >
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
                <Repeat className="h-3.5 w-3.5" /> Bebas waktu
              </span>
            </div>
            <h2 className="mt-4 text-xl font-semibold">Mode Latihan</h2>
            <p className="mt-1 text-sm text-muted">Belajar per Part dengan kunci dan transkrip.</p>
            <ul className="mt-4 space-y-1.5 text-sm text-muted">
              <li className="flex gap-2">
                <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0" /> Tipe soal atau flashcard, Part bebas dipilih
              </li>
              <li className="flex gap-2">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" /> Putar ulang &amp; jeda audio sesuka hati
              </li>
              <li className="flex gap-2">
                <ListChecks className="mt-0.5 h-4 w-4 shrink-0" /> Cek jawaban + transkrip per soal
              </li>
            </ul>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-brand">
              Mulai latihan <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          * Simulasi asli memakai layar 1024 piksel seperti program aslinya, jadi paling pas di desktop/laptop dengan
          headphone atau speaker.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {(
            [
              ["/daftar-soal", ListChecks, "Daftar Soal & Jawaban", "200 soal dengan kunci jawaban dan transkrip audio, disaring per Part."],
              ["/data", Database, "Pusat Data", "Transparansi hasil analisis inspeksi program CBT TOEIC, record per record."],
            ] as const
          ).map(([href, Icon, label, note]) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:border-line-strong hover:shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted">{note}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>

        <HistoryView />
      </main>

      <footer className="border-t border-line bg-surface">
        <p className="mx-auto max-w-5xl px-4 py-5 text-xs leading-relaxed text-muted">
          Materi tes TOEIC® merupakan hak cipta Educational Testing Service (ETS). Kunci jawaban pada aplikasi ini disusun
          dari analisis soal dan transkrip audio, bukan kunci resmi; skor yang ditampilkan adalah estimasi.
        </p>
      </footer>
    </div>
  );
}
