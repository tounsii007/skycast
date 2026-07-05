import type { HourPoint } from "./types";
import type { CsvCell } from "./csv";

// Builds the CSV export for the detailed hourly table — pure (kept out of the React component)
// so the exact column layout and value formatting are unit-tested. Values are exported in metric
// SI units regardless of the user's display preference (unambiguous for a data file); the header
// carries each unit. Rows mirror the on-screen columns 1:1 (dew point is omitted — the hourly
// feed does not include it). Optional pressure/visibility degrade to empty cells when absent.

export interface HourlyCsvLabels {
  time: string;
  temp: string;
  feels: string;
  rainChance: string;
  precip: string;
  wind: string;
  gusts: string;
  pressure: string;
  humidity: string;
  cloud: string;
  visibility: string;
  uv: string;
}

const hhmm = (iso: string) => iso.slice(11, 16);

export function hourlyCsvHeader(l: HourlyCsvLabels): CsvCell[] {
  return [
    l.time,
    `${l.temp} (°C)`,
    `${l.feels} (°C)`,
    `${l.rainChance} (%)`,
    `${l.precip} (mm)`,
    `${l.wind} (km/h)`,
    `${l.gusts} (km/h)`,
    `${l.pressure} (hPa)`,
    `${l.humidity} (%)`,
    `${l.cloud} (%)`,
    `${l.visibility} (km)`,
    l.uv,
  ];
}

export function hourlyCsvRows(hours: HourPoint[]): CsvCell[][] {
  return hours.map((h) => [
    hhmm(h.time),
    Math.round(h.temperature),
    Math.round(h.apparentTemperature),
    Math.round(h.precipitationProbability),
    h.precipitation.toFixed(1),
    Math.round(h.windSpeed),
    Math.round(h.windGusts),
    h.pressure == null ? "" : Math.round(h.pressure),
    Math.round(h.humidity),
    Math.round(h.cloudCover),
    h.visibility == null ? "" : (h.visibility / 1000).toFixed(1),
    Math.round(h.uvIndex),
  ]);
}
