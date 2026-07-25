// Server-rendered SVG charts for the flood-risk / river-weather views. All pure (no client
// JS): they take already-computed numbers and emit static, crawlable SVG that scales to its
// container. Colours come from the shared --color-* tokens via ACCENTS so light/dark both work.
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import type { FloodForecastDay } from "@/lib/flood-server";

const num = (v: number, bcp: string) =>
  fmtNum(v, bcp, v >= 100 ? { maximumFractionDigits: 0 } : { maximumFractionDigits: v >= 10 ? 1 : 2 });

/** Round a value up to a clean axis maximum (1/2/5 × 10ⁿ). */
function niceMax(v: number): number {
  if (v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const base = Math.pow(10, exp);
  const f = v / base;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return step * base;
}

/* ── Ensemble forecast spread ─────────────────────────────────────────────────── */
export function EnsembleChart({
  days,
  bcp,
  unit,
  maxDays = 120,
  medianLabel,
  rangeLabel,
}: {
  days: FloodForecastDay[];
  bcp: string;
  unit: string;
  maxDays?: number;
  medianLabel: string;
  rangeLabel: string;
}) {
  const rows = days.slice(0, maxDays).filter((d) => d.discharge != null || d.median != null);
  if (rows.length < 3) return null;
  const W = 720;
  const H = 220;
  const padL = 46;
  const padR = 12;
  const padT = 10;
  const padB = 22;
  const iw = W - padL - padR;
  const ih = H - padT - padB;

  let hi = 0;
  for (const d of rows) hi = Math.max(hi, d.max ?? d.p75 ?? d.discharge ?? 0);
  const yMax = niceMax(hi);
  const x = (i: number) => padL + (i / (rows.length - 1)) * iw;
  const y = (v: number) => padT + ih - (Math.max(0, Math.min(yMax, v)) / yMax) * ih;
  const val = (d: FloodForecastDay, k: keyof FloodForecastDay) => (typeof d[k] === "number" ? (d[k] as number) : d.discharge ?? d.median ?? 0);

  const band = (lo: keyof FloodForecastDay, up: keyof FloodForecastDay) => {
    const top = rows.map((d, i) => `${x(i).toFixed(1)},${y(val(d, up)).toFixed(1)}`);
    const bot = rows.map((d, i) => `${x(i).toFixed(1)},${y(val(d, lo)).toFixed(1)}`).reverse();
    return `M${top.join(" L")} L${bot.join(" L")} Z`;
  };
  const line = (k: keyof FloodForecastDay) => `M${rows.map((d, i) => `${x(i).toFixed(1)},${y(val(d, k)).toFixed(1)}`).join(" L")}`;

  // Month boundaries as x-axis ticks.
  const ticks: { i: number; label: string }[] = [];
  let lastM = "";
  rows.forEach((d, i) => {
    const m = d.date.slice(0, 7);
    if (m !== lastM) {
      lastM = m;
      ticks.push({ i, label: new Intl.DateTimeFormat(bcp, { month: "short" }).format(new Date(`${d.date}T00:00:00Z`)) });
    }
  });
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={`${rangeLabel} · ${medianLabel}`}>
      {yTicks.map((t) => (
        <g key={t.v}>
          <line x1={padL} x2={W - padR} y1={t.yy} y2={t.yy} stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />
          <text x={padL - 6} y={t.yy + 3} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.55}>{num(t.v, bcp)}</text>
        </g>
      ))}
      <path d={band("min", "max")} fill={ACCENTS.info} fillOpacity={0.14} />
      <path d={band("p25", "p75")} fill={ACCENTS.info} fillOpacity={0.28} />
      <path d={line("median")} fill="none" stroke={ACCENTS.info} strokeWidth={2} />
      {ticks.map((t) => (
        <text key={t.i} x={x(t.i)} y={H - 6} textAnchor="middle" fontSize={10} fill="currentColor" fillOpacity={0.55}>{t.label}</text>
      ))}
      <text x={padL} y={padT + 8} fontSize={10} fill="currentColor" fillOpacity={0.55}>{unit}</text>
    </svg>
  );
}

