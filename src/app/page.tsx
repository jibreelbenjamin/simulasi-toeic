import Link from "next/link";
import { ArrowRight, BookOpenCheck, Clock, Headphones, ListChecks, Repeat } from "lucide-react";
import { HistoryView } from "@/components/ClientViews";
import { PART_INFO } from "@/lib/scoring";

const PART_DESC: Record<number, string> = {
  1: "Pilih pernyataan yang paling tepat menggambarkan foto.",
  2: "Pilih tanggapan terbaik untuk pertanyaan/pernyataan.",
  3: "Percakapan dua atau tiga orang, 3 soal per percakapan.",
  4: "Monolog singkat, 3 soal per monolog.",
  5: "Lengkapi kalimat dengan kata/frasa yang tepat.",
  6: "Lengkapi teks dengan kata, frasa, atau kalimat.",
  7: "Pahami teks tunggal maupun ganda (email, artikel, chat).",
};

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
        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Simulasi TOEIC Listening &amp; Reading berbasis komputer
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          200 soal lengkap dengan audio, foto, grafik, dan teks bacaan — urutan dan waktunya mengikuti tes sebenarnya,
          diakhiri estimasi skor 10–990 dan pembahasan per soal.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href="/simulasi"
            className="group flex flex-col rounded-2xl border border-brand bg-brand p-6 text-brand-ink shadow-sm transition hover:shadow-md"
          >
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium">
              <Clock className="h-3.5 w-3.5" /> ±2 jam
            </span>
            <h2 className="mt-4 text-xl font-semibold">Simulasi Ujian Penuh</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-white/85">
              <li className="flex gap-2">
                <Headphones className="mt-0.5 h-4 w-4 shrink-0" /> Listening 100 soal, audio diputar sekali & otomatis
              </li>
              <li className="flex gap-2">
                <BookOpenCheck className="mt-0.5 h-4 w-4 shrink-0" /> Reading 100 soal dalam 75 menit
              </li>
              <li className="flex gap-2">
                <ListChecks className="mt-0.5 h-4 w-4 shrink-0" /> Estimasi skor + pembahasan
              </li>
            </ul>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
              Mulai simulasi <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>

          <Link
            href="/latihan"
            className="group flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:border-line-strong hover:shadow-md"
          >
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
              <Repeat className="h-3.5 w-3.5" /> Bebas waktu
            </span>
            <h2 className="mt-4 text-xl font-semibold">Latihan per Part</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-muted">
              <li>Pilih Part yang ingin dilatih</li>
              <li>Putar ulang & jeda audio sesuka hati</li>
              <li>Cek jawaban + transkrip audio per soal</li>
            </ul>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
              Mulai latihan <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>

        <section className="mt-12">
          <h2 className="text-lg font-semibold">Struktur tes</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Part</th>
                  <th className="px-4 py-2.5 font-semibold">Soal</th>
                  <th className="hidden px-4 py-2.5 font-semibold sm:table-cell">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(PART_INFO).map(([p, info]) => (
                  <tr key={p} className="border-t border-line">
                    <td className="px-4 py-3">
                      <span className="font-medium">
                        {Number(p) <= 4 ? "Listening" : "Reading"} · Part {p}
                      </span>
                      <span className="block text-xs text-muted">{info.name}</span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-muted">
                      {info.range[0]}–{info.range[1]}
                    </td>
                    <td className="hidden px-4 py-3 text-muted sm:table-cell">{PART_DESC[Number(p)]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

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
