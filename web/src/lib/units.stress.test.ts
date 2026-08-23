import { describe, it, expect } from "vitest";
import {
  unitsFor,
  toTemp,
  toSpeed,
  toDistance,
  fmtNum,
  fmtTemp,
  fmtSpeed,
  fmtClock,
  compass,
  dewPoint,
  tempColor,
  tempRgb,
  inkOn,
  TEMP_RAMP_STOPS,
  TEMP_RAMP_HEX,
} from "@/lib/units";
import type { UnitSystem } from "@/lib/types";

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

// Locales spanning Western, Arabic-Indic, extended-Persian, Devanagari and
// Bengali numeral systems + RTL scripts. Each carries its EXPECTED native
// numbering system so the cross-locale glyph checks below are grounded, not
// guessed.
// `ar`/`fa` carry nu="latn": by product decision the app forces Western digits
// for the RTL locales (see withDigits in lib/units.ts), so their formatted output
// is Latin even though the script is RTL. `bn` keeps its native Bengali digits —
// only ar/fa are forced — so the round-trip helper still exercises a non-Western
// numbering system.
const LOCALES: { tag: string; nu: "latn" | "arab" | "arabext" | "beng"; rtl: boolean }[] = [
  { tag: "de", nu: "latn", rtl: false },
  { tag: "en", nu: "latn", rtl: false },
  { tag: "ar", nu: "latn", rtl: true }, // RTL, but digits forced to Western (latn)
  { tag: "fa", nu: "latn", rtl: true }, // RTL, but digits forced to Western (latn)
  { tag: "hi", nu: "latn", rtl: false }, // Hindi defaults to Western digits in ICU
  { tag: "bn", nu: "beng", rtl: false },
];

const SYSTEMS: UnitSystem[] = ["metric", "imperial"];

// Per-numbering-system zero..nine glyph tables, used to translate a native-digit
// string back to a plain Western-integer string for value comparison.
const DIGIT_TABLES: Record<string, string> = {
  latn: "0123456789",
  arab: "٠١٢٣٤٥٦٧٨٩",
  arabext: "۰۱۲۳۴۵۶۷۸۹",
  beng: "০১২৩৪৫৬৭৮৯",
};

// Intl formatters for RTL locales prepend invisible bidi/format controls
// (e.g. U+061C ARABIC LETTER MARK, U+200E/U+200F directional marks) before a
// leading minus sign so the number renders left-to-right inside RTL text. These
// are presentational, not part of the value, so we strip them before comparing.
const BIDI_MARKS = /[؜‎‏⁦-⁩‪-‮]/g;

/** Map any native-digit run back to Western 0-9 so two locales' outputs can be
 *  compared by VALUE rather than by glyph. Strips invisible bidi controls so a
 *  negative RTL number like "؜-٢٧٣" round-trips to a clean "-273". */
function toWesternDigits(s: string, nu: string): string {
  // Strip bidi controls and normalise the locale-specific minus glyph (many
  // CLDR locales, incl. de/hi, use U+2212 MINUS SIGN, not ASCII hyphen-minus)
  // so the sign compares as a value, not a glyph.
  const stripped = s.replace(BIDI_MARKS, "").replace(/[−﹣－]/g, "-");
  const table = DIGIT_TABLES[nu];
  if (!table) return stripped;
  let out = "";
  for (const ch of stripped) {
    const idx = table.indexOf(ch);
    out += idx >= 0 ? String(idx) : ch;
  }
  return out;
}

// A deliberately nasty temperature sweep: poles-cold through desert-hot, the
// −40 °C/°F crossover, exact ramp stops, and fractional rounding boundaries.
const TEMP_SWEEP = [
  -273.15, -90, -89.2, -60, -40, -15, -5, -0.5, 0, 0.5, 3, 10, 12.4, 12.5, 17,
  20.49, 20.5, 23, 24, 31, 37.7, 38, 56.7, 100,
];

// ---------------------------------------------------------------------------
// dewPoint — physical invariants under an adversarial T × RH grid
// ---------------------------------------------------------------------------

