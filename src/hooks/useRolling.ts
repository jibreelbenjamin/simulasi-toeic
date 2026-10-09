"use client";

import { useEffect, useState } from "react";
import { randomLike } from "@/lib/credentials";

/**
 * Slot-machine reveal of `target`: every character spins through random values and
 * the characters lock in one by one from the left.
 */
export function useRolling(target: string, { delay = 0, spin = 450, stagger = 75 } = {}) {
  const [state, setState] = useState({ target, shown: "", settled: 0 });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let raf = 0;
    let last = -Infinity;
    const tick = (t: number) => {
      const elapsed = t - start - delay;
      const settled = reduce
        ? target.length
        : Math.max(0, Math.min(target.length, Math.floor((elapsed - spin) / stagger) + 1));
      if (elapsed >= 0 && (t - last >= 45 || settled === target.length)) {
        last = t;
        const shown = [...target].map((c, i) => (i < settled ? c : randomLike(c))).join("");
        setState({ target, shown, settled });
      }
      if (settled < target.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, delay, spin, stagger]);

  // Until the effect catches up with a new target, show nothing settled.
  const current = state.target === target ? state : { shown: "", settled: 0 };
  return { shown: current.shown, settled: current.settled, done: current.settled >= target.length };
}
