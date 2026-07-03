// 7-day pollen history line chart (0–12 scale) with point labels and a band legend.
const W = 700, H = 210, PAD_X = 34, PAD_TOP = 26, PAD_BOT = 30;

function bandColor(v12: number) {
  if (v12 < 2.5) return "#22c55e";
  if (v12 < 5.5) return "#facc15";
  if (v12 < 8.5) return "#ef4444";
  return "#b91c1c";
}

export function HistoryChart({ values, labels, locale, ariaLabel }: { values: number[]; labels: string[]; locale: string; ariaLabel?: string }) {
  const v12 = values.map((v) => +(v * 12 / 5).toFixed(1));
  const x = (i: number) => PAD_X + (i * (W - 2 * PAD_X)) / Math.max(1, v12.length - 1);
  const y = (v: number) => PAD_TOP + (1 - v / 12) * (H - PAD_TOP - PAD_BOT);
  const pts = v12.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${PAD_X},${y(0)} ${pts} ${x(v12.length - 1).toFixed(1)},${y(0)}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={ariaLabel}>
      <defs>
        <linearGradient id="pollen-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 3, 6, 9, 12].map((g) => (
        <g key={g}>
          <line x1={PAD_X} y1={y(g)} x2={W - PAD_X} y2={y(g)} stroke="var(--chart-grid)" strokeWidth="1" />
          <text x={PAD_X - 8} y={y(g) + 3} textAnchor="end" fontSize="10" className="fill-ink-muted">{g}</text>
        </g>
      ))}
      <polygon points={area} fill="url(#pollen-area)" />
      <polyline points={pts} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {v12.map((v, i) => {
        const last = i === v12.length - 1;
        return (
          <g key={i}>
            {last && <circle cx={x(i)} cy={y(v)} r="9" fill={bandColor(v)} opacity="0.22" />}
            <circle cx={x(i)} cy={y(v)} r={last ? 5.5 : 4} fill={bandColor(v)} stroke="var(--pt-stroke)" strokeWidth="1.5" />
            <text x={x(i)} y={y(v) - (last ? 12 : 9)} textAnchor="middle" fontSize={last ? 12 : 10.5} fontWeight="700" className="fill-ink">
              {v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </text>
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="9.5" fontWeight={last ? 700 : 400} className="fill-ink-muted">{labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}
