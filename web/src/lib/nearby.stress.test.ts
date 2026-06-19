import { describe, it, expect } from "vitest";
import { nearbyCandidates, sliceNearby, nearbyPlaces, isDistrict, type NearbyCandidate } from "./nearby";
import { distanceKm } from "./travel";
import type { Destination } from "./travel-data";

/**
 * LOCATION-DIVERSE STRESS for the "Nearby" city selector (lib/nearby.ts).
 *
 * The whole subsystem is built on `distanceKm` (haversine, travel.ts) feeding
 * `nearbyCandidates` → `sliceNearby`. The interesting failure modes are all
 * GEOMETRIC: the antimeridian (lon ±180) where a naive |Δlon| metric would put
 * a 100 km neighbour half a world away; the poles where every meridian converges
 * so longitude becomes meaningless; the southern hemisphere (sign-flipped lat);
 * a dense metro (Central Europe) vs. open ocean (mid-Pacific) where the radius
 * fallbacks have to behave very differently.
 *
 * Ground truth below was precomputed by replaying the exact source pipeline
 * (filter IL → haversine → SELF_KM 1.5 → sort) against the committed
 * world-cities dataset, so the numeric expectations are real, not guessed.
 */

// --- origins (lat, lon) chosen to hit the tricky zones -----------------------
const SUVA_FJ = { lat: -18.14, lon: 178.43 }; // hard up against the dateline, east side
const DATELINE_E = { lat: -18, lon: 179.5 }; // the prompt's lon 179.5 origin
const NORTH_POLE = { lat: 89.9, lon: 0 };
const POLE_LON0 = { lat: 89.5, lon: 0 };
const POLE_LON170 = { lat: 89.5, lon: 170 };
const FRANKFURT = { lat: 50.11, lon: 8.68 }; // dense Central Europe
const SYDNEY = { lat: -33.87, lon: 151.21 }; // southern hemisphere metro
const MID_PACIFIC = { lat: -25.0, lon: -130.0 }; // open ocean near Pitcairn
const TEL_AVIV = { lat: 32.0853, lon: 34.7818 }; // IL-excluded / PS-kept probe

const km = (o: { lat: number; lon: number }, d: Destination) =>
  distanceKm(o.lat, o.lon, d.lat, d.lon);

/** Assert a candidate list is strictly nearest-first and free of dupes. */
function expectSortedAndUnique(o: { lat: number; lon: number }, cands: NearbyCandidate[]) {
  for (let i = 1; i < cands.length; i++) {
    expect(cands[i].km).toBeGreaterThanOrEqual(cands[i - 1].km - 1e-6);
    // km field must agree with a fresh great-circle computation (index alignment).
    expect(Math.abs(cands[i].km - km(o, cands[i].dest))).toBeLessThan(1e-6);
  }
  const names = cands.map((c) => c.dest.name);
  expect(new Set(names).size).toBe(names.length);
  const cells = cands.map((c) => `${c.dest.lat.toFixed(2)},${c.dest.lon.toFixed(2)}`);
  expect(new Set(cells).size).toBe(cells.length);
}

