"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, m as motion, useReducedMotion } from "framer-motion";
import {
  CalendarRange,
  Cloud,
  CloudRain,
  Droplets,
  Flame,
  Snowflake,
  Sun,
  ThermometerSun,
  TrendingDown,
  TrendingUp,
  Wind,
} from "lucide-react";
import { useLocation } from "@/lib/location-context";
import { dtf } from "@/lib/intl-cache";
import { useLocale } from "@/lib/i18n";
import { numRange, wideRange, labelSep } from "@/lib/i18n-punctuation";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { useHistory } from "@/lib/hooks";
import { historyTrends, windRose, type HistoryDay } from "@/lib/history";
import { dayCounts, longestDryStreak, longestWetStreak } from "@/lib/history-indices";
import { compass, fmtNum, fmtPrecip, fmtSpeed, fmtTemp, speedUnit, tempColor, tempInk, toSpeed, toTemp } from "@/lib/units";
import { ACCENTS, BRAND } from "@/lib/colors";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { Sparkline } from "@/components/ui/Sparkline";
import { BarSeries } from "@/components/ui/BarSeries";
import { HeatStrip } from "@/components/ui/HeatStrip";
import { WindRose } from "@/components/ui/WindRose";
import { CountUp } from "@/components/ui/CountUp";
import { Segmented } from "@/components/ui/Segmented";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { TOOLTIP_SURFACE } from "@/components/ui/chart-tooltip";

const EASE = [0.2, 0.8, 0.2, 1] as const;
type Range = "14" | "21" | "30";

/** Wind-speed (km/h) → a calm→gale colour ramp, reused by the rose petals and
 *  the wind sparkline so "how hard" reads the same everywhere on this view. */
function windColor(kmh: number): string {
  if (kmh < 12) return ACCENTS.good; // calm
  if (kmh < 25) return ACCENTS.teal; // light breeze
  if (kmh < 40) return ACCENTS.mod; // moderate
  if (kmh < 60) return ACCENTS.warn; // strong
  return ACCENTS.bad; // gale
}

/** Weicht die gefuehlte Temperatur ueberhaupt von der gemessenen ab? Unter einem halben Grad
 *  ist es dieselbe Zahl zweimal - und eine Zeile, die nichts sagt. */
function feelsDiffers(d: HistoryDay): boolean {
  return Math.abs(d.apparentMax - d.tempMax) >= 0.5 || Math.abs(d.apparentMin - d.tempMin) >= 0.5;
}

