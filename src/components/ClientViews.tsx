"use client";

// The exam reads localStorage and drives an <audio> element, so it renders on the client only.
import dynamic from "next/dynamic";
import type { Mode } from "@/lib/exam-types";

function Loading() {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center text-sm text-muted">
      <span className="pulse-dot mr-2 inline-block h-2 w-2 rounded-full bg-accent" />
      Memuat…
    </div>
  );
}

const ExamApp = dynamic(() => import("./exam/ExamApp"), { ssr: false, loading: Loading });
const CbtApp = dynamic(() => import("./cbt/CbtApp"), { ssr: false, loading: () => null });
const HistoryList = dynamic(() => import("./HistoryList"), { ssr: false, loading: () => null });
const SavedResult = dynamic(() => import("./SavedResult"), { ssr: false, loading: Loading });
const DataIndex = dynamic(() => import("./data/DataIndex"), { ssr: false, loading: Loading });

export const ExamView = ({ mode }: { mode: Mode }) => <ExamApp mode={mode} />;
export const CbtView = () => <CbtApp />;
export const HistoryView = () => <HistoryList />;
export const SavedResultView = () => <SavedResult />;
export const DataIndexView = () => <DataIndex />;
