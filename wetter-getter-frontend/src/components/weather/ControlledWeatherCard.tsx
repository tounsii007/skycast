import Image from "next/image";
import { Card, CardTitle } from "@/components/ui/Card";
import type { ControlledWeather } from "@/lib/controlled-weather";

export function ControlledWeatherCard({ result, locale, heading, showCurrent = true, requestedDays }: {
  result: ControlledWeather | null; locale: string; heading: string; showCurrent?: boolean; requestedDays?: number;
}) {
  const german = locale === "de";
  if (!result) return <Card className="card-pad"><CardTitle>{heading}</CardTitle>
    <p>{german ? "Wetterdaten vorübergehend nicht verfügbar." : "Weather data is temporarily unavailable."}</p>
  </Card>;

  const { current, forecast, source } = result;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const time = new Intl.DateTimeFormat(locale, {
    dateStyle: "short", timeStyle: "short", timeZone: forecast.timezone ?? "UTC",
  });
  const temp = (value: number | null) => value != null && Number.isFinite(value) ? `${number.format(value)} °C` : "";
  const sourceName = source.name === "OpenWeather" ? "Weather data provided by OpenWeather"
    : source.name === "Visual Crossing" ? "Weather Data Provided by Visual Crossing" : source.name;
  return (
    <Card className="card-pad">
      <CardTitle>{heading}</CardTitle>
      {result.stale && <p>{german ? "Gespeicherte Vorhersage" : "Cached forecast"}</p>}
      {showCurrent && current?.temperatureC != null && <p className="my-2 text-xl font-semibold">
        {temp(current.temperatureC)} · <time dateTime={current.time}>{time.format(new Date(current.time))}</time>
      </p>}
      <ul className="my-2 grid gap-2 sm:grid-cols-3">
        {forecast.days.slice(0, 15).map(day => (
          <li key={day.date}><time dateTime={day.date}>{date.format(new Date(day.date))}</time>{" "}
            {[temp(day.minC), temp(day.maxC)].filter(Boolean).join(" / ")}</li>
        ))}
      </ul>
      {(forecast.days.length === 0 || showCurrent) && <ul className="my-2 grid gap-2 sm:grid-cols-3">
        {forecast.samples.filter(point => Date.parse(point.time) >= Date.now()).slice(0, 12).map(point => (
          <li key={point.time}><time dateTime={point.time}>{time.format(new Date(point.time))}</time>{" "}
            {temp(point.temperatureC)}</li>
        ))}
      </ul>}
      {requestedDays != null && forecast.days.length < requestedDays && (
        <p>{german ? "Weitere Vorhersagetage sind derzeit nicht verfügbar." : "Further forecast days are currently unavailable."}</p>
      )}
      <p className="mt-3 text-sm text-ink-muted"><a href={source.url}>{sourceName}</a>
        {source.name === "OpenWeather" && <Image unoptimized src="/openweather.png" width={431} height={184}
          className="mx-2 inline h-8 w-auto rounded bg-slate-900 p-1 align-middle" alt="OpenWeather" />}
        {source.licenseUrl && <> · <a href={source.licenseUrl}>{source.license}</a></>}
        {" · "}<time dateTime={result.checkedAt}>{time.format(new Date(result.checkedAt))}</time>
        {source.license === "CC BY 4.0" && <> · {german ? "Einheiten vereinheitlicht und Daten ausgewählt" : "Units normalized and data selected"}</>}
      </p>
    </Card>
  );
}
