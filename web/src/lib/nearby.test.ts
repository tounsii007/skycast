import { describe, it, expect } from "vitest";
import { nearbyCandidates, sliceNearby, nearbyPlaces, isDistrict } from "./nearby";
import { distanceKm } from "./travel";

// Coordinates of a few real places (and a remote one) to prove "Nearby" works
// worldwide — not just across the Euro-centric curated lists.
const PARIS = { lat: 48.8566, lon: 2.3522 };
const TUNIS = { lat: 36.8065, lon: 10.1815 };
const TEL_AVIV = { lat: 32.0853, lon: 34.7818 };
const REYKJAVIK = { lat: 64.1466, lon: -21.9426 }; // sparse: few cities within 50 km
const REMOTE_PACIFIC = { lat: -25.0, lon: -130.0 }; // open ocean near Pitcairn

describe("nearbyPlaces — worldwide proximity", () => {
  it("returns real neighbours for Paris within a tight 50 km radius", () => {
    const out = nearbyPlaces(PARIS.lat, PARIS.lon, { radiusKm: 50 });
    expect(out.length).toBeGreaterThan(5);
    for (const d of out) {
      expect(distanceKm(PARIS.lat, PARIS.lon, d.lat, d.lon)).toBeLessThanOrEqual(50.0001);
    }
    expect(out.every((d) => distanceKm(PARIS.lat, PARIS.lon, d.lat, d.lon) > 1.4)).toBe(true);
  });

  it("returns neighbours for Tunis at 50 km (previously empty — the reported bug)", () => {
    const out = nearbyPlaces(TUNIS.lat, TUNIS.lon, { radiusKm: 50 });
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((d) => distanceKm(TUNIS.lat, TUNIS.lon, d.lat, d.lon) <= 50.0001)).toBe(true);
  });

  it("excludes Israel (countryCode IL) even when querying inside it", () => {
    const out = nearbyPlaces(TEL_AVIV.lat, TEL_AVIV.lon, { radiusKm: 120 });
    expect(out.length).toBeGreaterThan(0);
    expect(out.some((d) => d.countryCode === "IL")).toBe(false);
  });
});

describe("sliceNearby — radius is authoritative, relax only when genuinely empty", () => {
  it("in a SPARSE region the radius still narrows and never pads with far cities", () => {
    const cands = nearbyCandidates(REYKJAVIK.lat, REYKJAVIK.lon);
    const at50 = sliceNearby(cands, 50);
    // THE bug fix: whatever is shown at 50 km is GENUINELY within 50 km — the old
    // min:6 floor padded this with cities 1300 km away in Norway/the Faroes.
    expect(at50.length).toBeGreaterThan(0);
    for (const d of at50) {
      expect(distanceKm(REYKJAVIK.lat, REYKJAVIK.lon, d.lat, d.lon)).toBeLessThanOrEqual(50.0001);
    }
    // The radius is NOT frozen: a much larger radius (reaching the UK/Norway)
    // surfaces strictly more, where the buggy version returned an identical list.
    const at1500 = sliceNearby(cands, 1500);
    expect(at1500.length).toBeGreaterThan(at50.length);
  });

  it("a distance RING (minKm..radiusKm) reveals DIFFERENT cities per step", () => {
    const cands = nearbyCandidates(PARIS.lat, PARIS.lon);
    const ring0_50 = sliceNearby(cands, 50, { minKm: 0 });
    const ring50_100 = sliceNearby(cands, 100, { minKm: 50 });
    expect(ring0_50.length).toBeGreaterThan(0);
    expect(ring50_100.length).toBeGreaterThan(0);
    // The 50–100 km ring is genuinely beyond 50 km and within 100 km…
    for (const d of ring50_100) {
      const km = distanceKm(PARIS.lat, PARIS.lon, d.lat, d.lon);
      expect(km).toBeGreaterThan(50);
      expect(km).toBeLessThanOrEqual(100.0001);
    }
    // …so the two rings are DISJOINT — the whole point: changing the step
    // changes the list instead of repeating the same nearest cities.
    const near = new Set(ring0_50.map((d) => d.name));
    expect(ring50_100.some((d) => near.has(d.name))).toBe(false);
  });

  it("an empty ring falls back to within-radius (never blank, never beyond the radius)", () => {
    // Reykjavik is sparse: an upper ring may be empty → widen to within radius.
    const cands = nearbyCandidates(REYKJAVIK.lat, REYKJAVIK.lon);
    const out = sliceNearby(cands, 150, { minKm: 100 });
    expect(out.length).toBeGreaterThan(0);
    for (const d of out) {
      expect(distanceKm(REYKJAVIK.lat, REYKJAVIK.lon, d.lat, d.lon)).toBeLessThanOrEqual(150.0001);
    }
  });

  it("relaxes to the nearest few ONLY when the radius is truly empty (remote ocean)", () => {
    const cands = nearbyCandidates(REMOTE_PACIFIC.lat, REMOTE_PACIFIC.lon);
    const out = sliceNearby(cands, 50);
    expect(out.length).toBeGreaterThan(0); // never blank
    // Nothing is within 50 km here, so the relaxation supplies the nearest few.
    expect(out.every((d) => distanceKm(REMOTE_PACIFIC.lat, REMOTE_PACIFIC.lon, d.lat, d.lon) > 50)).toBe(true);
  });

  it("is distance-sorted, deduped by name, and caps at max", () => {
    const out = nearbyPlaces(PARIS.lat, PARIS.lon, { radiusKm: 200, max: 10 });
    expect(out.length).toBeLessThanOrEqual(10);
    const ds = out.map((d) => distanceKm(PARIS.lat, PARIS.lon, d.lat, d.lon));
    for (let i = 1; i < ds.length; i++) expect(ds[i]).toBeGreaterThanOrEqual(ds[i - 1] - 1e-6);
    expect(new Set(out.map((d) => d.name)).size).toBe(out.length);
  });
});

