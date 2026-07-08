import { describe, it, expect } from "vitest";
import { hourlyCsvHeader, hourlyCsvRows, hourlyJson, hourlyXml, hourlyPdfLines, HOURLY_PDF_HEADER, type HourlyCsvLabels } from "./hourly-export";
import { hourlyTableStrings } from "./hourly-table-i18n";
import type { HourPoint } from "./types";

const LABELS: HourlyCsvLabels = {
  time: "Time", temp: "Temperature", feels: "Feels like", rainChance: "Chance of rain",
  precip: "Precipitation", wind: "Wind", gusts: "Gusts", pressure: "Pressure",
  humidity: "Humidity", cloud: "Cloud cover", visibility: "Visibility", uv: "UV",
};

const hour = (over: Partial<HourPoint> = {}): HourPoint => ({
  time: "2026-07-05T14:00",
  temperature: 22.4,
  weatherCode: 3,
  precipitationProbability: 60.6,
  isDay: true,
  windSpeed: 14.5,
  apparentTemperature: 20.6,
  windGusts: 33.2,
  humidity: 71.4,
  precipitation: 0.84,
  uvIndex: 4.6,
  cloudCover: 88.2,
  pressure: 1012.6,
  visibility: 24000,
  ...over,
});

describe("hourlyCsvHeader", () => {
  it("has one entry per exported column (12)", () => {
    expect(hourlyCsvHeader(LABELS)).toHaveLength(12);
  });

  it("leads with time and ends with UV", () => {
    const h = hourlyCsvHeader(LABELS);
    expect(h[0]).toBe("Time");
    expect(h[h.length - 1]).toBe("UV");
  });

  it("annotates columns with their unit", () => {
    const joined = hourlyCsvHeader(LABELS).join("|");
    expect(joined).toContain("(°C)");
    expect(joined).toContain("(mm)");
    expect(joined).toContain("(hPa)");
    expect(joined).toContain("(km)");
  });

  it("localizes via hourlyTableStrings (German differs)", () => {
    const de = hourlyTableStrings("de");
    const h = hourlyCsvHeader({ ...LABELS, time: de.time, temp: de.temp, rainChance: de.rainChance });
    expect(h[0]).toBe("Uhrzeit");
    expect(h.join("|")).toContain("Temperatur (°C)");
  });
});

