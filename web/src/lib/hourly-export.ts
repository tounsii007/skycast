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
    h.pressure ? Math.round(h.pressure) : "",
    Math.round(h.humidity),
    Math.round(h.cloudCover),
    h.visibility == null ? "" : (h.visibility / 1000).toFixed(1),
    Math.round(h.uvIndex),
  ]);
}

// ── JSON / XML / PDF exports ────────────────────────────────────────────────────────
// All three reuse the SAME source values as the CSV (metric SI units, unambiguous for a
// data file) so every format carries identical, complete data. Pure + unit-tested.

/** One hour as a flat, self-describing record (units in the key names). */
function hourRecord(h: HourPoint) {
  return {
    time: h.time,
    temperature_c: Math.round(h.temperature),
    feels_like_c: Math.round(h.apparentTemperature),
    precipitation_probability_pct: Math.round(h.precipitationProbability),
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
export function hourlyJson(hours: HourPoint[], place?: string): string {
  return JSON.stringify({ place: place ?? null, hours: hours.map(hourRecord) }, null, 2);
}

const xmlEsc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Well-formed XML with one <hour> element per row and every field as a child. */
export function hourlyXml(hours: HourPoint[], place?: string): string {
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
  return `<?xml version="1.0" encoding="UTF-8"?>\n<hourlyForecast${attr}>\n${body}\n</hourlyForecast>\n`;
}

// Compact ASCII column headers for the fixed-width PDF (kept short so the table fits the
// page width; the CSV/JSON/XML carry the full localized labels + units).
export const HOURLY_PDF_HEADER = [
  "Time", "Temp C", "Feels C", "Rain %", "mm", "Wind", "Gust", "hPa", "Hum %", "Cloud %", "Vis km", "UV",
];

/** Fixed-width monospaced lines (header + rule + rows) for the PDF renderer. Numeric
 *  columns right-align; the time column left-aligns. */
export function hourlyPdfLines(rows: CsvCell[][]): string[] {
  const header = HOURLY_PDF_HEADER;
  const widths = header.map((h, c) => Math.max(h.length, ...rows.map((r) => String(r[c] ?? "").length)));
  const fmt = (cells: CsvCell[]) =>
    cells.map((v, c) => (c === 0 ? String(v ?? "").padEnd(widths[c]) : String(v ?? "").padStart(widths[c]))).join("  ");
  return [fmt(header), widths.map((w) => "-".repeat(w)).join("  "), ...rows.map((r) => fmt(r))];
}
