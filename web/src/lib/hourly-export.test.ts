import { describe, it, expect } from "vitest";
import { hourlyCsvHeader, hourlyCsvRows, hourlyJson, hourlyXml, hourlyPdfTable, type HourlyCsvLabels } from "./hourly-export";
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
  it("has one entry per exported column (15)", () => {
    expect(hourlyCsvHeader(LABELS)).toHaveLength(15);
  });

  it("leads with the ISO timestamp and ends with provenance", () => {
    const h = hourlyCsvHeader(LABELS);
    expect(h[0]).toBe("Time (ISO 8601)");
    expect(h.slice(-3)).toEqual(["time_zone", "precipitation_probability_raw_pct", "precipitation_probability_estimated"]);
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
    expect(h[0]).toBe("Uhrzeit (ISO 8601)");
    expect(h.join("|")).toContain("Temperatur (°C)");
  });
});

describe("hourlyCsvRows", () => {
  it("preserves reported zero alongside the rain amount without fabricating a probability", () => {
    const time = "2026-12-01T23:00:00Z";
    const timezone = "Europe/Paris";
    const hours = [hour({ time, weatherCode: 61, precipitation: 1.2, precipitationProbability: 0 })];
    const rows = hourlyCsvRows(hours, timezone);
    expect(rows[0][0]).toBe(time);
    expect(rows[0][3]).toBe(0);
    expect(rows[0].slice(12)).toEqual([timezone, 0, "false"]);
    expect(hourlyPdfTable(hourlyCsvHeader(LABELS), rows).rows[0][3]).toBe("0");
    expect(JSON.parse(hourlyJson(hours, "Paris", timezone))).toMatchObject({
      timezone,
      hours: [{ time, precipitation_probability_pct: 0, precipitation_probability_estimated_pct: null }],
    });
    const xml = hourlyXml(hours, "Paris", timezone);
    expect(xml).toContain('timezone="Europe/Paris"');
    expect(xml).not.toContain("<precipitation_probability_estimated_pct>80</precipitation_probability_estimated_pct>");
  });

  it("emits one row per hour with 15 columns", () => {
    const rows = hourlyCsvRows([hour(), hour()]);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveLength(15);
  });

  it("preserves the full timestamp and rounds temperatures and probability", () => {
    const [r] = hourlyCsvRows([hour()]);
    expect(r[0]).toBe("2026-07-05T14:00");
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
    expect(Object.keys(parsed.hours[0]).sort()).toEqual(
      [
        "cloud_cover_pct", "feels_like_c", "gusts_kmh", "humidity_pct", "precipitation_mm",
        "precipitation_probability_estimated_pct", "precipitation_probability_pct", "pressure_hpa", "temperature_c", "time",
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
describe("hourlyPdfTable", () => {
  it("keeps Unicode labels, units and the twelve measurement columns", () => {
    const header = hourlyCsvHeader({ ...LABELS, time: "الوقت", temp: "درجة الحرارة" });
    const { columns, rows } = hourlyPdfTable(header, hourlyCsvRows([hour(), hour({ temperature: 5 })]));
    expect(columns.slice(0, 2)).toEqual(["الوقت (ISO 8601)", "درجة الحرارة (°C)"]);
    expect(columns).toHaveLength(12);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toHaveLength(12);
    expect(rows[1].slice(0, 2)).toEqual(["2026-07-05T14:00", "5"]);
  });
});
