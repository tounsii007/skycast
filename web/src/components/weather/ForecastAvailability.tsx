import { forecastDaysLabel, FORECAST_SOURCES } from "@/lib/forecast-availability";
import { reviewCopy } from "@/lib/review-copy";
import type { Forecast } from "@/lib/types";
import { exampleWeatherLabel } from "@/lib/example-weather";
import { safeTimeZone } from "@/lib/intl-cache";
import { fmtZoned } from "@/lib/units";

export function ForecastReading({ forecast, lang }: {
  forecast: Pick<Forecast, "source" | "current" | "timezone">;
  lang: string;
}) {
  const dateTime = forecast.current.time;
  const label = fmtZoned(dateTime, lang, { dateStyle: "medium", timeStyle: "short" }, safeTimeZone(forecast.timezone) ?? "UTC");
  return (
    <span data-forecast-reading>
      {forecast.source && <span>{FORECAST_SOURCES[forecast.source]}</span>}
      {forecast.source && label && <span aria-hidden> · </span>}
      {label && <time dateTime={dateTime}>{label}</time>}
    </span>
  );
}

export function ForecastCacheNotice({ forecast, lang }: {
  forecast: Pick<Forecast, "cacheFallback" | "source" | "current" | "timezone">;
  lang: string;
}) {
  if (!forecast.cacheFallback) return null;

  return (
    <p className="rounded-xl border border-border bg-veil px-3 py-2 text-sm text-ink" data-forecast-cache-fallback>
      {reviewCopy(lang).forecastCached} <ForecastReading forecast={forecast} lang={lang} />
    </p>
  );
}

export function ForecastAvailability({ forecast, lang }: { forecast: Pick<Forecast, "daily" | "source" | "example">; lang: string }) {
  if (forecast.example) return <p role="status" className="text-sm font-medium text-ink" data-forecast-example>{exampleWeatherLabel(lang)}</p>;
  return <p className="text-xs leading-relaxed text-ink-dim" data-forecast-availability>
    {forecast.source && <><span>{FORECAST_SOURCES[forecast.source]}</span><span aria-hidden> · </span></>}
    <span>{forecastDaysLabel(forecast, lang)}</span>
    {forecast.source === "metno" && <span className="block mt-1">{reviewCopy(lang).forecastLimited}</span>}
  </p>;
}
