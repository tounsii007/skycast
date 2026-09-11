"use client";

import { useMemo, useRef, useState } from "react";
import { m as motion, useReducedMotion } from "framer-motion";
import { smoothPath } from "@/lib/smooth";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtNum, fmtPrecip, fmtZoned, speedUnit, toSpeed, toTemp } from "@/lib/units";
import { pluralFrom } from "@/lib/plural";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Segmented } from "@/components/ui/Segmented";
import { BRAND, ACCENT, ACCENTS } from "@/lib/colors";
import { popForCode, weatherInfo } from "@/lib/weather-codes";
import { factLevel } from "@/lib/seo/fact-levels";
import { ChartTip, type TipContent } from "@/components/ui/chart-tooltip";
import type { DayPoint } from "@/lib/types";

type Tab = "temp" | "precip" | "wind";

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
    const H = 200;
    const padX = 18;
    // Asymmetric vertical padding: headroom up top for the high-temp labels that
    // sit ABOVE the peak, and a reserved bottom BAND for the low-temp labels (they
    // sit below the valley) PLUS the weekday axis — so neither the curves (which
    // Catmull-Rom can overshoot) nor the value labels get clipped or collide with
    // the day labels. `plotBottom` is the lowest y a curve/bar reaches.
    const padTop = 26;
    const padBottom = 38;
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
      const hi = Math.max(...days.map((d) => (d.precipitationProbability > 0 ? d.precipitationProbability : popForCode(d.weatherCode))));
      svgLabel = `${t("chart.precip")}: ${t("chart.peak")} ${fmtNum(hi, tag)}%`;
      srRows = days.map((d, i) => {
        const pp = d.precipitationProbability > 0 ? d.precipitationProbability : popForCode(d.weatherCode);
        return { day: labels[i], value: `${fmtNum(pp, tag)}% · ${fmtPrecip(d.precipitationSum, units, tag)}` };
      });
      tips = days.map((d) => {
        const pp = d.precipitationProbability > 0 ? d.precipitationProbability : popForCode(d.weatherCode);
        return {
          label: fmtZoned(d.date, tag, { weekday: "long" }),
          value: `${fmtNum(pp, tag)}%`,
          sub: fmtPrecip(d.precipitationSum, units, tag),
          accent: BRAND,
        };
      });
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
    let precip: { vals: number[]; bw: number; heights: number[] } | null = null;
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
      const vals = days.map((d) => (d.precipitationProbability > 0 ? d.precipitationProbability : popForCode(d.weatherCode)));
      // Capped so four columns read as bars, not as slabs filling the card.
      const bw = Math.min(band - 8, 44);
      const heights = vals.map((v) => (v / 100) * innerH);
      precip = { vals, bw, heights };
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

  const { W, H, padX, padTop, plotBottom, innerW, innerH, band, x, labelled, labels, svgLabel, srRows, tips } = geom;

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

  return (
    <GlassCard edge="ring">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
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
        />
      </div>

      {/* overflow-visible so a smooth curve that overshoots its data range is never
          clipped at the plot edge (the asymmetric padding keeps labels in-bounds). */}
      <div ref={wrapRef} className="relative mt-4" onPointerLeave={clearTip}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" preserveAspectRatio="none" role="img" aria-label={svgLabel}>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={padX} x2={W - padX} y1={padTop + g * innerH} y2={padTop + g * innerH} stroke="rgba(148,168,214,0.08)" strokeWidth="1" />
        ))}

        {geom.temp &&
          (() => {
            const { area, lineMax, lineMin, maxV, minV, yMax, yMin } = geom.temp;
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
                {maxV.map((v, i) =>
                  labelled(i) ? (
                    <text key={`hi${i}`} x={x(i)} y={yMax[i] - 7} textAnchor="middle" fontSize="9" fill={v >= 33 ? ACCENTS.bad : ACCENTS.warn} className={v >= 33 ? "weathervio-alarm" : undefined}>{fmtNum(Math.round(v), tag)}°</text>
                  ) : null,
                )}
                {minV.map((v, i) =>
                  labelled(i) ? (
                    <text key={`lo${i}`} x={x(i)} y={yMin[i] + 13} textAnchor="middle" fontSize="9" fill={BRAND}>{fmtNum(Math.round(v), tag)}°</text>
                  ) : null,
                )}
              </g>
            );
          })()}

        {geom.precip &&
          (() => {
            const { vals, bw, heights } = geom.precip;
            return (
              <g>
                {vals.map((v, i) => {
                  const h = heights[i];
                  return (
                    <g key={i}>
                      <rect x={x(i) - bw / 2} y={plotBottom - h} width={bw} height={h} rx="3" fill={v >= 50 ? ACCENTS.warn : "url(#pbar)"} />
                      {labelled(i) && (
                        <text x={x(i)} y={plotBottom - h - 4} textAnchor="middle" fontSize="9" fill={BRAND}>{fmtNum(v, tag)}%</text>
                      )}
                    </g>
                  );
                })}
                <defs>
                  <linearGradient id="pbar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={BRAND} />
                    <stop offset="100%" stopColor={BRAND} stopOpacity="0.25" />
                  </linearGradient>
                </defs>
              </g>
            );
          })()}

        {geom.wind &&
          (() => {
            const { vals, line, ys } = geom.wind;
            return (
              <g>
                <path d={`${line} L${x(vals.length - 1)},${plotBottom} L${x(0)},${plotBottom} Z`} fill={ACCENT} fillOpacity="0.12" />
                <motion.path {...draw} d={line} fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                {vals.map((_, i) => (
                  <circle key={i} cx={x(i)} cy={ys[i]} r="2.5" fill={ACCENT} />
                ))}
                {vals.map((v, i) =>
                  labelled(i) ? (
                    <text key={`w${i}`} x={x(i)} y={ys[i] - 6} textAnchor="middle" fontSize="9" fill={ACCENT}>{fmtNum(Math.round(v), tag)}</text>
                  ) : null,
                )}
              </g>
            );
          })()}

        {labels.map((l, i) =>
          labelled(i) ? (
            // Axis labels: use the documented (AA-raised) ink-dim token at full
            // opacity instead of the stale dim rgba, and a tight dark scrim so
            // the weekday ticks clear AA over the glass card's animated/bright
            // backdrop. fontSize 11 matches the no-text-below-11px floor.
            <text
              key={i}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--color-ink-dim)"
              style={{ textShadow: "0 0 1px rgba(6,9,20,0.95), 0 1px 2px rgba(6,9,20,0.85)" }}
            >
              {l}
            </text>
          ) : null,
        )}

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
