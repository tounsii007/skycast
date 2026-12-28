import Image from "next/image";
import { dtf, safeTimeZone } from "@/lib/intl-cache";
import { controlledCondition } from "@/lib/controlled-weather-label";
import { SYMBOL_TO_WMO } from "@/lib/met-symbols";
import { toTemp } from "@/lib/units";
import type { WeatherResult } from "@/lib/controlled-weather-data";
import type { UnitSystem } from "@/lib/types";

export function ControlledReading({
  result, renderedAt, lang, locale, requestedDays, mode = "overview", units = "metric", placeName,
}: {
  result: WeatherResult;
  renderedAt: number;
  lang: string;
  locale: string;
  requestedDays: number;
  mode?: "overview" | "hourly" | "dashboard";
  units?: UnitSystem;
  placeName?: string;
}) {
  const { forecast, source, current } = result;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const zone = safeTimeZone(forecast.timezone);
  const localTime = dtf(locale, { dateStyle: "short", timeStyle: "short", timeZone: zone ?? "UTC" });
  const localDate = dtf(locale, { dateStyle: "medium", timeZone: "UTC" });
  const temperature = (value: number | null) => typeof value === "number" && Number.isFinite(value)
    ? `${number.format(toTemp(value, units))} °${units === "imperial" ? "F" : "C"}`
    : "";
  const condition = (value: string | null) => controlledCondition(source.name, value, lang, SYMBOL_TO_WMO);
  const timestamp = (time: string) => `${localTime.format(new Date(time))}${zone ? "" : " UTC"}`;
  const days = forecast.days.slice(0, requestedDays);
  const samples = forecast.samples.filter(row => Date.parse(row.time) >= renderedAt).slice(0, 12);
  const german = locale.startsWith("de");
  const credit = source.name === "OpenWeather" ? "Weather data provided by OpenWeather"
    : source.name === "Visual Crossing" ? "Weather Data Provided by Visual Crossing"
    : source.name;
  return (
    <section className={mode === "dashboard" ? "space-y-3 rounded-3xl glass p-5" : "space-y-3"}
      aria-label={german ? "Wettervorhersage" : "Weather forecast"}>
      {placeName && <h2 className="text-xl font-semibold">{placeName}</h2>}
      {result.stale && <p>{german ? "Gespeicherte Vorhersage" : "Cached forecast"}</p>}
      {current?.temperatureC != null && <p><strong>{temperature(current.temperatureC)}</strong>
        {condition(current.condition) && <> · {condition(current.condition)}</>}
        {" · "}<time dateTime={current.time}>{timestamp(current.time)}</time></p>}
      {samples.length > 0 && (mode !== "overview" || days.length === 0) && (
        <ul className="grid gap-2 sm:grid-cols-3">
          {samples.map(row => <li key={row.time}>
            <time dateTime={row.time}>{timestamp(row.time)}</time>{" "}{temperature(row.temperatureC)}
            {condition(row.condition) && <span className="block">{condition(row.condition)}</span>}
          </li>)}
        </ul>
      )}
      {days.length > 0 && mode !== "hourly" && (
        <ul className="grid gap-2 sm:grid-cols-3">
          {days.map(day => <li key={day.date}>
            <time dateTime={day.date}>{localDate.format(new Date(day.date))}</time>
            {" "}{[temperature(day.minC), temperature(day.maxC)].filter(Boolean).join(" / ")}
            {condition(day.condition) && <span className="block">{condition(day.condition)}</span>}
          </li>)}
        </ul>
      )}
      {days.length < requestedDays && mode !== "hourly" && <p>
        {german ? "Weitere Vorhersagetage sind derzeit nicht verfügbar." : "Further forecast days are currently unavailable."}
      </p>}
      <p className="text-sm text-ink-dim">
        <a href={source.url}>{credit}</a>
        {source.name === "OpenWeather" && <span className="mx-2 inline-flex rounded bg-slate-900 p-1 align-middle">
          <Image unoptimized src="/providers/openweather.png" width={431} height={184} className="h-8 w-auto" alt="OpenWeather" />
        </span>}
        {source.licenseUrl && <> · <a href={source.licenseUrl}>{source.license}</a></>}
        {" · "}<time dateTime={result.checkedAt}>{timestamp(result.checkedAt)}</time>
        {source.name === "MET Norway" && <> · {german ? "Einheiten vereinheitlicht und Daten ausgewählt" : "Units normalized and data selected"}</>}
      </p>
    </section>
  );
}
