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
  immediate = false,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  /** Render the real value on the FIRST paint (server-seeded hero) instead of tweening up from 0,
   *  so the SSR LCP number is meaningful rather than "0°". The count-up still plays on later value
   *  CHANGES (e.g. anchor → the visitor's city), just not on the initial mount. */
  immediate?: boolean;
}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(immediate ? value : 0);
  const fromRef = useRef(immediate ? value : 0);

  useEffect(() => {
    // Reduced motion: render the final value directly (handled below) — no
    // animation, and crucially no synchronous setState in the effect body.
    if (reduce) return;
    const from = fromRef.current;
    // Already at the target (seeded first paint, or an unchanged re-render) → nothing to tween.
    if (from === value) return;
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
    // Safety net: a hidden / backgrounded tab pauses requestAnimationFrame, which
    // would leave `display` frozen at its start (e.g. 0) indefinitely. Timers are
    // only throttled (not paused), so this snaps to the final value once the
    // animation window has elapsed — when rAF ran normally it's already there, so
    // this is a no-op; when rAF was paused it recovers the real number.
    const settle = setTimeout(() => {
      setDisplay(value);
      fromRef.current = value;
    }, duration * 1000 + 250);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
    };
  }, [value, duration, reduce]);

  return <>{format(reduce ? value : display)}</>;
}
