// Server-rendered SVG charts for the flood-risk / river-weather views. All pure (no client
// JS): they take already-computed numbers and emit static, crawlable SVG that scales to its
// container. Colours come from the shared --color-* tokens via ACCENTS so light/dark both work.
import { fmtNum } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { HoverTip } from "@/components/ui/chart-tooltip";
import type { FloodForecastDay } from "@/lib/flood-server";
import { numRange } from "@/lib/i18n-punctuation";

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

/** Linear-interpolated percentile of an unsorted numeric array (p in 0..1). */
function pctl(arr: number[], p: number): number {
  const s = [...arr].sort((a, b) => a - b);
  if (s.length === 0) return 0;
  const i = (s.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return lo === hi ? s[lo] : s[lo] + (s[hi] - s[lo]) * (i - lo);
}

/** A small swatch + label used under the fan chart. */
function LegendItem({ color, label, faint }: { color: string; label: string; faint?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-dim">
      <span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: color, opacity: faint ? 0.28 : 1 }} aria-hidden="true" />
      {label}
    </span>
  );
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

  // One hover column per forecast day — the median, its IQR (p25–p75) and, where present, the
  // full min–max envelope. No yPct: the shaded band has no single point, so a full-height
  // crosshair reads the day's whole spread.
  const dayFmt = new Intl.DateTimeFormat(bcp, { month: "short", day: "numeric", timeZone: "UTC" });
  const cols: ScrubCol[] = rows.map((d, i) => {
    const m = d.median ?? d.discharge;
    const p25 = typeof d.p25 === "number" ? d.p25 : null;
    const p75 = typeof d.p75 === "number" ? d.p75 : null;
    const lo = typeof d.min === "number" ? d.min : null;
    const up = typeof d.max === "number" ? d.max : null;
    const subParts: string[] = [];
    if (p25 != null && p75 != null) subParts.push(`${numRange(num(p25, bcp), num(p75, bcp), bcp)} ${unit}`);
    if (lo != null && up != null) subParts.push(`${rangeLabel} ${numRange(num(lo, bcp), num(up, bcp), bcp)}`);
    return {
      xPct: (x(i) / W) * 100,
      accent: ACCENTS.info,
      content: {
        label: dayFmt.format(new Date(`${d.date}T00:00:00Z`)),
        value: m != null ? `${medianLabel} ${num(m, bcp)} ${unit}` : "—",
        sub: subParts.length ? subParts.join(" · ") : undefined,
        accent: ACCENTS.info,
      },
    };
  });

  return (
    <ScrubOverlay cols={cols} ariaLabel={`${rangeLabel} · ${medianLabel}`}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="vb-chart block max-w-full" style={{ height: "auto" }} aria-hidden="true">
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
    </ScrubOverlay>
  );
}

