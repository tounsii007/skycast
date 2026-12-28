"use client";

import { formatPrecipitationProbability } from "@/lib/precipitation-probability";
import { Fragment, useState } from "react";
import { Cloud, Droplets, Eye, Gauge, Wind as WindIcon } from "lucide-react";
import { useForecastData } from "@/lib/forecast-context";
import { useLocation } from "@/lib/location-context";
import { useLocale } from "@/lib/i18n";
import { localizedCity } from "@/lib/place-i18n";
import { fmtNum, fmtPercent, fmtPrecip, fmtSpeed, fmtTemp, fmtZoned, precipUnit, toDistance, unitsFor } from "@/lib/units";
import { hourlyTableStrings } from "@/lib/hourly-table-i18n";
import { hourlyCsvHeader } from "@/lib/hourly-export";
import { HourlyExportMenu } from "@/components/ui/HourlyExportMenu";
import { GlassCard, CardLabel } from "@/components/ui/GlassCard";
import { DisclosureButton } from "@/components/ui/DisclosureButton";
import { WeatherIcon } from "@/components/ui/WeatherIcon";
import { precipitationChance } from "@/lib/weather-codes";
import { stundenFenster } from "@/lib/weather/current-hour";
import { Tip } from "@/components/ui/chart-tooltip";
import { Skeleton } from "@/components/ui/Skeleton";

// Detailed hour-by-hour table: every field the hourly feed exposes, next 48 hours, with a
// column-priority responsive layout (only the essentials on a phone), header tooltips, and a
// data export. Styled entirely with Weathervio's own tokens (glass card, ink text, brand accent,
// Tip tooltip) — this ADDS the feature without changing the app's visual language.

// Progressive disclosure: core columns always show; the rest reveal as the viewport widens.
const COL = {
  feels: "hidden sm:table-cell",
  wind: "hidden sm:table-cell",
  humidity: "hidden md:table-cell",
  uv: "hidden md:table-cell",
  gusts: "hidden lg:table-cell",
  pressure: "hidden lg:table-cell",
  cloud: "hidden lg:table-cell",
  vis: "hidden lg:table-cell",
} as const;

// FUENF Stunden zuerst, und jeder Klick legt fuenf nach — nicht mehr 24 und dann alle 48.
//
// Die Tabelle fuehrt bis zu dreizehn Spalten und stand mit 24 Zeilen als ein Block von rund
// 1.100 px da, bevor irgendetwas anderes auf der Seite zu Wort kam. Wer wissen will, wie warm
// es um drei wird, liest drei Zeilen; wer den ganzen Tag plant, klickt. Fuenf sind ausserdem
// die Zahl, die auf einem Telefon ohne Scrollen komplett ins Bild passt.
//
// Anders als bei den Reisekarten gilt das auf JEDER Breite: die Tabelle wird auf grossen
// Ansichten nicht kuerzer, nur breiter — 48 Zeilen sind dort genauso eine Wand.
const SCHRITT = 5;

