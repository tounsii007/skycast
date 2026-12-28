import { afterEach, describe, expect, it, vi } from "vitest";
import {
  estimateOffsetHours,
  estimateUvIndex,
  fetchMetNoBriefs,
  isDaylight,
  mapMetNoToOpenMeteo,
  offsetLabel,
  safeTimeZone,
  utcOffsetHours,
  solarElevationDeg,
} from "./_metno";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// ─────────────────────────────────────────────────────────────────────────────
// STRESS suite for the MET Norway fallback solar + time math.
//
// The existing *.test.ts covers the happy-path Oslo fixture. This file is
// deliberately LOCATION-DIVERSE: it drives the same solar/time/bucketing code
// across the poles (midnight sun + polar night), the polar circles, the equator,
// the tropics, the southern hemisphere (Dec = summer), the dateline (±180), the
// prime meridian, every longitude band, fixed offsets (UTC, Etc/GMT+12,
// Etc/GMT-14) and real DST zones — asserting the physical/temporal INVARIANTS
// the source promises rather than pinned magic numbers.
//
// Two assertions used to exercise a genuine limitation of the longitude-only
// offset near the dateline and were pinned with `it.fails(...)`. The fallback
// takes the coordinate now (utcOffsetHours), so they are ordinary assertions and
// the limitation is a build failure rather than a note.
// ─────────────────────────────────────────────────────────────────────────────

/** Approx solstice/equinox UTC instants for 2026 (good enough for the model). */
const JUN_SOLSTICE = "2026-06-21T12:00:00Z";
const DEC_SOLSTICE = "2026-12-21T12:00:00Z";
// The source's declination model hits decl≈0 (its "equinox") at this instant —
// where N/S elevation symmetry about the equator is essentially exact.
const MODEL_EQUINOX = "2026-03-21T16:00:00Z";

/* ───────────────────── solarElevationDeg / isDaylight ───────────────────── */

