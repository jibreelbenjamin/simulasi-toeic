"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useHistory } from "@/hooks/useHistory";
import { ResultScreen } from "./exam/ResultScreen";
import { CbtResult } from "./cbt/CbtResult";

export default function SavedResult() {
  const router = useRouter();
  const id = useSearchParams().get("id");
  const history = useHistory();
  const record = (id ? history.find((r) => r.id === id) : history[0]) ?? null;

  if (!record) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Hasil tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">Riwayat hanya tersimpan di browser tempat tes dikerjakan.</p>
        <Link href="/" className="mt-6 inline-block rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-ink">
          Kembali ke beranda
        </Link>
      </main>
    );
  }

  if (record.cbt) return <CbtResult key={record.id} record={record} onDone={() => router.push("/riwayat")} />;
  return <ResultScreen key={record.id} record={record} />;
}