export function HistoryView() {
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const [range, setRange] = useState<Range>("30");
  const [chart, setChart] = useState<"precip" | "sun">("precip");
  const days = Number(range);
  const { data: history, loading, error, retry } = useHistory(
    place.latitude,
    place.longitude,
    days,
  );

  const rangeItems = useMemo(
    () => (["14", "21", "30"] as Range[]).map((k) => ({ key: k, label: fmtNum(Number(k), tag) })),
    [tag],
  );

  // The day-range switch stays mounted across loading/error so the user never
  // loses the control while a refetch is in flight.
  const header = (
    <div className="flex items-center justify-between gap-3">
      <CardLabel as="h2">
        {t("hist.overview")}
      </CardLabel>
      <Segmented
        items={rangeItems}
        value={range}
        onChange={(k) => setRange(k)}
        ariaLabel={t("hist.windowDays").replace("{n}", fmtNum(days, tag))}
      />
    </div>
  );

  if (loading) {
    return (
      <div>
        <GlassCard>
          {header}
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[5.5rem] rounded-[1rem]" />
            ))}
          </div>
        </GlassCard>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-3xl glass lg:col-span-2" />
          <Skeleton className="h-72 rounded-3xl glass" />
        </div>
      </div>
    );
  }

  if (error || !history || history.days.length === 0) {
    return (
      <div className="space-y-4">
        <GlassCard>{header}</GlassCard>
        {error ? (
          <ErrorState onRetry={retry} />
        ) : (
          <ErrorState message={t("hist.noData")} />
        )}
      </div>
    );
  }

  const trends = historyTrends(history);
  const rose = windRose(history);
  const d = history.days;

  // Format a "YYYY-MM-DD" calendar day. Pin to UTC so a negative-offset browser
  // never shifts the label to the previous day (the date IS the local calendar
  // day from Open-Meteo's timezone=auto).
  const dayDate = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const fmtDay = (iso: string) =>
    dtf(tag, { day: "numeric", month: "short", timeZone: "UTC" }).format(dayDate(iso));

  const dates = d.map((x) => x.date);
  const dayLabels = dates.map(fmtDay);
  const tickEvery = Math.max(1, Math.ceil(d.length / 6));
  // Axis ticks carry the MONTH too (day + short month, e.g. "8 Jul") — a bare "8"
  // is ambiguous across a 30-day window that straddles two months (8 Jul vs 8 Aug).
  const tickLabel = (i: number) => fmtDay(dates[i]);

  // Temperature delta in display units (a DIFFERENCE scales but has no offset).
  const tempDeltaDisp = units === "imperial" ? trends.tempChange * 1.8 : trends.tempChange;
  const windDeltaDisp = toSpeed(trends.windChange, units);
  const spdUnit = speedUnit(units, code);
  // "h" ist in vielen Sprachen dasselbe Zeichen, in einigen nicht - Intl kennt die Form.
  const hourUnit = new Intl.NumberFormat(tag, { style: "unit", unit: "hour", unitDisplay: "narrow" })
    .formatToParts(1)
    .filter((p) => p.type === "unit")
    .map((p) => p.value)
    .join("") || "h";

  const prevailingIdx = rose.reduce((best, s, i) => (s.freq > rose[best].freq ? i : best), 0);
  const prevailingDeg = prevailingIdx * 22.5;
  const prevailing = rose[prevailingIdx];

  return (
    <div className="space-y-4">
      {/* Overview — the at-a-glance numbers + the two headline trends, in ONE card with the range
          switch in its head (22.09.2026). They were six separate glass cards under a heading that
          stood on the bare background; the overview and the weather page put the same kind of
          numbers as tiles into one card ("Heute"). */}
      <GlassCard>
      {header}
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        <StatTile
          icon={CalendarRange}
          color={BRAND}
          label={t("hist.dailyBreakdown")}
          value={<CountUp value={trends.count} format={(n) => fmtNum(Math.round(n), tag)} />}
          caption={t("hist.windowDays").replace("{n}", fmtNum(trends.count, tag))}
        />
        <StatTile
          icon={ThermometerSun}
          color={tempColor(trends.meanTemp)}
          label={t("hist.avg")}
          value={
            <CountUp value={toTemp(trends.meanTemp, units)} format={(n) => `${fmtNum(Math.round(n), tag)}°`} />
          }
          caption={t("hist.temperature")}
        />
        <TrendTile
          label={t("hist.temperature")}
          delta={tempDeltaDisp}
          unit="°"
          up={t("hist.warming")}
          down={t("hist.cooling")}
          flat={t("hist.steady")}
          upColor={ACCENTS.hot}
          downColor={ACCENTS.cold}
          tag={tag}
        />
        <TrendTile
          label={t("m.wind")}
          delta={windDeltaDisp}
          unit={` ${spdUnit}`}
          up={t("hist.windier")}
          down={t("hist.calmer")}
          flat={t("hist.steady")}
          upColor={ACCENTS.warn}
          downColor={ACCENTS.good}
          tag={tag}
        />
        <StatTile
          icon={Droplets}
          color={BRAND}
          label={t("hist.precip")}
          value={
            <CountUp value={trends.totalPrecip} format={(n) => fmtNum(Math.round(n), tag)} />
          }
          caption={`${t("hist.total")} · mm`}
        />
        <StatTile
          icon={Sun}
          color={ACCENTS.mod}
          label={t("hist.sunshine")}
          value={
            <CountUp value={trends.totalSunshine} format={(n) => fmtNum(Math.round(n), tag)} />
          }
          caption={`${t("hist.total")} · h`}
        />
      </div>
      </GlassCard>

      {/* Temperature history (hero) + wind. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <GlassCard edge="ring" className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <CardLabel>{t("hist.temperature")}</CardLabel>
            <span className="tnum text-xs text-ink-dim">
              {fmtTemp(trends.coldest?.tempMin ?? 0, units, true, tag)} ·{" "}
              {fmtTemp(trends.warmest?.tempMax ?? 0, units, true, tag)}
            </span>
          </div>
          <TempRangeChart days={d} units={units} tag={tag} labels={dayLabels} tickEvery={tickEvery} tickLabel={tickLabel} feelsLabel={t("lbl.feelsLike")} ariaLabel={`${t("hist.temperature")}${labelSep(tag)}${wideRange(fmtTemp(trends.coldest?.tempMin ?? 0, units, true, tag), fmtTemp(trends.warmest?.tempMax ?? 0, units, true, tag), tag)}`} />
        </GlassCard>

        <GlassCard edge="aurora" edgeColor={windColor(prevailing?.speed ?? 0)}>
          <CardLabel>{t("m.wind")}</CardLabel>
          <div className="mt-2 flex flex-col items-center gap-1">
            <WindRose
              rose={rose}
              colorFor={windColor}
              lang={tag}
              size={150}
              label={`${t("hist.prevailing")}${labelSep(tag)}${compass(prevailingDeg, tag)}, ${fmtSpeed(prevailing?.speed ?? 0, units, tag)} ${spdUnit}`}
              tip={(i) => {
                const total = rose.reduce((s, r) => s + r.freq, 0) || 1;
                return {
                  label: `${compass(i * 22.5, tag)} · ${t("hist.prevailing")}`,
                  value: `${fmtSpeed(rose[i].speed, units, tag)} ${spdUnit}`,
                  sub: `${fmtNum(Math.round((rose[i].freq / total) * 100), tag)} %`,
                  accent: windColor(rose[i].speed),
                };
              }}
            />
            <div className="text-center">
              <div className="text-sm font-semibold text-ink">
                {t("hist.prevailing")} {compass(prevailingDeg, tag)}
              </div>
              <div className="tnum text-xs text-ink-dim">
                ⌀ {fmtSpeed(prevailing?.speed ?? 0, units, tag)} {spdUnit}
              </div>
            </div>
          </div>
          <div className="mt-3 border-t border-white/[0.06] pt-3">
            <div className="mb-1 flex items-center justify-between text-xs text-ink-dim">
              <span>{t("hist.dayOverDay")}</span>
              <span className="tnum">{fmtSpeed(trends.windiest?.windGustMax ?? 0, units, tag)} {spdUnit}</span>
            </div>
            <Sparkline
              values={d.map((x) => x.windMax)}
              times={dayLabels}
              color={windColor(prevailing?.speed ?? 0)}
              height={48}
              interactive
              ariaLabel={t("m.wind")}
              zeroBaseline
              formatValue={(n) => `${fmtSpeed(n, units, tag)} ${spdUnit}`}
            />
          </div>
        </GlassCard>
      </div>

      {/* Precipitation + highlights. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <GlassCard edge="ring" className="lg:col-span-2">
          {/* Die Sonnenstunden lagen je Tag im Datensatz und wurden nur aufsummiert in einer
              Kachel gezeigt - 180 h im Monat sagen nichts darueber, ob sie gleichmaessig kamen
              oder in einer Woche. Beide Reihen teilen sich dieselbe Flaeche, weil sie dieselbe
              Frage von zwei Seiten beantworten. */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardLabel>{chart === "sun" ? t("hist.sunshine") : t("hist.precip")}</CardLabel>
            <span className="tnum text-xs text-ink-dim">
              {chart === "sun"
                ? `${t("hist.total")} ${fmtNum(Math.round(trends.totalSunshine), tag)} ${hourUnit}`
                : `${t("hist.total")} ${fmtPrecip(trends.totalPrecip, units, tag, 0)}`}
            </span>
            {/* Eigene Zeile unter sm: neben Titel und Summe blieben dem Umschalter 171 px,
                gebraucht hat er 213 - "Sonnenschein" stand ausserhalb der Karte und war nur
                durch Wischen zu finden (gemessen bei 320 px, 24.09.2026). */}
            <div className="w-full sm:w-auto">
              <Segmented
                items={[{ key: "precip", label: t("hist.precip") }, { key: "sun", label: t("hist.sunshine") }]}
                value={chart}
                onChange={(k) => setChart(k)}
                ariaLabel={t("hist.precip")}
              />
            </div>
          </div>
          <div className="mt-3">
            {chart === "sun" ? (
              <BarSeries
                values={d.map((x) => x.sunshineHours)}
                // Farbe nach Tagesertrag, nicht nach Rang in der Reihe: ein Tag mit zwei
                // Sonnenstunden ist ein grauer Tag, auch wenn er der beste der Woche war.
                color={(v) => (v < 2 ? "rgba(120,150,210,0.18)" : v < 5 ? ACCENTS.info : v < 9 ? ACCENTS.mod : ACCENTS.warn)}
                times={dayLabels}
                height={92}
                tickEvery={tickEvery}
                tickLabel={tickLabel}
                formatValue={(v) => `${fmtNum(Math.round(v * 10) / 10, tag, { maximumFractionDigits: 1 })} ${hourUnit}`}
                tip={(i) => ({
                  label: dayLabels[i],
                  value: `${fmtNum(Math.round(d[i].sunshineHours * 10) / 10, tag, { maximumFractionDigits: 1 })} ${hourUnit}`,
                  sub: conditionLabel(weatherInfo(d[i].weatherCode).kind, code),
                  accent: d[i].sunshineHours < 2 ? "var(--color-ink-dim)" : d[i].sunshineHours < 5 ? ACCENTS.info : d[i].sunshineHours < 9 ? ACCENTS.mod : ACCENTS.warn,
                })}
                ariaLabel={t("hist.sunshine")}
              />
            ) : (
            <BarSeries
              values={d.map((x) => x.precipitationSum)}
              color={(v) => (v <= 0 ? "rgba(120,150,210,0.18)" : v < 5 ? ACCENTS.cold : v < 15 ? BRAND : ACCENTS.info)}
              times={dayLabels}
              height={92}
              tickEvery={tickEvery}
              tickLabel={tickLabel}
              formatValue={(v) => fmtPrecip(v, units, tag)}
              // precipitationHours lag im Datensatz und wurde nie gezeigt: 12 mm in einer Stunde
              // sind ein Gewitter, 12 mm ueber zehn Stunden sind Landregen - dieselbe Saeule.
              tip={(i) => ({
                label: dayLabels[i],
                value: fmtPrecip(d[i].precipitationSum, units, tag),
                sub: d[i].precipitationHours > 0
                  ? `${fmtNum(Math.round(d[i].precipitationHours), tag)} ${hourUnit}`
                  : undefined,
                accent: d[i].precipitationSum <= 0 ? "var(--color-ink-dim)" : d[i].precipitationSum < 5 ? ACCENTS.cold : d[i].precipitationSum < 15 ? BRAND : ACCENTS.info,
              })}
              ariaLabel={t("hist.precip")}
            />
            )}
          </div>
          {/* Rain↔snow split — the data carried rainSum (mm) + snowfallSum (cm)
              but only the combined total was shown. */}
          {chart === "precip" && (() => {
            const rain = d.reduce((s, x) => s + Math.max(0, x.rainSum || 0), 0);
            const snow = d.reduce((s, x) => s + Math.max(0, x.snowfallSum || 0), 0);
            if (rain <= 0 && snow <= 0) return null;
            const snowTxt = `${fmtNum(Math.round(snow * 10) / 10, tag)} cm`;
            return (
              <div
                className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft"
                role="img"
                aria-label={`${conditionLabel("rain", code)} ${fmtPrecip(rain, units, tag)}${snow > 0 ? `, ${conditionLabel("snow", code)} ${snowTxt}` : ""}`}
              >
                <span className="flex items-center gap-1.5" aria-hidden="true">
                  <CloudRain className="size-3.5 shrink-0" style={{ color: BRAND }} />
                  <span className="tnum font-medium text-ink">{fmtPrecip(rain, units, tag)}</span>
                </span>
                {snow > 0 && (
                  <span className="flex items-center gap-1.5" aria-hidden="true">
                    <Snowflake className="size-3.5 shrink-0" style={{ color: "#cfe8ff" }} />
                    <span className="tnum font-medium text-ink">{snowTxt}</span>
                  </span>
                )}
              </div>
            );
          })()}
        </GlassCard>

        <GlassCard edge="spin" edgeColor={ACCENTS.mod}>
          <CardLabel>{t("hist.highlights")}</CardLabel>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            <Highlight icon={Flame} color={ACCENTS.hot} caption={t("hist.warmest")} day={trends.warmest} value={fmtTemp(trends.warmest?.tempMax ?? 0, units, true, tag)} fmtDay={fmtDay} />
            <Highlight icon={Snowflake} color={ACCENTS.cold} caption={t("hist.coldest")} day={trends.coldest} value={fmtTemp(trends.coldest?.tempMin ?? 0, units, true, tag)} fmtDay={fmtDay} />
            <Highlight icon={Droplets} color={BRAND} caption={t("hist.wettest")} day={trends.wettest} value={fmtPrecip(trends.wettest?.precipitationSum ?? 0, units, tag)} fmtDay={fmtDay} />
            <Highlight icon={Wind} color={ACCENTS.warn} caption={t("hist.windiest")} day={trends.windiest} value={`${fmtSpeed(trends.windiest?.windGustMax ?? 0, units, tag)} ${spdUnit}`} fmtDay={fmtDay} />
          </div>
          {trends.biggestTempJump && (
            <div className="mt-3 flex items-center justify-between rounded-2xl inset-surface px-3 py-2 text-xs">
              <span className="text-ink-dim">{t("hist.biggestSwing")}</span>
              <span className="tnum font-semibold text-ink">
                {trends.biggestTempJump.delta > 0 ? "+" : ""}
                {fmtNum(units === "imperial" ? Math.round(trends.biggestTempJump.delta * 1.8 * 10) / 10 : trends.biggestTempJump.delta, tag, { maximumFractionDigits: 1 })}° · {fmtDay(trends.biggestTempJump.date)}
              </span>
            </div>
          )}
          {/* biggestWindJump wurde in historyTrends mitgerechnet und nie angezeigt - dabei ist
              der Windsprung die zweite Haelfte derselben Aussage ueber einen Umschwung. */}
          {trends.biggestWindJump && (
            <div className="mt-2 flex items-center justify-between rounded-2xl inset-surface px-3 py-2 text-xs">
              <span className="text-ink-dim">{t("hist.biggestSwing")} · {t("m.wind")}</span>
              <span className="tnum font-semibold text-ink">
                {trends.biggestWindJump.delta > 0 ? "+" : ""}
                {fmtSpeed(trends.biggestWindJump.delta, units, tag)} {spdUnit} · {fmtDay(trends.biggestWindJump.date)}
              </span>
            </div>
          )}
        </GlassCard>
      </div>

      <IndexRow days={d} t={t} tag={tag} fmtDay={fmtDay} />

      {/* Day-by-day temperature ribbon — full width. */}
      <GlassCard edge="breathe">
        <div className="flex items-center justify-between">
          <CardLabel>{t("hist.dailyBreakdown")}</CardLabel>
          <span className="tnum text-xs text-ink-dim">{t("hist.avg")} {fmtTemp(trends.meanTemp, units, true, tag)}</span>
        </div>
        <div className="mt-3">
          <HeatStrip
            values={d.map((x) => x.tempMean)}
            colorFor={tempColor}
            times={dayLabels}
            height={36}
            tickEvery={tickEvery}
            tickLabel={tickLabel}
            formatValue={(v) => fmtTemp(v, units, true, tag)}
            ariaLabel={t("hist.dailyBreakdown")}
          />
          {/* Der Streifen ist eine Farbfolge mit einem aria-label. Dieselben Tage als Liste -
              Datum, Mitteltemperatur, Bedingung, Niederschlag -, damit man den Zeitraum auch
              ohne Zeiger durchgehen kann. */}
          <ul className="sr-only">
            {d.map((x) => (
              <li key={`spoken-${x.date}`}>
                {`${fmtDay(x.date)}${labelSep(tag)}${fmtTemp(x.tempMean, units, true, tag)}, ${conditionLabel(weatherInfo(x.weatherCode).kind, code)}, ${fmtPrecip(x.precipitationSum, units, tag)}`}
              </li>
            ))}
          </ul>
          {/* Condition mix over the window — surfaces the per-day weatherCode
              (sunny vs grey vs wet vs snow) that the data carried but never showed. */}
          {(() => {
            const b = { sun: 0, cloud: 0, wet: 0, snow: 0 };
            for (const x of d) {
              const k = weatherInfo(x.weatherCode).kind;
              if (k === "snow") b.snow++;
              else if (k === "rain" || k === "drizzle" || k === "thunder") b.wet++;
              else if (k === "clear" || k === "partly") b.sun++;
              else b.cloud++;
            }
            const chips = [
              { icon: Sun, n: b.sun, color: ACCENTS.warn, kind: "clear" as const },
              { icon: Cloud, n: b.cloud, color: ACCENTS.info, kind: "cloudy" as const },
              { icon: CloudRain, n: b.wet, color: ACCENTS.cold, kind: "rain" as const },
              { icon: Snowflake, n: b.snow, color: "#cfe8ff", kind: "snow" as const },
            ].filter((c) => c.n > 0);
            return (
              <div
                className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft"
                role="img"
                aria-label={chips.map((c) => `${fmtNum(c.n, tag)} ${conditionLabel(c.kind, code)}`).join(", ")}
              >
                {chips.map((c) => (
                  <span key={c.kind} className="flex items-center gap-1.5" aria-hidden="true">
                    <c.icon className="size-3.5 shrink-0" style={{ color: c.color }} />
                    <span className="tnum font-medium text-ink">{fmtNum(c.n, tag)}</span>
                  </span>
                ))}
              </div>
            );
          })()}
        </div>
      </GlassCard>
    </div>
  );
}