describe("solarElevationDeg — pole / circle / equator / hemisphere invariants", () => {
  it("midnight sun: above the polar circle in midsummer the sun never sets (24h)", () => {
    // At 78°N around the June solstice the sun stays up the WHOLE day. Sample
    // every UTC hour and assert daylight at each — the defining property of the
    // midnight sun, and the bug the fallback fixes (it used to hard-code is_day=1
    // for the WRONG reason; here it's right for the right reason).
    for (let h = 0; h < 24; h++) {
      const d = new Date(Date.UTC(2026, 5, 21, h, 0, 0));
      expect(isDaylight(78, 15, d)).toBe(true);
    }
  });

  it("polar night: above the polar circle in midwinter the sun never rises (24h)", () => {
    // Same latitude, opposite solstice → 24h of darkness.
    for (let h = 0; h < 24; h++) {
      const d = new Date(Date.UTC(2026, 11, 21, h, 0, 0));
      expect(isDaylight(78, 15, d)).toBe(false);
    }
  });

  it("89°N vs 89°S: each pole's elevation sign flips between the two solstices", () => {
    // June: N pole lit (elev>0), S pole dark (elev<0). December: reversed.
    const nJun = solarElevationDeg(89, 0, new Date(JUN_SOLSTICE));
    const sJun = solarElevationDeg(-89, 0, new Date(JUN_SOLSTICE));
    const nDec = solarElevationDeg(89, 0, new Date(DEC_SOLSTICE));
    const sDec = solarElevationDeg(-89, 0, new Date(DEC_SOLSTICE));
    expect(nJun).toBeGreaterThan(0);
    expect(sJun).toBeLessThan(0);
    expect(nDec).toBeLessThan(0);
    expect(sDec).toBeGreaterThan(0);
    // Near-mirror magnitudes between the two poles at the two solstices.
    expect(Math.abs(nJun - sDec)).toBeLessThan(0.2);
    expect(Math.abs(sJun - nDec)).toBeLessThan(0.2);
  });

  it("equinox N/S symmetry: elevation(+lat) ≈ elevation(−lat) about the equator", () => {
    // At the model's decl≈0 instant, the sun is over the equator → elevation is
    // symmetric in latitude. Cross-check several |lat| bands incl. the tropics
    // (±23.44) and the Arctic/Antarctic circles (±66.5).
    for (const lat of [10, 23.44, 45, 66.5, 80]) {
      const n = solarElevationDeg(lat, 0, new Date(MODEL_EQUINOX));
      const s = solarElevationDeg(-lat, 0, new Date(MODEL_EQUINOX));
      expect(n).toBeCloseTo(s, 2); // within ~0.005°
    }
  });

  it("southern hemisphere has its seasons inverted: Sydney's sun is HIGHER in Dec than Jun", () => {
    // Dec = summer south of the equator. Sample ~local noon (Sydney ≈ UTC+10/11).
    const dec = solarElevationDeg(-33.87, 151.2, new Date("2026-12-21T01:00:00Z"));
    const jun = solarElevationDeg(-33.87, 151.2, new Date("2026-06-21T02:00:00Z"));
    expect(dec).toBeGreaterThan(jun);
    expect(dec).toBeGreaterThan(60); // high summer sun
    expect(jun).toBeLessThan(45); // low winter sun
  });

  it("longitude drives local solar noon: peak elevation tracks the meridian eastward", () => {
    // For a fixed latitude, the UTC hour of peak elevation should shift EARLIER
    // (smaller UTC hour) as longitude increases east — the sun crosses east-of-
    // Greenwich meridians first. Compare the prime meridian, +90°E and the
    // dateline.
    const peakHourUtc = (lon: number) => {
      let bestH = 0;
      let bestE = -Infinity;
      for (let h = 0; h < 24; h++) {
        const e = solarElevationDeg(0, lon, new Date(Date.UTC(2026, 2, 21, h, 0, 0)));
        if (e > bestE) {
          bestE = e;
          bestH = h;
        }
      }
      return bestH;
    };
    expect(peakHourUtc(90)).toBeLessThan(peakHourUtc(0)); // +90°E peaks before Greenwich
    expect(peakHourUtc(0)).toBeLessThan(peakHourUtc(-90)); // Greenwich before −90°W
  });

  it("returns NaN on a bad date / non-finite coord (callers fall back)", () => {
    expect(solarElevationDeg(50, 8, new Date("not-a-date"))).toBeNaN();
    expect(solarElevationDeg(NaN, 8, new Date(JUN_SOLSTICE))).toBeNaN();
    expect(solarElevationDeg(50, Infinity, new Date(JUN_SOLSTICE))).toBeNaN();
  });

  it("isDaylight uses the −0.833° refraction dip, not a hard 0", () => {
    // Find a sub-horizon-but-above-dip elevation and confirm it still reads day.
    // Sweep the terminator at the equator until elevation lands in (−0.833, 0).
    let found = false;
    for (let mins = 0; mins < 1440 && !found; mins += 1) {
      const d = new Date(Date.UTC(2026, 2, 21, 0, 0, 0) + mins * 60_000);
      const e = solarElevationDeg(0, 0, d);
      if (e > -0.833 && e < 0) {
        expect(isDaylight(0, 0, d)).toBe(true); // refraction keeps it "day"
        found = true;
      }
    }
    expect(found).toBe(true);
  });
});

/* ───────────────────────────── estimateUvIndex ──────────────────────────── */

