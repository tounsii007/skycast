import { describe, expect, it } from "vitest";
import {
  estimateOffsetHours,
  mapMetNoToOpenMeteo,
  offsetLabel,
  safeTimeZone,
} from "./_metno";

// ─────────────────────────────────────────────────────────────────────────────
// STRESS — MET Norway fallback: longitude-offset day bucketing vs. the REAL IANA
// zone, end-to-end through mapMetNoToOpenMeteo.
//
// The route's no-IANA-tz fallback (fetchMetNoForecast → estimateOffsetHours(lon))
// derives the daily-min/max day boundary purely from solar longitude
// (Math.round(lon/15)). The source DOC for estimateOffsetHours claims this
// "keeps each day's tmin/tmax on the correct local-day boundary (a point near the
// dateline could otherwise be a full calendar day off)."
//
// This file CROSS-VALIDATES the two code paths the mapper supports:
//   (A) offsetHours = estimateOffsetHours(lon)   — the no-tz fallback
//   (B) timezone   = the location's real IANA zone — what safeTimeZone threads
// For most of the world they agree. For the REAL UTC+13/+14 zones that sit east
// of the dateline (Kiritimati, Samoa/Apia, Tokelau) longitude is ~−157..−172,
// so the solar offset is ≈−10/−11 — a ~24h error that buckets met.no's UTC
// instants onto the WRONG calendar day. Those mismatches are pinned with
// `it.fails(...)` so CI stays green while the weakness stays on the record.
//
// Tests-only: NO source is modified. Locations span the dateline, both poles,
// the equator, the tropics, DST zones, fixed-offset zones, and a leap day.
// ─────────────────────────────────────────────────────────────────────────────

/** Build a met.no compact timeseries from (isoTime, tempC) pairs. */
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
              relative_humidity: 55,
              wind_speed: 4,
              wind_from_direction: 200,
              air_pressure_at_sea_level: 1012,
              cloud_area_fraction: 30,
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

type Daily = ReturnType<typeof mapMetNoToOpenMeteo>["daily"];

/** Which local-day string a given met.no UTC instant lands in, under the
 *  longitude-offset fallback (A) — read straight off the mapper output. */
function offsetPathDay(iso: string, lon: number): string {
  const out = mapMetNoToOpenMeteo(
    seriesFixture([{ time: iso, temp: 10 }]),
    0,
    lon,
    "UTC",
    estimateOffsetHours(lon),
  );
  return (out.daily.time as string[])[0];
}

/** Which local-day string the SAME instant lands in under the real IANA zone (B). */
function ianaPathDay(iso: string, tz: string): string {
  const out = mapMetNoToOpenMeteo(seriesFixture([{ time: iso, temp: 10 }]), 0, 0, tz);
  return (out.daily.time as string[])[0];
}

/** {max,min} the mapper assigned to a given local-day bucket, or null. */
function dayStats(daily: Daily, day: string) {
  const i = (daily.time as string[]).indexOf(day);
  return i < 0 ? null : { max: daily.temperature_2m_max[i], min: daily.temperature_2m_min[i] };
}

/* ───────────── the trigger inputs: Kiritimati & Apia, traced by hand ───────── */

