"use client";

import { formatPrecipitationProbability, peakPrecipitationProbability } from "@/lib/precipitation-probability";
import { useId } from "react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { fmtPercent, fmtTemp, fmtZoned } from "@/lib/units";
import { hotCls, hotStyle } from "@/lib/hot";
import { localizedCondition, precipitationChance } from "@/lib/weather-codes";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { BarSeries } from "@/components/ui/BarSeries";
import { Skeleton } from "@/components/ui/Skeleton";
import { NextHoursCurve } from "@/components/dashboard/NextHoursCurve";
import { labelSep } from "@/lib/i18n-punctuation";

// Warm amber for the temperature card's breathing edge (matches the heatmap's hot end).
const ACCENT_WARM = "#ff9f43";

/** Localized HH:MM for a forecast hour in the PLACE's local clock, correct for
 *  both providers and the viewer's browser zone (see fmtZoned): naive-local
 *  Open-Meteo strings render verbatim, met.no UTC-Z instants format in `timezone`. */
function hourLabel(iso: string, timezone: string, tag: string): string {
  return fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, timezone);
}

/** The forecast hours from "now" forward, capped at `count`. */
function forwardHours(forecast: NonNullable<ReturnType<typeof useForecastData>["forecast"]>, count: number) {
  const now = new Date(forecast.current.time).getTime();
  return forecast.hourly.filter((h) => new Date(h.time).getTime() >= now - 3600_000).slice(0, count);
}

/**
 * Die naechsten 48 Stunden als Kurve — die Karte, die ihren Titel wieder einloest.
 *
 * Sie zeigte zuletzt drei Kaesten (Vormittag/Nachmittag/Abend) und eine Min/Max-Zeile,
 * unter der Ueberschrift "Temperatur der naechsten 48 Stunden". Die Zeichnung selbst fehlte:
 * ein frueheres Farbband aus 48 Zellen war zu Recht entfernt worden, weil sich daraus nichts
 * ablesen liess. Die Form dazwischen — lesbare Zeichnung — steht jetzt in NextHoursCurve,
 * mit Nachtbaendern, beschrifteten Extremwerten und einer Linie in der Temperaturrampe des
 * Hauses. Die drei Kaesten sind damit ueberzaehlig: sie sagten in drei Zahlen, was die Kurve
 * in achtundvierzig sagt.
 */
