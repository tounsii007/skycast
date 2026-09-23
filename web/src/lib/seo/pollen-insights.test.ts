import { describe, it, expect } from "vitest";
import { hourLoads, pollenInsights, firstRainRelief } from "./pollen-insights";
import type { PollenPoint } from "@/lib/forecast-server";

// Build an hourly pollen row with only grass set (the rest null), at "2026-08-08THH:00".
const g = (hour: number, grass: number | null): PollenPoint => ({
  key: `2026-08-08T${String(hour).padStart(2, "0")}:00`,
  grass,
  birch: null,
  alder: null,
  mugwort: null,
  olive: null,
  ragweed: null,
});

describe("hourLoads", () => {
  it("sums the load, tracks the peak rank and the driving allergen", () => {
    const rows: PollenPoint[] = [{ key: "2026-08-08T09:00", grass: 5, birch: 40, alder: null, mugwort: null, olive: null, ragweed: null }];
    const [l] = hourLoads(rows);
    expect(l.total).toBe(45);
    expect(l.topKey).toBe("birch"); // 40 > 5
    expect(l.rank).toBe(3); // birch 40 → high (≥30)
  });

  it("treats missing allergens as 0, never NaN", () => {
    const [l] = hourLoads([g(9, null)]);
    expect(l.total).toBe(0);
    expect(l.rank).toBe(0);
  });
});

describe("pollenInsights", () => {
  it("finds the midday peak window and its allergen", () => {
    // Grass ramps up to a 14:00 peak, then falls.
    const loads = hourLoads([g(9, 5), g(11, 20), g(13, 60), g(14, 80), g(15, 55), g(18, 10), g(21, 3)]);
    const { peak } = pollenInsights(loads);
    expect(peak).not.toBeNull();
    expect(peak!.topKey).toBe("grass");
    // Window covers the high hours around 13–15 (≥55% of 80 = 44).
    expect(peak!.from).toBe("2026-08-08T13:00");
    expect(peak!.to).toBe("2026-08-08T15:00");
  });

  it("marks a calm day and shows no peak", () => {
    const loads = hourLoads([g(9, 1), g(12, 2), g(15, 3), g(18, 1)]);
    const out = pollenInsights(loads);
    expect(out.allLow).toBe(true);
    expect(out.peak).toBeNull();
    expect(out.low).toBeNull(); // whole day calm → caller uses "low all day"
  });

  it("offers a calm daytime window on a high day", () => {
    // Calm early, brutal afternoon.
    const loads = hourLoads([g(7, 2), g(8, 3), g(9, 5), g(14, 90), g(15, 85)]);
    const { low, peak } = pollenInsights(loads);
    expect(peak).not.toBeNull();
    expect(low).not.toBeNull();
    expect(low!.from).toBe("2026-08-08T07:00"); // mornings are the calm window
  });

  it("returns empty insights for no data", () => {
    expect(pollenInsights([])).toEqual({ peak: null, low: null, allLow: false });
  });
});

describe("firstRainRelief", () => {
  const hours = [
    { time: "2026-08-08T12:00", precipitation: 0, precipitationProbability: 5 },
    { time: "2026-08-08T13:00", precipitation: 0, precipitationProbability: 20 },
    { time: "2026-08-08T19:00", precipitation: 1.2, precipitationProbability: 80 },
  ];

  it("returns the first meaningful rain hour at/after the anchor", () => {
    expect(firstRainRelief(hours, "2026-08-08T12:00")).toBe("2026-08-08T19:00");
  });

  it("ignores a trivial drizzle chance", () => {
    expect(firstRainRelief(hours.slice(0, 2), "2026-08-08T12:00")).toBeNull();
  });

  it("does not look before the anchor hour", () => {
    expect(firstRainRelief(hours, "2026-08-08T20:00")).toBeNull();
  });
});

describe("firstRainRelief — Horizont", () => {
  const hours = [
    { time: "2026-08-08T12:00", precipitation: 0, precipitationProbability: 5 },
    { time: "2026-08-09T09:00", precipitation: 1.0, precipitationProbability: 80 },
  ];

  it("meldet nichts, wenn die Entlastung hinter dem Fenster liegt", () => {
    // Genau der Bukarester Fall: der Treffer lag acht Tage spaeter, die Seite zeigte "ab 10:00".
    expect(firstRainRelief(hours, "2026-08-08T12:00", "2026-08-08T23:00")).toBeNull();
  });

  it("meldet sie, wenn sie im Fenster liegt", () => {
    expect(firstRainRelief(hours, "2026-08-08T12:00", "2026-08-09T12:00")).toBe("2026-08-09T09:00");
  });

  it("ohne Grenze bleibt das Verhalten unveraendert", () => {
    expect(firstRainRelief(hours, "2026-08-08T12:00")).toBe("2026-08-09T09:00");
  });
});
