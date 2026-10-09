import type { Metadata } from "next";
import { ExamView } from "@/components/ClientViews";

export const metadata: Metadata = { title: "Simulasi Ujian" };

export default function SimulasiPage() {
  return <ExamView mode="simulasi" />;
}