describe("dateline fallback — the cited Kiritimati / Apia inputs", () => {
  // Kiritimati: lon −157.36, real Pacific/Kiritimati = UTC+14.
  // estimateOffsetHours(-157.36) = round(-10.49) = -10. So 2026-06-15T01:00Z,
  // which is 15:00 on the 15th LOCALLY, buckets to the 14th via the fallback.
  it("documents the exact offset the fallback derives (solar, NOT political)", () => {
    expect(estimateOffsetHours(-157.36)).toBe(-10); // Kiritimati
    expect(estimateOffsetHours(-171.76)).toBe(-11); // Apia
    // The reported timezone is the matching Intl-safe Etc label (sign inverted).
    expect(offsetLabel(estimateOffsetHours(-157.36))).toBe("Etc/GMT+10");
    expect(offsetLabel(estimateOffsetHours(-171.76))).toBe("Etc/GMT+11");
  });

  it("the real zones ARE valid and would thread through safeTimeZone (path B avoids the bug)", () => {
    // The fix the source itself documents: thread place.timezone so the fallback
    // never has to guess from longitude.
    expect(safeTimeZone("Pacific/Kiritimati")).toBe("Pacific/Kiritimati");
    expect(safeTimeZone("Pacific/Apia")).toBe("Pacific/Apia");
  });

  // WEAKNESS: the cited instant buckets onto the WRONG calendar day on the
  // longitude-offset fallback path. 2026-06-15T01:00Z is the 15th in real
  // UTC+14 Kiritimati but the fallback files it under the 14th.
  it.fails("WEAKNESS: Kiritimati 2026-06-15T01:00Z buckets to the WRONG day via the lon fallback", () => {
    expect(offsetPathDay("2026-06-15T01:00:00Z", -157.36)).toBe(
      ianaPathDay("2026-06-15T01:00:00Z", "Pacific/Kiritimati"),
    );
  });

  it.fails("WEAKNESS: Apia 2026-06-15T01:00Z buckets to the WRONG day via the lon fallback", () => {
    expect(offsetPathDay("2026-06-15T01:00:00Z", -171.76)).toBe(
      ianaPathDay("2026-06-15T01:00:00Z", "Pacific/Apia"),
    );
  });

  // Pin the actual (wrong) behaviour so a future fix makes THIS test fail loudly
  // — i.e. this passes today precisely because the fallback is off by a day.
  it("pins the current (incorrect) fallback bucketing: lands on the 14th, real zone says the 15th", () => {
    expect(offsetPathDay("2026-06-15T01:00:00Z", -157.36)).toBe("2026-06-14");
    expect(ianaPathDay("2026-06-15T01:00:00Z", "Pacific/Kiritimati")).toBe("2026-06-15");
  });
});

/* ─────────── magnitude of the error: ~24h for the real UTC+13/+14 zones ─────── */

describe("dateline fallback — error magnitude vs the real political offset", () => {
  // (lon, real legal offset hours) for the extreme east-of-dateline zones.
  const cases: Array<{ name: string; lon: number; realOffset: number }> = [
    { name: "Pacific/Kiritimati", lon: -157.36, realOffset: 14 },
    { name: "Pacific/Apia (Samoa)", lon: -171.76, realOffset: 13 },
    { name: "Pacific/Fakaofo (Tokelau)", lon: -171.21, realOffset: 13 },
    { name: "Pacific/Tongatapu", lon: -175.2, realOffset: 13 },
  ];

  it("the solar offset is ~24h short of the real legal offset at every such zone", () => {
    for (const { lon, realOffset } of cases) {
      const solar = estimateOffsetHours(lon);
      // These all sit deep in the western-longitude solar band (≈ −10..−12)…
      expect(solar).toBeLessThanOrEqual(-10);
      // …while their real offset is +13/+14 → the gap is essentially a full day.
      expect(realOffset - solar).toBeGreaterThanOrEqual(23);
      expect(realOffset - solar).toBeLessThanOrEqual(26);
    }
  });

  // WEAKNESS aggregate: across a window of met.no-style hourly instants, the
  // fallback's bucketed day differs from the real-zone bucketed day for EVERY
  // hour at these locations — never a single agreement.
  it.fails("WEAKNESS: not one hour agrees between fallback and real zone at Kiritimati", () => {
    let anyAgree = false;
    for (let h = 0; h < 24; h++) {
      const iso = `2026-06-15T${String(h).padStart(2, "0")}:00:00Z`;
      if (offsetPathDay(iso, -157.36) === ianaPathDay(iso, "Pacific/Kiritimati")) {
        anyAgree = true;
      }
    }
    expect(anyAgree).toBe(true); // it never agrees → this assertion fails (documented)
  });
});