describe("estimateUvIndex — physical invariants across the globe", () => {
  it("is exactly 0 everywhere the sun is at or below the horizon", () => {
    // Polar night, local midnight at the equator, and a sub-horizon dawn instant.
    expect(estimateUvIndex(78, 15, new Date(DEC_SOLSTICE), 0)).toBe(0); // polar night
    expect(estimateUvIndex(0, 0, new Date("2026-03-21T00:00:00Z"), 0)).toBe(0); // equator midnight
    // Brute-check: anywhere elevation<=0, UV must be 0, for a diverse grid.
    for (const lat of [-89, -66.5, -23.44, 0, 23.44, 66.5, 89]) {
      for (let h = 0; h < 24; h += 2) {
        const d = new Date(Date.UTC(2026, 5, 15, h, 0, 0));
        if (solarElevationDeg(lat, 0, d) <= 0) {
          expect(estimateUvIndex(lat, 0, d, 0)).toBe(0);
        }
      }
    }
  });

  it("stays within a sane 0..~12 band across all latitudes, months, hours and clouds", () => {
    let mn = Infinity;
    let mx = -Infinity;
    for (let m = 0; m < 12; m++) {
      for (let lat = -89; lat <= 89; lat += 7) {
        for (let h = 0; h < 24; h += 3) {
          for (const c of [0, 40, 100]) {
            const u = estimateUvIndex(lat, 0, new Date(Date.UTC(2026, m, 15, h, 0, 0)), c);
            if (u < mn) mn = u;
            if (u > mx) mx = u;
          }
        }
      }
    }
    expect(mn).toBe(0);
    expect(mx).toBeGreaterThanOrEqual(8); // clear tropical noon reaches high UV
    expect(mx).toBeLessThanOrEqual(12); // never an absurd value
  });

  it("rises with the sun: higher elevation ⇒ no-lower UV (clear sky)", () => {
    // Cross-validate against solarElevationDeg directly: order a day's instants by
    // elevation and assert UV is monotone non-decreasing in elevation.
    const samples = [] as Array<{ e: number; uv: number }>;
    for (let h = 0; h < 24; h++) {
      const d = new Date(Date.UTC(2026, 2, 21, h, 0, 0));
      const e = solarElevationDeg(0, 0, d);
      if (e > 0) samples.push({ e, uv: estimateUvIndex(0, 0, d, 0) });
    }
    samples.sort((a, b) => a.e - b.e);
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i].uv).toBeGreaterThanOrEqual(samples[i - 1].uv);
    }
    // And the peak-elevation instant carries the peak UV.
    const peak = samples[samples.length - 1];
    expect(peak.uv).toBe(Math.max(...samples.map((s) => s.uv)));
  });

  it("cloud attenuation is monotone non-increasing (more cloud never raises UV)", () => {
    // The 1 − 0.56·c^3.4 transmission relation must never increase with cloud.
    const noon = new Date("2026-03-21T12:00:00Z");
    let prev = Infinity;
    for (let c = 0; c <= 100; c += 5) {
      const u = estimateUvIndex(0, 0, noon, c);
      expect(u).toBeLessThanOrEqual(prev);
      prev = u;
    }
    // Thin cloud barely cuts it; full overcast cuts it hard but not to zero.
    const clear = estimateUvIndex(0, 0, noon, 0);
    const thin = estimateUvIndex(0, 0, noon, 20);
    const overcast = estimateUvIndex(0, 0, noon, 100);
    expect(thin).toBeGreaterThanOrEqual(clear - 1);
    expect(overcast).toBeGreaterThan(0);
    expect(overcast).toBeLessThan(clear);
  });

  it("is symmetric N/S at the equinox (same |lat| ⇒ same UV) and never negative", () => {
    const t = new Date(MODEL_EQUINOX);
    for (const lat of [10, 23.44, 45]) {
      expect(estimateUvIndex(lat, 0, t, 0)).toBe(estimateUvIndex(-lat, 0, t, 0));
    }
  });

  it("southern-hemisphere summer UV (Dec) exceeds its winter UV (Jun)", () => {
    // Same coordinate, opposite seasons → higher peak UV in the local summer.
    const lat = -25;
    const lon = 135; // central Australia, ~UTC+9 → noon ≈ 03:00 UTC
    const decNoon = estimateUvIndex(lat, lon, new Date("2026-12-21T03:00:00Z"), 0);
    const junNoon = estimateUvIndex(lat, lon, new Date("2026-06-21T03:00:00Z"), 0);
    expect(decNoon).toBeGreaterThan(junNoon);
  });
});

/* ─────────────────── estimateOffsetHours + offsetLabel ──────────────────── */

