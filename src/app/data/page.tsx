import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DataIndexView } from "@/components/ClientViews";

export const metadata: Metadata = { title: "Pusat Data" };

export default function DataPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-3.5">
          <span className="rounded bg-brand px-2 py-1 text-xs font-bold tracking-wider text-brand-ink">TOEIC</span>
          <span className="text-sm font-semibold">Simulasi Listening &amp; Reading</span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:py-12">
        <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Beranda
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Pusat Data</h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
          Semua tabel data soal dari program CBT, ditampilkan record per record untuk inspeksi. Kode yang tersimpan
          terenkode ditampilkan dalam bentuk terdekode. Teks yang rusak di sumber disertai teks rekonstruksi yang
          dipakai simulasi, dan kunci jawaban hasil rekonstruksi diberi tanda.
        </p>
        <DataIndexView />
      </main>

      <footer className="border-t border-line bg-surface">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs leading-relaxed text-muted">
          Materi tes TOEIC® merupakan hak cipta Educational Testing Service (ETS). Kolom bertanda rekonstruksi disusun
          dari analisis soal dan transkrip audio, bukan dari kunci resmi.
        </p>
      </footer>
    </div>
  );
}
