import type { Metadata } from "next";
import { CbtView } from "@/components/ClientViews";

export const metadata: Metadata = { title: { absolute: "TOEIC CBT" } };

export default function SimulasiPage() {
  return <CbtView />;
}
