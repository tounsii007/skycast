import { precipitationChance } from "./weather-codes";
import type { HourPoint } from "./types";
import type { CsvCell } from "./csv";

// Builds the CSV export for the detailed hourly table — pure (kept out of the React component)
// so the exact column layout and value formatting are unit-tested. Values are exported in metric
// SI units regardless of the user's display preference (unambiguous for a data file); the header
// carries each unit. Rows append timezone and probability provenance to the table columns.
// Optional pressure/visibility degrade to empty cells when absent.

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

function rainChance(hour: HourPoint) {
  return precipitationChance(hour.precipitationProbability);
}

export function hourlyCsvHeader(l: HourlyCsvLabels): CsvCell[] {
  return [
    l.time + " (ISO 8601)",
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
    "time_zone",
    "precipitation_probability_raw_pct",
    "precipitation_probability_estimated",
  ];
}

export function hourlyCsvRows(hours: HourPoint[], timezone = ""): CsvCell[][] {
  return hours.map((h) => {
    const chance = rainChance(h);
    return [
      h.time,
      Math.round(h.temperature),
      Math.round(h.apparentTemperature),
      chance.value == null ? null : Math.round(chance.value),
      h.precipitation.toFixed(1),
      Math.round(h.windSpeed),
      Math.round(h.windGusts),
      h.pressure ? Math.round(h.pressure) : "",
      Math.round(h.humidity),
      Math.round(h.cloudCover),
      h.visibility == null ? "" : (h.visibility / 1000).toFixed(1),
      Math.round(h.uvIndex),
      timezone,
      h.precipitationProbability == null ? null : Math.round(h.precipitationProbability),
      chance.estimated ? "true" : "false",
    ];
  });
}

// ── JSON / XML / PDF exports ────────────────────────────────────────────────────────
// JSON and XML retain the provider probability with the estimate in a separate field.
// The PDF uses the display probability with its estimate marker. All formats use metric units.

/** One hour as a flat, self-describing record (units in the key names). */
function hourRecord(h: HourPoint) {
  const chance = rainChance(h);
  return {
    time: h.time,
    temperature_c: Math.round(h.temperature),
    feels_like_c: Math.round(h.apparentTemperature),
    precipitation_probability_pct: h.precipitationProbability == null ? null : Math.round(h.precipitationProbability),
    precipitation_probability_estimated_pct: chance.estimated && chance.value != null ? Math.round(chance.value) : null,
    precipitation_mm: Number(h.precipitation.toFixed(1)),
    wind_kmh: Math.round(h.windSpeed),
    gusts_kmh: Math.round(h.windGusts),
    pressure_hpa: h.pressure ? Math.round(h.pressure) : null,
    humidity_pct: Math.round(h.humidity),
    cloud_cover_pct: Math.round(h.cloudCover),
    visibility_km: h.visibility == null ? null : Number((h.visibility / 1000).toFixed(1)),
    uv_index: Math.round(h.uvIndex),
  };
}

/** Pretty-printed JSON: `{ "place": …, "hours": [ … ] }`. */
export function hourlyJson(hours: HourPoint[], place?: string, timezone?: string): string {
  return JSON.stringify({ place: place ?? null, timezone: timezone ?? null, hours: hours.map(hourRecord) }, null, 2);
}

const xmlEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Well-formed XML with one <hour> element per row and every field as a child. */
export function hourlyXml(hours: HourPoint[], place?: string, timezone?: string): string {
  const body = hours
    .map((h) => {
      const r = hourRecord(h);
      const cells = Object.entries(r)
        .filter(([k]) => k !== "time")
        .map(([k, v]) => `      <${k}>${v == null ? "" : v}</${k}>`)
        .join("\n");
      return `    <hour time="${xmlEsc(r.time)}">\n${cells}\n    </hour>`;
    })
    .join("\n");
  const attr = place ? ` place="${xmlEsc(place)}"` : "";
  const zone = timezone ? ' timezone="' + xmlEsc(timezone) + '"' : "";
  return `<?xml version="1.0" encoding="UTF-8"?>\n<hourlyForecast${attr}${zone}>\n${body}\n</hourlyForecast>\n`;
}

/** Localized measurements with units, keeping CSV-only metadata out of the PDF table. */
export function hourlyPdfTable(header: CsvCell[], rows: CsvCell[][]) {
  return {
    columns: header.slice(0, 12).map(value => String(value ?? "")),
    rows: rows.map(row => row.slice(0, 12).map((value, i) =>
      (i === 3 && row[14] === "true" ? "≈" : "") + String(value ?? ""))),
  };
}
