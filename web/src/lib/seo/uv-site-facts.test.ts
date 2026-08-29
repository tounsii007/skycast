import { describe, it, expect } from "vitest";
import {
  daylightDrift,
  minutesOfDay,
  solarNoonOffsetMin,
  uvSiteFacts,
  uvSiteParagraph,
  type UvSite,
} from "./uv-site-facts";
import { UV_SITE_FACT_DATA } from "./uv-site-facts-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

/** Seven days with the same sunrise/sunset unless a test moves them. */
const days = (o: { rise?: (i: number) => string; set?: (i: number) => string; uv?: number; clear?: number } = {}) =>
  Array.from({ length: 7 }, (_, i) => ({
    uvMax: o.uv ?? 6,
    uvClearMax: o.clear ?? 6.6,
    sunrise: o.rise ? o.rise(i) : `2026-06-0${i + 1}T06:00`,
    sunset: o.set ? o.set(i) : `2026-06-0${i + 1}T18:00`,
  }));

/** A twelve-hour curve whose integral is `fill` × peak × 12. */
const curve = (values: number[]) =>
  values.map((uv, i) => ({ time: `2026-06-01T${String(6 + i).padStart(2, "0")}:00`, uv }));

/** Peak 6 over twelve daylight hours, with an integral of 0.397 × peak × daylength — between the
 *  two dose thresholds (0.32 and 0.46) and therefore silent.
 *
 *  The first version of this curve claimed 0.40 in its comment and actually computed 0.647, which
 *  put the "unremarkable on every measure" baseline above the doseBroad threshold. The fill is
 *  now computed rather than asserted: every value here was checked against the engine's own
 *  thresholds before it was written down.
 *
 *  The rest of the baseline is unremarkable too: solar noon falls exactly at twelve, the week is
 *  flat, the cloud tax is 9 %, and UV 3 is reached two hours after sunrise. */
const MID_CURVE = [0.2, 0.5, 1.2, 2.4, 4, 6, 6, 4, 2.4, 1.2, 0.5, 0.2];

const site = (o: Partial<UvSite> = {}): UvSite => ({
  name: "Testville",
  days: days(),
  todayHours: curve(MID_CURVE),
  peakUv: 6,
  protectStart: "08:00",
  ...o,
});

const kinds = (s: UvSite) => uvSiteFacts("en", s).map((f) => f.kind);