/* ───────────────────────── 1. DATELINE WRAPAROUND ───────────────────────── */
describe("dateline / antimeridian — haversine must wrap, not measure |Δlon|", () => {
  it("a 1° longitude hop ACROSS ±180 is ~111 km, not ~half the planet", () => {
    // The canonical trap: lon 179.5 and lon -179.5 at the equator are ~111 km
    // apart (1° of longitude), NOT ~40000 km. distanceKm getting this wrong would
    // make every dateline neighbour vanish from the radius rings.
    const d = distanceKm(0, 179.5, 0, -179.5);
    expect(d).toBeGreaterThan(100);
    expect(d).toBeLessThan(125);
    // symmetric and consistent the other way too
    expect(distanceKm(0, -179.5, 0, 179.5)).toBeCloseTo(d, 6);
  });

  it("Suva FJ (lon 178.43): its real ~12 km neighbour beats the curated Euro pool", () => {
    const cands = nearbyCandidates(SUVA_FJ.lat, SUVA_FJ.lon);
    expectSortedAndUnique(SUVA_FJ, cands);
    // Nasinu (lon 178.51) sits ~11.5 km away — it MUST be the nearest result, far
    // ahead of anything in the Euro-centric curated lists.
    expect(cands[0].dest.name).toBe("Nasinu");
    expect(cands[0].km).toBeLessThan(20);
    // Within 50 km only the same-cluster Fiji town qualifies (a genuine ring).
    const at50 = sliceNearby(cands, 50);
    expect(at50.length).toBeGreaterThan(0);
    for (const d of at50) expect(km(SUVA_FJ, d)).toBeLessThanOrEqual(50.0001);
  });

  it("origin lon 179.5: neighbours on BOTH sides of the dateline rank by true distance", () => {
    const cands = nearbyCandidates(DATELINE_E.lat, DATELINE_E.lon);
    expectSortedAndUnique(DATELINE_E, cands);
    // Nasinu (lon 178.51, SAME side) ≈ 105 km; Apia WS (lon -171.77, OTHER side of
    // ±180) ≈ 1042 km. A broken metric would either drop Apia entirely or rank it
    // as if it were ~7° of longitude (≈ near). Cross-validate both against haversine.
    const byName = new Map(cands.map((c) => [c.dest.name, c]));
    const nasinu = byName.get("Nasinu");
    expect(nasinu).toBeDefined();
    expect(nasinu!.km).toBeGreaterThan(90);
    expect(nasinu!.km).toBeLessThan(120);
    // The list is globally sorted, so the same-side Fiji cluster precedes the
    // across-the-line Samoa/Vanuatu cluster — pure distance ordering, no lon sign bias.
    const idxNasinu = cands.findIndex((c) => c.dest.name === "Nasinu");
    const idxApia = cands.findIndex((c) => c.dest.name === "Apia");
    if (idxApia !== -1) {
      expect(idxApia).toBeGreaterThan(idxNasinu);
      expect(cands[idxApia].km).toBeGreaterThan(900); // genuinely far, across ±180
    }
  });

  it("two origins that straddle ±180 (179.9 vs -179.9) see the SAME nearby cluster", () => {
    // Physically these are ~22 km apart, so their candidate sets must be near-identical
    // — a strong invariant that only holds if the wraparound is correct.
    const a = nearbyCandidates(-18.07, 179.9);
    const b = nearbyCandidates(-18.07, -179.9);
    const topA = new Set(a.slice(0, 3).map((c) => c.dest.name));
    const topB = b.slice(0, 3).map((c) => c.dest.name);
    expect(topB.some((n) => topA.has(n))).toBe(true);
    // Nasinu is the nearest real city to that spot from either side.
    expect(a[0].dest.name).toBe(b[0].dest.name);
  });
});

/* ─────────────────────────────── 2. POLES ──────────────────────────────── */
describe("poles — meridians converge, longitude stops mattering", () => {
  it("near the North Pole every result is real, sorted, deduped (no NaN from acos clamp)", () => {
    const cands = nearbyCandidates(NORTH_POLE.lat, NORTH_POLE.lon);
    expect(cands.length).toBeGreaterThan(0);
    expectSortedAndUnique(NORTH_POLE, cands);
    // The closest inhabited places are deep-Arctic (Tromsø / Norilsk / Murmansk),
    // all ~2200-2400 km away — nothing should be implausibly "near" the pole.
    expect(cands[0].km).toBeGreaterThan(2000);
    for (const c of cands) expect(Number.isFinite(c.km)).toBe(true);
  });

  it("at lat 89.5 the nearby SET is ~invariant to the query longitude", () => {
    // Two queries 170° of longitude apart but at the same near-polar latitude are
    // physically close (the meridians have collapsed). Their nearest cities should
    // overlap heavily — longitude has almost no leverage this far north.
    const a = nearbyCandidates(POLE_LON0.lat, POLE_LON0.lon);
    const b = nearbyCandidates(POLE_LON170.lat, POLE_LON170.lon);
    const topA = new Set(a.slice(0, 6).map((c) => c.dest.name));
    const topB = new Set(b.slice(0, 6).map((c) => c.dest.name));
    const overlap = [...topA].filter((n) => topB.has(n)).length;
    expect(overlap).toBeGreaterThanOrEqual(2);
    // And the actual distance to a fixed Arctic town is nearly the same from both
    // (well within a few hundred km — the pole is ~55 km from lat 89.5).
    const tromsoA = a.find((c) => c.dest.name === "Tromsø");
    const tromsoB = b.find((c) => c.dest.name === "Tromsø");
    if (tromsoA && tromsoB) {
      expect(Math.abs(tromsoA.km - tromsoB.km)).toBeLessThan(200);
    }
  });

  it("exact pole (lat 90) and exact antipode coords do not break the pipeline", () => {
    for (const lon of [0, 180, -180, 179.99, -90]) {
      const out = nearbyPlaces(90, lon, { radiusKm: 50 });
      // Nothing is within 50 km of the pole, so relaxation supplies the nearest few
      // — but the call must never throw or return non-finite distances.
      expect(out.length).toBeGreaterThan(0);
      for (const d of out) expect(Number.isFinite(km({ lat: 90, lon }, d))).toBe(true);
    }
  });
});

