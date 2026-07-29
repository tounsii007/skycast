// Tide curve for a surf break — the coming ~24 h of sea level as a smooth filled area, with the
// current level and the next high / low marked. Pure presentational server component.
import type { TideState } from "@/lib/surf-tide";

const W = 320, H = 96, PADX = 8, PADT = 12, PADB = 14;

export function SurfTideCurve({ tide, color, ariaLabel }: { tide: TideState; color: string; ariaLabel: string }) {
  const s = tide.series;
  const n = s.length;
  if (n < 2) return null;
  const range = tide.maxM - tide.minM || 1;
  const x = (i: number) => PADX + (i / (n - 1)) * (W - 2 * PADX);
  const y = (m: number) => PADT + (1 - (m - tide.minM) / range) * (H - PADT - PADB);
  const f = (v: number) => v.toFixed(1);

  const line = s.map((p, i) => `${f(x(i))},${f(y(p.m))}`).join(" ");
  const area = `M ${f(x(0))},${f(H - PADB)} L ${s.map((p, i) => `${f(x(i))},${f(y(p.m))}`).join(" L ")} L ${f(x(n - 1))},${f(H - PADB)} Z`;
  const idxOf = (t: string | null | undefined) => (t == null ? -1 : s.findIndex((p) => p.time === t));
  const hi = idxOf(tide.nextHigh?.time);
  const lo = idxOf(tide.nextLow?.time);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full" role="img" aria-label={ariaLabel} preserveAspectRatio="none">
      <defs>
        <linearGradient id="tideFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#tideFill)" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {/* next high / low markers */}
      {hi >= 0 && <circle cx={f(x(hi))} cy={f(y(s[hi].m))} r="3.5" fill={color} />}
      {lo >= 0 && <circle cx={f(x(lo))} cy={f(y(s[lo].m))} r="3.5" fill={color} fillOpacity="0.55" />}
      {/* now */}
      <line x1={f(x(0))} y1={f(PADT - 4)} x2={f(x(0))} y2={f(H - PADB)} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 2" />
      <circle cx={f(x(0))} cy={f(y(tide.levelM))} r="4" fill="currentColor" />
    </svg>
  );
}
