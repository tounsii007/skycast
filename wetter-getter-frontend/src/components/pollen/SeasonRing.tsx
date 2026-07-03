import type { Locale } from "@/i18n/config";

// Static central-European pollen season intensity per month (0–5) — birch/grass
// dominated: ramps up in Feb/Mar, peaks Apr–Jul, fades by Oct.
const SEASON = [0.4, 1.2, 3.2, 4.4, 4.8, 4.4, 3.6, 2.4, 1.2, 0.5, 0.2, 0.2];

function segColor(v: number) {
  if (v < 1) return "#22c55e";
  if (v < 2.5) return "#84cc16";
  if (v < 3.5) return "#facc15";
  if (v < 4.2) return "#f97316";
  return "#ef4444";
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const rad = (a: number) => ((a - 90) * Math.PI) / 180;
  const x0 = cx + r * Math.cos(rad(a0));
  const y0 = cy + r * Math.sin(rad(a0));
  const x1 = cx + r * Math.cos(rad(a1));
  const y1 = cy + r * Math.sin(rad(a1));
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

// 12-segment season donut with localized month labels; current month gets a halo.
export function SeasonRing({ locale, centerTop, centerBottom, ariaLabel }: { locale: Locale; centerTop: string; centerBottom: string; ariaLabel?: string }) {
  const C = 110, R = 78, LABEL_R = 99;
  const month = new Date().getMonth();
  const fmtMonth = (m: number) =>
    new Date(Date.UTC(2026, m, 15)).toLocaleDateString(locale, { month: "short" }).replace(/\.$/, "");

  return (
    <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-[240px]" role="img" aria-label={ariaLabel ?? `${centerTop} ${centerBottom}`}>
      {month != null && (
        <path d={arcPath(C, C, R, month * 30 + 1, (month + 1) * 30 - 1)} stroke="var(--ring-halo)" strokeWidth={19} fill="none" strokeLinecap="round" />
      )}
      {Array.from({ length: 24 }, (_, i) => {
        // Half-month segments; intensity interpolated between neighbouring months.
        const m0 = Math.floor(i / 2);
        const half = i % 2;
        const m1 = (m0 + (half ? 1 : 11)) % 12;
        const v = SEASON[m0] * 0.75 + SEASON[m1] * 0.25;
        const a0 = i * 15 + 1.6;
        const a1 = (i + 1) * 15 - 1.6;
        return <path key={i} d={arcPath(C, C, R, a0, a1)} stroke={segColor(v)} strokeWidth={11} fill="none" strokeLinecap="round" />;
      })}
      {SEASON.map((_, i) => {
        const a = ((i * 30 + 15 - 90) * Math.PI) / 180;
        const x = C + LABEL_R * Math.cos(a);
        const y = C + LABEL_R * Math.sin(a);
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-ink-muted"
            fontSize={9.5}
            fontWeight={i === month ? 700 : 500}
            style={i === month ? { fill: "rgb(var(--ink))" } : undefined}
          >
            {fmtMonth(i)}
          </text>
        );
      })}
      <circle cx={C} cy={C - 20} r={15} fill="rgba(34,197,94,0.12)" stroke="rgba(34,197,94,0.25)" strokeWidth={1} />
      <text x={C} y={C - 14.5} textAnchor="middle" fontSize={16}>🌿</text>
      <text x={C} y={C + 10} textAnchor="middle" className="fill-ink-muted" fontSize={10} fontWeight={600}>{centerTop}</text>
      <text x={C} y={C + 27} textAnchor="middle" style={{ fill: "#facc15" }} fontSize={12.5} fontWeight={700}>{centerBottom}</text>
    </svg>
  );
}
