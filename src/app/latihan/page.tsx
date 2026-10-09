import type { Metadata } from "next";
import { ExamView } from "@/components/ClientViews";

export const metadata: Metadata = { title: "Latihan" };

export default function LatihanPage() {
  return <ExamView mode="latihan" />;
}