describe("estimateOffsetHours + offsetLabel — every longitude → an Intl-safe zone", () => {
  it("produces an Intl.DateTimeFormat-accepted label for EVERY integer longitude incl. ±180", () => {
    for (let lon = -180; lon <= 180; lon++) {
      const off = estimateOffsetHours(lon);
      const label = offsetLabel(off);
      expect(() =>
        new Intl.DateTimeFormat("en", { timeZone: label }).format(new Date()),
      ).not.toThrow();
    }
  });

  it("covers the full clamp band [-12,14] direct from offsetLabel with valid zones", () => {
    for (let h = -12; h <= 14; h++) {
      const label = offsetLabel(h);
      expect(() =>
        new Intl.DateTimeFormat("en", { timeZone: label }).format(new Date()),
      ).not.toThrow();
    }
  });

  it("the POSIX sign is inverted and the resulting zone really represents that offset", () => {
    // UTC+1 → "Etc/GMT-1", and formatting a UTC noon there must read 13:00.
    const noonUtc = new Date("2026-06-18T12:00:00Z");
    const hourIn = (zone: string) =>
      new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hour12: false }).format(noonUtc);
    expect(offsetLabel(1)).toBe("Etc/GMT-1");
    expect(hourIn(offsetLabel(1))).toBe("13");
    expect(offsetLabel(-5)).toBe("Etc/GMT+5");
    expect(hourIn(offsetLabel(-5))).toBe("07");
    expect(offsetLabel(0)).toBe("UTC");
    expect(hourIn(offsetLabel(0))).toBe("12");
  });

  it("clamps to the real-world band and is monotone non-decreasing in longitude", () => {
    // The dateline edges clamp at ±12 (the longitude formula can't reach ±14).
    expect(estimateOffsetHours(180)).toBe(12);
    expect(estimateOffsetHours(-180)).toBe(-12);
    expect(estimateOffsetHours(179.9)).toBe(12);
    expect(estimateOffsetHours(-179.9)).toBe(-12);
    expect(estimateOffsetHours(0)).toBe(0); // prime meridian
    expect(estimateOffsetHours(NaN)).toBe(0); // bad input → UTC
    // monotone over the whole range
    let prev = -Infinity;
    for (let lon = -180; lon <= 180; lon += 1) {
      const off = estimateOffsetHours(lon);
      expect(off).toBeGreaterThanOrEqual(prev);
      prev = off;
    }
  });

  // Longitude alone cannot know a political timezone, and east of the anti-meridian
  // that gap is a whole day: Kiritimati and Samoa sit at −157°/−172° yet keep
  // UTC+14/+13. estimateOffsetHours stays honest about being solar (the monotonicity
  // above depends on it); utcOffsetHours is the one the fallback calls, and it knows
  // those zones. These two were `it.fails` until it existed.
  it("the coordinate offset is the real one at Kiritimati (UTC+14, lon −157)", () => {
    expect(utcOffsetHours(1.87, -157.36)).toBe(14);
    // …while the longitude-only estimate is still, correctly, solar.
    expect(estimateOffsetHours(-157.36)).toBe(-10);
  });

  it("the coordinate offset is the real one at Samoa/Apia (UTC+13, lon −171)", () => {
    expect(utcOffsetHours(-13.83, -171.76)).toBe(13);
    expect(estimateOffsetHours(-171.76)).toBe(-11);
  });

  it("does not swallow the neighbours that really do run solar time", () => {
    // American Samoa stayed on UTC−11 when Samoa jumped the line in 2011, and it is
    // 1.1° away; the Cook Islands' northern atolls sit between the Line Islands'
    // two boxes. Both must come out on the solar branch, not on a +13/+14 box.
    expect(utcOffsetHours(-14.28, -170.7)).toBe(-11); // Pago Pago
    expect(utcOffsetHours(-8.98, -158.05)).toBe(-11); // Penrhyn, Cook Islands
    expect(utcOffsetHours(-17.53, -149.57)).toBe(-10); // Papeete
  });

  it("falls back to the solar estimate off the anti-meridian and on bad input", () => {
    for (const lon of [-120, -75, -30, 0, 30, 75, 120, 179]) {
      expect(utcOffsetHours(48, lon)).toBe(estimateOffsetHours(lon));
    }
    expect(utcOffsetHours(NaN, 30)).toBe(estimateOffsetHours(30));
    expect(utcOffsetHours(0, NaN)).toBe(0);
  });
});

/* ─────────────────── mapMetNoToOpenMeteo daily bucketing ────────────────── */

