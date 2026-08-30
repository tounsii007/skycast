import { describe, expect, it } from "vitest";
import { UV_BANDS, UV_BAND_BREAKS, uvBandIndexOf, uvBandOf } from "./uv-scale";
import { uvBand as uvBandLabelled } from "@/lib/units";
import { factLevel } from "@/lib/seo/fact-levels";
import { UV_LABELS } from "@/lib/weather-i18n";

describe("uv-scale — WHO breakpoints", () => {
  it("bands the five WHO ranges", () => {
    expect(uvBandOf(0)).toBe("low");
    expect(uvBandOf(2)).toBe("low");
    expect(uvBandOf(3)).toBe("moderate");
    expect(uvBandOf(5)).toBe("moderate");
    expect(uvBandOf(6)).toBe("high");
    expect(uvBandOf(7)).toBe("high");
    expect(uvBandOf(8)).toBe("veryHigh");
    expect(uvBandOf(10)).toBe("veryHigh");
    expect(uvBandOf(11)).toBe("extreme");
    expect(uvBandOf(15)).toBe("extreme");
  });

  it("puts every breakpoint in the HIGHER band (the boundary belongs upward)", () => {
    for (let i = 0; i < UV_BAND_BREAKS.length; i++) {
      const brk = UV_BAND_BREAKS[i];
      expect(uvBandIndexOf(brk, null)).toBe(i + 1);
      // …and the value just below it stays in the lower band.
      expect(uvBandIndexOf(brk - 0.001, null)).toBe(i);
    }
  });

  it("has one label per band in every locale", () => {
    for (const [loc, labels] of Object.entries(UV_LABELS)) {
      expect(labels, `UV_LABELS.${loc}`).toHaveLength(UV_BANDS.length);
    }
  });

  it("returns null for absent / non-finite values", () => {
    expect(uvBandOf(null)).toBeNull();
    expect(uvBandOf(undefined)).toBeNull();
    expect(uvBandOf(Number.NaN)).toBeNull();
  });
});

describe("uv-scale — the band matches the number the reader is shown", () => {
  // Regression for the rounding half of the defect: the surfaces print Math.round(uv) but used
  // to band the raw value, so Bogotá's 2.65 rendered "UV index 3 — Low" (WHO: 3 is moderate).
  it.each([
    [2.65, 3, "moderate"],
    [2.5, 3, "moderate"],
    [2.49, 2, "low"],
    [5.6, 6, "high"],
    [7.5, 8, "veryHigh"],
    [10.5, 11, "extreme"],
  ])("uv %s prints %i and bands %s", (uv, shown, band) => {
    expect(Math.round(uv as number)).toBe(shown);
    expect(uvBandOf(uv as number, 0)).toBe(band);
  });

  it("bands at the caller's precision, not at a fixed one", () => {
    // /uv-index prints one decimal: 2.65 shows as "2.7" and stays low…
    expect(uvBandOf(2.65, 1)).toBe("low");
    // …but 2.96 shows as "3.0" there, so it must read moderate — while the integer surfaces,
    // which print the same value as "3", agree.
    expect(uvBandOf(2.96, 1)).toBe("moderate");
    expect(uvBandOf(2.96, 0)).toBe("moderate");
    // The raw value is under 3 and only `decimals: null` (no number shown) may say so.
    expect(uvBandOf(2.96, null)).toBe("low");
  });
});

describe("every UV surface agrees on the same value", () => {
  // The three tables that used to disagree, checked against each other. The values are the ones
  // measured live on 30.08.2026 where the old `<= 2 / <= 5 / <= 7 / <= 10` copy in units.ts and
  // copilot-engine.ts diverged from the WHO cuts in uv-server/UvIndex/professional.
  const DIVERGENT = [2.2, 2.65, 2.8, 5.05, 5.2, 5.55, 5.6, 5.75, 7.2, 7.3, 7.35, 10.4, 11.2];

  it.each(DIVERGENT)("uv %s: gauge label == fact-tile label", (uv) => {
    const gauge = uvBandLabelled(uv, "de").label; // Metrics.UvCard / SunPanel / BeachView
    const tile = UV_LABELS.de[uvBandIndexOf(uv, 0)]; // CityWeather fact tile
    expect(gauge).toBe(tile);
  });

  it.each(DIVERGENT)("uv %s: the LevelBar step never outranks the band", (uv) => {
    const bar = factLevel("uv", uv);
    const band = uvBandIndexOf(uv, 0);
    expect(bar).toBe(Math.min(3, band));
  });

  it("UV 2 reads the same everywhere — the reported defect", () => {
    // Sydney, 30.08.2026: uv = 2.2, shown as "2".
    const uv = 2.2;
    expect(Math.round(uv)).toBe(2);
    expect(uvBandLabelled(uv, "de").label).toBe("Niedrig");
    expect(UV_LABELS.de[uvBandIndexOf(uv, 0)]).toBe("Niedrig");
    expect(uvBandOf(uv, 1)).toBe("low"); // /uv-index, one decimal
    expect(factLevel("uv", uv)).toBe(0);
  });

  it("UV 11+ says Extreme on the city tile too, not 'Very high'", () => {
    expect(uvBandLabelled(11.4, "de").label).toBe("Extrem");
    expect(UV_LABELS.en[uvBandIndexOf(11.4, 0)]).toBe("Extreme");
    // The four-step bar still pins at its top step.
    expect(factLevel("uv", 11.4)).toBe(3);
  });
});