/**
 * Kennzahlen des Zeitraums: die Strecken und Tageszaehlungen.
 *
 * Die Ansicht nannte Summen und die beiden Enden der Reihe - waermster Tag, kaeltester Tag,
 * 62 mm gesamt. Was dazwischen lag, stand nirgends: wie lange es am Stueck trocken war, an wie
 * vielen Tagen ueberhaupt Regen fiel, wie viele Frost- oder Sommertage der Monat hatte. Genau
 * daraus besteht aber die Erinnerung an einen Zeitraum.
 *
 * Gezeigt wird nur, was es gab: eine Null-Kachel ("0 Eistage") ist keine Auskunft, sondern
 * Fuellmaterial. Die Strecken bekommen ihre Tage als Balkenanteil, damit "acht von dreissig"
 * auch ohne Rechnen sichtbar ist.
 */
function IndexRow({ days, t, tag, fmtDay }: { days: HistoryDay[]; t: (k: string) => string; tag: string; fmtDay: (iso: string) => string }) {
  const counts = useMemo(() => dayCounts(days), [days]);
  const dry = useMemo(() => longestDryStreak(days), [days]);
  const wet = useMemo(() => longestWetStreak(days), [days]);
  if (days.length === 0) return null;

  const n = days.length;
  const tiles: Array<{ key: string; label: string; value: number; caption: string; color: string; share: number }> = [];
  if (dry) tiles.push({ key: "dry", label: t("hist.dryStreak"), value: dry.days, caption: wideRange(fmtDay(days[dry.from].date), fmtDay(days[dry.to].date), tag), color: ACCENTS.mod, share: dry.days / n });
  if (wet) tiles.push({ key: "wet", label: t("hist.wetStreak"), value: wet.days, caption: wideRange(fmtDay(days[wet.from].date), fmtDay(days[wet.to].date), tag), color: BRAND, share: wet.days / n });
  const dayShare = (v: number) => v / n;
  const countCaption = `${t("hist.windowDays").replace("{n}", fmtNum(n, tag))}`;
  if (counts.wet > 0) tiles.push({ key: "wetDays", label: t("hist.wetDays"), value: counts.wet, caption: countCaption, color: ACCENTS.info, share: dayShare(counts.wet) });
  if (counts.summer > 0) tiles.push({ key: "summer", label: t("hist.summerDays"), value: counts.summer, caption: countCaption, color: ACCENTS.mod, share: dayShare(counts.summer) });
  if (counts.hot > 0) tiles.push({ key: "hot", label: t("hist.hotDays"), value: counts.hot, caption: countCaption, color: ACCENTS.hot, share: dayShare(counts.hot) });
  if (counts.frost > 0) tiles.push({ key: "frost", label: t("hist.frostDays"), value: counts.frost, caption: countCaption, color: ACCENTS.cold, share: dayShare(counts.frost) });
  if (counts.ice > 0) tiles.push({ key: "ice", label: t("hist.iceDays"), value: counts.ice, caption: countCaption, color: ACCENTS.extreme, share: dayShare(counts.ice) });
  if (tiles.length === 0) return null;

  return (
    <GlassCard edge="ring">
      <CardLabel>{t("hist.indices")}</CardLabel>
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
        {tiles.map((x) => (
          <div key={x.key} className="metric-tile px-3.5 py-3">
            <div className="relative truncate text-[11px] font-medium text-ink-dim">{x.label}</div>
            <div className="relative tnum mt-2 text-xl font-semibold leading-none" style={{ color: x.color }}>
              <CountUp value={x.value} format={(v) => fmtNum(Math.round(v), tag)} />
            </div>
            {/* Anteil am Zeitraum: "acht von dreissig" ohne Rechnen. */}
            <div className="relative mt-2 h-1 overflow-hidden rounded-full bg-veil" dir="ltr" aria-hidden="true">
              <span className="block h-full rounded-full" style={{ width: `${Math.min(100, x.share * 100)}%`, background: x.color }} />
            </div>
            <div className="relative mt-1.5 text-[11px] leading-tight text-ink-dim">{x.caption}</div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

/** A compact overview tile: icon, label, big animated value, caption. */
function StatTile({
  icon: Icon,
  color,
  label,
  value,
  caption,
}: {
  icon: typeof Wind;
  color: string;
  label: string;
  value: React.ReactNode;
  caption: string;
}) {
  return (
    <div className="metric-tile px-3.5 py-3">
      <div className="relative truncate text-[11px] font-medium text-ink-dim">{label}</div>
      <div className="relative mt-2 flex items-center gap-2">
        <Icon className="size-4 shrink-0" style={{ color }} aria-hidden="true" />
        <span className="tnum text-xl font-semibold leading-none text-ink">{value}</span>
      </div>
      <div className="relative mt-1.5 truncate text-[11px] text-ink-dim">{caption}</div>
    </div>
  );
}

/** A trend tile: a signed delta with a coloured up/down arrow and a verb
 *  (warming / cooling / steady) describing the window's direction of change. */
function TrendTile({
  label,
  delta,
  unit,
  up,
  down,
  flat,
  upColor,
  downColor,
  tag,
}: {
  label: string;
  delta: number;
  unit: string;
  up: string;
  down: string;
  flat: string;
  upColor: string;
  downColor: string;
  tag: string;
}) {
  const rounded = Math.round(delta * 10) / 10;
  const rising = rounded > 0.05;
  const falling = rounded < -0.05;
  const color = rising ? upColor : falling ? downColor : "var(--color-ink-dim)";
  const verb = rising ? up : falling ? down : flat;
  const Icon = rising ? TrendingUp : falling ? TrendingDown : CalendarRange;
  const signed = `${rounded > 0 ? "+" : ""}${fmtNum(rounded, tag, { maximumFractionDigits: 1 })}${unit}`;
  return (
    <div className="metric-tile px-3.5 py-3">
      <div className="relative truncate text-[11px] font-medium text-ink-dim">{label}</div>
      <div className="relative mt-2 flex items-center gap-2">
        <Icon className="size-4 shrink-0" style={{ color }} aria-hidden="true" />
        <span className="tnum text-xl font-semibold leading-none" style={{ color }}>
          {signed}
        </span>
      </div>
      <div className="relative mt-1.5 truncate text-[11px] font-medium" style={{ color }}>
        {verb}
      </div>
    </div>
  );
}

/** A single highlight (warmest / coldest / wettest / windiest) with its date. */
function Highlight({
  icon: Icon,
  color,
  caption,
  day,
  value,
  fmtDay,
}: {
  icon: typeof Wind;
  color: string;
  caption: string;
  day: HistoryDay | null;
  value: string;
  fmtDay: (iso: string) => string;
}) {
  return (
    <div className="metric-tile px-3.5 py-3">
      {/* Der Name darf UMBRECHEN statt abzubrechen. Mit `truncate` stand auf 1024 px
          „Regenreichster Tag" als „Regenreichster T…" (35 px verloren) und „Windigster Tag" als
          „Windigster T…" — und genau dort ist die Karte am schmalsten, weil die Ansicht ab `lg`
          in zwei Spalten geht. Eine Kachel, deren Ueberschrift nicht mehr sagt, WELCHER Tag
          gemeint ist, hat ihren Zweck verloren; zwei kurze Zeilen kosten dagegen nichts, weil
          der Wert darunter ohnehin eine eigene Zeile hat. */}
      <div className="relative hyphens-auto text-[11px] font-medium leading-tight text-ink-dim [overflow-wrap:break-word]">{caption}</div>
      <div className="relative mt-1.5 flex items-center gap-2">
        <Icon className="size-4 shrink-0" style={{ color }} aria-hidden="true" />
        <span className="tnum text-base font-semibold text-ink">{value}</span>
      </div>
      <div className="relative mt-0.5 truncate text-[11px] text-ink-dim">{day ? fmtDay(day.date) : "—"}</div>
    </div>
  );
}

/**
 * The signature temperature-history visual: one vertical bar per day spanning
 * that day's min→max, positioned within the window's overall min/max and tinted
 * with the temperature ramp. A mean dot rides each column. Bars grow in on mount
 * (transform-only, reduced-motion safe) with a light left-to-right stagger; a
 * crosshair scrub surfaces the exact day's high / mean / low.
 */
function TempRangeChart({
  days,
  units,
  tag,
  labels,
  tickEvery,
  tickLabel,
  ariaLabel,
  feelsLabel,
}: {
  days: HistoryDay[];
  units: "metric" | "imperial";
  tag: string;
  labels: string[];
  tickEvery: number;
  tickLabel: (i: number) => string;
  ariaLabel: string;
  feelsLabel: string;
}) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const lo = Math.min(...days.map((x) => x.tempMin));
  const hi = Math.max(...days.map((x) => x.tempMax));
  const span = hi - lo || 1;
  const n = days.length;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const yFrac = (tempC: number) => clamp((tempC - lo) / span, 0, 1); // 0 = bottom

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = clamp((e.clientX - rect.left) / rect.width, 0, 0.9999);
    setHover(Math.floor(frac * n));
  }
  // Keyboard scrub — mirrors the Sparkline a11y contract so the hero chart is
  // focusable and the per-day high/mean/low is reachable without a pointer.
  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const last = n - 1;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setHover((h) => Math.min(last, (h ?? -1) + 1)); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setHover((h) => Math.max(0, (h ?? n) - 1)); e.preventDefault(); }
    else if (e.key === "Home") { setHover(0); e.preventDefault(); }
    else if (e.key === "End") { setHover(last); e.preventDefault(); }
    else if (e.key === "Escape") setHover(null);
  }

  return (
    <div className="mt-3">
      <div
        // Hoehe per Klasse: ab lg steht die Karte neben der Windkarte und wird so hoch wie diese —
        // mit festen 168 px blieb darunter ein leeres Drittel der Karte (22.09.2026). Die Balken
        // sind in Prozent gesetzt, sie wachsen einfach mit.
        className="relative flex h-[168px] cursor-crosshair items-end gap-px rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-white/40 lg:h-[252px]"
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
      >
        {days.map((day, i) => {
          const top = (1 - yFrac(day.tempMax)) * 100;
          const bottom = (1 - yFrac(day.tempMin)) * 100;
          const meanTop = (1 - yFrac(day.tempMean)) * 100;
          const active = hover === i;
          return (
            <div key={day.date} className="relative h-full flex-1">
              <motion.div
                className="absolute left-1/2 w-[68%] -translate-x-1/2 rounded-full"
                style={{
                  top: `${top}%`,
                  bottom: `${100 - bottom}%`,
                  minHeight: 3,
                  transformOrigin: "bottom",
                  background: `linear-gradient(180deg, ${tempColor(day.tempMax)}, ${tempColor(day.tempMin)})`,
                  opacity: hover === null || active ? 1 : 0.55,
                  boxShadow: active ? `0 0 10px ${tempColor(day.tempMean)}88` : undefined,
                }}
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, delay: reduce ? 0 : Math.min(i * 0.015, 0.35), ease: EASE }}
              />
              {/* Mean marker. */}
              <span
                className="absolute left-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-black/30"
                style={{ top: `${meanTop}%`, background: "#fff", opacity: hover === null || active ? 0.9 : 0.4 }}
                aria-hidden="true"
              />
            </div>
          );
        })}

        <AnimatePresence>
          {hover !== null && days[hover] && (
            <motion.div
              key="tr-tip"
              className={`absolute z-10 -translate-x-1/2 ${TOOLTIP_SURFACE} pointer-events-none`}
              style={{ left: `${clamp(((hover + 0.5) / n) * 100, 12, 88)}%`, top: 0 }}
              initial={reduce ? false : { opacity: 0, y: 4, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.14, ease: EASE }}
            >
              <div className="mb-0.5 text-[10px] font-medium text-ink-dim">{labels[hover]}</div>
              <div className="tnum flex items-center gap-2 text-[11px] font-semibold">
                <span style={{ color: tempInk(days[hover].tempMax) }}>↑{fmtTemp(days[hover].tempMax, units, true, tag)}</span>
                <span className="text-ink-soft">⌀{fmtTemp(days[hover].tempMean, units, true, tag)}</span>
                <span style={{ color: tempInk(days[hover].tempMin) }}>↓{fmtTemp(days[hover].tempMin, units, true, tag)}</span>
              </div>
              {/* Die gefuehlte Temperatur lag als apparentMax/apparentMin im Datensatz und wurde
                  nirgends gezeigt. Sie steht hier nur, wenn sie sich von der gemessenen
                  unterscheidet - sonst waere es dieselbe Zahl zweimal. */}
              {feelsDiffers(days[hover]) && (
                <div className="tnum mt-0.5 text-[10px] font-medium text-ink-dim">
                  {feelsLabel}{" "}
                  {numRange(fmtTemp(days[hover].apparentMin, units, true, tag), fmtTemp(days[hover].apparentMax, units, true, tag), tag)}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-1.5 flex text-[10px] text-ink-dim">
        {days.map((_, i) =>
          i % tickEvery === 0 ? (
            <span key={i} className="tnum" style={{ flex: tickEvery, minWidth: 0 }}>
              {tickLabel(i)}
            </span>
          ) : null,
        )}
      </div>
    </div>
  );
}
