"use client";

import { Notice } from "@/components/ui/Notice";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import { Flame, Snowflake, Droplets, Sun, ThermometerSun, TrendingUp, Moon, CloudSnow, ArrowUpDown, Clock, RefreshCw, Loader2 } from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { dtf } from "@/lib/intl-cache";
import { useLocale } from "@/lib/i18n";
import { useClimate } from "@/lib/hooks";
import { baselineLabel, type Climate, type ClimateRecord, type PercentileClass } from "@/lib/climate";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { fmtNum, fmtPrecip, fmtTemp, tempColor } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Sparkline } from "@/components/ui/Sparkline";
import { HoverTip, TOOLTIP_BOX, TooltipCard } from "@/components/ui/chart-tooltip";
import { cn } from "@/lib/cn";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { BarSeries } from "@/components/ui/BarSeries";
import { CountUp } from "@/components/ui/CountUp";
import { Segmented } from "@/components/ui/Segmented";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { useHydrated } from "@/lib/use-hydrated";

type T = (k: string) => string;
const WARM = ACCENTS.hot;
const COLD = ACCENTS.cold;

const CLASS_COLOR: Record<PercentileClass, string> = {
  muchAbove: ACCENTS.bad,
  above: ACCENTS.warn,
  near: ACCENTS.good,
  below: ACCENTS.cold,
};

// The reference years offered (current year back five) — computed once at mount.
function recentYears(): number[] {
  const y = new Date().getUTCFullYear();
  return [y, y - 1, y - 2, y - 3, y - 4, y - 5];
}

/** "Calculated N minutes ago" pill — when the brief was last computed server-side
 *  (frozen per cache entry). Mount-gated so SSR and client agree; re-renders every
 *  30 s so the relative time stays fresh. */
function Freshness({ iso, t, tag }: { iso: string; t: T; tag: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(id);
    };
  }, []);
  if (now == null) return null;
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return null;
  const diffMin = Math.round((now - ts) / 60_000);
  let rel: string;
  try {
    const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
    if (Math.abs(diffMin) < 60) rel = rtf.format(-diffMin, "minute");
    else {
      const diffHr = Math.round(diffMin / 60);
      rel = Math.abs(diffHr) < 24 ? rtf.format(-diffHr, "hour") : rtf.format(-Math.round(diffHr / 24), "day");
    }
  } catch {
    return null;
  }
  const tpl = t("clim.calculated");
  // Robust to a missing key (raw key returned) AND to a translation that dropped
  // the {time} placeholder — never show a bare template or a stray "{time}".
  const text = !tpl || tpl === "clim.calculated" ? `Calculated ${rel}` : tpl.includes("{time}") ? tpl.replace("{time}", rel) : `${tpl} ${rel}`;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-xl inset-surface px-3 py-1.5 text-[11px] font-medium text-ink-dim"
      suppressHydrationWarning
    >
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      {text}
    </span>
  );
}

export function ClimateView() {
  const { place, units } = useLocation();
  const { t, tag } = useLocale();
  const years = useMemo(() => recentYears(), []);
  const [refYear, setRefYear] = useState(() => years[0]);
  const { data: c, loading, error, retry, refresh, staleTs, trendPending } = useClimate(place.latitude, place.longitude, refYear);
  // Der Ladesatz darf NUR erscheinen, wenn wirklich etwas laeuft. Befund 11.10.2026 am
  // ausgelieferten HTML der Produktion: „Loading climate data…" war auf /climate der
  // ENDZUSTAND — der Anfangszustand des Hakens ist `loading`, und der wird mitgerendert, also
  // las jeder Besucher ohne JavaScript (und der AdSense-Pruefcrawl) eine Ankuendigung, die in
  // seiner Fassung der Seite nie eingeloest wird. Vor der Hydration hat der Abruf noch nicht
  // begonnen; dort bleiben die Skelette darunter allein stehen und sagen dasselbe, ohne es
  // zu behaupten. Dieselbe Trennung wie in WarningStatusLive.
  const hydrated = useHydrated();

  // Localized month labels: SHORT (e.g. "Jan", "Mär") for the dense 12-column
  // axes, and LONG (e.g. "Januar") for the hover tooltips — both via Intl so
  // every locale reads naturally (the old single-letter "narrow" was ambiguous).
  const monthLabels = useMemo(
    () => Array.from({ length: 12 }, (_, m) => dtf(tag, { month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2001, m, 1)))),
    [tag],
  );
  const monthLong = useMemo(
    () => Array.from({ length: 12 }, (_, m) => dtf(tag, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2001, m, 1)))),
    [tag],
  );

  // Das Etikett des Basiszeitraums in der Schreibweise der Seitensprache. Vor dem Laden gibt es
  // noch keinen Brief — dann steht der CLINO da, und zwar in derselben Schreibweise.
  const baseline = c ? baselineLabel(c, tag) : numRange(1991, 2020, tag);

  const header = (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-xl inset-surface px-3 py-1.5 text-[11px] font-medium text-ink-dim">
          {t("clim.source")} · {baseline}
          {c && c.refYear === years[0] && c.refYearDays > 0 && c.refYearDays < 360 ? ` · ${t("clim.ytd").replace("{n}", fmtNum(c.refYearDays, tag))}` : ""}
        </span>
        {c?.computedAt && <Freshness iso={c.computedAt} t={t} tag={tag} />}
        {c?.computedAt && (
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label={t("clim.recompute")}
            title={t("clim.recompute")}
            className="inline-flex items-center gap-1.5 rounded-xl inset-surface px-2.5 py-1.5 text-[11px] font-medium text-ink-dim transition hover:text-ink disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <RefreshCw className={`size-3 shrink-0 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span className="hidden sm:inline">{t("clim.recompute")}</span>
          </button>
        )}
      </div>
      <Segmented
        ariaLabel={t("clim.refYear")}
        value={String(refYear)}
        onChange={(v) => setRefYear(Number(v))}
        items={years.map((y) => ({ key: String(y), label: fmtNum(y, tag, { useGrouping: false }) }))}
      />
    </div>
  );

  if (loading) {
    return (
      <div>
        {header}
        <div className="space-y-4 sm:space-y-5">
          {/* ERA5 is a slow, rate-limited reanalysis (multi-second load) — say so, so the
              skeleton reads as "fetching climate data", never a blank/stuck screen. Erst nach
              der Hydration: vorher laeuft kein Abruf, den man ankuendigen koennte (siehe oben). */}
          {hydrated && (
            <div className="flex items-center justify-center gap-2 py-1 text-sm text-ink-soft" role="status" aria-live="polite">
              <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />
              {t("clim.loading")}
            </div>
          )}
          <Skeleton className="h-40 rounded-3xl glass" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Skeleton className="h-64 rounded-3xl glass" />
            <Skeleton className="h-64 rounded-3xl glass" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-3xl glass" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-[88px] rounded-3xl glass" />
            ))}
          </div>
          <Skeleton className="h-28 rounded-3xl glass" />
        </div>
      </div>
    );
  }
  if (error || !c) {
    return (
      <div>
        {header}
        <ErrorState onRetry={retry} examplePlace={place} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {header}
      {staleTs != null && (
        <div className="flex justify-end">
          <StaleBadge ts={staleTs} />
        </div>
      )}

      <AnomalyHero c={c} units={units} t={t} tag={tag} monthLabels={monthLabels} monthLong={monthLong} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Normals c={c} units={units} t={t} tag={tag} monthLabels={monthLabels} monthLong={monthLong} />
        <Trend c={c} units={units} t={t} tag={tag} trendPending={trendPending} />
      </div>

      <DegreeDays c={c} t={t} tag={tag} />

      <ThresholdDays c={c} t={t} tag={tag} />

      <Records c={c} units={units} t={t} tag={tag} />

      <Notice>{t("clim.disclaimer")}</Notice>
    </div>
  );
}

