"use client";

import { formatPrecipitationProbability, peakPrecipitationProbability } from "@/lib/precipitation-probability";
import { useMemo, useRef, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { smoothPath } from "@/lib/smooth";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtPrecip, fmtZoned, speedUnit, toSpeed, toTemp } from "@/lib/units";
import { pluralFrom } from "@/lib/plural";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { cn } from "@/lib/cn";
import { Skeleton } from "@/components/ui/Skeleton";
import { Segmented } from "@/components/ui/Segmented";
import { BRAND, ACCENT, ACCENTS } from "@/lib/colors";
import { weatherInfo } from "@/lib/weather-codes";
import { factLevel } from "@/lib/seo/fact-levels";
import { ChartTip, type TipContent } from "@/components/ui/chart-tooltip";
import type { DayPoint } from "@/lib/types";

type Tab = "temp" | "precip" | "wind";

/** One value label over the chart: small, bold, tabular digits, never wrapping. */
const VALUE_CLS = "absolute whitespace-nowrap text-[11px] font-semibold leading-none tabular-nums";

const EASE = [0.2, 0.8, 0.2, 1] as const;

// Was in diesem Haus als "nass" gilt — dieselbe Liste, die auch die Copilot-Karte fuer ihre
// Kleidungsempfehlung nimmt. Schnee fehlt hier bewusst: ein Schneetag ist kalt, und die Kaelte
// unten faengt ihn schon.
const NASS = ["rain", "drizzle", "thunder"];

/**
 * Wie viele Tage die Wetterstatistik zeigt: heute und die drei folgenden.
 *
 * Die Karte zeigte bisher das ganze Vorhersagefenster, also sechzehn Tage. Wer auf der
 * Uebersicht oder der Wetterseite nach Temperatur, Regen oder Wind der naechsten Tage schaut,
 * plant aber die naechsten Tage, nicht die uebernaechste Woche — und die hinteren Tage eines
 * Sechzehn-Tage-Laufs sind die unsichersten. Die volle Reichweite hat ihre eigene Ansicht
 * (/forecast, 16-Tage-Liste); hier stehen nur die Tage, fuer die man die Werte auch nimmt.
 *
 * Das Label ("Wetterstatistik · 4 Tage") liest die Zahl aus der Laenge der GEZEIGTEN Tage und
 * waehlt die Pluralform pro Sprache ueber Intl.PluralRules — es passt sich also mit dieser
 * Konstante an, in allen 34 Sprachen, ohne eigenen Schluessel.
 */
export const STATS_DAYS = 4;

/**
 * Mit welcher Ansicht die Wetterstatistik aufgeht.
 *
 * In Palermo im Juli ist die Temperatur die Geschichte; in Bergen im November ist sie es
 * nicht, dort ist es der Regen. Die Karte oeffnete bisher ueberall mit der Temperatur, also
 * genau dort mit der falschen Kurve, wo die andere etwas zu sagen hat.
 *
 * NASS heisst: die MEHRHEIT der Tage im Fenster traegt einen Regen-, Niesel- oder
 * Gewitter-Code. Ein einzelner Schauer in vier Tagen macht keinen Regenort.
 *
 * KALT heisst: das Mittel der Tageshoechstwerte faellt unter die unterste Temperaturstufe
 * dieser App (8 °C, aus fact-levels — dieselbe Kante, an der ihre Kacheln von "kalt" auf
 * "mild" springen). Eine eigene Zahl waere eine zweite Wahrheit ueber dasselbe Wort.
 *
 * Erfunden ist hier also keine Schwelle, nur die Verknuepfung: nass ODER kalt -> Niederschlag,
 * sonst Temperatur. Die WAHL des Lesers schlaegt das immer; dies ist die Vorgabe, nicht die
 * Entscheidung.
 */
export function defaultStatsTab(days: readonly DayPoint[] | undefined): Tab {
  if (!days || days.length === 0) return "temp";
  const nasseTage = days.filter((d) => NASS.includes(weatherInfo(d.weatherCode).kind)).length;
  if (nasseTage * 2 > days.length) return "precip";
  const mittleresHoch = days.reduce((a, d) => a + d.tempMax, 0) / days.length;
  return factLevel("temp", mittleresHoch) === 0 ? "precip" : "temp";
}

