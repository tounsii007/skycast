import type { DayForecast } from "@/lib/types";
import type { Locale } from "@/i18n/config";

// 14-day temperature RANGE chart (pure SVG): a filled band between the daily min/max
// curves with both lines, value + day labels. Fully responsive with a BOUNDED height
// and `meet` scaling so all days always fit — no horizontal overflow, no label overlap.
export function TempRangeChart({ days, locale, fahrenheit = false }: { days: DayForecast[]; locale: Locale; fahrenheit?: boolean }) {
  if (!days || days.length < 2) return null;
  const conv = (c: number) => (fahrenheit ? c * 9 / 5 + 32 : c);
  const W = 960, H = 250, padX = 34, padTop = 30, padBottom = 46;
  const maxV = Math.max(...days.map((d) => conv(d.tempMax)));
  const minV = Math.min(...days.map((d) => conv(d.tempMin)));
  const span = maxV - minV || 1;
  const stepX = (W - 2 * padX) / (days.length - 1);
  const x = (i: number) => padX + i * stepX;
  const y = (v: number) => padTop + (1 - (v - minV) / span) * (H - padTop - padBottom);

  const maxPts = days.map((d, i) => [x(i), y(conv(d.tempMax))] as const);
  const minPts = days.map((d, i) => [x(i), y(conv(d.tempMin))] as const);
  const line = (pts: readonly (readonly [number, number])[]) =>
    pts.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const last = minPts[minPts.length - 1];
  const band = `${line(maxPts)} L${last[0].toFixed(1)},${last[1].toFixed(1)} ${minPts.slice().reverse().map(([px, py]) => `L${px.toFixed(1)},${py.toFixed(1)}`).join(" ")} Z`;

  const dayLabel = (dateStr: string, i: number) => {
    const d = new Date(dateStr + "T12:00:00");
    return i === 0 ? (locale === "en" ? "Now" : locale === "fr" ? "Auj." : "Heute") : d.toLocaleDateString(locale, { weekday: "short" });
  };
  // Keep edge labels inside the box (first left-anchored, last right-anchored).
  const anchor = (i: number): "start" | "middle" | "end" => (i === 0 ? "start" : i === days.length - 1 ? "end" : "middle");
  const nudge = (i: number) => (i === 0 ? -6 : i === days.length - 1 ? 6 : 0);
  // Thin out day labels on very small renders to avoid crowding.
  const showDay = (i: number) => days.length <= 10 || i % 2 === 0 || i === days.length - 1;

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="260" preserveAspectRatio="xMidYMid meet" className="block h-[220px] sm:h-[260px]">
        <defs>
          <linearGradient id="trc-band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path d={band} fill="url(#trc-band)" />
        <path d={line(minPts)} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <path d={line(maxPts)} fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {days.map((d, i) => (
          <g key={d.date}>
            <circle cx={x(i)} cy={y(conv(d.tempMax))} r="3" fill="#f97316" />
            <circle cx={x(i)} cy={y(conv(d.tempMin))} r="3" fill="#38bdf8" />
            <text x={x(i) + nudge(i)} y={y(conv(d.tempMax)) - 9} textAnchor={anchor(i)} fontSize="12.5" fontWeight="600" fill="#f8fafc">{Math.round(conv(d.tempMax))}°</text>
            <text x={x(i) + nudge(i)} y={y(conv(d.tempMin)) + 15} textAnchor={anchor(i)} fontSize="11.5" fill="#94a3b8">{Math.round(conv(d.tempMin))}°</text>
            {showDay(i) && (
              <text x={x(i) + nudge(i)} y={H - 12} textAnchor={anchor(i)} fontSize="11.5" fontWeight="500" fill="#94a3b8">{dayLabel(d.date, i)}</text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
