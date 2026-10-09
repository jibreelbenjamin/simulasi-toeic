import type { Metadata } from "next";
import { SavedResultView } from "@/components/ClientViews";

export const metadata: Metadata = { title: "Hasil" };

export default function HasilPage() {
  return <SavedResultView />;
}