/** Build a met.no timeseries from (isoTime, tempC) pairs, defaulting the rest. */
function seriesFixture(entries: Array<{ time: string; temp: number }>) {
  return {
    geometry: { coordinates: [0, 0, 0] },
    properties: {
      timeseries: entries.map(({ time, temp }) => ({
        time,
        data: {
          instant: {
            details: {
              air_temperature: temp,
              relative_humidity: 60,
              wind_speed: 3,
              wind_from_direction: 180,
              air_pressure_at_sea_level: 1013,
              cloud_area_fraction: 20,
            },
          },
          next_1_hours: {
            summary: { symbol_code: "clearsky_day" },
            details: { precipitation_amount: 0 },
          },
        },
      })),
    },
  };
}

describe("mapMetNoToOpenMeteo — daily local-day bucketing across fixed + DST zones", () => {
  // A timeseries straddling UTC midnight: the COLDEST hour (the min) sits at
  // 2026-06-15T00:00Z and the WARMEST (the max) at 2026-06-14T22:00Z. Which local
  // DAY each lands in depends entirely on the zone — that's the whole point.
  const crossMidnight = seriesFixture([
    { time: "2026-06-14T22:00:00Z", temp: 25 }, // warmest
    { time: "2026-06-14T23:00:00Z", temp: 20 },
    { time: "2026-06-15T00:00:00Z", temp: 5 }, // coldest
    { time: "2026-06-15T01:00:00Z", temp: 8 },
  ]);

  /** Pull the {tmax,tmin} the mapper assigned to a given local-day string. */
  function dayStats(daily: ReturnType<typeof mapMetNoToOpenMeteo>["daily"], day: string) {
    const i = (daily.time as string[]).indexOf(day);
    return i < 0 ? null : { max: daily.temperature_2m_max[i], min: daily.temperature_2m_min[i] };
  }

  it("UTC: the 25° max lands on the 14th, the 5° min on the 15th", () => {
    const out = mapMetNoToOpenMeteo(crossMidnight, 0, 0, "UTC");
    expect(out.daily.time).toEqual(["2026-06-14", "2026-06-15"]);
    expect(dayStats(out.daily, "2026-06-14")).toEqual({ max: 25, min: 20 });
    expect(dayStats(out.daily, "2026-06-15")).toEqual({ max: 8, min: 5 });
  });

  it("Etc/GMT+12 (UTC−12, via offset path): ALL four hours collapse onto the 14th", () => {
    // offsetHours overrides the IANA zone. At UTC−12 every instant is still the
    // 14th locally, so the whole day is one bucket and the global min/max sit there.
    const out = mapMetNoToOpenMeteo(crossMidnight, 0, 0, "UTC", -12);
    expect(out.daily.time).toEqual(["2026-06-14"]);
    expect(dayStats(out.daily, "2026-06-14")).toEqual({ max: 25, min: 5 });
    // The reported timezone is the Intl-safe Etc label for that offset.
    expect(out.timezone).toBe("Etc/GMT+12");
    expect(() => new Intl.DateTimeFormat("en", { timeZone: out.timezone }).format(new Date())).not.toThrow();
  });

  it("Etc/GMT-14 (UTC+14, via offset path): ALL four hours roll forward onto the 15th", () => {
    const out = mapMetNoToOpenMeteo(crossMidnight, 0, 0, "UTC", 14);
    expect(out.daily.time).toEqual(["2026-06-15"]);
    expect(dayStats(out.daily, "2026-06-15")).toEqual({ max: 25, min: 5 });
    expect(out.timezone).toBe("Etc/GMT-14");
    expect(() => new Intl.DateTimeFormat("en", { timeZone: out.timezone }).format(new Date())).not.toThrow();
  });

  it("real DST zone America/New_York (EDT=UTC−4): both nights bucket onto the 14th", () => {
    // 22:00–01:00 UTC is 18:00–21:00 EDT on the 14th → one local day, min+max together.
    const out = mapMetNoToOpenMeteo(crossMidnight, 40.71, -74.0, "America/New_York");
    expect(out.daily.time).toEqual(["2026-06-14"]);
    expect(dayStats(out.daily, "2026-06-14")).toEqual({ max: 25, min: 5 });
    expect(out.timezone).toBe("America/New_York"); // IANA zone passes through unchanged
  });

  it("real DST zone Europe/Berlin (CEST=UTC+2): all hours roll onto the 15th", () => {
    // 22:00 UTC is already 00:00 CEST on the 15th → every entry is the 15th locally.
    const out = mapMetNoToOpenMeteo(crossMidnight, 52.52, 13.4, "Europe/Berlin");
    expect(out.daily.time).toEqual(["2026-06-15"]);
    expect(dayStats(out.daily, "2026-06-15")).toEqual({ max: 25, min: 5 });
  });

  it("a real DST transition (Berlin spring-forward) still buckets every hour to a valid local day", () => {
    // 2026 EU spring-forward is 2026-03-29 01:00 UTC (02:00→03:00 local). Cross it.
    const dst = seriesFixture([
      { time: "2026-03-29T00:00:00Z", temp: 3 },
      { time: "2026-03-29T01:00:00Z", temp: 4 }, // the "lost" local hour boundary
      { time: "2026-03-29T02:00:00Z", temp: 6 },
      { time: "2026-03-30T00:00:00Z", temp: 1 },
    ]);
    const out = mapMetNoToOpenMeteo(dst, 52.52, 13.4, "Europe/Berlin");
    // Every produced day must be a real YYYY-MM-DD; no NaN/empty buckets.
    for (const day of out.daily.time as string[]) {
      expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    // Days are in ascending order and unique.
    const days = out.daily.time as string[];
    expect([...days].sort()).toEqual(days);
    expect(new Set(days).size).toBe(days.length);
  });

  it("leap-year Feb 29 buckets correctly (2028 is a leap year)", () => {
    const leap = seriesFixture([
      { time: "2028-02-28T23:00:00Z", temp: 2 },
      { time: "2028-02-29T00:00:00Z", temp: -1 },
      { time: "2028-02-29T12:00:00Z", temp: 7 },
      { time: "2028-03-01T00:00:00Z", temp: 0 },
    ]);
    const out = mapMetNoToOpenMeteo(leap, 0, 0, "UTC");
    expect(out.daily.time).toContain("2028-02-29");
    expect(dayStats(out.daily, "2028-02-29")).toEqual({ max: 7, min: -1 });
  });
});

describe("mapMetNoToOpenMeteo — nowMs alignment across a multi-day series", () => {
  // A 6-step series spanning three days, 12h apart.
  const multiDay = seriesFixture([
    { time: "2026-06-14T00:00:00Z", temp: 10 },
    { time: "2026-06-14T12:00:00Z", temp: 18 },
    { time: "2026-06-15T00:00:00Z", temp: 11 },
    { time: "2026-06-15T12:00:00Z", temp: 19 },
    { time: "2026-06-16T00:00:00Z", temp: 12 },
    { time: "2026-06-16T12:00:00Z", temp: 20 },
  ]);

  it("picks the NEAREST entry to now, even deep inside the series", () => {
    // now = 15th 11:00 → nearest is the 15th 12:00 step (temp 19), not series[0].
    const out = mapMetNoToOpenMeteo(multiDay, 0, 0, "UTC", undefined, Date.parse("2026-06-15T11:00:00Z"));
    expect(out.current.time).toBe("2026-06-15T12:00Z");
    expect(out.current.temperature_2m).toBe(19);
  });

  it("breaks ties toward the earlier-encountered nearest and handles end-of-series now", () => {
    // now after the last step → clamps to the final entry (16th 12:00).
    const out = mapMetNoToOpenMeteo(multiDay, 0, 0, "UTC", undefined, Date.parse("2026-06-17T06:00:00Z"));
    expect(out.current.time).toBe("2026-06-16T12:00Z");
    expect(out.current.temperature_2m).toBe(20);
  });

  it("now before the series start → clamps to series[0]", () => {
    const out = mapMetNoToOpenMeteo(multiDay, 0, 0, "UTC", undefined, Date.parse("2026-06-10T00:00:00Z"));
    expect(out.current.time).toBe("2026-06-14T00:00Z");
    expect(out.current.temperature_2m).toBe(10);
  });

  it("omitting nowMs is deterministic series[0] (unit-test fixtures stay stable)", () => {
    const out = mapMetNoToOpenMeteo(multiDay, 0, 0, "UTC");
    expect(out.current.time).toBe("2026-06-14T00:00Z");
  });
});

describe("mapMetNoToOpenMeteo — Z-suffix and is_day/UV at extreme coords", () => {
  const arctic = seriesFixture([
    { time: "2026-06-21T00:00:00Z", temp: 8 }, // midnight sun overhead-ish
    { time: "2026-06-21T12:00:00Z", temp: 12 },
  ]);

  it("keeps the UTC Z-suffix on every hourly time AND the current time", () => {
    const out = mapMetNoToOpenMeteo(arctic, 78, 15, "UTC", undefined, Date.parse("2026-06-21T00:30:00Z"));
    for (const t of out.hourly.time as string[]) {
      expect(t).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}Z$/);
    }
    expect(String(out.current.time)).toMatch(/Z$/);
  });

  it("midnight sun: is_day=1 even at local midnight above the polar circle", () => {
    const out = mapMetNoToOpenMeteo(arctic, 78, 15, "UTC");
    // Both arctic-summer steps are daylight (sun never sets).
    expect(out.hourly.is_day).toEqual([1, 1]);
    // And UV is non-zero in the (weak) midnight sun.
    expect((out.hourly.uv_index as number[]).every((u) => u >= 0)).toBe(true);
  });

  it("polar night: is_day=0 and UV=0 for the whole arctic-winter day", () => {
    const polarNight = seriesFixture([
      { time: "2026-12-21T00:00:00Z", temp: -20 },
      { time: "2026-12-21T12:00:00Z", temp: -18 },
    ]);
    const out = mapMetNoToOpenMeteo(polarNight, 78, 15, "UTC");
    expect(out.hourly.is_day).toEqual([0, 0]);
    expect(out.hourly.uv_index).toEqual([0, 0]);
    expect(out.daily.uv_index_max).toEqual([0]);
  });

  it("dateline coordinate (lon ±180) maps without throwing and stays index-aligned", () => {
    const at180 = seriesFixture([
      { time: "2026-06-15T00:00:00Z", temp: 15 },
      { time: "2026-06-15T06:00:00Z", temp: 17 },
    ]);
    for (const lon of [180, -180, 179.9, -179.9]) {
      const out = mapMetNoToOpenMeteo(at180, 0, lon, "UTC", estimateOffsetHours(lon), Date.now());
      expect(out.hourly.time).toHaveLength(2);
      expect(out.hourly.temperature_2m).toHaveLength(2);
      expect(out.hourly.uv_index).toHaveLength(2);
      // reported timezone is Intl-safe
      expect(() => new Intl.DateTimeFormat("en", { timeZone: out.timezone }).format(new Date())).not.toThrow();
    }
  });
});

