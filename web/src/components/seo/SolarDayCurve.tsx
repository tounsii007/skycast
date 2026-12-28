// A modern, self-contained SVG of today's PV output curve: the actual expected output as a
// gold gradient area, the CLEAR-SKY envelope as a dashed line above it, and the gap between
// them read directly as the cloud loss. Server-rendered pure SVG (no client JS, no chart lib),
// responsive via viewBox, theme-aware via CSS custom properties, and robust to sparse/degenerate
// data (renders nothing below two points). Points are the daylight hours only.
import { fmtNum } from "@/lib/units";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { labelSep } from "@/lib/i18n-punctuation";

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
        sub: `${clearLegend}${labelSep(bcp)}${f2(p.clear)} kW/kWp`,
        delta: lossPct != null ? `−${lossPct}%` : undefined,
        deltaColor: "var(--color-warn)",
        accent: "var(--color-hot)",
      },
    };
  });

  const curveAria = `${actualLegend} vs ${clearLegend}`;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <figure className="mt-5">
      {/* Feste Bandhoehe statt `h-auto`: die viewBox ist 320 breit, die Karte auf dem Schreib-
          tisch 1.126 — das SVG wuchs also auf das 3,5-Fache und mit ihm ALLES darin. Die
          Achsenbeschriftung stand nominal auf 8 px und mass am Schirm 32, mehr als das Doppelte
          der 14-px-Kartenueberschrift, und die Karte war 464 px hoch fuer eine Tageskurve
          (gemessen 26.09.2026 auf /de/solar-weather/germany/berlin, 1440 px).
          Jetzt traegt das SVG nur noch die Geometrie: die Striche halten ihre Staerke ueber
          `non-scaling-stroke`, und Spitzenpunkt wie Achse sind HTML in fester Schriftgroesse —
          dieselbe Aufteilung, die die UV-Kurve schon hat. */}
      <ScrubOverlay cols={cols} ariaLabel={curveAria} className="h-40 sm:h-48">
      <svg viewBox={`0 0 ${W} ${H}`} className="block size-full" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-hot)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-hot)" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        {/* Clear-sky envelope: faint fill + dashed line above the actual output. */}
        <path d={area((p) => p.clear)} fill="var(--color-warn)" fillOpacity="0.06" />
        <path d={line((p) => p.clear)} fill="none" stroke="var(--color-warn)" strokeOpacity="0.55" strokeWidth="1.3" strokeDasharray="3 2.5" vectorEffect="non-scaling-stroke" />
        {/* Actual output area + line. */}
        <path d={area((p) => p.actual)} fill={`url(#${gid})`} />
        <path d={line((p) => p.actual)} fill="none" stroke="var(--color-hot)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {/* Peak marker: nur die Lotlinie liegt im SVG — ein `circle` waere unter
            `preserveAspectRatio="none"` zur Ellipse verzerrt worden. */}
        <line x1={peakX} y1={peakY} x2={peakX} y2={baseY} stroke="var(--color-hot)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Spitzenpunkt und sein Wert, in fester Groesse ueber der Kurve. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-[1.5px] ring-bg"
        style={{ left: pct(peakX, W), top: pct(peakY, H), background: "var(--color-hot)" }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+6px)] whitespace-nowrap text-[10px] font-bold tnum text-ink"
        style={{ left: pct(peakX, W), top: pct(peakY, H) }}
      >
        {fmtNum(points[pk].actual, bcp, { maximumFractionDigits: 1 })}
      </span>
      {/* X-Achse: die drei Stunden im Polster, das die viewBox unten schon freilaesst. */}
      {tickIdx.map((i, k) => (
        <span
          key={i}
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0.5 text-[10px] tnum text-ink-dim ${k === 0 ? "" : k === tickIdx.length - 1 ? "-translate-x-full" : "-translate-x-1/2"}`}
          style={{ left: pct(x(i), W) }}
        >
          {points[i].label}
        </span>
      ))}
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
