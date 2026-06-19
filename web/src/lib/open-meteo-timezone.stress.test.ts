import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  getCurrentBrief,
  getBriefsForCoords,
  type CurrentBrief,
} from "@/lib/open-meteo";

/**
 * ADVERSARIAL STRESS SUITE — mapBrief timezone leak (open-meteo.ts:297).
 *
 * FOCUS: `mapBrief` maps one Open-Meteo brief element to the `CurrentBrief`
 * shape. EVERY numeric field is funnelled through `num(...)` (undefined → 0, a
 * guard); the sibling `mapGeo` guards its STRING fields with `?? ""`. But
 * `mapBrief` passes `timezone: d.timezone` straight through with NO guard
 * (open-meteo.ts:297) even though:
 *   - `CurrentBrief.timezone` is TYPED `string` (open-meteo.ts:275), and
 *   - its docstring says it "drives each card's live local clock", and
 *   - `mapBrief`'s own docstring claims "`?.` guards tolerate a PARTIAL upstream
 *     element" — so a partial element is an EXPECTED, valid input class.
 *
 * When a partial /api/brief (or /api/briefs array element) omits `timezone`,
 * the runtime value becomes `undefined`. The DOWNSTREAM consumer
 * (TravelExplorer's <LocalClock>, components/travel/TravelExplorer.tsx:122) does
 *     new Intl.DateTimeFormat(tag, { timeZone: timezone, ... }).format(now)
 * inside a try/catch. `timeZone: undefined` does NOT throw — Intl silently falls
 * back to the VIEWER's local zone — so the catch never fires and the card shows
 * the WRONG clock (the viewer's, not the destination's) instead of the visible
 * `--:--:--` placeholder a thrown invalid-zone would have produced.
 *
 * These mappers are module-private; we reach them through the exported
 * getCurrentBrief / getBriefsForCoords. global.fetch is stubbed — NO network.
 *
 * Location diversity (threaded throughout): poles (±89), Arctic/Antarctic
 * circles (±66.5), equator (0), tropics (±23.44), the dateline (±180, ±179.9),
 * prime meridian, ±90 lon; DST zones (Europe/Berlin, America/New_York summer vs
 * winter), fixed offsets (UTC, Etc/GMT+12, Etc/GMT-14), the UTC+14 extreme
 * (Pacific/Kiritimati), Pacific/Apia, the :45 oddball (Pacific/Chatham, UTC+12:45),
 * southern hemisphere (seasons inverted), solstice / equinox / leap-day stamps.
 */

/* --------------------------- fetch stub helpers --------------------------- */

type ResInit = Partial<{ status: number; headers: Record<string, string> }>;

const jsonRes = (body: unknown, init: ResInit = {}): Response => {
  const status = init.status ?? 200;
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers(init.headers ?? {}),
    json: async () => body,
  } as unknown as Response;
};

/** Stub fetch to always return `body` (status 200) and capture every call. */
function stubBody(body: unknown) {
  const calls: { url: string; init?: RequestInit }[] = [];
  const fn = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), init });
    return jsonRes(body);
  });
  vi.stubGlobal("fetch", fn);
  return { calls, fn };
}

/** A complete (non-partial) brief element WITH a timezone — control group. */
function fullBrief(timezone: string) {
  return {
    latitude: 0,
    longitude: 0,
    timezone,
    current: {
      time: "2026-06-21T12:00",
      temperature_2m: 20,
      apparent_temperature: 19,
      weather_code: 1,
      is_day: 1,
      wind_speed_10m: 5,
      relative_humidity_2m: 50,
    },
    daily: {
      uv_index_max: [6],
      precipitation_probability_max: [10],
      temperature_2m_max: [24],
      temperature_2m_min: [14],
    },
  };
}

/** A PARTIAL brief element that OMITS `timezone` entirely (the trigger). */
function partialBriefNoTz(extra: Record<string, unknown> = {}) {
  return { current: { temperature_2m: 10, is_day: 1 }, ...extra };
}

/**
 * The downstream <LocalClock> wall-clock render, reproduced faithfully from
 * components/travel/TravelExplorer.tsx:119-132 — Intl inside a try/catch, with a
 * `--:--:--` placeholder on throw. Returns what the card would SHOW.
 */