describe("city-vs-district ordering (cities first, umkreise after)", () => {
  it("flags GeoNames sub-units as districts but not real cities", () => {
    expect(isDistrict("Paris 19 Buttes-Chaumont")).toBe(true);
    expect(isDistrict("Marseille 13e Arrondissement")).toBe(true);
    expect(isDistrict("Wien 01., Innere Stadt")).toBe(true);
    expect(isDistrict("Versailles")).toBe(false);
    expect(isDistrict("Frankfurt am Main")).toBe(false);
    expect(isDistrict("East Rutherford")).toBe(false);
  });

  it("lists real cities before the query city's own districts", () => {
    const out = nearbyPlaces(PARIS.lat, PARIS.lon, { radiusKm: 80, max: 24 });
    const flags = out.map((d) => isDistrict(d.name));
    const lastCity = flags.lastIndexOf(false);
    const firstDistrict = flags.indexOf(true);
    if (firstDistrict !== -1 && lastCity !== -1) {
      expect(firstDistrict).toBeGreaterThan(lastCity); // every district after every city
    }
    expect(flags[0]).toBe(false); // a real city leads the list
  });
});

describe("nearbyCandidates — dedupe & shape", () => {
  it("collapses same-coordinate twins to a single card (no parenthetical duplicate)", () => {
    const cands = nearbyCandidates(TUNIS.lat, TUNIS.lon);
    // No two candidates share a ~1 km coordinate cell.
    const cells = cands.map((c) => `${c.dest.lat.toFixed(2)},${c.dest.lon.toFixed(2)}`);
    expect(new Set(cells).size).toBe(cells.length);
    // And no duplicate names.
    expect(new Set(cands.map((c) => c.dest.name)).size).toBe(cands.length);
  });

  it("every result carries a 2-letter country code and a non-empty country name", () => {
    const out = nearbyPlaces(TUNIS.lat, TUNIS.lon, { radiusKm: 100 });
    for (const d of out) {
      expect(d.countryCode).toMatch(/^[A-Z]{2}$/);
      expect(typeof d.country).toBe("string");
      expect(d.country.length).toBeGreaterThan(0);
    }
  });
});