/* ── Monthly flow pattern (12 bars: mean + high-water cap) ─────────────────────── */
export function MonthlyFlowChart({
  monthlyNormal,
  monthlyHigh,
  currentMonth,
  bcp,
  unit,
  meanLabel,
  highLabel,
}: {
  monthlyNormal: (number | null)[];
  monthlyHigh: (number | null)[];
  currentMonth: number;
  bcp: string;
  unit: string;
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
  const monthsLong = Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(bcp, { month: "long" }).format(new Date(2021, m, 1)));
  const yTicks = [0, 0.5, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  // One hover column per calendar month — the monthly-mean discharge with the high-water (90th
  // percentile) cap as context. Bars, so no yPct → a full-height crosshair over the month.
  const cols: ScrubCol[] = monthlyNormal.map((mean, m) => {
    const high = monthlyHigh[m];
    return {
      xPct: ((m + 0.5) / 12) * 100,
      accent: ACCENTS.info,
      content: {
        label: monthsLong[m],
        value: mean != null ? `${meanLabel} ${num(mean, bcp)} ${unit}` : "—",
        sub: high != null ? `${highLabel} ${num(high, bcp)} ${unit}` : undefined,
        accent: ACCENTS.info,
      },
    };
  });

  return (
    <ScrubOverlay cols={cols} ariaLabel={`${meanLabel} · ${highLabel}`}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="vb-chart block max-w-full" style={{ height: "auto" }} aria-hidden="true">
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
    </ScrubOverlay>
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
  percentile,
  percentileLabel,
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
  percentile?: number | null;
  percentileLabel?: string;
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
  /** Height of one label row under the scale, px (10 px text + gap). */
  const ROW = 13;

  return (
    <div className="pt-6" dir="ltr">
      <div className="relative">
        {/* current marker */}
        <div
          className="absolute bottom-full z-10 mb-1 flex flex-col"
          // Same edge rule as the ticks below: the value bubble is anchored inward at either end
          // (its arrow still points at the exact position), never centred off the card.
          style={{
            left: `${curPos}%`,
            translate: curPos < 10 ? "-6px 0" : curPos > 90 ? "calc(-100% + 6px) 0" : "-50% 0",
            alignItems: curPos < 10 ? "flex-start" : curPos > 90 ? "flex-end" : "center",
          }}
        >
          <HoverTip
            className={`flex flex-col ${curPos < 10 ? "items-start" : curPos > 90 ? "items-end" : "items-center"}`}
            ariaLabel={`${currentLabel} ${num(current, bcp)} ${unit}`}
            tip={{
              label: currentLabel,
              value: `${num(current, bcp)} ${unit}`,
              sub: percentile != null && percentileLabel ? `${percentileLabel} ${Math.round(percentile)}%` : undefined,
              accent: ACCENTS.info,
            }}
          >
            {/* on-brand, not white: ACCENTS.info is the bright cyan in the dark theme (white on it ≈ 1.9:1). */}
            <span className="tnum rounded-md px-1.5 py-0.5 text-[11px] font-bold text-on-brand shadow-md" style={{ background: ACCENTS.info }}>
              {num(current, bcp)}
            </span>
            <span className="size-0 border-x-[5px] border-t-[5px] border-x-transparent" style={{ borderTopColor: ACCENTS.info }} aria-hidden="true" />
          </HoverTip>
        </div>
        <div className="h-2.5 rounded-full" style={{ background: `linear-gradient(to right, ${tint(ACCENTS.good, 20)}, ${ACCENTS.mod}, ${ACCENTS.warn}, ${ACCENTS.bad})` }} />
        {/* return-level ticks. The three return levels usually sit close together near the top
            of a log scale, and their labels ("20-jährliches Hochwasser") are ~110 px wide: all
            three were drawn on one line, centred on their tick, so they overprinted each other and
            the last ran 10 px off a 390 px phone (the whole page then scrolled sideways; measured
            on /de/flood-risk/germany/marburg, v1.26.4). Each label now has its own row, hung from
            its tick by a hairline, and near either edge it is anchored inward instead of centred. */}
        {marks.map((m, i) => {
          const p = posOf(m.v);
          const shift = p < 22 ? "-6px" : p > 78 ? "calc(-100% + 6px)" : "-50%";
          return (
            <div key={m.label} className="absolute top-full mt-1 flex -translate-x-1/2 flex-col items-center" style={{ left: `${p}%` }}>
              <HoverTip
                className="flex flex-col items-center"
                ariaLabel={`${m.label} ${num(m.v, bcp)} ${unit}`}
                tip={{ label: m.label, value: `${num(m.v, bcp)} ${unit}`, accent: m.color }}
              >
                <span className="size-0 border-x-[4px] border-b-[5px] border-x-transparent" style={{ borderBottomColor: m.color }} aria-hidden="true" />
                <span className="w-px" style={{ height: i * ROW, background: tint(m.color, 55) }} aria-hidden="true" />
                <span className="absolute top-full mt-0.5 whitespace-nowrap text-[10px] font-medium leading-none" style={{ left: "50%", translate: `${shift} 0`, color: m.color }}>
                  {m.label}
                </span>
              </HoverTip>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] text-ink-dim tnum" style={{ marginTop: 22 + Math.max(0, marks.length - 1) * ROW }}>
        <span>{num(lo, bcp)} {unit}</span>
        <span className="text-ink-dim">{currentLabel}</span>
        <span>{num(hi, bcp)} {unit}</span>
      </div>
    </div>
  );
}

/* ── Compact past-90-day sparkline ────────────────────────────────────────────── */
export function DischargeSparkline({ values, bcp, label, unit, dates }: { values: number[]; bcp: string; label: string; unit: string; dates?: string[] }) {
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

  // One hover column per day — the discharge value (and, where dates align with the values,
  // the day) with a dot riding the line.
  const dayFmt = dates ? new Intl.DateTimeFormat(bcp, { month: "short", day: "numeric", timeZone: "UTC" }) : null;
  const cols: ScrubCol[] = clean.map((v, i) => ({
    xPct: (x(i) / W) * 100,
    yPct: (y(v) / H) * 100,
    accent: ACCENTS.info,
    content: {
      label: dates && dates[i] && dayFmt ? dayFmt.format(new Date(`${dates[i]}T00:00:00Z`)) : undefined,
      value: `${num(v, bcp)} ${unit}`,
      accent: ACCENTS.info,
    },
  }));
  return (
    <ScrubOverlay cols={cols} ariaLabel={label}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="block max-w-full" style={{ height: "auto" }} aria-hidden="true">
      <path d={area} fill={ACCENTS.info} fillOpacity={0.12} />
      <path d={d} fill="none" stroke={ACCENTS.info} strokeWidth={1.6} />
      <circle cx={x(clean.length - 1)} cy={y(clean[clean.length - 1])} r={2.6} fill={ACCENTS.info} />
    </svg>
    </ScrubOverlay>
  );
}

/* ── 50-member ensemble fan (spaghetti) ───────────────────────────────────────── */
export function EnsembleFanChart({
  dates,
  members,
  bcp,
  unit,
  maxDays = 120,
  medianLabel,
  membersLabel,
  rangeLabel,
}: {
  dates: string[];
  members: number[][];
  bcp: string;
  unit: string;
  maxDays?: number;
  medianLabel: string;
  membersLabel: string;
  rangeLabel: string;
}) {
  const n = Math.min(maxDays, dates.length);
  if (n < 3 || members.length < 5) return null;
  const W = 720;
  const H = 260;
  const padL = 48;
  const padR = 14;
  const padT = 12;
  const padB = 24;
  const iw = W - padL - padR;
  const ih = H - padT - padB;

  // Per-day median + min/max envelope from the real members.
  const med: number[] = [];
  const lo: number[] = [];
  const hi: number[] = [];
  const allUpper: number[] = [];
  for (let d = 0; d < n; d++) {
    const col = members.map((m) => m[d]).filter((v) => Number.isFinite(v)) as number[];
    if (col.length === 0) { med.push(NaN); lo.push(NaN); hi.push(NaN); continue; }
    col.sort((a, b) => a - b);
    med.push(col[Math.floor(col.length / 2)]);
    lo.push(col[0]);
    hi.push(col[col.length - 1]);
    allUpper.push(col[col.length - 1]);
  }
  const yMax = niceMax(pctl(allUpper, 0.94) * 1.08);
  const x = (i: number) => padL + (i / (n - 1)) * iw;
  const y = (v: number) => padT + ih - (Math.max(0, Math.min(yMax, v)) / yMax) * ih;
  const lineFor = (series: number[]) => {
    let dstr = "";
    let pen = false;
    for (let i = 0; i < n; i++) {
      const v = series[i];
      if (!Number.isFinite(v)) { pen = false; continue; }
      dstr += `${pen ? " L" : " M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      pen = true;
    }
    return dstr.trim();
  };
  // min-max envelope polygon.
  const envTop: string[] = [];
  const envBot: string[] = [];
  for (let i = 0; i < n; i++) if (Number.isFinite(hi[i]) && Number.isFinite(lo[i])) { envTop.push(`${x(i).toFixed(1)},${y(hi[i]).toFixed(1)}`); }
  for (let i = n - 1; i >= 0; i--) if (Number.isFinite(hi[i]) && Number.isFinite(lo[i])) { envBot.push(`${x(i).toFixed(1)},${y(lo[i]).toFixed(1)}`); }
  const envelope = envTop.length ? `M${envTop.join(" L")} L${envBot.join(" L")} Z` : "";

  const ticks: { i: number; label: string }[] = [];
  let lastM = "";
  for (let i = 0; i < n; i++) {
    const m = dates[i].slice(0, 7);
    if (m !== lastM) { lastM = m; ticks.push({ i, label: new Intl.DateTimeFormat(bcp, { month: "short", timeZone: "UTC" }).format(new Date(`${dates[i]}T00:00:00Z`)) }); }
  }
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ v: yMax * f, yy: y(yMax * f) }));

  // One hover column per forecast day, anchored at the median thread — the median value plus the
  // day's min–max spread across the members. Days whose members are all missing are skipped.
  const dayFmt = new Intl.DateTimeFormat(bcp, { month: "short", day: "numeric", timeZone: "UTC" });
  const cols: ScrubCol[] = [];
  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(med[i])) continue;
    const parts: string[] = [];
    if (Number.isFinite(lo[i]) && Number.isFinite(hi[i])) parts.push(`${rangeLabel} ${numRange(num(lo[i], bcp), num(hi[i], bcp), bcp)}`);
    parts.push(membersLabel);
    cols.push({
      xPct: (x(i) / W) * 100,
      yPct: (y(med[i]) / H) * 100,
      accent: ACCENTS.info,
      content: {
        label: dayFmt.format(new Date(`${dates[i]}T00:00:00Z`)),
        value: `${medianLabel} ${num(med[i], bcp)} ${unit}`,
        sub: parts.join(" · "),
        accent: ACCENTS.info,
      },
    });
  }

  return (
    <div>
      <ScrubOverlay cols={cols} ariaLabel={`${membersLabel} · ${medianLabel}`}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="vb-chart block max-w-full" style={{ height: "auto" }} aria-hidden="true">
        <defs>
          <linearGradient id="fan-env" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENTS.info} stopOpacity={0.12} />
            <stop offset="100%" stopColor={ACCENTS.info} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {yTicks.map((t) => (
          <g key={t.v}>
            <line x1={padL} x2={W - padR} y1={t.yy} y2={t.yy} stroke="currentColor" strokeOpacity={0.1} strokeWidth={1} />
            <text x={padL - 7} y={t.yy + 3} textAnchor="end" fontSize={10} fill="currentColor" fillOpacity={0.5}>{num(t.v, bcp)}</text>
          </g>
        ))}
        {envelope && <path d={envelope} fill="url(#fan-env)" />}
        {/* the up-to-50 member threads */}
        {members.map((m, idx) => {
          const d = lineFor(m);
          return d ? <path key={idx} d={d} fill="none" stroke={ACCENTS.info} strokeOpacity={0.16} strokeWidth={0.8} /> : null;
        })}
        {/* the median, emphasised */}
        <path d={lineFor(med)} fill="none" stroke={ACCENTS.info} strokeWidth={2.6} strokeLinejoin="round" />
        {ticks.map((t) => (
          <text key={t.i} x={x(t.i)} y={H - 7} textAnchor="middle" fontSize={10} fill="currentColor" fillOpacity={0.5}>{t.label}</text>
        ))}
        <text x={padL} y={padT + 6} fontSize={10} fill="currentColor" fillOpacity={0.5}>{unit}</text>
      </svg>
      </ScrubOverlay>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <LegendItem color={ACCENTS.info} label={medianLabel} />
        <LegendItem color={ACCENTS.info} label={membersLabel} faint />
      </div>
    </div>
  );
}