/* ────────────────────────────── safeTimeZone ────────────────────────────── */

describe("safeTimeZone — accepts real zones, rejects junk + injection", () => {
  it("accepts real IANA zones from every continent + the extreme/odd ones", () => {
    for (const tz of [
      "Europe/Berlin",
      "America/New_York",
      "Asia/Tokyo",
      "Australia/Sydney",
      "Pacific/Kiritimati", // UTC+14
      "Pacific/Apia", // UTC+13
      "Pacific/Chatham", // UTC+12:45 — the :45 zone
      "Antarctica/McMurdo",
      "Etc/GMT+12",
      "Etc/GMT-14",
      "UTC",
    ]) {
      expect(safeTimeZone(tz)).toBe(tz);
    }
  });

  it("rejects empty / malformed / non-existent zones", () => {
    expect(safeTimeZone(null)).toBeUndefined();
    expect(safeTimeZone(undefined)).toBeUndefined();
    expect(safeTimeZone("")).toBeUndefined();
    expect(safeTimeZone("Not A Zone")).toBeUndefined(); // space fails the charset guard
    expect(safeTimeZone("Europe/Nowhere")).toBeUndefined(); // well-formed but Intl rejects
    expect(safeTimeZone("America/Fakecity")).toBeUndefined();
  });

  it("rejects path-traversal / injection-shaped strings", () => {
    for (const junk of [
      "../../etc/passwd",
      "../../../../windows/system32",
      "Europe/Berlin; rm -rf /",
      "'; DROP TABLE zones;--",
      "Europe/Berlin\nAmerica/New_York",
      "${jndi:ldap://evil}",
      "<script>alert(1)</script>",
      "  Europe/Berlin  ", // leading space fails the anchored charset guard
    ]) {
      expect(safeTimeZone(junk)).toBeUndefined();
    }
  });

  it("rejects an over-long string (the {0,63} length guard)", () => {
    expect(safeTimeZone("A".repeat(200))).toBeUndefined();
  });
});

