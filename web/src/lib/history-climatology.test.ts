import { describe, it, expect } from "vitest";
import { buildYearHistory } from "./history-climatology";
import type { ArchiveResponse } from "./climate-fields";

// Build a synthetic ~13-month ERA5 archive (daily) from start→end inclusive, with a seasonal
// temperature curve, and inject three record days so the aggregation can be checked deterministically.
function synth(start: string, end: string, spikes: Record<string, { max?: number; min?: number; precip?: number }> = {}): ArchiveResponse {
  const time: string[] = [];
  const max: number[] = [];
  const min: number[] = [];
  const mean: number[] = [];
  const precip: number[] = [];
  const d = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (d <= last) {
    const iso = d.toISOString().slice(0, 10);
    const doy = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000);
    const seasonal = 18 + 10 * Math.cos(((doy - 200) / 365) * 2 * Math.PI); // ~8–28 °C
    const s = spikes[iso] ?? {};
    max.push(s.max ?? Math.round(seasonal * 10) / 10);
    min.push(s.min ?? Math.round((seasonal - 8) * 10) / 10);
    mean.push(Math.round((seasonal - 4) * 10) / 10);
    precip.push(s.precip ?? 1);
    time.push(iso);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return { latitude: 48, longitude: 11, timezone: "UTC", daily: { time, temperature_2m_max: max, temperature_2m_min: min, temperature_2m_mean: mean, precipitation_sum: precip } };
}

describe("buildYearHistory", () => {
  const REF = new Date("2025-07-15T00:00:00Z"); // last complete month = June 2025

  it("aggregates the last 12 complete months and finds the year's extremes", () => {
    const archive = synth("2024-06-01", "2025-07-14", {
      "2024-08-01": { max: 44.5 }, // hottest (in window)
      "2025-01-20": { min: -19.2 }, // coldest (in window)
      "2024-11-11": { precip: 98.7 }, // wettest (in window)
    });
    const y = buildYearHistory(archive, REF)!;
    expect(y).not.toBeNull();
    // 12 complete months July 2024 … June 2025 (the in-progress July 2025 is excluded).
    expect(y.months.length).toBe(12);
    expect(y.months[0].ym).toBe("2024-07");
    expect(y.months[y.months.length - 1].ym).toBe("2025-06");
    expect(y.months.every((m) => m.ym !== "2025-07")).toBe(true);
    // Records.
    expect(y.warmest?.value).toBeCloseTo(44.5, 1);
    expect(y.warmest?.date).toBe("2024-08-01");
    expect(y.coldest?.value).toBeCloseTo(-19.2, 1);
    expect(y.coldest?.date).toBe("2025-01-20");
    expect(y.wettest?.value).toBeCloseTo(98.7, 1);
    // Month labels are human ("Jul 2024") and chronological.
    expect(y.months[0].label).toMatch(/2024/);
    // Aggregates present.
    expect(Number.isFinite(y.avgMax)).toBe(true);
    expect(Number.isFinite(y.totalPrecip)).toBe(true);
    expect(y.nDays).toBeGreaterThan(300);
  });

  it("returns null for too little data (< 45 usable days)", () => {
    expect(buildYearHistory(synth("2025-06-01", "2025-06-20"), REF)).toBeNull();
  });

  it("returns null for an empty / missing archive", () => {
    expect(buildYearHistory(null, REF)).toBeNull();
    expect(buildYearHistory({ latitude: 0, longitude: 0, timezone: "UTC", daily: { time: [] } }, REF)).toBeNull();
  });

  it("drops no-data days (null max & min) without crashing", () => {
    const a = synth("2024-06-01", "2025-07-14");
    a.daily.temperature_2m_max![10] = null;
    a.daily.temperature_2m_min![10] = null;
    const y = buildYearHistory(a, REF)!;
    expect(y).not.toBeNull();
    expect(y.months.length).toBe(12);
  });
});
