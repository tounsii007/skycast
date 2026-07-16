"use client";

import { useEffect, useId, useState } from "react";
import { tint } from "@/lib/colors";
import { animate, m as motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

/**
 * A modern animated score dial for the best-time "Comfort" verdict. On mount the gradient
 * arc sweeps from empty to the value while the centre number counts up 0 → value, over a
 * soft radial glow. Respects prefers-reduced-motion (shows the final state, no motion).
 * Client component (framer-motion). `color` is the accent; the gradient lightens toward it.
 */
export function ComfortGauge({ value, color, size = 104 }: { value: number; color: string; size?: number }) {
  const uid = useId().replace(/[:]/g, "");
  const reduce = useReducedMotion();
  const R = 42;
  const C = 2 * Math.PI * R;
  const frac = Math.max(0, Math.min(1, value / 100));

  const mv = useMotionValue(reduce ? value : 0);
  const [display, setDisplay] = useState(reduce ? value : 0);
  const offset = useTransform(mv, (v) => C * (1 - Math.max(0, Math.min(1, v / 100))));

  useEffect(() => {
    if (reduce) { setDisplay(value); mv.set(value); return; }
    const controls = animate(mv, value, { duration: 1.25, ease: [0.2, 0.8, 0.2, 1], onUpdate: (v) => setDisplay(Math.round(v)) });
    return () => controls.stop();
  }, [value, reduce, mv]);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      {/* soft pulsing glow */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-full blur-2xl" style={{ background: color, opacity: 0.28, animation: reduce ? undefined : "cg-pulse 3.6s ease-in-out infinite" }} />
      <style>{`@keyframes cg-pulse{0%,100%{opacity:.20;transform:scale(.94)}50%{opacity:.34;transform:scale(1.04)}}`}</style>

      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90" role="img" aria-label={`${value} / 100`}>
        <defs>
          <linearGradient id={`cg${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.55" />
            <stop offset="1" stopColor={color} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="7" />
        <motion.circle
          cx="50" cy="50" r={R} fill="none" stroke={`url(#cg${uid})`} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={C} style={{ strokeDashoffset: offset, filter: `drop-shadow(0 0 6px ${tint(color, 40)})` }}
          initial={{ strokeDashoffset: reduce ? C * (1 - frac) : C }}
        />
      </svg>

      <div className="absolute flex flex-col items-center leading-none">
        <span className="text-[2.1rem] font-bold tnum" style={{ color, textShadow: `0 0 18px ${tint(color, 33)}` }}>{display}</span>
        <span className="mt-0.5 text-[10px] font-medium text-ink-dim tnum">/100</span>
      </div>
    </div>
  );
}