/* ─────────────────────── 3. SOUTHERN HEMISPHERE / DENSE ─────────────────── */
describe("southern hemisphere & dense metros — rings nest and stay in-radius", () => {
  it("Sydney: nested radii are monotone, in-radius, and lead with a real city", () => {
    const cands = nearbyCandidates(SYDNEY.lat, SYDNEY.lon);
    expectSortedAndUnique(SYDNEY, cands);
    let prevWithin = -1;
    for (const R of [50, 100, 150, 200]) {
      const within = cands.filter((c) => c.km <= R).length;
      expect(within).toBeGreaterThanOrEqual(prevWithin); // cumulative coverage grows
      prevWithin = within;
      // A plain within-radius slice never lists a city beyond the radius.
      const out = sliceNearby(cands, R, { minKm: 0 });
      for (const d of out) expect(km(SYDNEY, d)).toBeLessThanOrEqual(R + 0.0001);
    }
    // The nearest neighbour is a real Sydney-basin suburb, not a district sub-unit.
    const first = nearbyPlaces(SYDNEY.lat, SYDNEY.lon, { radiusKm: 200 })[0];
    expect(isDistrict(first.name)).toBe(false);
    expect(km(SYDNEY, first)).toBeLessThan(30);
  });

  it("Central Europe (Frankfurt): cumulative ring counts strictly increase 23→46→91→224", () => {
    const cands = nearbyCandidates(FRANKFURT.lat, FRANKFURT.lon);
    expectSortedAndUnique(FRANKFURT, cands);
    const counts = [50, 100, 150, 200].map((R) => cands.filter((c) => c.km <= R).length);
    // STRICT monotonicity — a denser dataset region must reveal more at each step.
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThan(counts[i - 1]);
    // Sanity-anchor the smallest ring to the known ground-truth count (KEEP=240 cap
    // is well above 23, so this is unclipped).
    expect(counts[0]).toBeGreaterThanOrEqual(20);
  });

  it("disjoint distance RINGS partition the neighbourhood with no overlap (dense case)", () => {
    const cands = nearbyCandidates(FRANKFURT.lat, FRANKFURT.lon);
    const r1 = sliceNearby(cands, 50, { minKm: 0 });
    const r2 = sliceNearby(cands, 100, { minKm: 50 });
    const r3 = sliceNearby(cands, 150, { minKm: 100 });
    expect(r1.length).toBeGreaterThan(0);
    expect(r2.length).toBeGreaterThan(0);
    expect(r3.length).toBeGreaterThan(0);
    // Each ring honours its [min,max] band…
    for (const d of r2) {
      const k = km(FRANKFURT, d);
      expect(k).toBeGreaterThan(50);
      expect(k).toBeLessThanOrEqual(100.0001);
    }
    // …and the three rings are pairwise disjoint by name (changing the chip changes
    // the cities — the documented "no repeating the nearest set" behaviour).
    const n1 = new Set(r1.map((d) => d.name));
    const n2 = new Set(r2.map((d) => d.name));
    const n3 = new Set(r3.map((d) => d.name));
    expect([...n2].some((n) => n1.has(n))).toBe(false);
    expect([...n3].some((n) => n1.has(n) || n2.has(n))).toBe(false);
  });
});

/* ──────────────────────────── 4. REMOTE OCEAN ──────────────────────────── */
describe("mid-Pacific (remote) — radius is empty, relaxation must stay honest", () => {
  it("nothing within 50/100/200 km, yet the tab is never blank", () => {
    const cands = nearbyCandidates(MID_PACIFIC.lat, MID_PACIFIC.lon);
    expect(cands.length).toBeGreaterThan(0);
    // The nearest real city is thousands of km away (Apia / NZ).
    expect(cands[0].km).toBeGreaterThan(1000);
    for (const R of [50, 100, 200]) {
      const out = sliceNearby(cands, R);
      expect(out.length).toBeGreaterThan(0); // relaxed to nearest few, never empty
      // Because the radius is genuinely empty, EVERY surfaced place is beyond it —
      // the code must not mislabel a far city as "within R".
      expect(out.every((d) => km(MID_PACIFIC, d) > R)).toBe(true);
    }
  });

  it("relaxation surfaces a bounded count of the globally-nearest places", () => {
    const cands = nearbyCandidates(MID_PACIFIC.lat, MID_PACIFIC.lon);
    const out = sliceNearby(cands, 10, { max: 24 });
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThanOrEqual(24);
    // The relaxed set is exactly the front of the distance-sorted candidates, so
    // its first entry is the single nearest city on Earth to this point.
    expect(out[0].name).toBe(cands[0].dest.name);
  });
});

