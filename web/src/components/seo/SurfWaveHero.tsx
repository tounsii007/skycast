"use client";

// Animated wave hero for the surf vertical (hub + leaf), bringing it to parity with the
// BeachScene / SkiScene heroes the sibling hubs use. Same title/eyebrow/summary API as ViewHero,
// so it needs no new copy. Two layered SVG swell bands drift horizontally on a seamless loop;
// reduced-motion renders them static. framer-motion `m`.
import { m as motion, useReducedMotion } from "framer-motion";

// Seamless tiling wave path (relative quadratics), width wide enough to translate by one
// wavelength and loop with no seam.
function wavePath(width: number, periods: number, amp: number, baseY: number, height: number): string {
  const wl = width / periods;
  let d = `M0 ${baseY}`;
  for (let i = 0; i < periods; i++) d += ` q ${wl / 4} ${-amp} ${wl / 2} 0 q ${wl / 4} ${amp} ${wl / 2} 0`;
  return `${d} L ${width} ${height} L 0 ${height} Z`;
}

const W = 2400, PERIODS = 8, WL = W / PERIODS;

export function SurfWaveHero({ eyebrow, title, summary, dir = "ltr" }: { eyebrow?: string; title: string; summary?: string; dir?: "ltr" | "rtl" }) {
  const reduce = useReducedMotion();
  const backWave = wavePath(W, PERIODS, 10, 64, 120);
  const frontWave = wavePath(W, PERIODS, 16, 78, 120);

  return (
    <header className="relative min-h-40 overflow-hidden rounded-3xl glass p-5 sm:p-6" dir={dir}>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 150% at 100% 0%, color-mix(in srgb, var(--color-info) 15%, transparent), transparent 60%), linear-gradient(135deg, #0ea5e91f, transparent 55%)" }} />
      {/* Swell bands pinned to the bottom edge. */}
      <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 w-full">
        <motion.path d={backWave} fill="var(--color-info)" opacity={0.14} {...(reduce ? {} : { animate: { x: [0, -WL] }, transition: { duration: 9, repeat: Infinity, ease: "linear" } })} />
        <motion.path d={frontWave} fill="#0ea5e9" opacity={0.22} {...(reduce ? {} : { animate: { x: [0, -WL] }, transition: { duration: 6, repeat: Infinity, ease: "linear" } })} />
      </svg>
      <div className="relative">
        {eyebrow && (
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide" style={{ background: "color-mix(in srgb, var(--color-info) 15%, transparent)", color: "var(--color-info)" }}>
            <span className="inline-block size-1.5 rounded-full" style={{ background: "var(--color-info)" }} />
            {eyebrow}
          </span>
        )}
        <h1 className={`text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl ${eyebrow ? "mt-2.5" : ""}`}>{title}</h1>
        {summary && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{summary}</p>}
      </div>
    </header>
  );
}