/* ─────── cross-path agreement WHERE it should hold (the non-dateline world) ──── */

describe("offset-path vs IANA-path AGREE for zones whose legal offset ≈ their solar offset", () => {
  // These zones run close to their solar longitude (no dateline trickery, and we
  // pick instants away from any DST seam), so (A) and (B) must bucket identically.
  const agreeing: Array<{ tz: string; lon: number; iso: string }> = [
    { tz: "UTC", lon: 0, iso: "2026-06-15T12:00:00Z" }, // prime meridian
    { tz: "Etc/GMT-9", lon: 135, iso: "2026-06-15T03:00:00Z" }, // Japan-ish, UTC+9
    { tz: "Etc/GMT+5", lon: -75, iso: "2026-06-15T17:00:00Z" }, // US east solar, UTC−5
    { tz: "Etc/GMT-2", lon: 30, iso: "2026-06-15T22:00:00Z" }, // EET-ish, UTC+2
    { tz: "Etc/GMT+10", lon: -150, iso: "2026-06-15T22:00:00Z" }, // Hawaii solar, UTC−10
  ];

  it("buckets the same local day on both paths for solar-aligned fixed offsets", () => {
    for (const { tz, lon, iso } of agreeing) {
      const off = estimateOffsetHours(lon);
      // sanity: the chosen IANA Etc label matches the longitude-derived offset
      expect(offsetLabel(off)).toBe(tz === "UTC" ? "UTC" : tz);
      expect(offsetPathDay(iso, lon)).toBe(ianaPathDay(iso, tz));
    }
  });

  it("agreement holds across a full day's worth of hourly instants at +90°E and −90°W", () => {
    for (const lon of [90, -90]) {
      const tz = offsetLabel(estimateOffsetHours(lon));
      for (let h = 0; h < 24; h++) {
        const iso = `2026-06-15T${String(h).padStart(2, "0")}:00:00Z`;
        expect(offsetPathDay(iso, lon)).toBe(ianaPathDay(iso, tz));
      }
    }
  });
});

/* ──────────── full-mapper consequence: min/max land on the wrong day ────────── */

describe("daily min/max land on the wrong calendar day under the dateline fallback", () => {
  // A met.no day at Kiritimati: coldest pre-dawn (local), warmest local afternoon.
  // In UTC these instants are on 2026-06-15 (01:00Z…05:00Z) → LOCAL 15th 15:00–19:00.
  const kiriDay = seriesFixture([
    { time: "2026-06-14T19:00:00Z", temp: 22 }, // local 15th 09:00 — mild morning
    { time: "2026-06-14T23:00:00Z", temp: 19 }, // local 15th 13:00
    { time: "2026-06-15T03:00:00Z", temp: 28 }, // local 15th 17:00 — warmest
    { time: "2026-06-15T07:00:00Z", temp: 16 }, // local 15th 21:00 — coolest evening
  ]);

  it("under the REAL zone, all four hours are the local 15th: one bucket, max 28 / min 16", () => {
    const out = mapMetNoToOpenMeteo(kiriDay, 1.87, -157.36, "Pacific/Kiritimati");
    expect(out.daily.time).toEqual(["2026-06-15"]);
    expect(dayStats(out.daily, "2026-06-15")).toEqual({ max: 28, min: 16 });
  });

  // WEAKNESS: the longitude fallback (offset −10) splits that single local day
  // across the 14th and 15th, so neither the true daily max NOR min is reported
  // against the correct calendar day.
  it.fails("WEAKNESS: the fallback fractures one local day and mis-dates the daily max/min", () => {
    const out = mapMetNoToOpenMeteo(
      kiriDay,
      1.87,
      -157.36,
      "UTC",
      estimateOffsetHours(-157.36),
    );
    // What the REAL zone produces (the correct answer):
    expect(out.daily.time).toEqual(["2026-06-15"]);
    expect(dayStats(out.daily, "2026-06-15")).toEqual({ max: 28, min: 16 });
  });

  it("pins the fallback's actual (wrong) split so a future fix trips this test", () => {
    const out = mapMetNoToOpenMeteo(
      kiriDay,
      1.87,
      -157.36,
      "UTC",
      estimateOffsetHours(-157.36),
    );
    // offset −10: 19:00Z→09:00 "14th", 23:00Z→13:00 "14th",
    //             03:00Z→17:00 "14th", 07:00Z→21:00 "14th"  (all shifted back a day)
    // i.e. the whole local-15th day is filed under the 14th here.
    expect(out.daily.time).toEqual(["2026-06-14"]);
    // The true max(28)/min(16) survive — but stamped on the WRONG day (14th).
    expect(dayStats(out.daily, "2026-06-14")).toEqual({ max: 28, min: 16 });
    // And there is NO bucket for the day the user actually means (the 15th).
    expect((out.daily.time as string[]).includes("2026-06-15")).toBe(false);
  });
});