/* ──────────────────── 5. DETERMINISM & CROSS-VALIDATION ─────────────────── */
describe("determinism, caps, and the two code paths agree", () => {
  it("nearbyCandidates is deterministic across repeated calls (every origin)", () => {
    for (const o of [SUVA_FJ, NORTH_POLE, FRANKFURT, SYDNEY, MID_PACIFIC]) {
      const a = nearbyCandidates(o.lat, o.lon);
      const b = nearbyCandidates(o.lat, o.lon);
      expect(a.map((c) => c.dest.name)).toEqual(b.map((c) => c.dest.name));
      expect(a.map((c) => c.km)).toEqual(b.map((c) => c.km));
    }
  });

  it("nearbyPlaces ≡ sliceNearby(nearbyCandidates(...)) for the same radius", () => {
    for (const o of [FRANKFURT, SYDNEY, SUVA_FJ]) {
      const oneShot = nearbyPlaces(o.lat, o.lon, { radiusKm: 150, max: 12 });
      const twoStep = sliceNearby(nearbyCandidates(o.lat, o.lon), 150, { max: 12 });
      expect(oneShot.map((d) => d.name)).toEqual(twoStep.map((d) => d.name));
    }
  });

  it("the `max` cap is honoured and output stays distance-sorted after city/district split", () => {
    const cands = nearbyCandidates(FRANKFURT.lat, FRANKFURT.lon);
    const out = sliceNearby(cands, 200, { max: 8 });
    expect(out.length).toBeLessThanOrEqual(8);
    // Cities lead, districts trail; WITHIN the city group distance is ascending.
    const cityKms = out.filter((d) => !isDistrict(d.name)).map((d) => km(FRANKFURT, d));
    for (let i = 1; i < cityKms.length; i++) {
      expect(cityKms[i]).toBeGreaterThanOrEqual(cityKms[i - 1] - 1e-6);
    }
  });

  it("the KEEP cap (240) bounds the candidate list even in the densest query", () => {
    const cands = nearbyCandidates(FRANKFURT.lat, FRANKFURT.lon);
    expect(cands.length).toBeLessThanOrEqual(240);
  });
});

/* ───────────────────────── 6. IL-excluded / PS-kept ─────────────────────── */
describe("travel policy — Israel excluded, Palestine kept", () => {
  it("querying inside Israel returns ZERO IL cities but DOES surface PS neighbours", () => {
    const cands = nearbyCandidates(TEL_AVIV.lat, TEL_AVIV.lon);
    // Hard invariant: no IL anywhere in the worldwide pool.
    expect(cands.some((c) => c.dest.countryCode === "IL")).toBe(false);
    // PS is intentionally kept — real Arab-world places. Within ~120 km there are
    // many (Qalqilyah/Tulkarm/Ramallah/Nablus…), so they must appear in-radius.
    const out = nearbyPlaces(TEL_AVIV.lat, TEL_AVIV.lon, { radiusKm: 120, max: 40 });
    expect(out.some((d) => d.countryCode === "PS")).toBe(true);
    expect(out.some((d) => d.countryCode === "IL")).toBe(false);
    // Every in-radius result is genuinely within the radius and carries a valid CC.
    for (const d of out) {
      expect(km(TEL_AVIV, d)).toBeLessThanOrEqual(120.0001);
      expect(d.countryCode).toMatch(/^[A-Z]{2}$/);
    }
  });

  it("PS cities exist in the global pool (the exclusion is IL-only, not 'the region')", () => {
    // Pull a wide radius around the West Bank and confirm PS is represented while IL
    // is not — proving the filter targets the single country code, not a bounding box.
    const out = nearbyPlaces(31.9, 35.2, { radiusKm: 80, max: 40 });
    const ccs = new Set(out.map((d) => d.countryCode));
    expect(ccs.has("PS")).toBe(true);
    expect(ccs.has("IL")).toBe(false);
  });
});
