import { describe, it, expect } from "vitest";
import { cloudFromCode, layerSpec, OUTLOOK_LAYERS } from "./outlook-layers";

// cloudFromCode derives a cloud-cover % from the daily WMO weather code (Open-Meteo
// has no daily cloud aggregate). The branch table is the contract for the clouds
// layer of the country-outlook heatmap.
describe("cloudFromCode", () => {
  it("maps the clear→overcast base codes", () => {
    expect(cloudFromCode(0)).toBe(5);
    expect(cloudFromCode(1)).toBe(25);
    expect(cloudFromCode(2)).toBe(55);
    expect(cloudFromCode(3)).toBe(95);
  });

  it("maps fog / precip / storm code ranges to high cover", () => {
    expect(cloudFromCode(45)).toBe(100);
    expect(cloudFromCode(48)).toBe(100);
    expect(cloudFromCode(51)).toBe(90); // drizzle range 51..57
    expect(cloudFromCode(57)).toBe(90);
    expect(cloudFromCode(61)).toBe(95); // rain range 61..67
    expect(cloudFromCode(71)).toBe(92); // snow range 71..77
    expect(cloudFromCode(80)).toBe(80); // rain showers 80..82
    expect(cloudFromCode(85)).toBe(85); // snow showers 85/86
    expect(cloudFromCode(95)).toBe(90); // thunderstorm 95+
    expect(cloudFromCode(99)).toBe(90);
  });

  it("rounds the code and falls back to 50 for unmapped codes", () => {
    expect(cloudFromCode(2.4)).toBe(55); // rounds to 2
    expect(cloudFromCode(40)).toBe(50); // gap between mapped ranges
    expect(cloudFromCode(7)).toBe(50);
  });
});

describe("layerSpec", () => {
  it("returns a usable spec for every outlook layer", () => {
    for (const layer of OUTLOOK_LAYERS) {
      const spec = layerSpec(layer);
      expect(spec.key).toBe(layer);
      // Colour ramp yields an [r,g,b] triple.
      const rgb = spec.rgb(20);
      expect(rgb).toHaveLength(3);
      rgb.forEach((c) => expect(c).toBeGreaterThanOrEqual(0));
      // Hex ramp + a working formatter.
      expect(spec.rampHex.length).toBeGreaterThan(0);
      expect(spec.rampHex[0]).toMatch(/^#[0-9a-f]{6}$/i);
      expect(typeof spec.fmt(20, "metric", "en")).toBe("string");
    }
  });
});