describe("hourlyCsvRows", () => {
  it("emits one row per hour with 12 columns", () => {
    const rows = hourlyCsvRows([hour(), hour()]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveLength(12);
  });

  it("formats time as HH:MM and rounds temperatures + probability", () => {
    const [r] = hourlyCsvRows([hour()]);
    expect(r[0]).toBe("14:00");
    expect(r[1]).toBe(22); // 22.4
    expect(r[2]).toBe(21); // 20.6
    expect(r[3]).toBe(61); // 60.6 → 61
  });

  it("keeps precipitation at one decimal", () => {
    expect(hourlyCsvRows([hour()])[0][4]).toBe("0.8");
  });

  it("rounds wind, gusts, pressure, humidity, cloud and uv", () => {
    const [r] = hourlyCsvRows([hour()]);
    expect(r[5]).toBe(15);   // wind 14.5
    expect(r[6]).toBe(33);   // gusts 33.2
    expect(r[7]).toBe(1013); // pressure 1012.6
    expect(r[8]).toBe(71);   // humidity 71.4
    expect(r[9]).toBe(88);   // cloud 88.2
    expect(r[11]).toBe(5);   // uv 4.6
  });

  it("converts visibility from metres to kilometres", () => {
    expect(hourlyCsvRows([hour({ visibility: 24000 })])[0][10]).toBe("24.0");
  });

  it("degrades optional pressure/visibility to empty cells when absent", () => {
    const [r] = hourlyCsvRows([hour({ pressure: undefined, visibility: undefined })]);
    expect(r[7]).toBe("");
    expect(r[10]).toBe("");
  });

  it("treats a zero/unpopulated pressure as absent (never a bogus 0 hPa)", () => {
    expect(hourlyCsvRows([hour({ pressure: 0 })])[0][7]).toBe("");
  });

  it("returns an empty array for no hours", () => {
    expect(hourlyCsvRows([])).toEqual([]);
  });
});

// ── JSON export ──────────────────────────────────────────────────────────────
describe("hourlyJson", () => {
  it("is valid JSON with one complete record per hour", () => {
    const parsed = JSON.parse(hourlyJson([hour(), hour()], "Marburg"));
    expect(parsed.place).toBe("Marburg");
    expect(parsed.hours).toHaveLength(2);
    // every field present (12 data fields incl. time)
    expect(Object.keys(parsed.hours[0]).sort()).toEqual(
      [
        "cloud_cover_pct", "feels_like_c", "gusts_kmh", "humidity_pct", "precipitation_mm",
        "precipitation_probability_pct", "pressure_hpa", "temperature_c", "time",
        "uv_index", "visibility_km", "wind_kmh",
      ].sort(),
    );
  });

  it("carries the exact rounded values (no data loss)", () => {
    const h = JSON.parse(hourlyJson([hour()])).hours[0];
    expect(h.time).toBe("2026-07-05T14:00");
    expect(h.temperature_c).toBe(22);
    expect(h.precipitation_probability_pct).toBe(61);
    expect(h.precipitation_mm).toBe(0.8);
    expect(h.pressure_hpa).toBe(1013);
    expect(h.visibility_km).toBe(24);
    expect(h.uv_index).toBe(5);
  });

  it("uses null (not a bogus 0) for absent pressure/visibility", () => {
    const h = JSON.parse(hourlyJson([hour({ pressure: 0, visibility: undefined })])).hours[0];
    expect(h.pressure_hpa).toBeNull();
    expect(h.visibility_km).toBeNull();
  });
});

// ── XML export ───────────────────────────────────────────────────────────────
describe("hourlyXml", () => {
  it("is well-formed with one <hour> per row and every field as a child", () => {
    const xml = hourlyXml([hour(), hour()], "Marburg");
    expect(xml.startsWith("<?xml")).toBe(true);
    expect(xml).toContain('<hourlyForecast place="Marburg">');
    expect((xml.match(/<hour /g) || []).length).toBe(2);
    for (const tag of ["temperature_c", "precipitation_probability_pct", "wind_kmh", "uv_index"]) {
      expect(xml).toContain(`<${tag}>`);
    }
    expect(xml).toContain('time="2026-07-05T14:00"');
    expect(xml).toContain("<temperature_c>22</temperature_c>");
  });

  it("escapes special characters in the place name", () => {
    const xml = hourlyXml([hour()], 'A & B "City"');
    expect(xml).toContain("A &amp; B &quot;City&quot;");
    expect(xml).not.toContain('place="A & B');
  });
});

// ── PDF lines (fixed-width table fed to the PDF renderer) ─────────────────────
describe("hourlyPdfLines", () => {
  it("emits a header, a rule and one line per row — all columns present", () => {
    const rows = hourlyCsvRows([hour(), hour(), hour()]);
    const lines = hourlyPdfLines(rows);
    expect(lines).toHaveLength(2 + rows.length); // header + rule + rows
    expect(lines[0].split(/\s{2,}/).filter(Boolean)).toHaveLength(HOURLY_PDF_HEADER.length);
    expect(lines[1]).toMatch(/^-+/); // rule
    // data survives into the last line (right-aligned numeric columns)
    expect(lines[lines.length - 1]).toContain("14:00");
    expect(lines[lines.length - 1]).toContain("22");
  });

  it("pads columns to a consistent width (aligned table)", () => {
    const rows = hourlyCsvRows([hour(), hour({ temperature: 5 })]);
    const lines = hourlyPdfLines(rows);
    const widths = lines.map((l) => l.length);
    expect(new Set(widths).size).toBe(1); // every line the same width
  });
});