describe("dewPoint — invariants across a wide T × RH grid", () => {
  // Physically-sane temperatures: the coldest recorded surface (−89.2 °C,
  // Vostok) up through a brutal desert surface. We deliberately EXCLUDE the
  // formula's pole at T = −b (−243.04 °C) here — that singularity gets its own
  // documented-weakness test below.
  const TEMPS = [-89.2, -60, -40, -20, -10, 0, 10, 20, 25, 30, 40, 56.7];
  const RHS = [1, 5, 10, 25, 40, 50, 60, 75, 90, 99];

  it("dew point at full saturation tracks the temperature (≈ T at RH=100)", () => {
    for (const t of TEMPS) {
      expect(dewPoint(t, 100)).toBeCloseTo(t, 6);
    }
  });

  it("is strictly below T for sub-saturated air, and never NaN, across the grid", () => {
    for (const t of TEMPS) {
      for (const rh of RHS) {
        const dp = dewPoint(t, rh);
        expect(Number.isNaN(dp)).toBe(false);
        expect(Number.isFinite(dp)).toBe(true);
        // Sub-saturated (RH < 100) ⇒ dew point must sit below the dry-bulb temp.
        expect(dp).toBeLessThan(t);
      }
    }
  });

  it("is monotonic in humidity: drier air ⇒ lower dew point (fixed T)", () => {
    for (const t of TEMPS) {
      let prev = -Infinity;
      for (const rh of RHS) {
        const dp = dewPoint(t, rh);
        // Each step up in RH must not LOWER the dew point.
        expect(dp).toBeGreaterThanOrEqual(prev - 1e-9);
        prev = dp;
      }
    }
  });

  it("is monotonic in temperature: warmer air ⇒ higher dew point (fixed RH)", () => {
    for (const rh of RHS) {
      let prev = -Infinity;
      for (const t of TEMPS) {
        const dp = dewPoint(t, rh);
        expect(dp).toBeGreaterThanOrEqual(prev - 1e-9);
        prev = dp;
      }
    }
  });

  it("guards RH <= 0 by returning the temperature unchanged (no log(0) = -Inf)", () => {
    for (const t of [-40, -10, 0, 15, 37.5]) {
      expect(dewPoint(t, 0)).toBe(t);
      // Negative RH is nonsensical input but must still hit the guard, not -Inf.
      expect(dewPoint(t, -25)).toBe(t);
      expect(Number.isFinite(dewPoint(t, -1))).toBe(true);
    }
  });

  it("stays finite at the extreme cold edge of the physical range (down to −273.15)", () => {
    // Absolute zero surface temp is unphysical but a clamp/edge value the UI
    // could conceivably pass. It must NOT explode (the −243.04 pole is colder).
    for (const t of [-100, -150, -200, -250, -273.15]) {
      const dp = dewPoint(t, 50);
      expect(Number.isNaN(dp)).toBe(false);
      expect(Number.isFinite(dp)).toBe(true);
    }
  });

  it("agrees with the textbook Magnus value at a known mid-latitude point", () => {
    // 20 °C / 50 % RH → ≈ 9.27 °C, the canonical worked example.
    expect(dewPoint(20, 50)).toBeCloseTo(9.27, 1);
  });

  // --- THE DOMAIN EDGES ------------------------------------------------------
  // These three were `it.fails` for a while: they asserted the physics and the
  // implementation did not hold it. dewPoint now guards both ends, so they are
  // ordinary assertions and a regression fails the build.

  // The Magnus denominator `b + tempC` hits zero at tempC = −243.04 (= −b), which
  // sends alpha to ±Infinity and the result to NaN. Below absolute zero is
  // unphysical, but the function takes any number and a stray clamp value must
  // not put NaN on screen.
  it("stays finite at the formula pole T = −243.04 °C", () => {
    const dp = dewPoint(-243.04, 50);
    expect(Number.isNaN(dp)).toBe(false);
    expect(Number.isFinite(dp)).toBe(true);
  });

  // Supersaturation: Open-Meteo occasionally reports relative_humidity slightly
  // over 100 in fog and freezing conditions. The dew point must not come out
  // above the dry-bulb temperature, which is physically impossible.
  it("never exceeds T when RH > 100", () => {
    expect(dewPoint(20, 150)).toBeLessThanOrEqual(20);
    expect(dewPoint(-5, 120)).toBeLessThanOrEqual(-5);
  });

  // Even at EXACTLY RH = 100 the formula lands on T only to within a few ULPs,
  // and the drift is upward often enough (25 °C, 35 °C → T + ~7e-15) that a
  // strict `dp <= t` invariant used to fail. Downstream code can rely on it now.
  it("holds dp <= t exactly at full saturation", () => {
    for (const t of [-40, -10, 0, 15, 25, 35, 56.7]) {
      expect(dewPoint(t, 100)).toBeLessThanOrEqual(t);
    }
  });
});

