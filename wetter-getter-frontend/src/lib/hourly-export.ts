import type { DetailedHour } from "./types";
import type { Dict } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { HourlyStrings } from "./hourly-i18n";
import type { CsvCell } from "./csv";
import { windDirLabel } from "./weather";

// Builds the CSV export for the hourly table — kept pure (out of the React component) so the
// exact column layout and value formatting are unit-tested. Header carries units so the file
// is self-describing; rows mirror the 13 on-screen columns 1:1.

const hhmm = (iso: string) => iso.slice(11, 16);

export function hourlyCsvHeader(t: HourlyStrings, dict: Dict): CsvCell[] {
  return [
    t.colTime,
    `${t.colTemp} (°C)`,
    `${dict.common.feelsLike} (°C)`,
    `${dict.metrics.precipChance} (%)`,
    `${dict.metrics.precip} (mm)`,
    `${dict.metrics.wind} (km/h)`,
    `${dict.metrics.gusts} (km/h)`,
    `${dict.metrics.pressure} (hPa)`,
    `${dict.metrics.humidity} (%)`,
    `${dict.metrics.dewPoint} (°C)`,
    `${dict.metrics.cloudCover} (%)`,
    `${dict.metrics.visibility} (km)`,
    "UV",
  ];
}

export function hourlyCsvRows(hours: DetailedHour[], locale: Locale): CsvCell[][] {
  return hours.map((h) => [
    hhmm(h.time),
    Math.round(h.temperature),
    Math.round(h.apparentTemperature),
    h.precipitationProbability,
    h.precipitation.toFixed(1),
    `${Math.round(h.windSpeed)} ${windDirLabel(h.windDirection, locale)}`,
    Math.round(h.windGusts),
    Math.round(h.pressure),
    h.humidity,
    Math.round(h.dewPoint),
    h.cloudCover,
    (h.visibility / 1000).toFixed(1),
    Math.round(h.uvIndex),
  ]);
}
