"use client";

import { useSyncExternalStore } from "react";
import { STAGE_WIDTH } from "@/lib/cbt";

/* eslint-disable @next/next/no-img-element -- fixed-size program artwork */

const subscribeResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

/** Zoom factor that fits the 1024-pixel CBT stage into narrow windows. */
export function useStageZoom() {
  return useSyncExternalStore(
    subscribeResize,
    () => Math.min(1, (window.innerWidth - 8) / STAGE_WIDTH),
    () => 1,
  );
}

/**
 * The program window: logo + timer, blue band (section / candidate name), cyan band
 * (part / authorization key), network icon, content, button row and bottom band.
 */
export function Shell({
  section = "",
  name = "",
  part = "",
  authKey = "",
  timer,
  bottom,
  children,
}: {
  section?: string;
  name?: string;
  part?: string;
  authKey?: string;
  timer?: string | null;
  bottom?: React.ReactNode;
  children: React.ReactNode;
}) {
  const zoom = useStageZoom();
  return (
    <div className="cbt fixed inset-0 flex select-none flex-col overflow-hidden">
      <header className="shrink-0">
        <div className="relative h-[72px] overflow-hidden">
          <img
            src="/cbt/toeic-logo.png"
            width={428}
            height={63}
            alt="TOEIC"
            className="absolute left-0 top-[4px] h-[63px] w-auto max-w-none"
            style={{ zoom: Math.max(0.7, zoom) }}
          />
          {timer && (
            <div className="absolute right-3 top-[20px] flex items-center gap-2 text-[18px] tabular-nums">
              <img src="/cbt/stopwatch.png" width={32} height={32} alt="" />
              {timer}
            </div>
          )}
        </div>
        <div className="flex h-[28px] items-center justify-between bg-[#0000b4] pr-3 text-[18px] font-bold text-white">
          <span className="truncate pl-0.5">{section}</span>
          <span className="truncate pl-4">{name}</span>
        </div>
        <div className="flex h-[28px] items-center justify-between bg-[#00ffff] pr-3 text-[18px] font-bold text-black">
          <span className="truncate pl-0.5">{part}</span>
          <span className="pl-4 tabular-nums">{authKey}</span>
        </div>
      </header>

      <main className="relative min-h-0 flex-1 overflow-auto">
        <img src="/cbt/wifi.png" width={22} height={20} alt="" className="absolute left-0 top-[6px] z-10 h-[20px] w-[22px]" />
        {children}
      </main>

      {bottom && (
        <div className="relative h-[54px] shrink-0">
          <div className="relative mx-auto h-full" style={{ width: STAGE_WIDTH, zoom }}>
            {bottom}
          </div>
        </div>
      )}
      <div className="h-[14px] shrink-0 bg-[#0000b4]" />
    </div>
  );
}

/** 1024-pixel coordinate system of the CBT forms, centred and zoomed to fit. */
export function Stage({ height, children }: { height: number; children: React.ReactNode }) {
  const zoom = useStageZoom();
  return (
    <div className="mx-auto pt-[15px]" style={{ width: STAGE_WIDTH, zoom }}>
      <div className="relative" style={{ height }}>
        {children}
      </div>
    </div>
  );
}
