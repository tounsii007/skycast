import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getForecast } from "@/lib/open-meteo";
import type { Forecast } from "@/lib/types";

/**
 * ADVERSARIAL STRESS SUITE — getForecast / nearestHourIndex `target` guard.
 *
 * FOCUS: the (now-FIXED) behavior that getForecast (src/lib/open-meteo.ts)
 * degrades gracefully to the hour-0 fallback when the upstream `current` object
 * exists (so assertForecastShape — which only asserts `typeof current === "object"`
 * + `Array.isArray(hourly.time)` — passes) but OMITS the `time` key, WHILE
 * `hourly.time` is a NON-EMPTY array.
 *
 * Mechanism (verified by reading source):
 *   open-meteo.ts:200  nearestHourIndex(d.hourly.time, c.time)  // c.time === undefined
 *   open-meteo.ts:605  function nearestHourIndex(times, target) {
 *   open-meteo.ts:606    if (!times?.length || !target) return 0; // guards times AND target
 *   open-meteo.ts:607    const t = target.slice(0, 13);          // never reached when target falsy
 * The added `|| !target` clause catches the missing (undefined) time BEFORE it is
 * dereferenced, returning hour-0 instead of throwing an opaque TypeError. The
 * `String(c.time)` coercion at open-meteo.ts:205 still builds current.time after.
 *
 * The function is designed to degrade gracefully for a partial/ragged upstream: it
 * has an explicit hour-0 fallback (`idx >= 0 ? idx : 0`), and `String(c.time)`
 * tolerates a missing time when building the result. The fixed guard now makes the
 * missing-KEY path behave consistently with the empty-string and unmatched cases —
 * confirmed below by cross-validating the missing-key case (degrades) against the
 * empty-string case (degrades) and the matched/unmatched cases (degrade).
 *
 * All assertions hold against current (fixed) code, so every case uses plain `it`.
 *
 * Location diversity is threaded through every case: poles (±89), Arctic /
 * Antarctic circles (±66.5), equator (0), tropics (±23.44/Asia-Dhaka), the
 * dateline (±180 / ±179.9), prime meridian, DST zones (Europe/Berlin,
 * America/New_York summer↔winter), fixed offsets (UTC, Etc/GMT+12, Etc/GMT-14),
 * the Pacific/Chatham :45 oddball and Pacific/Kiritimati UTC+14, with seasons
 * inverted across hemispheres and solstice / equinox / leap-day timestamps.
 */

/* --------------------------- fetch stub helpers --------------------------- */

const jsonRes = (body: unknown): Response =>
  ({
    ok: true,
    status: 200,
    headers: new Headers(),
    json: async () => body,
  } as unknown as Response);

