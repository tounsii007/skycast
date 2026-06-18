"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Count a headline number up from zero to its value on mount (and re-count when
 * the value changes — e.g. a new place loads). The caller owns formatting via
 * `format` so the digits stay locale-correct (native digits, fraction rules).
 * Honours reduced-motion by rendering the final value with no animation.
 */
export function CountUp({
  value,
  format,
  duration = 0.9,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    // Reduced motion: render the final value directly (handled below) — no
    // animation, and crucially no synchronous setState in the effect body.
    if (reduce) return;
    const from = fromRef.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      setDisplay(from + (value - from) * eased); // inside rAF — async, not a cascade
      if (p < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value; // next change tweens from here
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduce]);

  return <>{format(reduce ? value : display)}</>;
}
