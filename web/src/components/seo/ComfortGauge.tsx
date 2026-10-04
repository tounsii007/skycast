"use client";

import { useEffect, useId, useRef, useState } from "react";
import { tint } from "@/lib/colors";
import { m as motion, useReducedMotion } from "framer-motion";

/**
 * The travel-comfort dial of /best-time-to-visit: a gradient arc over a soft glow, with the score,
 * its scale and — new — the VERDICT WORD under it, so the number says what it means instead of
 * leaving the reader to guess where 63 sits on a scale they have never seen.
 *
 * THE BUG THIS REWRITE FIXES. The old version counted the number up from 0 with
 * `useState(0)` + an effect, and `useReducedMotion()` is false on the server — so every
 * best-time page SERVED, and every crawler indexed, a dial reading **0 /100**. Measured in the
 * raw HTML of /best-time-to-visit/bali on 04.10.2026: `0 /100` with the real value only in the
 * SVG's aria-label. The count-up is gone; the number now renders its true value in the first
 * byte of HTML and on the first client render, so there is nothing to hydrate around. The arc
 * still sweeps and the figure still rises into place — motion that cannot lie about a value,
 * because it animates geometry and opacity rather than the text.
 *
 * ACCESSIBILITY. The SVG is decorative (`aria-hidden`) and the score, scale and verdict are real
 * text. The old `role="img" aria-label="63 / 100"` made the arc an image whose name REPLACED the
 * text inside it, so a screen reader heard the bare pair of numbers and never the word — the same
 * trap as in the mountain tiles. See `aria-label`-shaped findings in the a11y guards.
 */
export function ComfortGauge({
  value,
  color,
  size = 104,
  verdict,
}: {
  value: number;
  color: string;
  size?: number;
  /** The band word for this score ("Ideal", "Off-season", …). Already localized by the caller. */
  verdict?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  const reduce = useReducedMotion();
  const R = 42;
  const C = 2 * Math.PI * R;
  const frac = Math.max(0, Math.min(1, value / 100));
  // The arc sweep is a one-shot reveal, not a value binding: it runs once after mount and the
  // resting state is always the true value. `shown` starts true so the server and the first
  // client render agree on the final geometry; the effect rewinds it for the animation only.
  const [swept, setSwept] = useState(true);
  const first = useRef(true);
  useEffect(() => {
    if (reduce || !first.current) return;
    first.current = false;
    setSwept(false);
    const id = requestAnimationFrame(() => setSwept(true));
    return () => cancelAnimationFrame(id);
  }, [reduce]);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      {/* soft pulsing glow */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-full blur-2xl" style={{ background: color, opacity: 0.28, animation: reduce ? undefined : "cg-pulse 3.6s ease-in-out infinite" }} />
      <style>{`@keyframes cg-pulse{0%,100%{opacity:.20;transform:scale(.94)}50%{opacity:.34;transform:scale(1.04)}}`}</style>

      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={`cg${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.55" />
            <stop offset="1" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-veil-strong)" strokeWidth="7" />
        <circle
          cx="50" cy="50" r={R} fill="none" stroke={`url(#cg${uid})`} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={swept ? C * (1 - frac) : C}
          style={{ filter: `drop-shadow(0 0 6px ${tint(color, 40)})`, transition: reduce ? undefined : "stroke-dashoffset 1.25s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>

      <div className="absolute flex flex-col items-center leading-none">
        <motion.span
          className="text-[2.1rem] font-bold tnum"
          style={{ color, textShadow: `0 0 18px ${tint(color, 33)}` }}
          initial={reduce ? false : { opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {value}
        </motion.span>
        {/* dir="ltr": "/100" is a neutral-plus-digits run, and inside an RTL page the bidi
            algorithm moves the slash to the other end — measured on /ar as "100/" (04.10.2026).
            The same rule the month table already applies to "43 mm" and "23 km/h". */}
        <span dir="ltr" className="mt-0.5 text-[10px] font-medium text-ink-dim tnum">/100</span>
        {verdict && (
          <span className="mt-1 max-w-[6.5rem] truncate text-center text-[11px] font-semibold" style={{ color }} title={verdict}>
            {verdict}
          </span>
        )}
      </div>
    </div>
  );
}