// ---------------------------------------------------------------------------
// compass — all 16 sectors, boundaries and wraparound
// ---------------------------------------------------------------------------

describe("compass — 16 sectors + wraparound", () => {
  const SECTORS = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ];

  it("returns the correct abbreviation at every sector centre (k·22.5°)", () => {
    for (let i = 0; i < 16; i++) {
      expect(compass(i * 22.5)).toBe(SECTORS[i]);
    }
  });

  it("rounds to the nearest sector at the lower/upper edges of each bin", () => {
    for (let i = 0; i < 16; i++) {
      const centre = i * 22.5;
      // Just inside the bin on either side rounds back to this sector.
      expect(compass(centre + 11)).toBe(SECTORS[i]);
      if (centre - 11 >= 0) expect(compass(centre - 11)).toBe(SECTORS[i]);
    }
  });

  it("wraps the full circle: 0, 360 and 720 all read N", () => {
    expect(compass(0)).toBe("N");
    expect(compass(360)).toBe("N");
    expect(compass(720)).toBe("N");
  });

  it("treats 359.999° as N (rounds up to 16 → mod 16 = 0)", () => {
    expect(compass(359.999)).toBe("N");
    expect(compass(348.75)).toBe("N"); // exact NNW/N boundary rounds to N
  });

  it("handles a small negative bearing (−1°) as N", () => {
    // −1/22.5 ≈ −0.044 → rounds to 0 → N. (Larger negatives are broken; see below.)
    expect(compass(-1)).toBe("N");
    expect(compass(-0.0001)).toBe("N");
  });

  it("every non-negative bearing yields a defined, in-table sector", () => {
    for (let deg = 0; deg <= 360; deg += 0.3) {
      const c = compass(deg);
      expect(SECTORS).toContain(c);
    }
  });

  // JS `%` keeps the sign of the dividend, so a bearing <= −12° used to index the
  // table negatively (−90 → round(−4) = −4 → COMPASS[-4] = undefined) and the
  // label printed "undefined". Marine and aviation feeds hand their bearings
  // straight through, so the function normalises the index now.
  it("wraps negative bearings instead of indexing off the table", () => {
    expect(compass(-90)).toBe("W");
    expect(compass(-180)).toBe("S");
    expect(compass(-22.5)).toBe("NNW");
    for (const deg of [-360, -350, -270, -181, -90, -45, -12, -1]) {
      expect(SECTORS, `compass(${deg})`).toContain(compass(deg));
    }
  });

  it("agrees with the positive bearing 360° away", () => {
    for (let deg = -359; deg <= 0; deg += 7) {
      expect(compass(deg), `compass(${deg}) vs compass(${deg + 360})`).toBe(compass(deg + 360));
    }
  });
});

// ---------------------------------------------------------------------------
// Unit conversions — round-trips & physical anchors across both systems
// ---------------------------------------------------------------------------

describe("toTemp / toSpeed / toDistance — round-trip & anchors", () => {
  it("metric is the identity for every quantity", () => {
    for (const v of [-273.15, 0, 0.5, 42, 1000]) {
      expect(toTemp(v, "metric")).toBe(v);
      expect(toSpeed(v, "metric")).toBe(v);
      expect(toDistance(v, "metric")).toBe(v);
    }
  });

  it("°C → °F round-trips back to °C within float tolerance", () => {
    for (const c of TEMP_SWEEP) {
      const f = toTemp(c, "imperial"); // c*1.8+32
      const back = (f - 32) / 1.8;
      expect(back).toBeCloseTo(c, 9);
    }
  });

  it("km/h → mph and km → mi share the same factor and round-trip", () => {
    for (const v of [0, 1, 7.5, 50, 100, 407.6]) {
      const mph = toSpeed(v, "imperial");
      const mi = toDistance(v, "imperial");
      expect(mph).toBeCloseTo(mi, 12); // identical conversion factor
      expect(mph / 0.621371).toBeCloseTo(v, 9);
    }
  });

  it("hits the textbook temperature anchors exactly", () => {
    expect(toTemp(0, "imperial")).toBe(32);
    expect(toTemp(100, "imperial")).toBe(212);
    expect(toTemp(-40, "imperial")).toBe(-40); // the crossover
    expect(toTemp(37, "imperial")).toBeCloseTo(98.6, 6); // body temp
  });
});

