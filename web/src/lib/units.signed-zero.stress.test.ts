import { describe, it, expect } from "vitest";
import { toTemp, fmtTemp, fmtSpeed } from "@/lib/units";
import type { UnitSystem } from "@/lib/types";

// ===========================================================================
// fmtTemp signed-zero divergence — adversarial verification
// ---------------------------------------------------------------------------
// REPORTED WEAKNESS (units.ts:65-69): a temperature that rounds to zero FROM
// BELOW renders a misleading "-0°" on the localized (tagged) path while the
// legacy untagged path renders a clean "0°".
//
//   fmtTemp(celsius, system, withDeg, tag?):
//     const v = Math.round(toTemp(celsius, system));   // can be -0 (signed)
//     const s = tag ? fmtNum(v, tag) : `${v}`;         // PATHS DIVERGE HERE
//
//   `${-0}`                       -> "0"   (template-literal coercion drops sign)
//   Intl.NumberFormat.format(-0)  -> "-0"  (Intl honours signed zero)
//
// Math.round(x) === -0  iff  x ∈ [-0.5, 0)  (negative, rounds up to zero).
//   metric:   celsius ∈ [-0.5, 0)            e.g. -0.5, -0.49, -0.1
//   imperial: toTemp(celsius) ∈ [-0.5, 0)    i.e. celsius ∈ [-17.7…, -17.5)  → -0 °F
//
// This file independently re-derives the bug, sweeps both unit systems and the
// six numeral-system locales, and pins the EXACT trigger boundary, so the
// weakness is documented from a second angle (the existing units.stress.test.ts
// documents only the single de/-0.5 case).
// ===========================================================================

// Six locales spanning Western, Arabic-Indic, extended-Persian, Devanagari and
// Bengali numeral systems + the two RTL scripts. The minus glyph differs per
// locale (ASCII U+002D vs U+2212 MINUS SIGN) and RTL formatters prepend
// invisible bidi controls, so sign detection must be glyph-tolerant.
const TAGS = ["de", "en", "hi", "ar", "fa", "bn"] as const;

// Every minus-like glyph an Intl formatter may emit for these locales:
//   U+002D HYPHEN-MINUS, U+2212 MINUS SIGN, U+FE63 small, U+FF0D fullwidth.
const MINUS_GLYPHS = /[-−﹣－]/;

/** True if a formatted number string carries a leading negative sign, after
 *  stripping the invisible bidi/format controls RTL locales inject around it. */
function hasMinus(s: string): boolean {
  // U+061C ARABIC LETTER MARK, U+200E/U+200F LRM/RLM, U+2066-2069 isolates,
  // U+202A-202E embeddings/overrides — all presentational, never part of value.
  const stripped = s.replace(/[؜‎‏⁦-⁩‪-‮]/g, "");
  return MINUS_GLYPHS.test(stripped);
}

const SYSTEMS: UnitSystem[] = ["metric", "imperial"];

// ---------------------------------------------------------------------------
// Ground truth: confirm the two JS coercion paths really disagree on -0,
// independent of any Weathervio code. If this ever stops holding, the whole
// premise of the weakness is void and these tests should be revisited.
// ---------------------------------------------------------------------------
describe("signed-zero ground truth (platform behaviour the bug rests on)", () => {
  it("Math.round produces a NEGATIVE zero for inputs in [-0.5, 0)", () => {
    for (const x of [-0.5, -0.49, -0.4, -0.1, -1e-9]) {
      expect(Object.is(Math.round(x), -0)).toBe(true);
    }
    // …and a POSITIVE zero for non-negative inputs that round to zero.
    for (const x of [0, 0.1, 0.49]) {
      expect(Object.is(Math.round(x), -0)).toBe(false);
    }
  });

  it("template-literal coercion of -0 drops the sign, Intl keeps it", () => {
    const negZero = Math.round(-0.5);
    expect(`${negZero}`).toBe("0"); // legacy untagged path
    // Intl renders the sign for the Western locales used by the tagged path.
    expect(new Intl.NumberFormat("en").format(negZero)).toBe("-0");
    expect(new Intl.NumberFormat("de").format(negZero)).toBe("-0");
  });
});

