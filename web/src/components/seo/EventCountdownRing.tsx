"use client";

// Countdown ring for the event page: a progress arc that fills as the edition approaches (over a
// 1-year horizon), with the day count in the centre. Complements the localized text badge with a
// visual "how soon" cue. Server passes the raw days + a PRE-LOCALIZED day label (ar/fa digits) +
// the localized aria text. framer-motion `m`, reduced-motion aware.
import { m as motion, useReducedMotion } from "framer-motion";

const R = 18;
const C = 2 * Math.PI * R;

export function EventCountdownRing({ days, dayLabel, ariaLabel, max = 365 }: { days: number; dayLabel: string; ariaLabel: string; max?: number }) {
  const reduce = useReducedMotion();
  const frac = 1 - Math.max(0, Math.min(1, days / max)); // fills as the event approaches
  const offset = C * (1 - frac);
  return (
    <span className="relative inline-grid size-12 shrink-0 place-items-center" role="img" aria-label={ariaLabel} title={ariaLabel}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
        <circle cx="22" cy="22" r={R} fill="none" stroke="currentColor" strokeWidth="3.5" className="text-white/10" />
        <motion.circle
          cx="22" cy="22" r={R} fill="none" stroke="var(--color-brand)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={C}
          {...(reduce ? { strokeDashoffset: offset } : { initial: { strokeDashoffset: C }, animate: { strokeDashoffset: offset }, transition: { duration: 1, ease: "easeOut" } })}
        />
      </svg>
      <span className="tnum text-[11px] font-bold leading-none text-ink">{dayLabel}</span>
    </span>
  );
}
