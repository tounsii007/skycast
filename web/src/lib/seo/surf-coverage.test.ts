// The coastal-proximity gate for the /surf-weather sitemap corpus. The expectations below are
// LIVE-MEASURED: each city's /surf-weather page was fetched on 2026-08-21 and its robots meta
// recorded, so this file locks the predicate against reality rather than against intuition.
import { describe, it, expect } from "vitest";
import { isSurfCoverage, coastalReferenceCount, COASTAL_RADIUS_KM, surfCoveragePaths } from "./surf-coverage";
import { NEARBY_POOL } from "@/lib/nearby-pool";

/** Cities whose /surf-weather page is INDEXABLE live (no robots meta → indexable). */
const COASTAL: [string, number, number][] = [
  ["Lisbon", 38.73, -9.15],
  ["Sydney", -33.87, 151.21],
  ["Rio de Janeiro", -22.91, -43.18],
  ["Los Angeles", 34.05, -118.24],
  ["Barcelona", 41.39, 2.16],
  ["Naples", 40.85, 14.27],
  ["Casablanca", 33.59, -7.61],
  ["Durban", -29.86, 31.03],
  ["Perth", -31.95, 115.86],
  ["Auckland", -36.85, 174.76],
  ["Miami", 25.77, -80.19],
  ["San Diego", 32.72, -117.16],
  ["Cape Town", -33.93, 18.42],
  ["Colombo", 6.94, 79.85],
  ["Da Nang", 16.07, 108.22],
  ["Busan", 35.1, 129.03],
  ["Alexandria", 31.2, 29.92],
  ["Marseille", 43.3, 5.38],
  ["Odesa", 46.49, 30.74],
];

/** Indexable cities the 40 km radius KNOWINGLY drops — the recall half of the trade-off, pinned
 *  here so it is a documented cost and not a surprise. They keep their internal links and resolve
 *  via ISR; only their sitemap entry is gone. Widening the radius to recover them costs far more
 *  in noindex entries than it wins (see the measured table in surf-coverage.ts). */
const KNOWN_RECALL_LOSS: [string, number, number][] = [
  ["Palermo", 38.12, 13.36],        // 55 km — no curated break on its own stretch of Sicilian coast
  ["Makati City", 14.55, 121.03],   // 87 km — inland Metro Manila, wave data via Manila Bay
  ["Cork", 51.9, -8.47],            // 103 km — head of a long estuary
];

/** Cities whose /surf-weather page renders `noindex, follow` live. Shanghai is deliberately in
 *  this list: it sits on an estuary, looks coastal, and still has no wave data. */
const INLAND: [string, number, number][] = [
  ["Madrid", 40.42, -3.7],
  ["Munich", 48.14, 11.58],
  ["Vienna", 48.21, 16.37],
  ["Prague", 50.09, 14.42],
  ["Minsk", 53.9, 27.57],
  ["Almaty", 43.25, 76.91],
  ["Kano", 12, 8.52],
  ["Denver", 39.74, -104.98],
  ["Lyon", 45.75, 4.85],
  ["Warsaw", 52.23, 21.01],
  ["Ankara", 39.92, 32.85],
  ["Tehran", 35.69, 51.42],
  ["Delhi", 28.65, 77.23],
  ["Nairobi", -1.28, 36.82],
  ["Kabul", 34.53, 69.17],
  ["Passau", 48.57, 13.43],
  ["Herning", 56.14, 8.98],
  ["Zaragoza", 41.66, -0.88],
  ["Kigali", -1.95, 30.06],
  ["Bamako", 12.61, -7.98],
  ["Shanghai", 31.22, 121.46],
];

describe("surf coverage — coastal proximity", () => {
  it("has a worldwide set of curated coastal reference points", () => {
    expect(coastalReferenceCount()).toBeGreaterThan(2_500);
  });

  it("accepts every city whose live surf page is indexable", () => {
    const missed = COASTAL.filter(([, lat, lon]) => !isSurfCoverage(lat, lon)).map(([n]) => n);
    expect(missed, `coastal cities the gate would drop from the sitemap: ${missed.join(", ")}`).toEqual([]);
  });

  it("rejects every city whose live surf page is noindex", () => {
    const wrong = INLAND.filter(([, lat, lon]) => isSurfCoverage(lat, lon)).map(([n]) => n);
    expect(wrong, `noindex cities the gate would keep in the sitemap: ${wrong.join(", ")}`).toEqual([]);
  });

  it("treats missing or invalid coordinates as no coverage", () => {
    expect(isSurfCoverage(undefined, undefined)).toBe(false);
    expect(isSurfCoverage(50, undefined)).toBe(false);
    expect(isSurfCoverage(Number.NaN, 10)).toBe(false);
  });

  it("drops the known recall losses rather than pretending they are covered", () => {
    for (const [name, lat, lon] of KNOWN_RECALL_LOSS) {
      expect(isSurfCoverage(lat, lon), `${name} is expected to fall outside the radius`).toBe(false);
    }
  });

  it("keeps the radius in the band the live measurement supports", () => {
    // Live precision by distance to the nearest curated coastal place (132 cities, 21.08.2026):
    // 0–20 km 91% · 20–40 km 77% · 40–60 km 45% · 60–100 km 32%. 40 km is the last band that is
    // still mostly right; widening past it buys recall at roughly one wasted URL per won one.
    expect(COASTAL_RADIUS_KM).toBeGreaterThanOrEqual(20);
    expect(COASTAL_RADIUS_KM).toBeLessThanOrEqual(40);
  });

  it("the LIST is the measurement, not the radius — the two must not agree", () => {
    // The whole point of the 06.09.2026 change: within the window the distance test says yes to
    // 1,652 cities and the probe said yes to 1,344. If these ever coincide, something has quietly
    // put the proxy back in charge of the sitemap.
    const listed = surfCoveragePaths();
    expect(listed.size).toBeGreaterThan(1_000);
    expect(listed.size).toBeLessThan(NEARBY_POOL.filter((c) => c.pop >= 50_000 && isSurfCoverage(c.lat, c.lon)).length);

    // The 282 the radius could not separate. Each was fetched and answered `noindex`.
    for (const p of ["/weather/japan/chofu", "/weather/taiwan/shulin", "/weather/thailand/trang", "/weather/south-africa/kraaifontein"]) {
      expect(listed.has(p), `${p} has no sea state and must not be listed`).toBe(false);
    }
    // …and cities that do have it stay.
    for (const p of ["/weather/portugal/lisbon", "/weather/australia/sydney"]) {
      expect(listed.has(p), `${p} has sea state and must stay`).toBe(true);
    }
  });

  it("treats equivalent longitudes across the antimeridian identically", () => {
    // 178.5°E and -181.5° are the same meridian. Without the ±360 normalisation in the distance
    // helper the second form measures a 359° arc and every Pacific coast reads as inland.
    for (const lat of [-18, -8, 21]) {
      for (const lon of [178.5, 179.9, -179.9]) {
        expect(isSurfCoverage(lat, lon)).toBe(isSurfCoverage(lat, lon - 360));
      }
    }
  });
});
