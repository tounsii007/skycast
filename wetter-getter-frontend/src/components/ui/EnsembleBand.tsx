import type { Locale } from "@/i18n/config";
import type { EnsembleDay } from "@/lib/api";

// Pure-SVG uncertainty band: daily-max envelope (min–max across ~31 ICON ensemble
// members) with the median as a line. No client JS, renders on the server.
export function EnsembleBand({ days, locale }: { days: EnsembleDay[]; locale: Locale }) {
  const W = 640, H = 170, PAD = 26;
  const lo = Math.floor(Math.min(...days.map((d) => d.min)) - 1);
  const hi = Math.ceil(Math.max(...days.map((d) => d.max)) + 1);
  const x = (i: number) => PAD + (i / (days.length - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - ((v - lo) / (hi - lo || 1)) * (H - PAD * 2);

  const bandPath =
    `M ${days.map((d, i) => `${x(i).toFixed(1)} ${y(d.max).toFixed(1)}`).join(" L ")} ` +
    `L ${[...days].reverse().map((d, i) => `${x(days.length - 1 - i).toFixed(1)} ${y(d.min).toFixed(1)}`).join(" L ")} Z`;
  const medianPts = days.map((d, i) => `${x(i).toFixed(1)},${y(d.median).toFixed(1)}`).join(" ");
  const fmtDay = (date: string) =>
    new Date(`${date}T12:00:00`).toLocaleDateString(locale === "en" ? "en-GB" : locale, { weekday: "short" });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Ensemble">
      {[lo, Math.round((lo + hi) / 2), hi].map((v) => (
        <g key={v}>
          <line x1={PAD} x2={W - PAD} y1={y(v)} y2={y(v)} stroke="var(--chart-grid)" strokeWidth="1" />
          <text x={4} y={y(v) + 3} fontSize="10" fill="rgba(148,163,184,0.9)">{v}°</text>
        </g>
      ))}
      <path d={bandPath} fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.35)" strokeWidth="1" />
      <polyline points={medianPts} fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinejoin="round" />
      {days.map((d, i) =>
        i % 2 === 0 ? (
          <text key={d.date} x={x(i)} y={H - 8} fontSize="10" textAnchor="middle" fill="rgba(148,163,184,0.9)">
            {fmtDay(d.date)}
          </text>
        ) : null
      )}
    </svg>
  );
}