function renderLocalClock(timezone: string, tag: string, atMs: number): string {
  let text = "--:--:--";
  try {
    text = new Intl.DateTimeFormat(tag, {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(atMs);
  } catch {
    /* invalid timezone — keep the placeholder (the "fail loudly" path) */
  }
  return text;
}

/** The viewer's own local zone — what Intl falls back to on `timeZone: undefined`. */
const VIEWER_ZONE = new Intl.DateTimeFormat().resolvedOptions().timeZone;

/* Fixed instant: 2026-06-21T00:00:00Z (June solstice). Far enough from any
 * date boundary in most zones, and the hour reads differently across the zones
 * we test, so a wrong zone is observable. */
const SOLSTICE_UTC_MS = Date.UTC(2026, 5, 21, 0, 0, 0);

beforeEach(() => {
  vi.unstubAllGlobals();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/* ======================================================================== */
/* CONTROL: when the element CARRIES a timezone, the contract holds.        */
/* ======================================================================== */

describe("mapBrief timezone — CONTROL (zone present → string, round-trips)", () => {
  // Extreme + tricky zones the brief must preserve VERBATIM for the live clock.
  const ZONES: { name: string; tz: string; lat: number; lon: number }[] = [
    { name: "UTC / equator+prime-meridian", tz: "UTC", lat: 0, lon: 0 },
    { name: "Etc/GMT+12 dateline-west", tz: "Etc/GMT+12", lat: 0, lon: -180 },
    { name: "Etc/GMT-14 dateline-east extreme", tz: "Etc/GMT-14", lat: 0, lon: 180 },
    { name: "Pacific/Kiritimati UTC+14", tz: "Pacific/Kiritimati", lat: 1.87, lon: -157.4 },
    { name: "Pacific/Chatham UTC+12:45 (the :45)", tz: "Pacific/Chatham", lat: -43.95, lon: -176.55 },
    { name: "Pacific/Apia southern-hemi dateline", tz: "Pacific/Apia", lat: -13.76, lon: -171.77 },
    { name: "Europe/Berlin DST (summer)", tz: "Europe/Berlin", lat: 52.52, lon: 13.41 },
    { name: "America/New_York DST", tz: "America/New_York", lat: 40.71, lon: -74.0 },
    { name: "Arctic circle Tromsø", tz: "Europe/Oslo", lat: 66.5, lon: 18.96 },
    { name: "Antarctic circle / pole-ward", tz: "Antarctica/McMurdo", lat: -77.85, lon: 166.67 },
    { name: "north pole-ish ±89", tz: "Arctic/Longyearbyen", lat: 89, lon: 0.0 },
    { name: "tropic of Capricorn (south)", tz: "Australia/Sydney", lat: -23.44, lon: 151.0 },
  ];

  for (const z of ZONES) {
    it(`preserves ${z.name} verbatim through getCurrentBrief`, async () => {
      stubBody(fullBrief(z.tz));
      const b = await getCurrentBrief(z.lat, z.lon);

      // (1) It is the string contract demands…
      expect(typeof b.timezone, z.name).toBe("string");
      // (2) …and it ROUND-TRIPS unchanged (no normalization/munging).
      expect(b.timezone, z.name).toBe(z.tz);
      // (3) …and it is a zone Intl accepts (the clock won't hit the catch).
      expect(
        () => renderLocalClock(b.timezone, "en", SOLSTICE_UTC_MS),
        z.name,
      ).not.toThrow();
      // (4) The destination clock differs from the viewer's for ≥one extreme
      //     zone — proving the field genuinely localizes (only assert when the
      //     offsets actually differ so the test is host-zone-agnostic).
      const destText = renderLocalClock(b.timezone, "en-GB", SOLSTICE_UTC_MS);
      const viewerText = renderLocalClock(VIEWER_ZONE, "en-GB", SOLSTICE_UTC_MS);
      if (z.tz === "Pacific/Kiritimati" && VIEWER_ZONE !== "Pacific/Kiritimati") {
        // Kiritimati is UTC+14; almost no host shares its wall clock.
        expect(destText, "Kiritimati clock vs viewer").not.toBe(viewerText);
      }
    });
  }

  it("getBriefsForCoords preserves a DST + fixed-offset + :45 mix index-aligned", async () => {
    // Multi-coordinate array element path (getBriefsForCoords → mapBrief).
    const elems = [
      fullBrief("Europe/Berlin"),
      fullBrief("Etc/GMT+12"),
      fullBrief("Pacific/Chatham"),
      fullBrief("America/New_York"),
    ];
    stubBody(elems);
    const out = await getBriefsForCoords(
      [52.52, 0, -43.95, 40.71],
      [13.41, -180, -176.55, -74.0],
    );
    expect(out.map((b) => b.timezone)).toEqual([
      "Europe/Berlin",
      "Etc/GMT+12",
      "Pacific/Chatham",
      "America/New_York",
    ]);
    // None of these valid zones should hit the placeholder branch.
    for (const b of out) {
      expect(() => renderLocalClock(b.timezone, "en", SOLSTICE_UTC_MS)).not.toThrow();
    }
  });
});

/* ======================================================================== */
/* THE WEAKNESS: a partial element omitting `timezone`.                     */
/* ======================================================================== */

describe("mapBrief timezone — WEAKNESS (partial element omits zone)", () => {
  /**
   * Positive characterization of the FIXED behavior — these pin the exact
   * post-fix contract: a partial element yields the empty STRING, not undefined.
   *
   * The field is declared `string`; the mapper's `?? ""` guard now keeps it a
   * string even when the upstream element omits `timezone`.
   */
  it("[fixed] single-coord partial brief yields timezone === '' (a string, not undefined)", async () => {
    stubBody(partialBriefNoTz());
    const b = await getCurrentBrief(0, 0);
    // The strongly-typed field is, at runtime, a string (the empty string).
    expect(b.timezone).toBe("");
    expect(typeof b.timezone).toBe("string");
  });

  it("[fixed] multi-coord array: the partial element yields '' index-aligned, not undefined", async () => {
    // Index-alignment matters: a single ragged element among good ones keeps
    // exactly its own card's clock guarded. Mix extreme zones around the hole.
    const elems = [
      fullBrief("Pacific/Kiritimati"), // UTC+14
      partialBriefNoTz(), // <-- the hole (no timezone)
      fullBrief("Etc/GMT+12"), // UTC-12
    ];
    stubBody(elems);
    const out = await getBriefsForCoords([1.87, 0, 0], [-157.4, 0, -180]);

    expect(out[0].timezone).toBe("Pacific/Kiritimati");
    expect(out[1].timezone).toBe(""); // guarded to "", index-aligned to input #1
    expect(typeof out[1].timezone).toBe("string");
    expect(out[2].timezone).toBe("Etc/GMT+12");
  });

  /**
   * The DOWNSTREAM BEHAVIOR, post-fix: with `timezone: ""`, the
   * faithfully-reproduced <LocalClock> render passes `timeZone: ""` to Intl,
   * which THROWS (invalid zone) → the try/catch fires → the card shows the
   * visible `--:--:--` placeholder (fail loudly). Crucially it does NOT silently
   * render the VIEWER's local wall clock the way `undefined` would have. We
   * assert the mechanism host-agnostically.
   */
  it("[fixed] empty-string zone fails LOUDLY to the placeholder, never the viewer's clock", async () => {
    stubBody(partialBriefNoTz());
    const b = await getCurrentBrief(1.87, -157.4); // a Kiritimati (UTC+14) coordinate

    // (a) The guarded value is the empty string (the post-fix contract).
    expect(b.timezone).toBe("");

    // (b) renderLocalClock catches the Intl throw and yields the placeholder —
    //     it does NOT throw out of the consumer (the catch handles it).
    expect(() =>
      renderLocalClock(b.timezone, "en-GB", SOLSTICE_UTC_MS),
    ).not.toThrow();
    const guardedClock = renderLocalClock(b.timezone, "en-GB", SOLSTICE_UTC_MS);
    expect(guardedClock).toBe("--:--:--");

    // (c) It is NOT the viewer's clock — the silent-wrong-zone leak is gone.
    const viewerClock = renderLocalClock(VIEWER_ZONE, "en-GB", SOLSTICE_UTC_MS);
    if (VIEWER_ZONE !== "Pacific/Kiritimati") {
      // For a non-UTC+14 host the viewer clock would have been the WRONG, but
      // plausible-looking, time. The placeholder is unmistakably different.
      expect(guardedClock).not.toBe(viewerClock);
    }
  });

  /**
   * CONTRAST that proves the fix changes failure MODE for the better: had the
   * mapper guarded with `?? ""` (the report's recommended fix), the field would
   * be the empty string. `timeZone: ""` is an INVALID zone → Intl THROWS → the
   * <LocalClock> catch fires → the card shows the visible `--:--:--` placeholder
   * (fail loudly) instead of a silently-wrong viewer clock. We assert the
   * downstream consequence of the FIXED value here (this is about Intl + the
   * consumer, not the unfixed source — so it's a plain passing test).
   */
  it("[fix rationale] guarded value '' makes the clock fail LOUDLY (placeholder), not silently-wrong", () => {
    // Raw `new Intl.DateTimeFormat("en", { timeZone: "" })` throws RangeError…
    expect(() => new Intl.DateTimeFormat("en", { timeZone: "" })).toThrow();
    // …so the consumer's try/catch yields the placeholder, never a viewer clock.
    expect(renderLocalClock("", "en-GB", SOLSTICE_UTC_MS)).toBe("--:--:--");
    // Whereas `undefined` does NOT throw and leaks the viewer clock (the bug).
    expect(() => new Intl.DateTimeFormat("en", { timeZone: undefined })).not.toThrow();
  });

  /**
   * THE FIXED CONTRACT, now asserted directly.
   *
   * The TYPED contract is `CurrentBrief.timezone: string`. For the EXPECTED
   * partial-element input (the mapper's docstring promises tolerance), the
   * mapper must not emit `undefined`. With the `?? ""` guard in place it now
   * keeps the field a string — so this is a plain passing test. Location:
   * a Pacific/Chatham (UTC+12:45) coordinate, the trickiest real zone.
   */
  it(
    "mapBrief keeps timezone a string for a partial element (guarded to '')",
    async () => {
      stubBody(partialBriefNoTz());
      const b: CurrentBrief = await getCurrentBrief(-43.95, -176.55); // Chatham coord
      // Contract: string. Post-fix reality: "" → a string.
      expect(typeof b.timezone).toBe("string");
      expect(b.timezone).toBe("");
    },
  );

  /**
   * Same contract via the MULTI-COORD array path, proving it is the shared
   * `mapBrief` that guards (not a single-endpoint quirk). A ragged element
   * nestled between two solstice/leap-aware extreme zones still yields a string.
   */
  it(
    "getBriefsForCoords keeps a string timezone for a ragged array element (guarded to '')",
    async () => {
      const elems = [
        fullBrief("Etc/GMT-14"),
        partialBriefNoTz({ daily: { temperature_2m_max: [30] } }), // partial, still no tz
        fullBrief("Antarctica/McMurdo"),
      ];
      stubBody(elems);
      const out = await getBriefsForCoords([0, -89, -77.85], [180, 0, 166.67]);
      // The middle card's clock field is now a string (the empty string).
      expect(typeof out[1].timezone).toBe("string");
      expect(out[1].timezone).toBe("");
    },
  );
});

/* ======================================================================== */
/* INVARIANT: every field is guarded — numerics to finite 0, timezone to "". */
/* ======================================================================== */

describe("mapBrief — every field is guarded, timezone included", () => {
  it("every NUMERIC field of a fully-empty element is finite 0, and timezone is guarded to ''", async () => {
    // Element with NOTHING — no current, no daily, no timezone. The `num(...)` /
    // `?.` guards yield finite numbers; the `?? ""` guard keeps timezone a string.
    stubBody({});
    const b = await getCurrentBrief(0, 0);

    const numericFields: (keyof CurrentBrief)[] = [
      "temperature",
      "apparentTemperature",
      "weatherCode",
      "windSpeed",
      "humidity",
      "uvIndexMax",
      "precipProbMax",
      "tempMax",
      "tempMin",
    ];
    for (const f of numericFields) {
      const v = b[f] as number;
      expect(Number.isFinite(v), `${String(f)} should be a finite guarded number`).toBe(true);
    }
    expect(typeof b.isDay).toBe("boolean");

    // Consistency with its siblings: timezone is guarded to a string, not undefined.
    expect(b.timezone).toBe("");
    expect(typeof b.timezone).toBe("string");
  });
});