/* ───────── sanity: diverse non-pathological locations still behave well ─────── */

describe("non-dateline diversity — fallback bucketing stays sane", () => {
  const fourHours = seriesFixture([
    { time: "2026-06-14T22:00:00Z", temp: 25 }, // warmest
    { time: "2026-06-14T23:00:00Z", temp: 20 },
    { time: "2026-06-15T00:00:00Z", temp: 5 }, // coldest
    { time: "2026-06-15T01:00:00Z", temp: 8 },
  ]);

  it("equator / prime-meridian fallback equals the UTC reading exactly", () => {
    const out = mapMetNoToOpenMeteo(fourHours, 0, 0, "UTC", estimateOffsetHours(0));
    expect(out.timezone).toBe("UTC");
    expect(out.daily.time).toEqual(["2026-06-14", "2026-06-15"]);
    expect(dayStats(out.daily, "2026-06-14")).toEqual({ max: 25, min: 20 });
    expect(dayStats(out.daily, "2026-06-15")).toEqual({ max: 8, min: 5 });
  });

  it("a leap-day series (2028-02-29) buckets correctly through the fallback at +90°E", () => {
    const leap = seriesFixture([
      { time: "2028-02-28T18:00:00Z", temp: 2 }, // +6h → 2028-02-29 00:00
      { time: "2028-02-29T06:00:00Z", temp: 9 }, // +6h → 2028-02-29 12:00
      { time: "2028-02-29T20:00:00Z", temp: -3 }, // +6h → 2028-03-01 02:00
    ]);
    const out = mapMetNoToOpenMeteo(leap, 0, 90, "UTC", estimateOffsetHours(90)); // +6h
    expect(out.daily.time).toContain("2028-02-29");
    expect(dayStats(out.daily, "2028-02-29")).toEqual({ max: 9, min: 2 });
  });

  it("every produced fallback day is a real YYYY-MM-DD across a wide longitude sweep", () => {
    const series = seriesFixture([
      { time: "2026-06-14T22:00:00Z", temp: 10 },
      { time: "2026-06-15T00:00:00Z", temp: 11 },
      { time: "2026-06-15T12:00:00Z", temp: 12 },
    ]);
    for (let lon = -180; lon <= 180; lon += 15) {
      const out = mapMetNoToOpenMeteo(series, 0, lon, "UTC", estimateOffsetHours(lon));
      for (const day of out.daily.time as string[]) {
        expect(day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      // days strictly ascending + unique
      const days = out.daily.time as string[];
      expect([...days].sort()).toEqual(days);
      expect(new Set(days).size).toBe(days.length);
      // reported timezone is always Intl-safe
      expect(() =>
        new Intl.DateTimeFormat("en", { timeZone: out.timezone }).format(new Date()),
      ).not.toThrow();
    }
  });
});