/* ------------------------------- anomaly hero ------------------------------ */

function AnomalyHero({ c, units, t, tag, monthLabels, monthLong }: { c: Climate; units: "metric" | "imperial"; t: T; tag: string; monthLabels: string[]; monthLong: string[] }) {
  const baseline = baselineLabel(c, tag);
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const noData = c.refYearDays === 0; // empty-but-200 reference year → no-data state
  const anomDisp = units === "imperial" ? c.annualAnomaly * 1.8 : c.annualAnomaly;
  const color = c.annualAnomaly >= 0 ? WARM : COLD;
  // A temperature DIFFERENCE scales ×1.8 (no +32 offset) — same as the headline.
  const conv = (v: number) => (units === "imperial" ? v * 1.8 : v);
  // Diverging signed anomaly bars around a zero line.
  const present = c.monthlyAnomaly.filter((v): v is number => v != null);
  const maxAbs = Math.max(1, ...present.map((v) => Math.abs(v)));
  // Only render months that have actually occurred — i.e. up to the last month
  // with data. For the current reference year that hides the empty future months
  // (Jul–Dec while we're in June) and reveals each new month automatically as its
  // ERA5 data lands; past years keep all 12. Data-derived so SSR and client agree
  // (no wall-clock → no hydration mismatch). Falls back to 12 only if a year has
  // no data at all.
  const lastMonth = c.monthlyAnomaly.reduce<number>((last, v, i) => (v != null ? i : last), -1);
  const visibleMonths = lastMonth >= 0 ? lastMonth + 1 : 12;
  const months = c.monthlyAnomaly.slice(0, visibleMonths);
  return (
    <GlassCard edge="spotlight" edgeColor={color}>
      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[180px_1fr]">
        <div>
          <CardLabel>{t("clim.anomaly")} {fmtNum(c.refYear, tag, { useGrouping: false })}</CardLabel>
          {noData ? (
            <div className="tnum mt-1 text-4xl font-bold leading-none text-ink-dim">—</div>
          ) : (
            <>
              <div className="tnum mt-1 text-4xl font-bold leading-none" style={{ color }}>
                {c.annualAnomaly >= 0 ? "+" : ""}
                <CountUp value={anomDisp} format={(v) => fmtNum(Math.round(v * 10) / 10, tag, { maximumFractionDigits: 1 })} />°
              </div>
              <div className="mt-1.5 text-xs font-medium" style={{ color: CLASS_COLOR[c.anomalyClass] }}>
                {t(`clim.${c.anomalyClass}`)} · {t("clim.vsAvg")} {baseline}
              </div>
              {/* Ein Klimajahr ist nicht nur waermer oder kuehler, sondern auch nasser oder
                  trockener - refYearPrecip, baselinePrecip und precipAnomalyPct lagen im Brief
                  und wurden nirgends gezeigt. Die Prozentzahl ist im Brief bewusst null,
                  solange das Jahr nicht (fast) vollstaendig ist: eine laufende Summe stuende
                  sonst immer weit unter dem Jahresnormalwert. */}
              {c.precipAnomalyPct != null && c.refYearPrecip != null && c.baselinePrecip != null && (
                <div className="mt-2 flex items-baseline gap-1.5 text-xs">
                  <span className="text-ink-dim">{t("hist.precip")}</span>
                  <span className="tnum font-semibold" style={{ color: c.precipAnomalyPct >= 0 ? ACCENTS.info : ACCENTS.mod }}>
                    {c.precipAnomalyPct >= 0 ? "+" : ""}
                    {fmtNum(Math.round(c.precipAnomalyPct), tag)} %
                  </span>
                  <span className="tnum text-ink-dim">
                    {fmtPrecip(c.refYearPrecip, units, tag, 0)} · {t("clim.vsAvg")} {fmtPrecip(c.baselinePrecip, units, tag, 0)}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
        <div className="relative">
          <div
            className="flex h-24 cursor-crosshair items-center gap-px outline-none focus-visible:ring-2 focus-visible:ring-white/30 sm:h-28"
            role="img"
            tabIndex={0}
            style={{ touchAction: "pan-y" }}
            aria-label={`${t("clim.anomaly")} ${fmtNum(c.refYear, tag, { useGrouping: false })}${labelSep(tag)}${noData ? "—" : (c.annualAnomaly >= 0 ? "+" : "") + fmtNum(Math.round(anomDisp * 10) / 10, tag, { maximumFractionDigits: 1 }) + "°, " + t(`clim.${c.anomalyClass}`)}`}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const frac = Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width));
              setHover(Math.floor(frac * visibleMonths));
            }}
            onPointerDown={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const frac = Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width));
              setHover(Math.floor(frac * visibleMonths));
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") { setHover((h) => Math.min(visibleMonths - 1, (h ?? -1) + 1)); e.preventDefault(); }
              else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setHover((h) => Math.max(0, (h ?? visibleMonths) - 1)); e.preventDefault(); }
              else if (e.key === "Home") { setHover(0); e.preventDefault(); }
              else if (e.key === "End") { setHover(visibleMonths - 1); e.preventDefault(); }
              else if (e.key === "Escape") setHover(null);
            }}
            onBlur={() => setHover(null)}
            onPointerLeave={() => setHover(null)}
          >
            {months.map((v, m) => {
              const val = v ?? 0;
              const frac = Math.min(1, Math.abs(val) / maxAbs);
              const up = val >= 0;
              const active = hover === m;
              return (
                <div key={m} className="flex h-full flex-1 flex-col justify-center transition-opacity" style={{ opacity: hover === null || active ? 1 : 0.45 }}>
                  <div className="flex h-1/2 items-end">
                    {up && v != null && (
                      <motion.div className="w-full rounded-t-sm" style={{ background: WARM, boxShadow: active ? `0 0 8px ${tint(WARM, 60)}` : undefined }} initial={reduce ? false : { height: 0 }} animate={{ height: `${frac * 86}%` }} transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : m * 0.02 }} />
                    )}
                  </div>
                  <div className="h-px bg-white/15" />
                  <div className="flex h-1/2 items-start">
                    {!up && v != null && (
                      <motion.div className="w-full rounded-b-sm" style={{ background: COLD, boxShadow: active ? `0 0 8px ${tint(COLD, 60)}` : undefined }} initial={reduce ? false : { height: 0 }} animate={{ height: `${frac * 86}%` }} transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : m * 0.02 }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {/* Animated scrub tooltip — the FULL localized month name + its anomaly. */}
          <AnimatePresence>
            {hover !== null && (
              <motion.div
                key="anom-tip"
                className={cn(TOOLTIP_BOX, "-translate-x-1/2")}
                style={{ left: `${Math.max(12, Math.min(88, ((hover + 0.5) / visibleMonths) * 100))}%`, top: -6 }}
                initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <TooltipCard
                  content={
                    c.monthlyAnomaly[hover] == null
                      ? { label: monthLong[hover], value: "—" }
                      : {
                          label: monthLong[hover],
                          value: `${conv(c.monthlyAnomaly[hover] as number) >= 0 ? "+" : ""}${fmtNum(Math.round(conv(c.monthlyAnomaly[hover] as number) * 10) / 10, tag, { maximumFractionDigits: 1 })}°`,
                          sub: `${t("clim.vsAvg")} ${baseline}`,
                          accent: (c.monthlyAnomaly[hover] as number) >= 0 ? WARM : COLD,
                        }
                  }
                />
              </motion.div>
            )}
          </AnimatePresence>
          {/* Die Balkenreihe ist ein Bild mit EINEM Satz im aria-label (dem Jahreswert). Die
              Monate selbst - das, was die Reihe eigentlich zeigt - standen nirgends. */}
          <p className="sr-only">
            {monthLong
              .slice(0, visibleMonths)
              .map((m, i) =>
                c.monthlyAnomaly[i] == null
                  ? null
                  : `${m} ${conv(c.monthlyAnomaly[i] as number) >= 0 ? "+" : ""}${fmtNum(Math.round(conv(c.monthlyAnomaly[i] as number) * 10) / 10, tag, { maximumFractionDigits: 1 })}°`,
              )
              .filter(Boolean)
              .join(". ")}
          </p>
          {/* 9 px auf dem Telefon, wie in AnimatedBars: bei 320 px fehlten den dreibuchstabigen
              Monaten rund zwei Pixel, und `truncate` machte daraus „Mär…", „Sep…", „Okt…",
              „Nov…" (gemessen 03.10.2026). Die zweite Monatszeile dieser Ansicht loest dasselbe
              seit dem 24.09.2026 anders — sie blendet jeden zweiten Monat aus —, weil ihre
              Spalten nur 13 px breit sind; hier reichen 9 px Schrift, und alle zwoelf Monate
              bleiben stehen. */}
          <div className="mt-1 flex text-[9px] text-ink-dim sm:text-[10px]">
            {monthLabels.slice(0, visibleMonths).map((l, m) => (
              <span key={m} className={`flex-1 truncate text-center transition ${hover === m ? "font-semibold text-ink-soft" : ""}`}>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/* --------------------------------- normals --------------------------------- */
/**
 * Das Monatsband: mittlerer Hoechst- und Tiefstwert jedes Monats, dazu das laufende Jahr.
 *
 * Die Karte zeigte bisher NUR das Monatsmittel als Farbstreifen. monthlyMaxNormal,
 * monthlyMinNormal und monthlyTempThisYear lagen dabei seit jeher im Datensatz und wurden
 * nirgends gezeichnet - dabei ist die Spanne die eigentliche Auskunft eines Klimadiagramms:
 * 15 Grad im Mittel sind im Kuestenklima 11 bis 19 und im Binnenland 6 bis 24.
 *
 * Alte Briefs aus dem Cache tragen die beiden Reihen nicht (deshalb sind sie im Typ optional).
 * Fehlen sie, faellt die Karte auf den Farbstreifen zurueck - ein Band ohne Spanne waere eine
 * Behauptung ueber Werte, die niemand geliefert hat.
 */
function MonthlyBand({
  c,
  units,
  t,
  tag,
  monthLabels,
  monthLong,
  nowMonth,
}: {
  c: Climate;
  units: "metric" | "imperial";
  t: T;
  tag: string;
  monthLabels: string[];
  monthLong: string[];
  nowMonth: number | null;
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const baseline = baselineLabel(c, tag);
  const maxN = c.monthlyMaxNormal ?? [];
  const minN = c.monthlyMinNormal ?? [];
  const mean = c.monthlyTempNormal;
  const thisYear = c.monthlyTempThisYear;
  const wet = c.monthlyWetDays ?? [];

  const lows = minN.filter((v): v is number => v != null);
  const highs = maxN.filter((v): v is number => v != null);
  const years = thisYear.filter((v): v is number => v != null);
  if (lows.length === 0 || highs.length === 0) return null;
  // Das laufende Jahr gehoert in dieselbe Skala, sonst liegt sein Punkt ausserhalb des Feldes.
  const lo = Math.min(...lows, ...years);
  const hi = Math.max(...highs, ...years);
  const span = hi - lo || 1;
  const yFrac = (v: number) => Math.max(0, Math.min(1, (v - lo) / span));
  const height = 132;

  const pick = (e: { clientX: number; currentTarget: Element }) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(0.9999, (e.clientX - r.left) / r.width));
    setHover(Math.floor(frac * 12));
  };

  const spoken = monthLong
    .map((m, i) =>
      minN[i] == null || maxN[i] == null
        ? null
        : `${m}${labelSep(tag)}${numRange(fmtTemp(minN[i] as number, units, true, tag), fmtTemp(maxN[i] as number, units, true, tag), tag)}`,
    )
    .filter(Boolean)
    .join(". ");

  return (
    <div className="mt-2">
      <div className="flex items-stretch gap-1.5" dir="ltr">
        <div className="relative w-9 shrink-0" aria-hidden="true" style={{ height }}>
          {[hi, (hi + lo) / 2, lo].map((v, i) => (
            <span key={i} className="tnum absolute end-0 -translate-y-1/2 text-[10px] leading-none text-ink-dim" style={{ top: `${(i / 2) * 100}%` }}>
              {fmtTemp(v, units, true, tag)}
            </span>
          ))}
        </div>
        <div
          className="relative flex flex-1 cursor-crosshair items-end gap-px outline-none focus-visible:ring-2 focus-visible:ring-white/30 sm:gap-1"
          style={{ height, touchAction: "pan-y" }}
          role="img"
          aria-label={`${t("clim.normals")} · ${t("hist.temperature")}`}
          tabIndex={0}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") { setHover((h) => Math.min(11, (h ?? -1) + 1)); e.preventDefault(); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setHover((h) => Math.max(0, (h ?? 12) - 1)); e.preventDefault(); }
            else if (e.key === "Home") { setHover(0); e.preventDefault(); }
            else if (e.key === "End") { setHover(11); e.preventDefault(); }
            else if (e.key === "Escape") setHover(null);
          }}
        >
          {[0, 0.5, 1].map((f) => (
            <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-veil-strong" style={{ top: `${f * 100}%` }} aria-hidden="true" />
          ))}
          {monthLabels.map((_, m) => {
            const a = minN[m];
            const b = maxN[m];
            const active = hover === m;
            if (a == null || b == null) return <div key={m} className="relative h-full flex-1" />;
            const top = (1 - yFrac(b)) * 100;
            const bottom = (1 - yFrac(a)) * 100;
            const mm = mean[m];
            const ty = thisYear[m];
            return (
              <div key={m} className="relative h-full flex-1">
                <motion.div
                  className="absolute left-1/2 w-[62%] max-w-6 -translate-x-1/2 rounded-full"
                  style={{
                    top: `${top}%`,
                    bottom: `${100 - bottom}%`,
                    transformOrigin: "bottom",
                    background: `linear-gradient(180deg, ${tempColor(b)}, ${tempColor(a)})`,
                    opacity: hover === null || active ? 1 : 0.45,
                    boxShadow: active ? `0 0 0 2px ${tint(tempColor(mm ?? b), 45)}` : undefined,
                  }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.5, delay: reduce ? 0 : m * 0.02, ease: [0.2, 0.8, 0.2, 1] }}
                />
                {mm != null && (
                  <span
                    className="absolute left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-1 ring-black/30"
                    style={{ top: `${(1 - yFrac(mm)) * 100}%`, opacity: hover === null || active ? 0.9 : 0.4 }}
                    aria-hidden="true"
                  />
                )}
                {/* Das laufende Jahr als Ring auf derselben Skala: wo es ueber dem Band liegt,
                    war der Monat waermer als das Mittel des Basiszeitraums. */}
                {ty != null && (
                  <span
                    className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
                    style={{ top: `${(1 - yFrac(ty)) * 100}%`, borderColor: mm != null && ty >= mm ? WARM : COLD, background: "var(--color-menu)", opacity: hover === null || active ? 1 : 0.45 }}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
          <AnimatePresence>
            {hover !== null && minN[hover] != null && maxN[hover] != null && (
              <motion.div
                key="band-tip"
                className={cn(TOOLTIP_BOX, "top-0 -translate-x-1/2")}
                style={{ left: `${Math.max(14, Math.min(86, ((hover + 0.5) / 12) * 100))}%` }}
                initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <TooltipCard
                  content={{
                    label: monthLong[hover],
                    value: numRange(
                      fmtTemp(minN[hover] as number, units, true, tag),
                      fmtTemp(maxN[hover] as number, units, true, tag),
                      tag,
                    ),
                    sub: [
                      c.monthlyPrecipNormal[hover] != null ? fmtPrecip(c.monthlyPrecipNormal[hover] as number, units, tag, 0) : null,
                      wet[hover] != null ? `${fmtNum(Math.round(wet[hover] as number), tag)} ${t("hist.wetDays")}` : null,
                    ].filter(Boolean).join(" · ") || undefined,
                    delta:
                      thisYear[hover] != null && mean[hover] != null
                        ? `${fmtNum(c.refYear, tag, { useGrouping: false })}${labelSep(tag)}${fmtTemp(thisYear[hover] as number, units, true, tag)}`
                        : undefined,
                    deltaColor: thisYear[hover] != null && mean[hover] != null && (thisYear[hover] as number) >= (mean[hover] as number) ? WARM : COLD,
                    accent: tempColor((mean[hover] ?? maxN[hover]) as number),
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="mt-1.5 flex gap-1.5" dir="ltr">
        <div className="w-9 shrink-0" />
        <div className="flex min-w-0 flex-1 gap-px sm:gap-1">
          {monthLabels.map((l, m) => (
            <span
              key={m}
              className={cn(
                // 9 px auf dem Telefon, wie in der Anomaliezeile darueber und in AnimatedBars.
                // Das Ausblenden jedes zweiten Monats (unten) allein reichte nicht: den
                // verbliebenen fehlten bei 320 px immer noch zwei Pixel, und `truncate` machte
                // daraus „Mär…", „Sep…", „Okt…", „Nov…" (gemessen 03.10.2026).
                "flex-1 truncate text-center text-[9px] leading-tight sm:text-[10px]",
                // Nur jeder zweite Monat unter sm: bei 320 px sind je Spalte 13 px da, ein
                // dreibuchstabiger Name braucht 20 (gemessen 24.09.2026). Der aktuelle Monat
                // bleibt immer stehen.
                m % 2 === 1 && m !== nowMonth && "max-sm:invisible",
                nowMonth === m ? "font-semibold text-ink" : hover === m ? "text-ink-soft" : "text-ink-dim",
              )}
            >
              {l}
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only">{`${t("clim.normals")} ${baseline}${labelSep(tag)}${spoken}`}</p>
    </div>
  );
}


function Normals({ c, units, t, tag, monthLabels, monthLong }: { c: Climate; units: "metric" | "imperial"; t: T; tag: string; monthLabels: string[]; monthLong: string[] }) {
  const baseline = baselineLabel(c, tag);
  const temps = c.monthlyTempNormal.map((v) => v ?? 0);
  const precip = c.monthlyPrecipNormal.map((v) => v ?? 0);
  const meanTemp = temps.reduce((s, v) => s + v, 0) / (temps.length || 1);
  // Mount-gated so server and client agree (no hydration flash at a month edge);
  // marks where "now" sits in the climatological year over the temp strip.
  const [nowMonth, setNowMonth] = useState<number | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setNowMonth(new Date().getUTCMonth()));
    return () => cancelAnimationFrame(frame);
  }, []);
  const nowLeft = nowMonth != null ? `${((nowMonth + 0.5) / 12) * 100}%` : null;
  // Briefs aus dem Cache (bis zu einem Jahr alt) tragen die Hoechst-/Tiefstreihen nicht; ohne
  // sie bleibt es beim Farbstreifen, statt eine Spanne zu erfinden.
  const hasBand = (c.monthlyMaxNormal?.some((v) => v != null) ?? false) && (c.monthlyMinNormal?.some((v) => v != null) ?? false);
  return (
    <GlassCard edge="ring">
      <CardLabel>{t("clim.normals")} · {baseline}</CardLabel>
      <div className="mt-3">
        <div className="mb-1 flex items-center justify-between text-[11px] text-ink-dim">
          <span>{t("hist.temperature")}</span>
          {nowMonth != null && <span className="font-medium" style={{ color: WARM }}>{monthLong[nowMonth]}</span>}
        </div>
        <div className="relative">
          {hasBand ? (
            <MonthlyBand c={c} units={units} t={t} tag={tag} monthLabels={monthLabels} monthLong={monthLong} nowMonth={nowMonth} />
          ) : (
          <HeatStrip
            values={temps}
            colorFor={tempColor}
            times={monthLong}
            height={28}
            tickEvery={1}
            tickLabel={(i) => monthLabels[i]}
            formatValue={(v) => fmtTemp(v, units, true, tag)}
            tip={(i) => {
              const dd = (units === "imperial" ? 1.8 : 1) * (temps[i] - meanTemp);
              return {
                label: monthLong[i],
                value: fmtTemp(temps[i], units, true, tag),
                sub: fmtPrecip(precip[i], units, tag, 0),
                delta: `${dd >= 0 ? "+" : ""}${fmtNum(Math.round(dd * 10) / 10, tag, { maximumFractionDigits: 1 })}° ${t("clim.vsAvg")}`,
                deltaColor: dd >= 0 ? WARM : COLD,
                accent: tempColor(temps[i]),
              };
            }}
            ariaLabel={`${t("clim.normals")} · ${t("hist.temperature")}`}
          />
          )}
          {!hasBand && nowLeft && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 z-10 size-2 -translate-x-1/2 rounded-full"
              style={{ left: nowLeft, background: WARM, boxShadow: `0 0 8px ${WARM}` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            />
          )}
        </div>
      </div>
      <div className="mt-4">
        <div className="mb-1 text-[11px] text-ink-dim">{t("hist.precip")} · {units === "imperial" ? "in" : "mm"}</div>
        <BarSeries
          values={precip}
          color={(v) => (v < 40 ? ACCENTS.cold : v < 80 ? ACCENTS.info : ACCENTS.teal)}
          times={monthLong}
          height={56}
          tickEvery={1}
          tickLabel={(i) => monthLabels[i]}
          formatValue={(v) => fmtPrecip(v, units, tag, 0)}
          tip={(i) => ({
            label: monthLong[i],
            value: fmtPrecip(precip[i], units, tag, 0),
            // monthlyWetDays lag im Brief und wurde nie gezeigt: 80 mm an 6 Tagen sind ein
            // anderer Monat als 80 mm an 20 - dieselbe Saeule.
            sub: c.monthlyWetDays?.[i] != null
              ? `${fmtNum(Math.round(c.monthlyWetDays[i] as number), tag)} ${t("hist.wetDays")}`
              : fmtTemp(temps[i], units, true, tag),
            accent: precip[i] < 40 ? ACCENTS.cold : precip[i] < 80 ? ACCENTS.info : ACCENTS.teal,
          })}
          ariaLabel={`${t("clim.normals")} · ${t("hist.precip")}`}
        />
      </div>
    </GlassCard>
  );
}

/* ---------------------------------- trend ---------------------------------- */

function Trend({ c, units, t, tag, trendPending }: { c: Climate; units: "metric" | "imperial"; t: T; tag: string; trendPending?: boolean }) {
  const tr = c.trend;
  const slopeDisp = tr ? (units === "imperial" ? tr.slopePerDecade * 1.8 : tr.slopePerDecade) : 0;
  // OLS fit over the displayed annual means → the two endpoints of the trend
  // line, in the same value space the sparkline plots (so it overlays exactly).
  const fit = useMemo(() => {
    if (!tr || tr.annualMeans.length < 2) return null;
    const vals = tr.annualMeans.map((a) => (units === "imperial" ? a.value * 1.8 + 32 : a.value));
    const yrs = tr.annualMeans.map((a) => a.year);
    const mx = yrs.reduce((s, x) => s + x, 0) / yrs.length;
    const my = vals.reduce((s, x) => s + x, 0) / vals.length;
    let num = 0, den = 0;
    for (let i = 0; i < yrs.length; i++) { num += (yrs[i] - mx) * (vals[i] - my); den += (yrs[i] - mx) ** 2; }
    const slope = den ? num / den : 0;
    return { from: my + slope * (yrs[0] - mx), to: my + slope * (yrs[yrs.length - 1] - mx), mean: my, vals };
  }, [tr, units]);
  return (
    <GlassCard edge="aurora" edgeColor={tr && tr.slopePerDecade >= 0 ? WARM : COLD}>
      <CardLabel>{t("clim.trend")}</CardLabel>
      {tr ? (
        <>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="tnum text-3xl font-bold leading-none" style={{ color: tr.slopePerDecade >= 0 ? WARM : COLD }}>
              <CountUp value={slopeDisp} format={(v) => `${v >= 0 ? "+" : ""}${fmtNum(Math.round(v * 100) / 100, tag, { maximumFractionDigits: 2 })}°`} />
            </span>
            <span className="text-xs text-ink-dim">{t("clim.perDecade")}</span>
          </div>
          <div className="tnum mt-0.5 text-[11px] text-ink-dim">
            {t("clim.totalChange")} {tr.totalChange >= 0 ? "+" : ""}{fmtNum(Math.round((units === "imperial" ? tr.totalChange * 1.8 : tr.totalChange) * 10) / 10, tag, { maximumFractionDigits: 1 })}° · {numRange(fmtNum(tr.firstYear, tag, { useGrouping: false }), fmtNum(tr.lastYear, tag, { useGrouping: false }), tag)} · R²&nbsp;{fmtNum(tr.r2, tag, { maximumFractionDigits: 2 })}
          </div>
          <div className="mt-3">
            <Sparkline
              values={tr.annualMeans.map((a) => (units === "imperial" ? a.value * 1.8 + 32 : a.value))}
              times={tr.annualMeans.map((a) => String(a.year))}
              color={tr.slopePerDecade >= 0 ? WARM : COLD}
              height={96}
              interactive
              baseline
              overlayLine={fit ? { from: fit.from, to: fit.to, color: tr.slopePerDecade >= 0 ? WARM : COLD } : undefined}
              formatValue={(v) => `${fmtNum(Math.round(v * 10) / 10, tag, { maximumFractionDigits: 1 })}°`}
              tip={(i) => {
                const v = fit ? fit.vals[i] : (units === "imperial" ? tr.annualMeans[i].value * 1.8 + 32 : tr.annualMeans[i].value);
                const d = fit ? v - fit.mean : 0;
                return {
                  label: fmtNum(tr.annualMeans[i].year, tag, { useGrouping: false }),
                  value: `${fmtNum(Math.round(v * 10) / 10, tag, { maximumFractionDigits: 1 })}°`,
                  delta: `${d >= 0 ? "+" : ""}${fmtNum(Math.round(d * 10) / 10, tag, { maximumFractionDigits: 1 })}° ${t("clim.vsAvg")}`,
                  deltaColor: d >= 0 ? WARM : COLD,
                  accent: d >= 0 ? WARM : COLD,
                };
              }}
              ariaLabel={t("clim.trend")}
            />
          </div>
        </>
      ) : trendPending ? (
        // Phase 2 still loading: the 1960→ trend pull is the slowest part, so the core
        // brief is already shown and the trend chart fills in here.
        <div className="mt-4 flex items-center gap-2 py-10 text-sm text-ink-soft" role="status" aria-live="polite">
          <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden="true" />
          {t("clim.loading")}
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-dim">{t("clim.trendNa")}</p>
      )}
    </GlassCard>
  );
}

/* -------------------------------- degree days ------------------------------ */

function DegreeDays({ c, t, tag }: { c: Climate; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const rows: Array<{ key: string; icon: typeof Flame; color: string; year: number; normal: number }> = [
    { key: "hdd", icon: Flame, color: ACCENTS.warn, year: c.degreeDaysYear.hdd, normal: c.degreeDaysNormal.hdd },
    { key: "cdd", icon: Sun, color: ACCENTS.info, year: c.degreeDaysYear.cdd, normal: c.degreeDaysNormal.cdd },
    { key: "gdd", icon: TrendingUp, color: ACCENTS.good, year: c.degreeDaysYear.gdd, normal: c.degreeDaysNormal.gdd },
  ];
  return (
    // EINE Karte mit den Werten als Unterkacheln (v1.33.42) — vorher stand die Ueberschrift
    // frei ueber mehreren kleinen Glaskarten mit 14 px Innenabstand, als einzige Stelle der App.
    <GlassCard>
      <CardLabel as="h2">{t("clim.degreeDays")}</CardLabel>
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {rows.map((r, i) => {
          const Icon = r.icon;
          const delta = r.year - r.normal;
          return (
            <HoverTip
              key={r.key}
              className="rounded-[1rem]"
              ariaLabel={`${t(`clim.${r.key}`)}${labelSep(tag)}${fmtNum(Math.round(r.year), tag)} · ${t("clim.normalShort")} ${fmtNum(r.normal, tag)} (${delta >= 0 ? "+" : ""}${fmtNum(delta, tag)})`}
              tip={{
                label: t(`clim.${r.key}`),
                value: fmtNum(Math.round(r.year), tag),
                sub: `${t("clim.normalShort")} ${fmtNum(r.normal, tag)}`,
                delta: `${delta >= 0 ? "+" : ""}${fmtNum(delta, tag)} ${t("clim.vsAvg")}`,
                deltaColor: r.color,
                accent: r.color,
              }}
            >
              <motion.div
                className="rounded-[1rem]"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : i * 0.06, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                whileHover={reduce ? undefined : { y: -3 }}
              >
              <div className="metric-tile p-3.5">
                {/* Dieselbe Kopfzeile wie die Kenntage und Rekorde darunter: kleines farbiges Symbol
                    vor der Beschriftung — nicht ein eigenes rounded-xl-Quadrat (22.09.2026). */}
                <div className="flex items-center gap-1.5">
                  <Icon className="size-3.5 shrink-0" style={{ color: r.color }} aria-hidden="true" />
                  <span className="truncate text-[11px] font-medium text-ink-dim">{t(`clim.${r.key}`)}</span>
                </div>
                <div className="tnum mt-2 text-2xl font-semibold leading-none text-ink">
                  <CountUp value={r.year} format={(v) => fmtNum(Math.round(v), tag)} />
                </div>
                {/* Year vs. normal at a glance: the colored fill is this year, the
                    tick is the 1991-2020 normal — so over/under reads instantly. */}
                {(() => {
                  const maxv = Math.max(r.year, r.normal, 1);
                  return (
                    <div className="relative mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(148,168,214,0.16)" }}>
                      <motion.div
                        className="h-full origin-left rounded-full"
                        style={{ background: r.color }}
                        initial={reduce ? false : { scaleX: 0 }}
                        animate={{ scaleX: r.year / maxv }}
                        transition={{ duration: 0.6, delay: reduce ? 0 : i * 0.06 + 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                      />
                      <span className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-ink/60" style={{ left: `${(r.normal / maxv) * 100}%` }} aria-hidden="true" />
                    </div>
                  );
                })()}
                <div className="tnum mt-1 truncate text-[11px] text-ink-dim">
                  {t("clim.normalShort")} {fmtNum(r.normal, tag)} ({delta >= 0 ? "+" : ""}{fmtNum(delta, tag)})
                </div>
              </div>
              </motion.div>
            </HoverTip>
          );
        })}
      </div>
    </GlassCard>
  );
}

/* ------------------------------- threshold days ---------------------------- */

function ThresholdDays({ c, t, tag }: { c: Climate; t: T; tag: string }) {
  const reduce = useReducedMotion();
  const items: Array<{ key: string; icon: typeof Flame; color: string; year: number; normal: number }> = [
    { key: "frost", icon: Snowflake, color: COLD, year: c.thresholdYear.frost, normal: c.thresholdNormal.frost },
    { key: "ice", icon: Snowflake, color: ACCENTS.info, year: c.thresholdYear.ice, normal: c.thresholdNormal.ice },
    { key: "summer", icon: Sun, color: ACCENTS.mod, year: c.thresholdYear.summer, normal: c.thresholdNormal.summer },
    { key: "hot", icon: Flame, color: WARM, year: c.thresholdYear.hot, normal: c.thresholdNormal.hot },
    { key: "tropical", icon: ThermometerSun, color: ACCENTS.bad, year: c.thresholdYear.tropicalNights, normal: c.thresholdNormal.tropicalNights },
  ];
  return (
    // EINE Karte mit den Werten als Unterkacheln (v1.33.42) — vorher stand die Ueberschrift
    // frei ueber mehreren kleinen Glaskarten mit 14 px Innenabstand, als einzige Stelle der App.
    <GlassCard>
      <CardLabel as="h2">{t("clim.thresholdDays")}</CardLabel>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((it, i) => {
          const Icon = it.icon;
          const delta = it.year - it.normal;
          return (
            <HoverTip
              key={it.key}
              // Fuenf Kenntage in zwei Spalten: die letzte fuellt am Telefon beide, statt ein Loch
              // zu lassen (Regel aus "Heute", 22.09.2026).
              className={`rounded-[1rem]${items.length % 2 === 1 && i === items.length - 1 ? " max-sm:col-span-2" : ""}`}
              ariaLabel={`${t(`clim.${it.key}`)}${labelSep(tag)}${fmtNum(Math.round(it.year), tag)} · ${t("clim.normalShort")} ${fmtNum(it.normal, tag)} (${delta >= 0 ? "+" : ""}${fmtNum(delta, tag)})`}
              tip={{
                    label: t(`clim.${it.key}`),
                    value: `${fmtNum(Math.round(it.year), tag)} ${t("clim.daysUnit")}`,
                    sub: `${t("clim.normalShort")} ${fmtNum(it.normal, tag)} ${t("clim.daysUnit")}`,
                    delta: `${delta >= 0 ? "+" : ""}${fmtNum(delta, tag)} ${t("clim.vsAvg")}`,
                    deltaColor: Math.abs(delta) >= 1 ? (delta > 0 ? WARM : COLD) : undefined,
                    accent: it.color,
              }}
            >
              <motion.div
                className="rounded-[1rem]"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduce ? 0 : i * 0.05, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                whileHover={reduce ? undefined : { y: -3 }}
              >
              <div className="metric-tile p-3.5">
                <div className="flex items-center gap-1.5">
                  <Icon className="size-3.5 shrink-0" style={{ color: it.color }} aria-hidden="true" />
                  <span className="truncate text-[11px] font-medium text-ink-dim">{t(`clim.${it.key}`)}</span>
                </div>
                <div className="tnum mt-1.5 text-xl font-semibold leading-none text-ink">
                  <CountUp value={it.year} format={(v) => fmtNum(Math.round(v), tag)} />
                </div>
                {(() => {
                  const maxv = Math.max(it.year, it.normal, 1);
                  return (
                    <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full" style={{ background: "rgba(148,168,214,0.16)" }}>
                      <motion.div
                        className="h-full origin-left rounded-full"
                        style={{ background: it.color }}
                        initial={reduce ? false : { scaleX: 0 }}
                        animate={{ scaleX: it.year / maxv }}
                        transition={{ duration: 0.6, delay: reduce ? 0 : i * 0.05 + 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                      />
                      <span className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-ink/60" style={{ left: `${(it.normal / maxv) * 100}%` }} aria-hidden="true" />
                    </div>
                  );
                })()}
                <div className="tnum mt-1 truncate text-[10px]" style={{ color: Math.abs(delta) >= 1 ? (delta > 0 ? WARM : COLD) : "var(--color-ink-dim,#94a8d6)" }}>
                  {t("clim.normalShort")} {fmtNum(it.normal, tag)} ({delta >= 0 ? "+" : ""}{fmtNum(delta, tag)})
                </div>
              </div>
              </motion.div>
            </HoverTip>
          );
        })}
      </div>
    </GlassCard>
  );
}

/* --------------------------------- records --------------------------------- */

function Records({ c, units, t, tag }: { c: Climate; units: "metric" | "imperial"; t: T; tag: string }) {
  const baseline = baselineLabel(c, tag);
  const reduce = useReducedMotion();
  const fmtDate = (iso: string) => dtf(tag, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
  const tiles: Array<{ key: string; icon: typeof Flame; color: string; rec: ClimateRecord | null; fmt: (v: number) => string }> = [
    { key: "hist.warmest", icon: Flame, color: WARM, rec: c.warmest, fmt: (v) => fmtTemp(v, units, true, tag) },
    { key: "hist.coldest", icon: Snowflake, color: COLD, rec: c.coldest, fmt: (v) => fmtTemp(v, units, true, tag) },
    { key: "hist.wettest", icon: Droplets, color: ACCENTS.info, rec: c.wettest, fmt: (v) => fmtPrecip(v, units, tag) },
    { key: "clim.warmestNight", icon: Moon, color: ACCENTS.bad, rec: c.warmestNight, fmt: (v) => fmtTemp(v, units, true, tag) },
    { key: "clim.coldestDay", icon: CloudSnow, color: ACCENTS.info, rec: c.coldestDay, fmt: (v) => fmtTemp(v, units, true, tag) },
    // Diurnal range is a temperature DELTA: scale ×1.8 for °F, no +32 offset.
    { key: "clim.biggestSwing", icon: ArrowUpDown, color: WARM, rec: c.biggestSwing, fmt: (v) => `${fmtNum(Math.round((units === "imperial" ? v * 1.8 : v) * 10) / 10, tag, { maximumFractionDigits: 1 })}°` },
  ];
  return (
    <GlassCard edge="spin" edgeColor={WARM}>
      {/* Records are scanned over the baseline window only (the last 10 complete
          years), so the label is exactly that window. */}
      <CardLabel>{t("clim.records")} · {baseline}</CardLabel>
      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {tiles.map((tile, i) => {
          const Icon = tile.icon;
          return (
            <motion.div
              key={tile.key}
              // metric-tile, nicht die fest eingetragenen Dunkel-Farben von frueher (weisse
              // Transparenzen — im hellen Thema falsch). `!overflow-visible`: der Tooltip dieser
              // Kachel steht ABSOLUT ueber ihr (TOOLTIP_BOX), nicht im Portal.
              className="group metric-tile !overflow-visible p-3 outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: reduce ? 0 : i * 0.07, duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              tabIndex={tile.rec ? 0 : undefined}
              aria-label={tile.rec ? `${t(tile.key)}${labelSep(tag)}${tile.rec.top.map((o) => `${tile.fmt(o.value)} ${fmtDate(o.date)}`).join(", ")}` : undefined}
            >
              {/* Hidden on coarse pointers: a tap on Android sticks :hover and
                  satisfies :focus-within, leaving the tip pinned over the tile.
                  The tile's aria-label carries the same record. */}
              {tile.rec && (
                <div className={cn(TOOLTIP_BOX, "-top-1 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:hidden")}>
                  <TooltipCard content={{ label: t(tile.key), value: tile.fmt(tile.rec.value), sub: fmtDate(tile.rec.date), accent: tile.color }} />
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Icon className="size-3.5 shrink-0" style={{ color: tile.color }} aria-hidden="true" />
                <span className="truncate text-[11px] font-medium text-ink-dim">{t(tile.key)}</span>
              </div>
              <div className="tnum mt-1 text-lg font-semibold text-ink">{tile.rec ? <CountUp value={tile.rec.value} format={tile.fmt} /> : "—"}</div>
              <div className="truncate text-[10px] text-ink-dim">{tile.rec ? fmtDate(tile.rec.date) : "—"}</div>
              {/* Further distinct days that reached this record across the window. */}
              {tile.rec && tile.rec.top.length > 1 && (
                <div className="mt-2 space-y-1 border-t border-white/[0.08] pt-1.5">
                  {tile.rec.top.slice(1).map((o, k) => (
                    <motion.div
                      key={`${o.date}-${k}`}
                      className="flex items-baseline justify-between gap-2 text-[10px]"
                      initial={reduce ? false : { opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduce ? 0 : i * 0.07 + 0.12 + k * 0.05, duration: 0.3 }}
                    >
                      <span className="tnum shrink-0 font-medium text-ink-soft">{tile.fmt(o.value)}</span>
                      <span className="truncate text-ink-dim">{fmtDate(o.date)}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
