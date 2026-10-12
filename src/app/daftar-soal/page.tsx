import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import QuestionList from "@/components/QuestionList";

export const metadata: Metadata = { title: "Daftar Soal & Jawaban" };

export default function DaftarSoalPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-4xl items-center gap-2.5 px-4 py-3.5">
          <span className="rounded bg-brand px-2 py-1 text-xs font-bold tracking-wider text-brand-ink">TOEIC</span>
          <span className="text-sm font-semibold">Simulasi Listening &amp; Reading</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:py-12">
        <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Beranda
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Daftar Soal &amp; Jawaban</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          200 soal dengan kunci jawaban dan transkrip audio, disaring per Part. Kunci disusun dari analisis soal dan
          transkrip audio, bukan kunci resmi ETS.
        </p>
        <QuestionList />
      </main>
    </div>
  );
}