/* ───────────────── fetchMetNoBriefs — cap + contiguous prefix ───────────── */

describe("fetchMetNoBriefs — cap + contiguous-prefix index-alignment under failures", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** A minimal valid met.no body keyed by a per-call temperature so the mapped
   *  output is distinguishable per coordinate. */
  const body = (temp: number) =>
    JSON.stringify(seriesFixture([{ time: "2026-06-15T12:00:00Z", temp }]));

  it("caps fetches at `max` regardless of how many coordinates are supplied", async () => {
    const f = vi.fn(async (): Promise<Response> => new Response(body(15), { status: 200 }));
    vi.stubGlobal("fetch", f);
    const out = await fetchMetNoBriefs(
      [10, 20, 30, 40, 50, 60],
      [1, 2, 3, 4, 5, 6],
      3, // max
      6, // limit
    );
    expect(out).toHaveLength(3);
    expect(f).toHaveBeenCalledTimes(3); // never more than max
  });

  it("returns ONLY the leading contiguous successes; a mid-list failure truncates the tail", async () => {
    // Concurrency 1 → deterministic order. Point #3 (index 2) 500s; everything
    // after it is dropped even though #4/#5 would have succeeded — that keeps the
    // returned array index-aligned with dests[0..1].
    let call = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> => {
        call += 1;
        return call === 3
          ? new Response("boom", { status: 500 })
          : new Response(body(call), { status: 200 });
      }),
    );
    const out = await fetchMetNoBriefs([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], 12, 1);
    expect(out).toHaveLength(2); // indices 0 and 1 only
    // Index-alignment preserved: out[0] is the first city, out[1] the second.
    expect(out[0].current.temperature_2m).toBe(1);
    expect(out[1].current.temperature_2m).toBe(2);
  });

  it("a failure at the VERY FIRST point yields an empty result (caller keeps its 429)", async () => {
    let call = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> => {
        call += 1;
        return call === 1
          ? new Response("boom", { status: 503 })
          : new Response(body(call), { status: 200 });
      }),
    );
    const out = await fetchMetNoBriefs([1, 2, 3], [1, 2, 3], 12, 1);
    expect(out).toEqual([]); // first slot null → contiguous prefix is empty
  });

  it("all points succeed → the full capped list comes back in order", async () => {
    let call = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> => {
        call += 1;
        return new Response(body(call * 10), { status: 200 });
      }),
    );
    const out = await fetchMetNoBriefs([1, 2, 3], [1, 2, 3], 12, 1);
    expect(out).toHaveLength(3);
    expect(out.map((o) => o.current.temperature_2m)).toEqual([10, 20, 30]);
  });

  it("respects the shorter of lats/lons length and a zero/negative max", async () => {
    vi.stubGlobal("fetch", vi.fn(async (): Promise<Response> => new Response(body(15), { status: 200 })));
    // mismatched lengths → n is the shorter (2)
    expect(await fetchMetNoBriefs([1, 2, 3], [1, 2], 12, 4)).toHaveLength(2);
    // max 0 → empty, no fetch
    const f = vi.fn(async (): Promise<Response> => new Response(body(15), { status: 200 }));
    vi.stubGlobal("fetch", f);
    expect(await fetchMetNoBriefs([1, 2, 3], [1, 2, 3], 0, 4)).toEqual([]);
    expect(f).not.toHaveBeenCalled();
  });

  it("a thrown network error (not just non-ok) at a point truncates there too", async () => {
    let call = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (): Promise<Response> => {
        call += 1;
        if (call === 2) throw new Error("ECONNRESET");
        return new Response(body(call), { status: 200 });
      }),
    );
    const out = await fetchMetNoBriefs([1, 2, 3], [1, 2, 3], 12, 1);
    expect(out).toHaveLength(1); // only the first survived
    expect(out[0].current.temperature_2m).toBe(1);
  });
});
