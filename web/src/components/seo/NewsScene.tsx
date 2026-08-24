import type { NewsMetric } from "@/lib/seo/news-metrics";
import { newsScene, type NewsScene as Scene } from "@/lib/seo/news-scene";

/**
 * The hero backdrop of a /weather-news ranking — a wash whose colour says what is ranked and whose
 * geometry says where.
 *
 * Rendered on the SERVER as plain inline SVG. That is deliberate: it costs no JavaScript, it is in
 * the HTML a crawler reads, and — because newsScene() is a pure function of (metric, country) — it
 * cannot disagree between the server pass and hydration. The animation is CSS only and collapses
 * under prefers-reduced-motion via the global block in globals.css.
 *
 * Decorative, so `aria-hidden`: the heading and lead directly above it already say everything this
 * says, and a screen reader gains nothing from "a blue wash with twelve falling flakes".
 */
export function NewsScene({ metric, cc, className = "" }: { metric?: NewsMetric; cc: string; className?: string }) {
  const s = newsScene(metric, cc);
  // One id per (metric, country) so two scenes on one page — the topic hub lists several — cannot
  // capture each other's gradients. Both parts are already URL-safe.
  const id = `ns-${metric ?? "hub"}-${(cc || "xx").toLowerCase()}`;
  const y = 100 - s.horizon * 100; // horizon 0..1 → SVG y, measured from the top

  return (
    <div aria-hidden className={`news-scene pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="h-full w-full">
        <defs>
          {/* The light band: the metric's two stops, angled by the country's latitude and hemisphere. */}
          <linearGradient id={`${id}-wash`} x1="0" y1="1" x2="0" y2="0" gradientTransform={`rotate(${s.tilt} 0.5 0.5)`}>
            <stop offset="0%" stopColor={s.from} stopOpacity="0" />
            <stop offset="55%" stopColor={s.from} stopOpacity="0.16" />
            <stop offset="100%" stopColor={s.to} stopOpacity="0.34" />
          </linearGradient>
          {/* A soft pool of light sitting ON the horizon — high near the equator, low near the poles. */}
          <radialGradient id={`${id}-sun`} cx="50%" cy="100%" r="72%">
            <stop offset="0%" stopColor={s.to} stopOpacity="0.4" />
            <stop offset="60%" stopColor={s.from} stopOpacity="0.12" />
            <stop offset="100%" stopColor={s.from} stopOpacity="0" />
          </radialGradient>
          {/* Fades the motif out before it reaches the text, so the heading never fights it. */}
          <linearGradient id={`${id}-veil`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-bg)" stopOpacity="0.55" />
            <stop offset="70%" stopColor="var(--color-bg)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="200" height="100" fill={`url(#${id}-wash)`} />
        <ellipse cx="100" cy={y} rx="130" ry={34 + s.horizon * 40} fill={`url(#${id}-sun)`} />
        <Motif s={s} />
        <rect width="200" height="100" fill={`url(#${id}-veil)`} />
      </svg>
    </div>
  );
}

/** Deterministic pseudo-random in [0,1) from the scene seed and an element index. No Math.random:
 *  the server and the client must lay the motif out identically or React replaces the whole tree. */
function rnd(seed: number, i: number, salt = 0): number {
  const x = Math.sin(seed * 12.9898 + i * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

function Motif({ s }: { s: Scene }) {
  const n = s.density;
  const at = (i: number) => ({ x: rnd(s.seed, i) * 200, y: rnd(s.seed, i, 1) * 100, r: rnd(s.seed, i, 2) });
  const dur = (i: number) => `${(s.period / 6 + (i % 5) * 1.4).toFixed(1)}s`;
  const delay = (i: number) => `-${((i * 1.7) % 9).toFixed(1)}s`;
  const idx = Array.from({ length: n }, (_, i) => i);

  switch (s.motif) {
    case "flakes":
      return <g className="ns-fall">{idx.map((i) => { const p = at(i); return (
        <circle key={i} cx={p.x} cy={p.y} r={0.7 + p.r * 1.5} fill={s.accent} opacity={0.2 + p.r * 0.4}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "drops":
      return <g className="ns-fall">{idx.map((i) => { const p = at(i); return (
        <line key={i} x1={p.x} y1={p.y} x2={p.x - 1.5} y2={p.y + 7 + p.r * 6} stroke={s.accent} strokeWidth={0.7}
          strokeLinecap="round" opacity={0.18 + p.r * 0.35} style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "streaks":
      return <g className="ns-blow">{idx.map((i) => { const p = at(i); return (
        <line key={i} x1={p.x} y1={p.y} x2={p.x + 16 + p.r * 26} y2={p.y - 1 - p.r * 2} stroke={s.accent} strokeWidth={0.6 + p.r}
          strokeLinecap="round" opacity={0.14 + p.r * 0.3} style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "rays":
      return <g className="ns-pulse">{idx.map((i) => { const p = at(i); const a = (i / n) * 180 - 90 + s.tilt; return (
        <line key={i} x1={100} y1={100 - s.horizon * 100} x2={100 + Math.cos((a * Math.PI) / 180) * 120}
          y2={100 - s.horizon * 100 + Math.sin((a * Math.PI) / 180) * 120} stroke={s.accent} strokeWidth={0.5 + p.r * 0.9}
          opacity={0.07 + p.r * 0.14} style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "crystals":
      return <g className="ns-pulse">{idx.map((i) => { const p = at(i); const k = 2 + p.r * 3; return (
        <g key={i} opacity={0.18 + p.r * 0.34} style={{ animationDuration: dur(i), animationDelay: delay(i) }}>
          <line x1={p.x - k} y1={p.y} x2={p.x + k} y2={p.y} stroke={s.accent} strokeWidth={0.5} />
          <line x1={p.x} y1={p.y - k} x2={p.x} y2={p.y + k} stroke={s.accent} strokeWidth={0.5} />
        </g>); })}</g>;

    case "bands":
      return <g className="ns-blow">{idx.map((i) => { const p = at(i); return (
        <rect key={i} x={-20} y={p.y} width={240} height={0.8 + p.r * 2.4} fill={s.accent} opacity={0.06 + p.r * 0.14}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "haze":
      return <g className="ns-blow">{idx.map((i) => { const p = at(i); return (
        <ellipse key={i} cx={p.x} cy={p.y} rx={18 + p.r * 34} ry={4 + p.r * 8} fill={s.accent} opacity={0.05 + p.r * 0.1}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "motes":
      return <g className="ns-pulse">{idx.map((i) => { const p = at(i); return (
        <circle key={i} cx={p.x} cy={p.y} r={0.5 + p.r * 0.9} fill={s.accent} opacity={0.2 + p.r * 0.4}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "waves":
      return <g className="ns-blow">{idx.map((i) => { const p = at(i); const w = 26 + p.r * 30; return (
        <path key={i} d={`M${p.x - w} ${p.y} q${w / 2} ${-3 - p.r * 4} ${w} 0 q${w / 2} ${3 + p.r * 4} ${w} 0`}
          fill="none" stroke={s.accent} strokeWidth={0.6} opacity={0.12 + p.r * 0.24}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "embers":
      return <g className="ns-rise">{idx.map((i) => { const p = at(i); return (
        <circle key={i} cx={p.x} cy={p.y} r={0.6 + p.r * 1.2} fill={s.accent} opacity={0.24 + p.r * 0.4}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "cracks":
      return <g className="ns-pulse">{idx.map((i) => { const p = at(i); const k = 8 + p.r * 18; return (
        <path key={i} d={`M${p.x} ${p.y} l${k * 0.4} ${k * 0.2} l${k * 0.3} ${-k * 0.25} l${k * 0.3} ${k * 0.3}`}
          fill="none" stroke={s.accent} strokeWidth={0.5} opacity={0.1 + p.r * 0.2}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;

    case "bloom":
      return <g className="ns-pulse">{idx.map((i) => { const p = at(i); return (
        <circle key={i} cx={p.x} cy={p.y} r={6 + p.r * 16} fill={s.accent} opacity={0.04 + p.r * 0.08}
          style={{ animationDuration: dur(i), animationDelay: delay(i) }} />); })}</g>;
  }
}