// ---------------------------------------------------------------------------
// Boundary mapping: enumerate exactly which valid temperatures hit -0 in each
// system. These are ordinary near-freezing readings, NOT contrived inputs.
// ---------------------------------------------------------------------------
describe("which valid temperatures round to negative zero", () => {
  it("metric: every celsius in [-0.5, 0) rounds to -0 °C", () => {
    for (const c of [-0.5, -0.49, -0.25, -0.1, -0.001]) {
      const v = Math.round(toTemp(c, "metric"));
      expect(Object.is(v, -0)).toBe(true);
    }
    // -0.6 rounds to -1 (not zero); 0 and above never produce signed zero.
    expect(Object.is(Math.round(toTemp(-0.6, "metric")), -0)).toBe(false);
    expect(Object.is(Math.round(toTemp(0, "metric")), -0)).toBe(false);
  });

  it("imperial: celsius mapping to °F in [-0.5, 0) rounds to -0 °F", () => {
    // toTemp(c,'imperial') = c*1.8+32. Solve c*1.8+32 ∈ [-0.5,0):
    //   c ∈ [-18.055…, -17.777…)  → e.g. -17.8, -17.9, -18.0 all give -0 °F.
    for (const c of [-17.8, -17.9, -18.0]) {
      const f = toTemp(c, "imperial");
      expect(f).toBeGreaterThanOrEqual(-0.5);
      expect(f).toBeLessThan(0);
      expect(Object.is(Math.round(f), -0)).toBe(true);
    }
    // -17.5 °C → +0.5 °F rounds to +1 (well clear of the -0 band).
    expect(Object.is(Math.round(toTemp(-17.5, "imperial")), -0)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// The two code paths must agree for the SAME input. After the signed-zero fix
// (units.ts:69,75 collapse -0 → +0 via `+ 0`), they now agree on the -0 band:
// neither emits a spurious minus. These assert the CORRECT (fixed) behaviour.
// ---------------------------------------------------------------------------
describe("untagged vs tagged path agreement on the -0 band", () => {
  // Sanity: away from the -0 band the two paths AGREE in value (positive zero,
  // and a normal negative). These are plain passing assertions.
  it("paths agree for inputs that do NOT hit signed zero (+0 and -1)", () => {
    // +0.3 °C → +0 °C: both render an unsigned zero.
    expect(hasMinus(fmtTemp(0.3, "metric", false, "en"))).toBe(false);
    expect(fmtTemp(0.3, "metric", false)).toBe("0");
    // -0.6 °C → -1 °C: BOTH paths legitimately carry a minus (real negative).
    expect(hasMinus(fmtTemp(-0.6, "metric", false, "en"))).toBe(true);
    expect(fmtTemp(-0.6, "metric", false)).toBe("-1");
  });

  // FIXED (metric, de): localized path now prints "0°", matching the untagged path.
  it("fmtTemp(-0.5,'metric','de') agrees with the untagged path", () => {
    expect(fmtTemp(-0.5, "metric", true, "de")).toBe(fmtTemp(-0.5, "metric", true));
  });

  // FIXED (imperial, en): -17.9 °C → -0 °F no longer shows a spurious minus.
  it("fmtTemp(-17.9,'imperial','en') agrees with the untagged path", () => {
    expect(fmtTemp(-17.9, "imperial", true, "en")).toBe(fmtTemp(-17.9, "imperial", true));
  });

  // FIXED across ALL six locales × both systems on a representative -0 input.
  // The -0 collapse means neither path emits a spurious minus anywhere: we
  // collect any offenders and assert there are NONE (the desired invariant).
  it("NO locale/system emits a spurious minus on a -0 reading", () => {
    const offenders: string[] = [];
    const cases: { c: number; system: UnitSystem }[] = [
      { c: -0.5, system: "metric" },
      { c: -0.1, system: "metric" },
      { c: -17.9, system: "imperial" },
      { c: -18.0, system: "imperial" },
    ];
    for (const { c, system } of cases) {
      // Untagged path is the source of truth for what the user SHOULD see.
      const legacy = fmtTemp(c, system, false);
      expect(legacy.includes("-")).toBe(false); // legacy never shows -0
      for (const tag of TAGS) {
        const tagged = fmtTemp(c, system, false, tag);
        if (hasMinus(tagged)) offenders.push(`${system} ${c} ${tag} -> ${JSON.stringify(tagged)}`);
      }
    }
    // Invariant now holds: the -0 collapse means zero offenders across the set.
    expect(offenders).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Scope check: the same -0 hazard exists in fmtSpeed (identical Math.round +
// fmtNum/`${v}` split). Wind speed is non-negative in practice, but toSpeed is
// the identity for metric and a positive scale for imperial, so a -0 km/h input
// would surface the same divergence. We DOCUMENT it to delimit the blast radius.
// ---------------------------------------------------------------------------
describe("fmtSpeed shares the -0 path (blast-radius note)", () => {
  it("fmtSpeed on a genuinely non-negative speed is unaffected (passing case)", () => {
    for (const tag of TAGS) {
      expect(hasMinus(fmtSpeed(0, "metric", tag))).toBe(false);
      expect(hasMinus(fmtSpeed(12.4, "imperial", tag))).toBe(false);
    }
    expect(fmtSpeed(0, "metric")).toBe("0");
  });

  // FIXED: a -0.4 km/h reading (e.g. a signed gust delta passed by mistake) now
  // prints "0" on BOTH paths — the -0 collapse applies to fmtSpeed too.
  it("fmtSpeed(-0.4,'metric','de') agrees with the untagged path", () => {
    expect(fmtSpeed(-0.4, "metric", "de")).toBe(fmtSpeed(-0.4, "metric"));
  });
});