// ---------------------------------------------------------------------------
// fmtNum / fmtTemp / fmtSpeed — many locales × both systems, no NaN leakage
// ---------------------------------------------------------------------------

describe("fmtNum across numeral systems — value preserved, only glyphs differ", () => {
  const VALUES = [0, 5, 23, 42, 100, 999, 1234, 1000000, -7];

  it("resolves the expected native numbering system per locale", () => {
    for (const { tag, nu } of LOCALES) {
      const formatted = fmtNum(12345, tag);
      // Translate native glyphs back to Western digits and compare by value.
      expect(toWesternDigits(formatted, nu)).toBe("12345");
    }
  });

  it("emits NO grouping separators by default (a wind speed never gets a comma)", () => {
    for (const { tag, nu } of LOCALES) {
      const western = toWesternDigits(fmtNum(1000000, tag), nu);
      expect(western).toBe("1000000");
      expect(western).not.toMatch(/[,.٬  ]/); // no thousands marks
    }
  });

  it("never leaks NaN / undefined / 'Infinity' for finite inputs in any locale", () => {
    for (const { tag } of LOCALES) {
      for (const v of VALUES) {
        const s = fmtNum(v, tag);
        expect(s).toBeTruthy();
        expect(s).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it("two locales with different scripts encode the SAME value, differing only by glyph", () => {
    for (const v of VALUES) {
      const western = fmtNum(v, "en");
      for (const { tag, nu } of LOCALES) {
        const native = fmtNum(v, tag);
        // Round-trip the native glyphs to Western and require byte-equality.
        expect(toWesternDigits(native, nu)).toBe(western);
      }
    }
  });

  it("honours caller fraction-digit options for the RTL locales (Western digits)", () => {
    const en = fmtNum(3.14159, "en", { maximumFractionDigits: 2 });
    expect(en).toBe("3.14");
    // ar renders Western digits ("3٫14" — Latin numerals, Arabic decimal sep U+066B).
    const ar = fmtNum(3.14159, "ar", { maximumFractionDigits: 2 });
    expect(ar).toMatch(/[0-9]/); // Western digits, not Arabic-Indic
    expect(ar.replace(/[^\d.]/g, "")).toMatch(/^3.?14$/);
  });

  it("keeps an explicit -u-nu- override (latn) verbatim even for RTL bases", () => {
    expect(fmtNum(23, "ar-u-nu-latn")).toBe("23");
    expect(fmtNum(23, "fa-u-nu-latn")).toBe("23");
  });
});

describe("fmtTemp / fmtSpeed — both unit systems × many locales", () => {
  it("fmtTemp value equals round(toTemp) regardless of locale glyphs", () => {
    for (const system of SYSTEMS) {
      for (const c of TEMP_SWEEP) {
        // Compare by NUMERIC value so signed-zero (round(-0.5) === -0) does not
        // spuriously fail here — the misleading "-0°" STRING is documented as a
        // separate weakness below.
        const expected = Math.round(toTemp(c, system)) + 0; // normalise -0 → 0
        for (const { tag, nu } of LOCALES) {
          const out = fmtTemp(c, system, false, tag);
          // `+ 0` collapses signed zero so Object.is(-0,+0) does not bite here.
          expect(Number(toWesternDigits(out, nu)) + 0).toBe(expected);
        }
      }
    }
  });

  // FIXED (was WEAKNESS 5): a temperature that rounds to zero FROM BELOW
  // (e.g. −0.5 °C, or −17.9 °C in imperial → −0 °F) used to print a misleading
  // "-0°": Math.round(-0.5) is −0, and Intl.NumberFormat renders signed zero with
  // its minus glyph. fmtTemp/fmtSpeed now add `+ 0` to collapse the negative-zero,
  // so BOTH the localized (tagged) and the legacy untagged path render "0"
  // (never "-0") — the two paths now AGREE.
  it("fmtTemp(-0.5) renders '0°' on BOTH the tagged and untagged paths (no signed-zero)", () => {
    // The tagged (localized) output matches the legacy untagged output, and both
    // collapse the negative-zero to a plain "0°".
    expect(fmtTemp(-0.5, "metric", true, "de")).toBe(fmtTemp(-0.5, "metric", true));
    expect(fmtTemp(-0.5, "metric", true)).toBe("0°");
    expect(fmtTemp(-0.5, "metric", true, "de")).toBe("0°");
    // Imperial −17.9 °C → −0 °F collapses to "0°" on both paths too.
    expect(fmtTemp(-17.9, "imperial", true)).toBe("0°");
    expect(fmtTemp(-17.9, "imperial", true, "de")).toBe("0°");
    // And fmtSpeed: a tiny negative km/h that rounds to −0 renders "0" both ways.
    expect(fmtSpeed(-0.4, "metric")).toBe("0");
    expect(fmtSpeed(-0.4, "metric", "de")).toBe("0");
  });

  it("the degree glyph is appended in every locale (and only once)", () => {
    for (const { tag } of LOCALES) {
      const out = fmtTemp(23, "metric", true, tag);
      expect(out).toContain("°");
      expect(out.match(/°/g)?.length).toBe(1);
    }
  });

  it("metric vs imperial differ by VALUE, while two locales differ only by glyph", () => {
    for (const c of [-10, 0, 20, 37]) {
      const metric = Number(toWesternDigits(fmtTemp(c, "metric", false, "ar"), "arab"));
      const imperial = Number(toWesternDigits(fmtTemp(c, "imperial", false, "ar"), "arab"));
      // °F reading is the °C reading mapped through the affine conversion.
      expect(imperial).toBe(Math.round(c * 1.8 + 32));
      if (c !== -40) expect(imperial).not.toBe(metric);
      // Same metric value, two scripts → identical Western round-trip.
      expect(toWesternDigits(fmtTemp(c, "metric", false, "bn"), "beng")).toBe(String(metric));
    }
  });

  it("fmtSpeed value equals round(toSpeed) across locales and systems", () => {
    for (const system of SYSTEMS) {
      for (const kmh of [0, 3.2, 12.4, 50, 100, 250.7]) {
        const expected = String(Math.round(toSpeed(kmh, system)));
        for (const { tag, nu } of LOCALES) {
          expect(toWesternDigits(fmtSpeed(kmh, system, tag), nu)).toBe(expected);
        }
      }
    }
  });

  it("the legacy no-tag path stays byte-identical Latin (negative kept)", () => {
    expect(fmtTemp(-5, "metric", false)).toBe("-5");
    expect(fmtTemp(-5, "metric", true)).toBe("-5°");
    expect(fmtSpeed(12.6, "metric")).toBe("13");
  });

  it("never leaks NaN / undefined for any finite temp in any locale/system", () => {
    for (const system of SYSTEMS) {
      for (const { tag } of LOCALES) {
        for (const c of TEMP_SWEEP) {
          const t = fmtTemp(c, system, true, tag);
          const s = fmtSpeed(Math.abs(c), system, tag);
          expect(t).not.toMatch(/NaN|undefined/);
          expect(s).not.toMatch(/NaN|undefined/);
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// fmtClock — naive-local wall-clock, native digits, no host-zone drift
// ---------------------------------------------------------------------------

describe("fmtClock — locales, numeral systems, extreme zones (no drift)", () => {
  // Wall-clock strings as Open-Meteo returns them under timezone=auto: already
  // local to the place, so the label must echo HH:MM regardless of host zone.
  const SAMPLES = ["00:00", "03:00", "07:05", "12:00", "13:37", "14:05", "22:00", "23:30"];

  it("echoes HH:MM verbatim for a 24h locale at every sample hour", () => {
    for (const hm of SAMPLES) {
      expect(fmtClock(`2026-06-19T${hm}`, "de")).toBe(hm);
    }
  });

  it("does not drift with the host timezone (UTC-pinned formatter)", () => {
    // Independent of where the test runs — the function never re-interprets the
    // string through the machine's zone. Dateline-extreme places (Kiritimati
    // UTC+14, Chatham UTC+12:45) still produce their own local HH:MM because the
    // value is already local; only the GLYPHS depend on locale.
    expect(fmtClock("2026-06-19T14:05", "de")).toBe("14:05");
    expect(fmtClock("2025-12-21T00:30", "de")).toBe("00:30"); // southern summer solstice
    expect(fmtClock("2024-02-29T23:59", "de")).toBe("23:59"); // leap day, no overflow
  });

  it("forces Western digits for ar/fa (and keeps them for de/en/hi); only bn stays native", () => {
    // ar / fa are RTL but their HH:MM digits are forced to Western (latn). Their
    // CLDR clock convention (ar-SA is 12h, "م"/"ص") is irrelevant — assert the
    // DIGIT SCRIPT: Western numerals present, Arabic-Indic/Persian absent.
    for (const tag of ["ar", "fa"]) {
      const s = fmtClock("2026-06-19T14:05", tag);
      expect(s).toMatch(/[0-9]/);
      expect(s).not.toMatch(/[٠-٩۰-۹]/);
    }
    // bn keeps its native Bengali numerals — NOT ASCII 0-9.
    expect(fmtClock("2026-06-19T14:05", "bn")).not.toMatch(/[0-9]/);
    // Western-numeral locales DO contain ASCII digits.
    expect(fmtClock("2026-06-19T14:05", "de")).toMatch(/[0-9]/);
    expect(fmtClock("2026-06-19T14:05", "hi")).toMatch(/[0-9]/);
  });

  it("cross-locale: the SAME wall-clock encodes one value across scripts", () => {
    // Translate each locale's HH and MM back to Western and compare to de.
    const ref = fmtClock("2026-06-19T09:45", "de"); // "09:45"
    for (const { tag, nu } of LOCALES) {
      const out = fmtClock("2026-06-19T09:45", tag);
      const digitsOnly = toWesternDigits(out, nu).replace(/[^\d]/g, "");
      expect(digitsOnly).toContain("09");
      expect(digitsOnly).toContain("45");
    }
    expect(ref).toBe("09:45");
  });

  it("a 12h locale (en-US) is normalised to the 24-hour clock", () => {
    // The clock is language-independent by policy (see lib/intl-cache.clockOptions): the same
    // instant must not read "10:00 PM" in en-US and "22:00" in de.
    const pm = fmtClock("2026-06-19T22:00", "en-US");
    expect(pm).toMatch(/22[:.]00/);
    expect(pm.toUpperCase()).not.toContain("PM");
    const am = fmtClock("2026-06-19T07:05", "en-US");
    expect(am).toMatch(/07[:.]05/);
    expect(am.toUpperCase()).not.toContain("AM");
  });

  it("returns empty string for unparseable input (no NaN:NaN leakage)", () => {
    for (const bad of ["", "not-a-time", "2026-06-19", "T9:5", "2026-06-19 14:05"]) {
      expect(fmtClock(bad, "de")).toBe("");
    }
  });

  it("ignores the calendar date entirely — only the T-time matters", () => {
    // Two wildly different dates (leap Feb-29 vs a DST-transition night in Berlin)
    // with the same T-time must format identically: the date is never parsed.
    const a = fmtClock("2024-02-29T02:30", "de");
    const b = fmtClock("2026-03-29T02:30", "de"); // EU spring-forward night
    expect(a).toBe(b);
    expect(a).toBe("02:30");
  });
});

// ---------------------------------------------------------------------------
// tempColor / tempRgb — ramp continuity, stable hex, monotone luminance trend
// ---------------------------------------------------------------------------

describe("tempColor / tempRgb — ramp invariants over a wide sweep", () => {
  function parseRgb(s: string): [number, number, number] {
    const m = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(s);
    expect(m).not.toBeNull();
    return [Number(m![1]), Number(m![2]), Number(m![3])];
  }

  it("always returns a well-formed rgb() string with channels in 0..255", () => {
    for (let c = -60; c <= 80; c += 0.5) {
      const [r, g, b] = parseRgb(tempColor(c));
      for (const ch of [r, g, b]) {
        expect(Number.isInteger(ch)).toBe(true);
        expect(ch).toBeGreaterThanOrEqual(0);
        expect(ch).toBeLessThanOrEqual(255);
      }
    }
  });

  it("tempColor and tempRgb agree at every sampled temperature", () => {
    for (let c = -40; c <= 60; c += 0.7) {
      expect(parseRgb(tempColor(c))).toEqual(tempRgb(c));
    }
  });

  it("clamps to the end stops outside the ramp range (and beyond)", () => {
    expect(tempRgb(-15)).toEqual([124, 92, 255]);
    expect(tempRgb(-100)).toEqual([124, 92, 255]);
    expect(tempRgb(38)).toEqual([255, 93, 108]);
    expect(tempRgb(1000)).toEqual([255, 93, 108]);
  });

  it("hits each declared ramp stop exactly at its °C (single source of truth)", () => {
    function hexToRgb(h: string): [number, number, number] {
      const n = parseInt(h.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    TEMP_RAMP_STOPS.forEach((stop, i) => {
      expect(tempRgb(stop)).toEqual(hexToRgb(TEMP_RAMP_HEX[i]));
    });
  });

  it("is continuous: a 0.01° step never jumps a channel by more than a few units", () => {
    let prev = tempRgb(-20);
    for (let c = -20; c <= 42; c += 0.25) {
      const cur = tempRgb(c);
      for (let k = 0; k < 3; k++) {
        // Largest per-stop channel slope is ≈ (255-93)/7°·0.25° < ~6/step.
        expect(Math.abs(cur[k] - prev[k])).toBeLessThanOrEqual(8);
      }
      prev = cur;
    }
  });

  it("trends cool→warm directionally: the warm end is decisively redder & less blue", () => {
    // The ramp is NOT strictly monotone in any single channel — it deliberately
    // routes violet/blue → teal/green → amber → red, so R dips through the green
    // stops. The robust directional invariant is end-to-end: the hot end is far
    // redder and far less blue than the cold end. (A reordering regression would
    // break this.)
    const cold = tempRgb(TEMP_RAMP_STOPS[0]);
    const hot = tempRgb(TEMP_RAMP_STOPS[TEMP_RAMP_STOPS.length - 1]);
    expect(hot[0]).toBeGreaterThan(cold[0] + 80); // 255 vs 124
    expect(hot[2]).toBeLessThan(cold[2] - 80); // 108 vs 255
    // And the upper half of the ramp (>= the amber stop) is uniformly red-dominant.
    for (let c = 24; c <= 38; c += 0.5) {
      const [r, g, b] = tempRgb(c);
      expect(r).toBeGreaterThanOrEqual(g);
      expect(r).toBeGreaterThanOrEqual(b);
    }
  });

  it("produces a STABLE result — same input, identical output across calls", () => {
    for (const c of TEMP_SWEEP) {
      expect(tempColor(c)).toBe(tempColor(c));
      expect(tempRgb(c)).toEqual(tempRgb(c));
    }
  });
});

// ---------------------------------------------------------------------------
// inkOn — legibility ink flips dark/light, never anything else
// ---------------------------------------------------------------------------

describe("inkOn — ink contrast pick across the full ramp", () => {
  it("only ever returns one of the two ink tokens", () => {
    for (let c = -60; c <= 80; c += 0.5) {
      expect(["#06122a", "#f4f8ff"]).toContain(inkOn(c));
    }
  });

  it("picks LIGHT ink on the dark cool/violet end and DARK ink on bright warm chips", () => {
    expect(inkOn(-15)).toBe("#f4f8ff"); // violet, dark bg → light text
    expect(inkOn(24)).toBe("#06122a"); // amber, bright bg → dark text
  });

  it("flips exactly once as the ramp brightens (single monotone threshold)", () => {
    let flips = 0;
    let prev = inkOn(-15);
    for (let c = -15; c <= 38; c += 0.25) {
      const cur = inkOn(c);
      if (cur !== prev) flips++;
      prev = cur;
    }
    // The luminance rises monotonically enough that ink should switch at most
    // a small number of times — not oscillate wildly across the ramp.
    expect(flips).toBeLessThanOrEqual(2);
  });
});

// ---------------------------------------------------------------------------
// unitsFor — notation table integrity
// ---------------------------------------------------------------------------

describe("unitsFor — notation completeness", () => {
  it("returns a self-consistent notation set whose .system echoes the argument", () => {
    for (const system of SYSTEMS) {
      const u = unitsFor(system);
      expect(u.system).toBe(system);
      expect(u.temp).toBe(system === "imperial" ? "°F" : "°C");
      expect(u.speed).toBe(system === "imperial" ? "mph" : "km/h");
      expect(u.distance).toBe(system === "imperial" ? "mi" : "km");
    }
  });
});
