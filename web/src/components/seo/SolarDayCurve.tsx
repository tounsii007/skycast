// A modern, self-contained SVG of today's PV output curve: the actual expected output as a
// gold gradient area, the CLEAR-SKY envelope as a dashed line above it, and the gap between
// them read directly as the cloud loss. Server-rendered pure SVG (no client JS, no chart lib),
// responsive via viewBox, theme-aware via CSS custom properties, and robust to sparse/degenerate
// data (renders nothing below two points). Points are the daylight hours only.
import { fmtNum } from "@/lib/units";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";

export interface SolarCurvePoint {
  /** "HH:MM" axis label. */
  label: string;
  /** Actual expected AC output for the hour, kW/kWp. */
  actual: number;
  /** Clear-sky potential output for the hour, kW/kWp. */
  clear: number;
}

const W = 320;
const H = 132;
const PAD_X = 6;
const PAD_TOP = 10;
const PAD_BOTTOM = 20;

export function SolarDayCurve({
  points,
  bcp,
  peakLabelText,
  actualLegend,
  clearLegend,
}: {
  points: SolarCurvePoint[];
  bcp: string;
  peakLabelText: string;
  actualLegend: string;
  clearLegend: string;
}) {
  if (!Array.isArray(points) || points.length < 2) return null;
  const n = points.length;
  const maxY = Math.max(0.001, ...points.map((p) => Math.max(p.actual, p.clear)));
  const x = (i: number) => PAD_X + (i / (n - 1)) * (W - 2 * PAD_X);
  const y = (v: number) => PAD_TOP + (1 - Math.max(0, v) / maxY) * (H - PAD_TOP - PAD_BOTTOM);
  const baseY = y(0);

  const line = (sel: (p: SolarCurvePoint) => number) => points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(sel(p)).toFixed(1)}`).join(" ");
  const area = (sel: (p: SolarCurvePoint) => number) =>
    `M${x(0).toFixed(1)},${baseY.toFixed(1)} ` +
    points.map((p, i) => `L${x(i).toFixed(1)},${y(sel(p)).toFixed(1)}`).join(" ") +
    ` L${x(n - 1).toFixed(1)},${baseY.toFixed(1)} Z`;

  // Peak of the ACTUAL output → marker.
  let pk = 0;
  for (let i = 1; i < n; i++) if (points[i].actual > points[pk].actual) pk = i;
  const peakX = x(pk);
  const peakY = y(points[pk].actual);

  // A few x-axis ticks (start, middle, end) to keep the axis readable.
  const tickIdx = [0, Math.floor((n - 1) / 2), n - 1];

  const gid = "solarArea"; // single instance per page; the gradient id is page-unique enough here

  // One hover column per daylight hour — time, actual output, clear-sky potential, cloud loss.
  const f2 = (v: number) => fmtNum(v, bcp, { maximumFractionDigits: 2 });
  const cols: ScrubCol[] = points.map((p, i) => {
    const lossPct = p.clear > 0 ? Math.max(0, Math.round((1 - p.actual / p.clear) * 100)) : null;
    return {
      xPct: (x(i) / W) * 100,
      yPct: (y(p.actual) / H) * 100,
      accent: "var(--color-hot)",
      content: {
        label: p.label,
        value: `${f2(p.actual)} kW/kWp`,
        sub: `${clearLegend}: ${f2(p.clear)} kW/kWp`,
        delta: lossPct != null ? `−${lossPct}%` : undefined,
        deltaColor: "var(--color-warn)",
        accent: "var(--color-hot)",
      },
    };
  });

  const curveAria = `${actualLegend} vs ${clearLegend}`;
  return (
    <figure className="mt-5">
      <ScrubOverlay cols={cols} ariaLabel={curveAria}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-hot)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-hot)" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        {/* Clear-sky envelope: faint fill + dashed line above the actual output. */}
        <path d={area((p) => p.clear)} fill="var(--color-warn)" fillOpacity="0.06" />
        <path d={line((p) => p.clear)} fill="none" stroke="var(--color-warn)" strokeOpacity="0.55" strokeWidth="1.3" strokeDasharray="3 2.5" />
        {/* Actual output area + line. */}
        <path d={area((p) => p.actual)} fill={`url(#${gid})`} />
        <path d={line((p) => p.actual)} fill="none" stroke="var(--color-hot)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {/* Peak marker. */}
        <line x1={peakX} y1={peakY} x2={peakX} y2={baseY} stroke="var(--color-hot)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />
        <circle cx={peakX} cy={peakY} r="3.2" fill="var(--color-hot)" stroke="var(--color-bg)" strokeWidth="1.4" />
        <text x={Math.min(W - 40, Math.max(4, peakX - 10))} y={Math.max(9, peakY - 6)} className="fill-ink" fontSize="9" fontWeight="700">
          {fmtNum(points[pk].actual, bcp, { maximumFractionDigits: 1 })}
        </text>
        {/* X-axis hour ticks. */}
        {tickIdx.map((i, k) => (
          <text key={i} x={x(i)} y={H - 6} className="fill-ink-dim" fontSize="8" textAnchor={k === 0 ? "start" : k === tickIdx.length - 1 ? "end" : "middle"}>
            {points[i].label}
          </text>
        ))}
      </svg>
      </ScrubOverlay>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-ink-dim">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-3.5 rounded-full" style={{ background: "var(--color-hot)" }} aria-hidden="true" />
          {actualLegend}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0 w-3.5 border-t-2 border-dashed" style={{ borderColor: "var(--color-warn)" }} aria-hidden="true" />
          {clearLegend}
        </span>
        <span className="ms-auto opacity-80">{peakLabelText}</span>
      </figcaption>
    </figure>
  );
}