export function StatsChart() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag } = useLocale();
  // `null` heisst: der Leser hat noch nichts angetippt, also gilt die Vorgabe des Ortes.
  // Sobald er waehlt, bleibt seine Wahl stehen — auch wenn er die Stadt wechselt.
  const [gewaehlt, setGewaehlt] = useState<Tab | null>(null);
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; top: number; bottom: number } | null>(null);

  // Reveal props for the trend lines. A simple opacity fade — NOT a pathLength
  // draw-in: framer's pathLength sets strokeDasharray, which is incompatible with
  // `vectorEffect="non-scaling-stroke"` + `preserveAspectRatio="none"` (the dash
  // units get mis-measured under the non-uniform scale, leaving the line drawn
  // only partway — the curve looked "cut off" mid-chart). Opacity always renders
  // the complete path. Empty under reduced motion → the line renders statically.
  const draw = reduce
    ? {}
    : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.6, ease: EASE } };

  // Nur die ersten STATS_DAYS Tage. Memoisiert, weil slice() sonst bei JEDEM Render ein neues
  // Array liefert und damit die Geometrie-Memo unten jedes Mal neu rechnen liesse.
  const allDays = forecast?.daily;
  const days = useMemo(() => allDays?.slice(0, STATS_DAYS), [allDays]);
  const tab = gewaehlt ?? defaultStatsTab(days);

  // All per-tab SVG path geometry + accessibility text derives purely from
  // (days, units, tab) — plus the locale formatters (t/tag) for the labels.
  // It used to be recomputed inline on EVERY render, so a units/locale toggle
  // or any parent/context re-render re-ran the Math.min/max spreads over the
  // whole daily array and rebuilt every path string. Memoize it so the work
  // only re-runs when one of those inputs actually changes. Guarded for the
  // pre-load (`!days`) case so the hook still runs unconditionally (the
  // loading skeleton early-returns below on a null result).
  const geom = useMemo(() => {
    if (!days) return null;

    const W = 560;
    // H is ALSO the rendered height in px (the plot box is h-[210px]), so the overlay labels
    // below can be placed by the same numbers the SVG uses.
    const H = 210;
    const padX = 18;
    // Asymmetric vertical padding: headroom up top for the high-temp labels that
    // sit ABOVE the peak, and a reserved bottom BAND for the low-temp labels (they
    // sit below the valley) PLUS the weekday axis — so neither the curves (which
    // Catmull-Rom can overshoot) nor the value labels get clipped or collide with
    // the day labels. `plotBottom` is the lowest y a curve/bar reaches.
    const padTop = 26;
    const padBottom = 48;
    const innerW = W - padX * 2;
    const innerH = H - padTop - padBottom;
    const plotBottom = padTop + innerH;
    // Every day owns one equal-width column and sits at its CENTRE. The old mapping put the first
    // and last day ON the plot edge, which is fine for sixteen thin bars but with four days makes
    // each bar ~120 px wide, half of it hanging outside the card on both ends. Column centres keep
    // bars, line points, value labels and weekday ticks all inside the plot at any day count.
    const band = innerW / (days.length || 1);
    const x = (i: number) => padX + (i + 0.5) * band;
    // With many points, per-point value labels collide. Thin them so only
    // every Nth point (plus the last) carries a label — keeps the chart readable.
    const step = days.length > 10 ? 3 : days.length > 6 ? 2 : 1;
    const labelled = (i: number) => i % step === 0 || i === days.length - 1;

    // d.date is a date-only LOCAL day; fmtZoned UTC-pins it so the weekday tick
    // never slips a day with the viewer's browser zone (was new Date()+no timeZone).
    const labels = days.map((d) => fmtZoned(d.date, tag, { weekday: "short" }));

    const spdUnit = speedUnit(units, tag);
    const degUnit = units === "imperial" ? "°F" : "°C";

    // A concise, per-tab trend summary used as the <svg> aria-label and to build
    // the visually-hidden data list below (so AT users get the numbers, not just
    // a decorative graphic).
    let svgLabel = "";
    let srRows: { day: string; value: string }[] = [];
    let tips: TipContent[] = [];
    if (tab === "temp") {
      const hi = Math.max(...days.map((d) => toTemp(d.tempMax, units)));
      const lo = Math.min(...days.map((d) => toTemp(d.tempMin, units)));
      svgLabel = `${t("chart.temp")}: ${t("chart.high")} ${fmtNum(Math.round(hi), tag)}${degUnit}, ${t("chart.low")} ${fmtNum(Math.round(lo), tag)}${degUnit}`;
      srRows = days.map((d, i) => ({
        day: labels[i],
        value: `${t("chart.high")} ${fmtNum(Math.round(toTemp(d.tempMax, units)), tag)}${degUnit}, ${t("chart.low")} ${fmtNum(Math.round(toTemp(d.tempMin, units)), tag)}${degUnit}`,
      }));
      tips = days.map((d) => ({
        label: fmtZoned(d.date, tag, { weekday: "long" }),
        value: `${fmtNum(Math.round(toTemp(d.tempMax, units)), tag)}${degUnit}`,
        sub: `${t("chart.low")} ${fmtNum(Math.round(toTemp(d.tempMin, units)), tag)}${degUnit}`,
        accent: ACCENTS.warn,
      }));
    } else if (tab === "precip") {
      // Manche Anbieter liefern gar keine Wahrscheinlichkeit (alle Tage null), aber eine
      // Niederschlagssumme. Dann zeigen die Balken die MENGE (mm) statt einer erfundenen
      // Wahrscheinlichkeit — skaliert auf den nassesten Tag (siehe Geometrie unten).
      const mmFallback =
        days.every((d) => d.precipitationProbability == null) &&
        days.some((d) => Number.isFinite(d.precipitationSum));
      if (mmFallback) {
        const peakSum = Math.max(...days.map((d) => d.precipitationSum));
        svgLabel = `${t("chart.precip")}: ${t("chart.peak")} ${fmtPrecip(peakSum, units, tag)}`;
        srRows = days.map((d, i) => ({ day: labels[i], value: fmtPrecip(d.precipitationSum, units, tag) }));
        tips = days.map((d) => ({
          label: fmtZoned(d.date, tag, { weekday: "long" }),
          value: fmtPrecip(d.precipitationSum, units, tag),
          accent: BRAND,
        }));
      } else {
        const hi = peakPrecipitationProbability(days.map((d) => d.precipitationProbability));
        svgLabel = `${t("chart.precip")}: ${t("chart.peak")} ${formatPrecipitationProbability(hi, tag)}`;
        srRows = days.map((d, i) => {
          const pp = d.precipitationProbability;
          return { day: labels[i], value: `${formatPrecipitationProbability(pp, tag)} · ${fmtPrecip(d.precipitationSum, units, tag)}` };
        });
        tips = days.map((d) => {
          const pp = d.precipitationProbability;
          return {
            label: fmtZoned(d.date, tag, { weekday: "long" }),
            value: formatPrecipitationProbability(pp, tag),
            sub: fmtPrecip(d.precipitationSum, units, tag),
            accent: BRAND,
          };
        });
      }
    } else {
      const hi = Math.max(...days.map((d) => toSpeed(d.windSpeedMax, units)));
      svgLabel = `${t("chart.wind")}: ${t("chart.peak")} ${fmtNum(Math.round(hi), tag)} ${spdUnit}`;
      srRows = days.map((d, i) => ({ day: labels[i], value: `${fmtNum(Math.round(toSpeed(d.windSpeedMax, units)), tag)} ${spdUnit}` }));
      tips = days.map((d) => ({
        label: fmtZoned(d.date, tag, { weekday: "long" }),
        value: `${fmtNum(Math.round(toSpeed(d.windSpeedMax, units)), tag)} ${spdUnit}`,
        accent: ACCENT,
      }));
    }

    // Pre-resolve each tab's path/point geometry so the JSX renders straight
    // from numbers (no Math.min/max spreads or path-string joins at render).
    let temp: { area: string; lineMax: string; lineMin: string; maxV: number[]; minV: number[]; yMax: number[]; yMin: number[] } | null = null;
    let precip: { vals: Array<number | null>; bw: number; heights: number[]; mmFallback: boolean; barLabels: string[] } | null = null;
    let wind: { vals: number[]; line: string; ys: number[] } | null = null;

    if (tab === "temp") {
      const maxV = days.map((d) => toTemp(d.tempMax, units));
      const minV = days.map((d) => toTemp(d.tempMin, units));
      const all = [...maxV, ...minV];
      const lo = Math.min(...all);
      const hi = Math.max(...all);
      const sp = hi - lo || 1;
      const y = (v: number) => padTop + (1 - (v - lo) / sp) * innerH;
      const yMax = maxV.map(y);
      const yMin = minV.map(y);
      const maxPts = maxV.map((v, i) => [x(i), y(v)] as const);
      const minPts = minV.map((v, i) => [x(i), y(v)] as const);
      const lineMax = smoothPath(maxPts);
      const lineMin = smoothPath(minPts);
      // Smooth filled band between the curves: down the (smooth) max line, then
      // back along the min line reversed (its leading "M" becomes an "L").
      const area = `${lineMax} ${smoothPath([...minPts].reverse()).replace(/^M/, "L")} Z`;
      temp = { area, lineMax, lineMin, maxV, minV, yMax, yMin };
    } else if (tab === "precip") {
      const vals = days.map((d) => (d.precipitationProbability));
      const sums = days.map((d) => d.precipitationSum);
      // Kein einziger Tag hat eine Wahrscheinlichkeit, aber Summen liegen vor: Balken =
      // Menge, relativ zum nassesten Tag. Eine Wahrscheinlichkeit wird NICHT geschaetzt.
      const mmFallback = vals.every((v) => v == null) && sums.some((s) => Number.isFinite(s));
      // Capped so four columns read as bars, not as slabs filling the card.
      const bw = Math.min(band - 8, 44);
      const peakSum = Math.max(...sums, 0);
      const heights = mmFallback
        ? sums.map((s) => (peakSum > 0 ? (Math.max(s, 0) / peakSum) * innerH : 0))
        : vals.map((v) => ((v ?? 0) / 100) * innerH);
      const barLabels = days.map((d, i) => {
        if (mmFallback) return fmtPrecip(d.precipitationSum, units, tag);
        // Gemischt: ein Tag ohne Wahrscheinlichkeit behaelt seinen Strich, bekommt aber
        // die Menge dazu — sonst stuende dort ein nacktes "—" ueber einer leeren Spalte.
        // Einen Balken bekommt er nicht: seine Hoehe waere mit den %-Balken unvergleichbar.
        return vals[i] == null && Number.isFinite(d.precipitationSum)
          ? `${formatPrecipitationProbability(null, tag)} · ${fmtPrecip(d.precipitationSum, units, tag)}`
          : formatPrecipitationProbability(vals[i], tag);
      });
      precip = { vals, bw, heights, mmFallback, barLabels };
    } else {
      const vals = days.map((d) => toSpeed(d.windSpeedMax, units));
      const hi = Math.max(...vals) || 1;
      const y = (v: number) => padTop + (1 - v / hi) * innerH;
      const ys = vals.map(y);
      const line = smoothPath(vals.map((v, i) => [x(i), y(v)] as const));
      wind = { vals, line, ys };
    }

    return { W, H, padX, padTop, plotBottom, innerW, innerH, band, x, labelled, labels, spdUnit, degUnit, svgLabel, srRows, tips, temp, precip, wind };
  }, [days, units, tab, tag, t]);

  if (loading || !forecast || !geom || !days) {
    return <Skeleton className="h-[290px] rounded-3xl glass" />;
  }

  const { W, H, padX, padTop, plotBottom, innerH, band, x, labelled, labels, svgLabel, srRows, tips } = geom;

  // Pluralized, native-digit "Weather statistics · N day(s)" header.
  // `sec.statsRange` carries the full CLDR plural forms (one|other, plus
  // few/many/two/zero where the language needs them), so we route the raw count
  // through Intl.PluralRules to pick the grammatically-correct category for
  // `days.length`, then render {n} in the locale's native digits (Arabic-Indic
  // in ar/fa). The category selection drives the noun inflection — "1 day" vs
  // "4 days", "1 Tag" vs "4 Tage", ru/pl few/many, ar's full set. The count is
  // the number of days SHOWN, not the length of the forecast behind it.
  const rangeLabel = pluralFrom(tag, days.length, t("sec.statsRange"), (n) => fmtNum(n, tag));

  const tabs = [
    { key: "temp" as Tab, label: t("chart.temp") },
    { key: "precip" as Tab, label: t("chart.precip") },
    { key: "wind" as Tab, label: t("chart.wind") },
  ];

  // Anchor in VIEWPORT px from the wrapper rect (read in a handler, never in
  // render → satisfies the react-hooks/purity gate). x(i) is in the 0..W viewBox;
  // map to pixels via the rendered width — the SAME proportional mapping the
  // viewBox uses horizontally (preserveAspectRatio="none" only scales, never crops).
  const showTip = (i: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setHot(i);
    setAnchor({ x: r.left + (x(i) / W) * r.width, top: r.top, bottom: r.bottom });
  };
  const clearTip = () => {
    setHot(null);
    setAnchor(null);
  };

  /** A point of the SVG's own coordinate system, as a position inside the plot box. */
  const at = (px: number, py: number) => ({ left: `${(px / W) * 100}%`, top: `${(py / H) * 100}%` });

  return (
    <GlassCard edge="ring">
      {/* Kopf: auf dem Telefon untereinander (Titel, darunter die Reiter ueber die volle Breite),
          ab sm in einer Zeile. Vorher lief alles in einem flex-wrap und die Reiter hingen je nach
          Kartenbreite mal rechts, mal links unter dem Titel — nie buendig. */}
      {/* `sm:items-start`, nicht `center`: die Ueberschrift steht so auf derselben Hoehe wie in
          jeder anderen Karte (21 px unter der Oberkante) statt mittig neben dem hoeheren Umschalter
          (27 px) — gemessen am 21.09.2026 bei 1280 px. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <CardLabel>{rangeLabel}</CardLabel>
          {/* High/Low legend — moved out of the plot so the two series read
              without crowding the per-point labels. */}
          {tab === "temp" && (
            <div className="on-glass flex items-center gap-2.5 text-[11px] text-ink-dim">
              <span className="flex items-center gap-1">
                <span className="inline-block size-2 rounded-full" style={{ background: ACCENTS.warn }} aria-hidden="true" />
                {t("chart.high")}
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block size-2 rounded-full" style={{ background: BRAND }} aria-hidden="true" />
                {t("chart.low")}
              </span>
            </div>
          )}
        </div>
        <Segmented
          items={tabs}
          value={tab}
          onChange={setGewaehlt}
          ariaLabel={rangeLabel}
          stretch
          className="w-full sm:w-auto"
        />
      </div>

      {/* overflow-visible so a smooth curve that overshoots its data range is never
          clipped at the plot edge (the asymmetric padding keeps labels in-bounds). */}
      {/* Feste Hoehe statt einer, die mit der Breite schrumpft: vorher skalierte das SVG
          gleichmaessig mit, und mit ihm jede Beschriftung — auf einem Telefon waren die Tage
          noch ~6 px gross. Jetzt streckt sich nur die Grafik (die Linien sind
          non-scaling-stroke), und alle Texte stehen als HTML darueber, in festen Groessen. */}
      <div ref={wrapRef} className="relative mt-4 h-[210px]" onPointerLeave={clearTip}>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none" role="img" aria-label={svgLabel}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={padX} x2={W - padX} y1={padTop + g * innerH} y2={padTop + g * innerH} stroke="rgba(148,168,214,0.08)" strokeWidth="1" />
        ))}

        {geom.temp &&
          (() => {
            const { area, lineMax, lineMin } = geom.temp;
            return (
              <g>
                <defs>
                  <linearGradient id="tband" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ACCENTS.warn} stopOpacity="0.22" />
                    <stop offset="100%" stopColor={BRAND} stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <path d={area} fill="url(#tband)" />
                <motion.path {...draw} d={lineMax} fill="none" stroke={ACCENTS.warn} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <motion.path {...draw} d={lineMin} fill="none" stroke={BRAND} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })()}

        {geom.precip &&
          (() => {
            const { vals, bw, heights, mmFallback } = geom.precip;
            return (
              <g>
                {vals.map((v, i) => {
                  // Im mm-Fallback ist v ueberall null — der Balken traegt dann die Menge.
                  if (v == null && !mmFallback) return null;
                  const h = heights[i];
                  return (
                    <g key={i}>
                      {/* A likely-wet day (≥ 50 %) stands out by SATURATION, in the rain colour. It
                          used ACCENTS.warn — the same orange-brown as the max-temperature line one
                          tab over — so the wettest day read as the warmest one. */}
                      <rect x={x(i) - bw / 2} y={plotBottom - h} width={bw} height={h} rx="3" fill={v != null && v >= 50 ? "url(#pbarHi)" : "url(#pbar)"} />
                    </g>
                  );
                })}
                <defs>
                  <linearGradient id="pbar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BRAND} />
                    <stop offset="100%" stopColor={BRAND} stopOpacity="0.25" />
                  </linearGradient>
                  <linearGradient id="pbarHi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BRAND} />
                    <stop offset="100%" stopColor={BRAND} stopOpacity="0.8" />
                  </linearGradient>
                </defs>
              </g>
            );
          })()}

        {geom.wind &&
          (() => {
            const { vals, line } = geom.wind;
            return (
              <g>
                <path d={`${line} L${x(vals.length - 1)},${plotBottom} L${x(0)},${plotBottom} Z`} fill={ACCENT} fillOpacity="0.12" />
                <motion.path {...draw} d={line} fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })()}

        {/* Invisible per-day hover columns → drive the shared portal tooltip. fill="transparent"
            (NOT "none") is pointer-hittable in SVG; they paint last so they capture the plot.
            The chip renders in a body portal (ChartTip) so the card never clips it. */}
        {days.map((_, i) => {
          // One hover column per day: exactly that day's own band.
          const left = padX + i * band;
          return (
            <rect
              key={`hit${i}`}
              x={left}
              y={padTop}
              width={band}
              height={innerH}
              fill="transparent"
              onPointerEnter={() => showTip(i)}
              onPointerMove={() => showTip(i)}
            />
          );
        })}
        {hot !== null && (
          <line x1={x(hot)} x2={x(hot)} y1={padTop} y2={plotBottom} stroke="rgba(148,168,214,0.35)" strokeWidth="1" pointerEvents="none" />
        )}
      </svg>

      {/* Alle Beschriftungen als HTML ueber der Grafik: feste Schriftgroessen auf jedem Geraet,
          gestochen scharf, und in der Farbe des Theme-Tokens statt mit einem dunklen Schatten,
          der fuer das dunkle Theme gedacht war und auf der hellen Karte verschmierte. Die
          Position ist dieselbe Zahl wie im SVG, nur als Prozent der Box. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {geom.temp &&
          geom.temp.maxV.map((v, i) =>
            labelled(i) ? (
              <span
                key={`hi${i}`}
                className={cn(VALUE_CLS, v >= 33 && "weathervio-alarm")}
                style={{ ...at(x(i), geom.temp!.yMax[i] - 6), translate: "-50% -100%", color: v >= 33 ? ACCENTS.bad : ACCENTS.warn }}
              >
                {fmtNum(Math.round(v), tag)}°
              </span>
            ) : null,
          )}
        {geom.temp &&
          geom.temp.minV.map((v, i) =>
            labelled(i) ? (
              <span key={`lo${i}`} className={VALUE_CLS} style={{ ...at(x(i), geom.temp!.yMin[i] + 6), translate: "-50% 0", color: BRAND }}>
                {fmtNum(Math.round(v), tag)}°
              </span>
            ) : null,
          )}
        {geom.precip &&
          geom.precip.barLabels.map((label, i) =>
            labelled(i) ? (
              <span key={`p${i}`} className={VALUE_CLS} style={{ ...at(x(i), plotBottom - geom.precip!.heights[i] - 5), translate: "-50% -100%", color: BRAND }}>
                {label}
              </span>
            ) : null,
          )}
        {geom.wind &&
          geom.wind.vals.map((v, i) => (
            <span key={`w${i}`}>
              <span className="absolute size-[6px] rounded-full" style={{ ...at(x(i), geom.wind!.ys[i]), translate: "-50% -50%", background: ACCENT }} />
              {labelled(i) && (
                <span className={VALUE_CLS} style={{ ...at(x(i), geom.wind!.ys[i] - 7), translate: "-50% -100%", color: ACCENT }}>
                  {fmtNum(Math.round(v), tag)}
                </span>
              )}
            </span>
          ))}
        {labels.map((l, i) =>
          labelled(i) ? (
            <span
              key={`d${i}`}
              className="absolute whitespace-nowrap text-xs font-semibold leading-none text-ink-soft"
              style={{ ...at(x(i), H - 12), translate: "-50% -50%" }}
            >
              {l}
            </span>
          ) : null,
        )}
      </div>
      </div>

      <ChartTip
        anchor={anchor}
        content={hot !== null ? tips[hot] : { value: "" }}
        reduced={reduce ?? false}
      />

      {/* Visually-hidden data table so screen readers get the actual values. */}
      <table className="sr-only">
        <caption>{svgLabel}</caption>
        <tbody>
          {srRows.map((row, i) => (
            <tr key={i}>
              <th scope="row">{row.day}</th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </GlassCard>
  );
}
