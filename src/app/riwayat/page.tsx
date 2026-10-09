import type { Metadata } from "next";
import Link from "next/link";
import { HistoryView } from "@/components/ClientViews";

export const metadata: Metadata = { title: "Riwayat" };

export default function RiwayatPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 font-[Arial,sans-serif]">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Riwayat Hasil</h1>
        <div className="flex gap-3 text-sm">
          <Link href="/" className="text-[#0000b4] underline">Beranda</Link>
          <Link href="/simulasi" className="text-[#0000b4] underline">Simulasi Asli</Link>
          <Link href="/latihan" className="text-[#0000b4] underline">Mode Latihan</Link>
        </div>
      </div>
      <HistoryView />
    </main>
  );
}