/** Stub global.fetch to always resolve `body` with 200; no network. */
function stubOnce(body: unknown) {
  const calls: string[] = [];
  const fn = vi.fn(async (input: string | URL | Request) => {
    calls.push(String(input));
    return jsonRes(body);
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

/** No NaN / Infinity / undefined may leak into the typed result. */
function assertForecastFinite(fc: Forecast): void {
  const walk = (v: unknown, path: string): void => {
    if (v === null) return;
    if (typeof v === "number") {
      expect(Number.isFinite(v), `${path} non-finite (${v})`).toBe(true);
      return;
    }
    if (typeof v === "string" || typeof v === "boolean") return;
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
    if (typeof v === "object") {
      for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
        expect(x, `${path}.${k} undefined`).not.toBeUndefined();
        walk(x, `${path}.${k}`);
      }
    }
  };
  walk(fc.current, "current");
  fc.hourly.forEach((h, i) => walk(h, `hourly[${i}]`));
  fc.daily.forEach((d, i) => walk(d, `daily[${i}]`));
}

/* ----------------------------- coordinates -------------------------------- */

// Extreme + tricky coordinates/zones, seasons deliberately inverted N↔S.
const PLACES = [
  { name: "North Pole / UTC / solstice", lat: 89, lon: 0, tz: "UTC", date: "2026-06-21" },
  { name: "South Pole / UTC / Dec solstice", lat: -89, lon: 0, tz: "UTC", date: "2026-12-21" },
  { name: "Arctic Circle / Helsinki", lat: 66.5, lon: 25, tz: "Europe/Helsinki", date: "2026-06-21" },
  { name: "Antarctic Circle / fixed +12", lat: -66.5, lon: 170, tz: "Etc/GMT-12", date: "2026-12-21" },
  { name: "Tropic / Asia-Dhaka (report's coord)", lat: 23.44, lon: 90, tz: "Asia/Dhaka", date: "2026-06-21" },
  { name: "Equator / dateline-east UTC+14", lat: 0, lon: 180, tz: "Pacific/Kiritimati", date: "2026-03-20" },
  { name: "Dateline-west / fixed -12", lat: -1, lon: -179.9, tz: "Etc/GMT+12", date: "2026-09-23" },
  { name: "Chatham :45 oddball (S. hemi)", lat: -44, lon: -176.5, tz: "Pacific/Chatham", date: "2026-12-21" },
  { name: "Berlin DST summer", lat: 52.52, lon: 13.41, tz: "Europe/Berlin", date: "2026-07-15" },
  { name: "New York DST winter", lat: 40.71, lon: -74, tz: "America/New_York", date: "2026-01-15" },
  { name: "Equinox prime meridian", lat: 0, lon: 0, tz: "UTC", date: "2026-09-23" },
  { name: "Leap day (Feb 29) tropics S", lat: -23.44, lon: -46, tz: "America/Sao_Paulo", date: "2024-02-29" },
];

/** A complete, valid upstream body — with the `current` builder pluggable so a
 *  test can drop or alter the `time` key while keeping everything else healthy. */
const bodyFor = (
  p: (typeof PLACES)[number],
  current: Record<string, number | string>,
) => ({
  latitude: p.lat,
  longitude: p.lon,
  timezone: p.tz,
  current,
  hourly: {
    time: [`${p.date}T00:00`, `${p.date}T01:00`, `${p.date}T02:00`],
    temperature_2m: [10, 11, 12],
    uv_index: [4, 5, 6],
    visibility: [9000, 9500, 10000],
  },
  daily: {
    time: [p.date],
    temperature_2m_max: [p.lat < 0 ? 33 : 20],
    temperature_2m_min: [p.lat < 0 ? 27 : 8],
  },
});

/* ------------------------------- the suite -------------------------------- */

describe("getForecast — nearestHourIndex unguarded `target` (missing current.time)", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /**
   * FIXED — `current` present, `current.time` MISSING, `hourly.time` non-empty →
   * getForecast degrades to the hour-0 fallback (uvIndex 4, visibility 9000)
   * instead of rejecting with a TypeError.
   *
   * Runs across every extreme coordinate to prove it is coordinate-independent:
   * the awaited getForecast resolves to the hour-0 mapping for every place.
   */
  for (const p of PLACES) {
    it(
      `missing current.time degrades to hour-0 fallback — ${p.name}`,
      async () => {
        // current exists (assertForecastShape OK: typeof current === "object")
        // but NO `time` key. hourly.time is a healthy non-empty array. The fixed
        // guard `if (!times?.length || !target) return 0` now catches the missing
        // (undefined) target and returns hour-0 instead of dereferencing it.
        stubOnce(bodyFor(p, { temperature_2m: 11, is_day: 1 } /* no time */));
        // FIXED behavior: degrade to index 0 → uvIndex 4, no throw.
        const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
        expect(fc.current.uvIndex).toBe(4);
        expect(fc.current.visibility).toBe(9000); // index-0 visibility
        assertForecastFinite(fc);
      },
    );
  }

  /**
   * CROSS-VALIDATION #1 — the SAME shape but with `current.time === ""` (exactly
   * what the MET-Norway fallback emits when its timeseries is empty, _metno.ts:529)
   * also degrades: the `|| !target` guard treats "" as falsy → hour-0 fallback.
   * Confirms the empty-string path the real fallback produces is handled the same
   * way as the missing-KEY (undefined) case — both reach hour-0 graceful degrade.
   */
  it('current.time = "" (real MET-Norway empty-series value) degrades to index 0, no throw', async () => {
    const p = PLACES.find((x) => x.tz === "Asia/Dhaka")!;
    stubOnce(bodyFor(p, { time: "", temperature_2m: 11, is_day: 1 }));
    const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
    expect(fc.current.uvIndex).toBe(4); // hour-0 fallback
    expect(fc.current.visibility).toBe(9000);
    expect(fc.current.time).toBe(""); // String("") === ""
    assertForecastFinite(fc);
  });

  /**
   * CROSS-VALIDATION #2 — a PRESENT but unmatched weird `current.time` (e.g. the
   * Chatham :45 grid) also degrades to index 0 without throwing. Reinforces that
   * the hour-0 fallback is the intended graceful path for every flavor of unusable
   * time — missing, empty, or present-but-unmatched all converge on index 0.
   */
  it("present-but-unmatched current.time (:45 Chatham grid) → index 0, finite", async () => {
    const p = PLACES.find((x) => x.tz === "Pacific/Chatham")!;
    stubOnce(
      bodyFor(p, { time: `${p.date}T13:45`, temperature_2m: 9, is_day: 1 }),
    );
    const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
    expect(fc.current.uvIndex).toBe(4); // :45 never matches the :00 grid → 0
    expect(fc.current.visibility).toBe(9000);
    assertForecastFinite(fc);
  });

  /**
   * INVARIANT / ISOLATION — when BOTH `current.time` is missing AND `hourly.time`
   * is EMPTY, the `if (!times?.length || !target) return 0` guard fires (either
   * clause suffices) so this degrades to hour-0 with no crash. Pairs with the
   * loop above (missing target ∧ non-empty times) to show BOTH limbs of the guard
   * now short-circuit to the same hour-0 fallback regardless of hourly data.
   */
  it("missing current.time + EMPTY hourly.time → times-guard short-circuits, no throw", async () => {
    const p = PLACES.find((x) => x.tz === "America/New_York")!;
    stubOnce({
      latitude: p.lat,
      longitude: p.lon,
      timezone: p.tz,
      current: { temperature_2m: 1, is_day: 0 }, // no time key
      hourly: { time: [] }, // empty but valid Array → shape guard passes
      daily: { time: [p.date], temperature_2m_max: [3], temperature_2m_min: [-5] },
    });
    const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
    expect(fc.hourly).toEqual([]);
    expect(fc.current.uvIndex).toBe(0);
    expect(fc.current.visibility).toBe(0);
    // current.time built via String(undefined) → the literal "undefined" string.
    // (Documents that line 205 stringifies a missing time to "undefined" rather
    // than "" — independent of the nearestHourIndex guard, harmless but notable.)
    expect(fc.current.time).toBe("undefined");
    assertForecastFinite(fc);
  });

  /**
   * SECOND ISOLATION — `current.time` present and MATCHING establishes the healthy
   * baseline across a dateline coordinate, so the degrade cases above are isolated
   * to the missing/empty time, not the rest of the mapper. Must pass against code.
   */
  it("baseline: present + matching current.time aligns to the right hour (dateline UTC+14)", async () => {
    const p = PLACES.find((x) => x.tz === "Pacific/Kiritimati")!;
    stubOnce(
      bodyFor(p, { time: `${p.date}T02:00`, temperature_2m: 30, is_day: 1 }),
    );
    const fc = await getForecast(p.lat, p.lon, undefined, p.tz);
    expect(fc.current.uvIndex).toBe(6); // index 2 (the "02:00" slot)
    expect(fc.current.visibility).toBe(10000);
    expect(fc.timezone).toBe("Pacific/Kiritimati");
    assertForecastFinite(fc);
  });
});