describe("uv site facts", () => {
  it("stays silent on a site that is unremarkable on every measure", () => {
    expect(kinds(site())).toEqual([]);
  });

  // ── clock ─────────────────────────────────────────────────────────────────
  it("reads true solar noon out of the two fields the page never opens", () => {
    // sunrise + sunset over two is the real solar noon, equation of time and summer time
    // included, out of days[].sunrise and days[].sunset — which appear NOWHERE in the component.
    expect(solarNoonOffsetMin("2026-06-01T06:00", "2026-06-01T18:00")).toBe(0);
    expect(solarNoonOffsetMin("2026-06-01T07:30", "2026-06-01T22:30")).toBe(180);
    expect(minutesOfDay("08:15")).toBe(495);
    expect(minutesOfDay("2026-06-01T08:15")).toBe(495);
  });

  it("sets the late threshold high enough that summer time cannot trip a continent", () => {
    // This is the sharpest decision in the file. Summer time shifts a whole continent by +60 min
    // at once, so a symmetric ±30 threshold would hand ~20,000 European pages the same sentence
    // every July with only the digits moving.
    const berlin = site({ days: days({ rise: () => "2026-06-01T05:06", set: () => "2026-06-01T20:18" }) }); // +66
    expect(kinds(berlin)).not.toContain("noonLate");
    const vigo = site({ days: days({ rise: () => "2026-06-01T07:35", set: () => "2026-06-01T22:35" }) }); // +155
    expect(kinds(vigo)).toContain("noonLate");
    // Early has no such tailwind and may sit closer in.
    const recife = site({ days: days({ rise: () => "2026-06-01T05:20", set: () => "2026-06-01T16:20" }) }); // −40
    expect(kinds(recife)).toContain("noonEarly");
  });

  it("says nothing about noon in polar day or polar night", () => {
    expect(solarNoonOffsetMin("2026-06-01T00:01", "2026-06-01T23:59")).toBeNull();
    expect(solarNoonOffsetMin("2026-06-01T11:50", "2026-06-01T12:05")).toBeNull();
    expect(solarNoonOffsetMin(null, "2026-06-01T18:00")).toBeNull();
  });

  // ── burden ────────────────────────────────────────────────────────────────
  it("reports the area under the curve, which the peak alone cannot tell you", () => {
    // Two places can share a peak and differ twofold in what a whole day adds up to. The page
    // prints the peak five times over and the area never.
    const broad = site({ todayHours: curve([2, 4, 5.5, 6, 6, 6, 6, 6, 6, 5.5, 4, 2]) });
    const f = uvSiteFacts("en", broad).find((x) => x.kind === "doseBroad")!;
    expect(f).toBeTruthy();
    // 59 UV-index hours / peak 6 = 9.8 equivalent hours at full strength.
    expect(f.vars.eqHours).toBe("9.8");
    // 1 UV-index hour is 90 J/m² and 1 SED is 100 J/m² — a defined unit, not an invented one.
    expect(f.vars.sed).toBe("53");
    expect(kinds(site({ todayHours: curve([0.1, 0.2, 0.5, 1.2, 3, 6, 6, 3, 1.2, 0.5, 0.2, 0.1]) }))).toContain("doseNarrow");
  });

  it("will not divide a winter day that never gets going", () => {
    expect(kinds(site({ peakUv: 1.2 }))).not.toContain("doseNarrow");
    expect(kinds(site({ todayHours: curve(MID_CURVE).slice(0, 8) }))).not.toContain("doseBroad");
  });

  // ── cloud ─────────────────────────────────────────────────────────────────
  it("takes the cloud tax over the WEEK, because today's comparison is already printed", () => {
    // uv.todayNote prints today's peak against today's clear-sky peak, and a tile prints the
    // current clear-sky value. The seven daily clear-sky maxima reach the DOM only through a
    // client tooltip, so the week is unspent.
    const cloudy = site({ days: days({ uv: 5, clear: 8 }) });
    const f = uvSiteFacts("en", cloudy).find((x) => x.kind === "cloudTaxHigh")!;
    // The value arrives through fmtPercent, so the sign and its spacing belong to the language —
    // the test asserts the NUMBER, not one locale's way of writing it. Passing a bare integer and
    // letting 34 sentences write "%" themselves is what put a plain space in front of the sign in
    // five languages and a space in front of the English one, which must be tight.
    expect(f.vars.tax).toMatch(/38/);
    expect(f.vars.days).toBe("7");
    const clear = site({ days: days({ uv: 8, clear: 8.2 }) });
    const g = uvSiteFacts("en", clear).find((x) => x.kind === "cloudTaxLow")!;
    expect(g).toBeTruthy();
    expect(g.vars.close).toBe("7");
  });

  it("throws out a model pair that would invent a negative tax", () => {
    const inconsistent = site({ days: days({ uv: 8, clear: 6 }) });
    expect(kinds(inconsistent)).not.toContain("cloudTaxHigh");
    expect(kinds(inconsistent)).not.toContain("cloudTaxLow");
  });

  // ── daylight ──────────────────────────────────────────────────────────────
  it("reads how fast the daylight window is moving, and at which end", () => {
    const lengthening = site({
      days: days({
        rise: (i) => `2026-03-0${i + 1}T0${6 - Math.floor(i / 3)}:${String(30 - i * 2).padStart(2, "0")}`,
        set: (i) => `2026-03-0${i + 1}T18:${String(10 + i * 2).padStart(2, "0")}`,
      }),
    });
    const drift = daylightDrift(lengthening.days)!;
    expect(drift.driftMinPerDay).toBeGreaterThan(1.8);
    expect(kinds(lengthening)).toContain("daysLengthening");
  });

  it("goes quiet near the solstices — and that is why it is one of five, not one of two", () => {
    // Within about three weeks of either solstice the drift is under threshold for the WHOLE
    // pool at once. A family that can vanish everywhere simultaneously must not be load-bearing.
    expect(kinds(site())).not.toContain("daysLengthening");
    expect(kinds(site())).not.toContain("daysShortening");
    expect(daylightDrift(days().slice(0, 2))).toBeNull();
  });

  // ── grace ─────────────────────────────────────────────────────────────────
  it("measures the run-up from sunrise to UV 3 as a DURATION, never as clock times", () => {
    // protectStart is already a tile and sunrise is nowhere, so the reader cannot reconstruct
    // either from the sentence.
    const oslo = site({ protectStart: "11:00" }); // sunrise 06:00 → 5 h
    const f = uvSiteFacts("en", oslo).find((x) => x.kind === "graceLong")!;
    expect(f.vars.lead).toBe("5.0");
    expect(Object.keys(f.vars)).not.toContain("protectStart");
    expect(kinds(site({ protectStart: "07:00" }))).toContain("graceShort");
    // No protection window at all: the page has its own copy for that.
    expect(kinds(site({ protectStart: null }))).not.toContain("graceShort");
  });

  // ── the paragraph ─────────────────────────────────────────────────────────
  it("never puts two facts of one family in a paragraph", () => {
    const loud = site({
      days: days({ rise: () => "2026-06-01T07:35", set: () => "2026-06-01T22:35", uv: 5, clear: 8 }),
      todayHours: curve([2, 4, 5.5, 6, 6, 6, 6, 6, 6, 5.5, 4, 2]),
      protectStart: "11:00",
    });
    const p = uvSiteParagraph("en", loud, 5)!;
    expect(p).toBeTruthy();
    expect((p.match(/solar noon/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/erythemal/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/clear-sky/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/daylight window/g) ?? []).length).toBeLessThanOrEqual(1);
    expect((p.match(/reaches 3|protection threshold/g) ?? []).length).toBeLessThanOrEqual(1);
  });

  it("is stable for a site and different between sites", () => {
    const a = site({ name: "Alpha", days: days({ rise: () => "2026-06-01T07:35", set: () => "2026-06-01T22:35" }) });
    const b = site({ name: "Beta", protectStart: "07:00", days: days({ uv: 8, clear: 8.2 }) });
    expect(uvSiteParagraph("en", a)).toBe(uvSiteParagraph("en", a));
    expect(uvSiteParagraph("en", a)).not.toBe(uvSiteParagraph("en", b));
  });

  it("never prints a clock time, and never a value the page already carries", () => {
    // Index, band name, today's peak AND its time, clear-sky UV, the protection window, the
    // weakest and strongest day, all seven maxima, latitude, solar elevation, longest day.
    for (const dict of Object.values(UV_SITE_FACT_DATA)) {
      for (const [key, tpl] of Object.entries(dict)) {
        expect(tpl, key).not.toMatch(/\{(uv|peak|peakTime|band|clear|from|to|lat|time|start|end)\}/);
        // A literal "HH:mm" would be a clock time smuggled into the copy.
        expect(tpl, key).not.toMatch(/\b\d{1,2}:\d{2}\b/);
      }
    }
  });

  it("keeps the two caveats that must survive translation", () => {
    // The hourly grid gives grace a ±0.5 h resolution, and the dose sentences describe a
    // QUANTITY OF RADIATION rather than advice about skin.
    expect(UV_SITE_FACT_DATA.en.graceLong).toMatch(/about/);
    expect(UV_SITE_FACT_DATA.en.graceShort).toMatch(/about/);
    for (const kind of ["doseBroad", "doseNarrow"] as const) {
      expect(UV_SITE_FACT_DATA.en[kind]).toMatch(/erythemal/);
      expect(UV_SITE_FACT_DATA.en[kind]).not.toMatch(/burn|skin|sunscreen/i);
    }
  });

  it("stays silent in a language that has no copy", () => {
    expect(uvSiteParagraph("xx" as "en", site({ protectStart: "11:00" }))).toBeNull();
  });

  it("ships the paragraph in every SEO language", () => {
    const missing = ["en", ...TRANSLATION_LANGS].filter((l) => !UV_SITE_FACT_DATA[l]);
    expect(missing).toEqual([]);
  });

  it("ships the same kinds in every language it has", () => {
    const en = Object.keys(UV_SITE_FACT_DATA.en).sort();
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(UV_SITE_FACT_DATA)) {
      const got = Object.keys(d).sort();
      if (got.join(",") !== en.join(",")) drift.push(`${lang}: ${got.length} kinds, expected ${en.length}`);
    }
    expect(drift).toEqual([]);
  });

  it("keeps the placeholders of every sentence identical to English", () => {
    const tok = (x: string) => (x.match(/\{[a-zA-Z]+\}/g) ?? []).sort().join(",");
    const drift: string[] = [];
    for (const [lang, d] of Object.entries(UV_SITE_FACT_DATA)) {
      for (const [kind, tpl] of Object.entries(d)) {
        const en = UV_SITE_FACT_DATA.en[kind as "graceLong"]!;
        if (tok(tpl as string) !== tok(en)) drift.push(`${lang}.${kind}: ${tok(tpl as string)} vs ${tok(en)}`);
      }
    }
    expect(drift).toEqual([]);
  });

  it("gives every language its own wording", () => {
    const dupes: string[] = [];
    for (const kind of Object.keys(UV_SITE_FACT_DATA.en)) {
      const seen = new Map<string, string>();
      for (const [lang, d] of Object.entries(UV_SITE_FACT_DATA)) {
        const tpl = d[kind as "graceLong"];
        if (!tpl) continue;
        const prev = seen.get(tpl);
        if (prev) dupes.push(`${kind}: ${prev} and ${lang} ship the same sentence`);
        else seen.set(tpl, lang);
      }
    }
    expect(dupes).toEqual([]);
  });

  it("fills every placeholder in every language it ships", () => {
    const sites = [
      site({ days: days({ rise: () => "2026-06-01T07:35", set: () => "2026-06-01T22:35", uv: 5, clear: 8 }), todayHours: curve([2, 4, 5.5, 6, 6, 6, 6, 6, 6, 5.5, 4, 2]), protectStart: "11:00" }),
      site({ days: days({ rise: () => "2026-06-01T05:20", set: () => "2026-06-01T16:20", uv: 8, clear: 8.2 }), todayHours: curve([0.1, 0.2, 0.5, 1.2, 3, 6, 6, 3, 1.2, 0.5, 0.2, 0.1]), protectStart: "06:00" }),
    ];
    const leaks: string[] = [];
    for (const lang of Object.keys(UV_SITE_FACT_DATA)) {
      for (const s of sites) {
        const p = uvSiteParagraph(lang as "en", s, 5);
        if (p && /\{\w+\}/.test(p)) leaks.push(`${lang}: ${p.match(/\{\w+\}/)![0]}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