export function HourlyTable() {
  const { forecast, loading } = useForecastData();
  const { place, units } = useLocation();
  const { t, tag, code } = useLocale();
  const [gezeigt, setGezeigt] = useState(SCHRITT);

  if (loading || !forecast) return <Skeleton className="h-[240px] rounded-3xl glass" />;

  const ht = hourlyTableStrings(code);
  const { hours, jetztIdx } = stundenFenster(forecast.hourly, forecast.current.time, 48);
  if (hours.length === 0) return null;

  // `shown` bleibt ein PRAEFIX von `hours` — daran haengt die Tagestrennung darunter, die auf
  // shown[i-1] schaut.
  const shown = hours.slice(0, gezeigt);
  const restlich = hours.length - shown.length;
  const alleDa = restlich === 0;

  // Column labels: the two new ones from the local module, everything else from the central dict.
  const L = {
    feels: t("lbl.feelsLike"), rainChance: ht.rainChance, precip: t("chart.precip"),
    wind: t("m.wind"), gusts: t("wind.gusts"), pressure: t("m.pressure"),
    humidity: t("m.humidity"), cloud: t("m.cloud"), visibility: t("m.visibility"), uv: t("m.uvIndex"),
  };
  const csvHeader = hourlyCsvHeader({ time: ht.time, temp: ht.temp, ...L });

  const timeCell = (iso: string, isNow: boolean) =>
    isNow ? t("lbl.now") : fmtZoned(iso, tag, { hour: "2-digit", minute: "2-digit" }, forecast.timezone);
  const dayLabel = (iso: string) =>
    fmtZoned(iso, tag, { weekday: "long", day: "numeric", month: "long" }, forecast.timezone);

  const { temp: degreeUnit, speed: windUnit, distance: visibilityUnit } = unitsFor(units, tag);
  const rainUnit = precipUnit(units, tag);
  const shownDays = shown.map((h) => dayLabel(h.time));
  const chances = shown.map((h) => precipitationChance(h.precipitationProbability));
  const th = (label: string, content: React.ReactNode, extra = "") => (
    <th scope="col" aria-label={label} className={`py-2 pe-3 font-medium ${extra}`}>
      <Tip label={label}><span className="cursor-help">{content}</span></Tip>
    </th>
  );

  return (
    <GlassCard edge="ring">
      <div className="mb-3 flex items-center justify-between gap-2">
        {/* "…für 48 Stunden": die Stundenleiste direkt darueber heisst schon "Stündliche
            Vorhersage", und zwei gleichlautende Karten untereinander lasen sich wie ein
            doppelt gerenderter Block (22.09.2026). */}
        <CardLabel>{t("home.d.hourly")}</CardLabel>
        {/* Export the FULL 48h (not just the expanded rows) as CSV / JSON / XML / PDF. */}
        {!forecast.example && <HourlyExportMenu hours={hours} csvHeader={csvHeader} timezone={forecast.timezone} place={place.name}
          placeLabel={localizedCity(place.name, code, place.countryCode)} />}
      </div>
      <div className="-mx-1 overflow-x-auto px-1 focus-visible:outline-2 focus-visible:outline-brand" role="region" aria-label={t("home.d.hourly")} tabIndex={0}>
        <table className="w-full text-start text-sm tabular-nums">
          <thead>
            <tr className="border-b border-strong text-[11px] font-medium text-ink-dim">
              {th(ht.time, ht.time)}
              {th(ht.temp + " (" + degreeUnit + ")", <bdi dir="ltr">{degreeUnit}</bdi>)}
              {th(L.feels + " (" + degreeUnit + ")", L.feels, COL.feels)}
              {th(L.rainChance, <span className="inline-flex items-center gap-1"><Droplets className="size-3.5" />%</span>)}
              {th(L.precip + " (" + rainUnit + ")", <bdi dir="ltr">{rainUnit}</bdi>)}
              {th(L.wind + " (" + windUnit + ")", <WindIcon className="size-3.5" />, COL.wind)}
              {th(L.gusts + " (" + windUnit + ")", L.gusts, COL.gusts)}
              {th(L.pressure + " (hPa)", <Gauge className="size-3.5" />, COL.pressure)}
              {th(L.humidity, <Droplets className="size-3.5" />, COL.humidity)}
              {th(L.cloud, <Cloud className="size-3.5" />, COL.cloud)}
              {th(L.visibility + " (" + visibilityUnit + ")", <Eye className="size-3.5" />, COL.vis)}
              {th(L.uv, "UV", COL.uv)}
            </tr>
          </thead>
          <tbody>
            {shown.map((h, i) => {
              const isNow = i === jetztIdx;
              const newDay = i === 0 || shownDays[i] !== shownDays[i - 1];
              const temp = isNow && Number.isFinite(forecast.current.temperature) ? forecast.current.temperature : h.temperature;
              const chance = chances[i];
              return (
                <Fragment key={h.time}>
                  {newDay && (
                    <tr>
                      <td colSpan={12} className="pb-1 pt-3 text-[11px] font-semibold text-brand">
                        {shownDays[i]}
                      </td>
                    </tr>
                  )}
                  <tr className={`border-b border-white/5 ${isNow ? "bg-brand/5" : ""}`}>
                    <td className="py-1.5 pe-3 font-medium text-ink">{timeCell(h.time, isNow)}</td>
                    <td className="py-1.5 pe-3">
                      <span className="inline-flex items-center gap-1.5">
                        <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="size-4" />
                        <span className="font-semibold text-ink"><bdi dir="ltr">{fmtTemp(temp, units, true, tag)}</bdi></span>
                      </span>
                    </td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.feels}`}>{fmtTemp(h.apparentTemperature, units, true, tag)}</td>
                    <td className="py-1.5 pe-3 text-brand"><bdi dir="ltr">{chance.estimated ? "≈" : ""}{formatPrecipitationProbability(chance.value, tag)}</bdi></td>
                    <td className="py-1.5 pe-3 text-ink-soft">{h.precipitation >= 0.1 ? <bdi dir="ltr">{fmtPrecip(h.precipitation, units, tag)}</bdi> : "–"}</td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.wind}`}>{fmtSpeed(h.windSpeed, units, tag)}</td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.gusts}`}>{fmtSpeed(h.windGusts, units, tag)}</td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.pressure}`}>{h.pressure ? fmtNum(Math.round(h.pressure), tag) : "–"}</td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.humidity}`}>{fmtPercent(Math.round(h.humidity), tag)}</td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.cloud}`}>{fmtPercent(Math.round(h.cloudCover), tag)}</td>
                    <td className={`py-1.5 pe-3 text-ink-soft ${COL.vis}`}>{h.visibility == null ? "–" : fmtNum(toDistance(h.visibility / 1000, units), tag)}</td>
                    <td className={`py-1.5 text-ink-soft ${COL.uv}`}>{fmtNum(Math.round(h.uvIndex), tag)}</td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {chances.some((chance) => chance.estimated) && (
        <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t("home.rainEstimate")}</p>
      )}
      {hours.length > SCHRITT && (
        // Solange noch Stunden fehlen, legt der Knopf fuenf nach; sind alle da, faltet er die
        // Tabelle wieder auf fuenf zusammen. `open` sagt genau das: offen ist sie erst, wenn
        // nichts mehr aussteht.
        <DisclosureButton
          variant="bar"
          open={alleDa}
          onToggle={() => setGezeigt(alleDa ? SCHRITT : gezeigt + SCHRITT)}
          labelMore={ht.showMore}
          labelLess={ht.showLess}
          count={fmtNum(Math.min(SCHRITT, restlich), tag)}
          className="mt-3"
        />
      )}
    </GlassCard>
  );
}