/* ── Monthly flow pattern (12 bars: mean + high-water cap) ─────────────────────── */
export function MonthlyFlowChart({
  monthlyNormal,
  monthlyHigh,
  currentMonth,
  bcp,
  meanLabel,
  highLabel,
}: {
  monthlyNormal: (number | null)[];
  monthlyHigh: (number | null)[];
  currentMonth: number;
  bcp: string;
  meanLabel: string;
  highLabel: string;
}) {
  const hi = Math.max(1, ...monthlyHigh.map((v) => v ?? 0), ...monthlyNormal.map((v) => v ?? 0));
  const yMax = niceMax(hi);
  const W = 720;
  const H = 200;
  const padL = 46;
  const padR = 12;
  const padT = 10;
  const padB = 22;
  const iw = W - padL - padR;
  const ih = H - padT - padB;
  const bw = iw / 12;
  const y = (v: number) => padT + ih - (Math.max(0, Math.min(yMax, v)) / yMax) * ih;
  const months = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(bcp, { month: "narrow" }).format(new Date(2021, m, 1)));
  const yTicks = [0, 0.5, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={`${meanLabel} · ${highLabel}`}>
      {yTicks.map((t) => (
        <g key={t.v}>
          <line x1={padL} x2={W - padR} y1={t.yy} y2={t.yy} stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />
          <text x={padL - 6} y={t.yy + 3} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.55}>{num(t.v, bcp)}</text>
        </g>
      ))}
      {monthlyNormal.map((mean, m) => {
        const cx = padL + m * bw;
        const isCur = m === currentMonth;
        const high = monthlyHigh[m];
        const barW = bw * 0.62;
        const bx = cx + (bw - barW) / 2;
        return (
          <g key={m}>
            {high != null && (
              <rect x={bx} y={y(high)} width={barW} height={Math.max(0, y(0) - y(high))} rx={2} fill={ACCENTS.info} fillOpacity={isCur ? 0.28 : 0.16} />
            )}
            {mean != null && (
              <rect x={bx} y={y(mean)} width={barW} height={Math.max(0, y(0) - y(mean))} rx={2} fill={ACCENTS.info} fillOpacity={isCur ? 0.95 : 0.6} stroke={isCur ? ACCENTS.info : "none"} strokeWidth={isCur ? 1.5 : 0} />
            )}
            <text x={cx + bw / 2} y={H - 6} textAnchor="middle" fontSize={10} fill="currentColor" fillOpacity={isCur ? 0.9 : 0.5} fontWeight={isCur ? 700 : 400}>{months[m]}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ── Log-scaled discharge position bar with return-level markers ───────────────── */
export function DischargeScale({
  current,
  min,
  max,
  return2,
  return5,
  return20,
  bcp,
  unit,
  currentLabel,
  labels,
}: {
  current: number;
  min: number;
  max: number;
  return2: number | null;
  return5: number | null;
  return20: number | null;
  bcp: string;
  unit: string;
  currentLabel: string;
  labels: { r2: string; r5: string; r20: string };
}) {
  // Log scale so a river spanning 500 → 10,000 m³/s reads clearly. Floor at max(min, 1).
  const lo = Math.max(1, min * 0.9);
  const hi = Math.max(lo * 1.2, (return20 ?? max) * 1.1, current * 1.1, max);
  const L = Math.log10(lo);
  const R = Math.log10(hi);
  const posOf = (v: number) => Math.max(0, Math.min(100, ((Math.log10(Math.max(lo, v)) - L) / (R - L)) * 100));
  const marks = [
    return2 != null ? { v: return2, label: labels.r2, color: ACCENTS.mod } : null,
    return5 != null ? { v: return5, label: labels.r5, color: ACCENTS.warn } : null,
    return20 != null ? { v: return20, label: labels.r20, color: ACCENTS.bad } : null,
  ].filter(Boolean) as { v: number; label: string; color: string }[];
  const curPos = posOf(current);

  return (
    <div className="pt-6" dir="ltr">
      <div className="relative">
        {/* current marker */}
        <div className="absolute bottom-full z-10 mb-1 flex -translate-x-1/2 flex-col items-center" style={{ left: `${curPos}%` }}>
          <span className="tnum rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white shadow-md" style={{ background: ACCENTS.info }}>
            {num(current, bcp)}
          </span>
          <span className="size-0 border-x-[5px] border-t-[5px] border-x-transparent" style={{ borderTopColor: ACCENTS.info }} aria-hidden="true" />
        </div>
        <div className="h-2.5 rounded-full" style={{ background: `linear-gradient(to right, ${tint(ACCENTS.good, 20)}, ${ACCENTS.mod}, ${ACCENTS.warn}, ${ACCENTS.bad})` }} />
        {/* return-level ticks */}
        {marks.map((m) => (
          <div key={m.label} className="absolute top-full mt-1 flex -translate-x-1/2 flex-col items-center" style={{ left: `${posOf(m.v)}%` }}>
            <span className="size-0 border-x-[4px] border-b-[5px] border-x-transparent" style={{ borderBottomColor: m.color }} aria-hidden="true" />
            <span className="mt-0.5 whitespace-nowrap text-[9px] font-medium" style={{ color: m.color }}>{m.label}</span>
          </div>
        ))}
      </div>
      <div className="mt-7 flex justify-between text-[9px] text-ink-dim tnum">
        <span>{num(lo, bcp)} {unit}</span>
        <span className="text-ink-dim">{currentLabel}</span>
        <span>{num(hi, bcp)} {unit}</span>
      </div>
    </div>
  );
}

/* ── Compact past-90-day sparkline ────────────────────────────────────────────── */
export function DischargeSparkline({ values, bcp, label }: { values: number[]; bcp: string; label: string }) {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length < 3) return null;
  const W = 320;
  const H = 48;
  const lo = Math.min(...clean);
  const hi = Math.max(...clean);
  const span = hi - lo || 1;
  const x = (i: number) => (i / (clean.length - 1)) * W;
  const y = (v: number) => H - 4 - ((v - lo) / span) * (H - 8);
  const d = `M${clean.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" L")}`;
  const area = `${d} L${W},${H} L0,${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" className="max-w-full" style={{ height: "auto" }} aria-label={label}>
      <path d={area} fill={ACCENTS.info} fillOpacity={0.12} />
      <path d={d} fill="none" stroke={ACCENTS.info} strokeWidth={1.6} />
      <circle cx={x(clean.length - 1)} cy={y(clean[clean.length - 1])} r={2.6} fill={ACCENTS.info} />
      <title>{`${num(lo, bcp)}–${num(hi, bcp)}`}</title>
    </svg>
  );
}