export function NextHoursTempCard() {
  const { forecast, loading } = useForecastData();
  const { units } = useLocation();
  const { t, tag, code } = useLocale();
  if (loading || !forecast) return <Skeleton className="h-[232px] rounded-3xl glass" />;
  const hours = forwardHours(forecast, 48);
  if (!hours.length) return null;
  const temps = hours.map((h) => h.temperature);
  const tMin = Math.min(...temps);
  const tMax = Math.max(...temps);
  return (
    <GlassCard edge="breathe" edgeColor={ACCENT_WARM} className="group flex flex-col">
      {/* Ohne Symbol-Abzeichen: auf der Uebersicht trug es nur diese Karte — keine andere Karte
          der Ansicht hat eines (21.09.2026). */}
      <CardLabel>{t("pro.temp48.title")}</CardLabel>
      {/* Min/Max als LESEZEILE der Karte — sie steht ueber der Kurve, nicht unter ihr, weil
          sie die Aussage ist und die Kurve die Begruendung. */}
      <div className="mt-2 flex items-center gap-4 text-xs text-ink-dim">
        <span className="tnum whitespace-nowrap">{t("chart.low")} <span className="font-semibold text-ink-soft">{fmtTemp(tMin, units, true, tag)}</span></span>
        <span className="tnum whitespace-nowrap">{t("chart.high")} <span className={hotCls("font-semibold text-ink-soft", tMax)} style={hotStyle(tMax)}>{fmtTemp(tMax, units, true, tag)}</span></span>
      </div>
      {/* Die drei Kaesten (Vormittag/Nachmittag/Abend) sind hier weg. Sie waren der Ersatz
          fuer eine Grafik, die niemand lesen konnte — jetzt gibt es die Grafik, und sie sagt
          dasselbe genauer: welche Stunde warm ist, nicht welcher Drittel-Tag. */}
      <NextHoursCurve
        hours={hours}
        timezone={forecast.timezone}
        tag={tag}
        code={code}
        units={units}
        labels={{ low: t("chart.low"), high: t("chart.high"), now: t("lbl.now") }}
        ariaLabel={`${t("pro.temp48.title")}${labelSep(tag)}${t("chart.low")} ${fmtTemp(tMin, units, true, tag)}, ${t("chart.high")} ${fmtTemp(tMax, units, true, tag)}`}
      />
      {/* Die Stundenreihe zusaetzlich als Tabelle fuer Vorleseprogramme — die Kurve ist ein
          Bild, und ein Bild kann man nicht durchblaettern. */}
      <table className="sr-only">
        <caption>{t("pro.temp48.title")}</caption>
        <tbody>
          {hours.map((h) => (
            <tr key={h.time}>
              <th scope="row">{fmtZoned(h.time, tag, { weekday: "short", hour: "2-digit", minute: "2-digit" }, forecast.timezone)}</th>
              <td>{fmtTemp(h.temperature, units, true, tag)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </GlassCard>
  );
}

/**
 * 24-hour precipitation window — hourly rain-probability bars (intensity-ramped
 * blue) with the peak called out, so "when will it rain" reads at a glance.
 *
 * NUR BEI ECHTEM REGENRISIKO. Die Karte stand jeden Tag da und sagte an den meisten "55 %"
 * oder "20 %" — eine Zahl, die niemanden zu etwas bewegt und eine ganze Kachel kostete. Ab
 * REGENRISIKO_SCHWELLE ist sie eine Nachricht: nimm einen Schirm mit. Darunter gibt es sie
 * nicht, und die Stundenprognose in der Hauptspalte fuehrt die Regenwahrscheinlichkeit
 * ohnehin je Stunde mit.
 *
 * Kein Ladeskelett mehr. Es hielt 132 px frei fuer eine Karte, die an den meisten Tagen gar
 * nicht kommt — der Platz waere jedes Mal wieder zusammengefallen, sobald die Daten da sind.
 * Jetzt waechst die Seite nur an den Tagen, an denen die Karte auch etwas zu sagen hat.
 */
const REGENRISIKO_SCHWELLE = 75;

export function NextHoursPrecipCard() {
  const estimateId = useId();
  const { forecast, loading } = useForecastData();
  const { t, tag, code } = useLocale();
  if (loading || !forecast) return null;
  const hours = forwardHours(forecast, 24);
  if (!hours.length) return null;
  const chances = hours.map((h) => precipitationChance(h.precipitationProbability));
  const pop = chances.map((chance) => chance.value);
  const peak = peakPrecipitationProbability(pop);
  const peakEstimated = !chances.some((chance) => chance.value === peak && !chance.estimated);
  const hasEstimates = chances.some((chance) => chance.estimated);
  // Gerundet geprueft, damit die Karte zu der Zahl passt, die sie ANZEIGT: bei 75,4 % stuende
  // sonst "75 %" ueber einer Karte, die es laut Regel gar nicht geben duerfte.
  if (peak == null || Math.round(peak) <= REGENRISIKO_SCHWELLE) return null;
  const labels = hours.map((h) => hourLabel(h.time, forecast.timezone, tag));
  return (
    <GlassCard edge="breathe" className="group flex flex-col">
      {/* Ohne Symbol-Abzeichen: auf der Uebersicht trug es nur diese Karte — keine andere Karte
          der Ansicht hat eines (21.09.2026). */}
      <CardLabel>{t("chart.precip")}</CardLabel>
      <div className="mt-2 flex items-end gap-2">
        <span className="tnum text-3xl font-semibold text-ink"><bdi dir="ltr">{peakEstimated ? "≈" : ""}{fmtPercent(Math.round(peak), tag)}</bdi></span>
        <span className="mb-1 text-sm text-ink-soft">{t("pro.storm.rainChance")}</span>
      </div>
      <BarSeries
        values={pop}
        max={100}
        color={(v) => `rgba(76, 201, 255, ${(0.3 + (0.55 * Math.min(v, 100)) / 100).toFixed(2)})`}
        times={labels}
        height={40}
        className="mt-2"
        formatValue={(v) => fmtPercent(Math.round(v), tag)}
        // Enriched tooltip: time + rain-chance% + the hour's condition (localized, no new i18n).
        tip={(i) => ({
          label: labels[i],
          value: (chances[i].estimated ? "≈" : "") + formatPrecipitationProbability(pop[i], tag),
          sub: localizedCondition(hours[i].weatherCode, code),
          accent: "#4cc9ff",
        })}
        tickEvery={6}
        tickLabel={(i) => labels[i] ?? ""}
        ariaLabel={t("chart.precip")}
        describedBy={hasEstimates ? estimateId : undefined}
      />
      {hasEstimates && <p id={estimateId} className="mt-2 text-xs leading-relaxed text-ink-soft">{t("home.rainEstimate")}</p>}
    </GlassCard>
  );
}
