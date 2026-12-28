// The /weather fact engine, pinned.
//
// This engine sits on the largest pool on the site — 132,000 canonical URLs — so a rule that fires
// too readily is not a cosmetic problem: it is one sentence handed to tens of thousands of pages.
// Most of what follows therefore tests SILENCE.
import { describe, it, expect } from "vitest";
import { citySiteFacts, citySiteParagraph, dewPoint, COPY_UNDER_REVISION, type CitySite } from "./city-site-facts";
import { CITY_SITE_FACT_DATA } from "./city-site-facts-locales";
// TRANSLATION_LANGS is deliberately NOT imported yet: the coverage test that uses it belongs here
// once this engine's 32 remaining languages land, and adding it now would assert a completeness
// that does not exist.
import { type PageLang } from "./i18n-seo";

/** 168 hours of nothing in particular; each fixture overrides only what it is testing. */
const hours = (over: Partial<{ temperature: number; humidity: number; cloudCover: number; pressure: number; visibility: number }> = {}) =>
  Array.from({ length: 168 }, (_, i) => ({
    time: `2026-08-29T${String(i % 24).padStart(2, "0")}:00`,
    temperature: 18,
    humidity: 60,
    cloudCover: 50,
    // An ORDINARY barometer, not a constant one. A first version held 1013 hPa for 168 hours and
    // `pressureFlat` fired — correctly, since a range of zero is as flat as a week can be. A
    // barometer that does not move at all across a week does not occur; 1005–1020 is what most of
    // the temperate world does most of the time, and nothing may fire on it.
    pressure: 1005 + (i % 16),
    visibility: 15_000,
    ...over,
  }));

/** Sixteen flat days. */
const days = (shift = 0) =>
  Array.from({ length: 16 }, (_, i) => ({ tempMax: 20 + (i >= 8 ? shift : 0), tempMin: 10 + (i >= 8 ? shift : 0) }));

const base: CitySite = { name: "Testort", hours: hours(), days: days() };
const site = (over: Partial<CitySite>): CitySite => ({ ...base, ...over });
const kinds = (s: CitySite) => citySiteFacts("en", s).map((f) => f.kind).sort();

describe("dewPoint", () => {
  it("matches the textbook values", () => {
    // 20 °C at 50 % RH is ~9.3 °C; 30 °C at 80 % is ~26.2 °C. Standard Magnus-Tetens results.
    expect(dewPoint(20, 50)!).toBeCloseTo(9.3, 1);
    expect(dewPoint(30, 80)!).toBeCloseTo(26.2, 1);
    // Saturated air: the dew point IS the temperature.
    expect(dewPoint(15, 100)!).toBeCloseTo(15, 2);
  });

  it("refuses a reported 0 % rather than returning minus infinity", () => {
    // A sensor reporting 0 % is broken, not dry — the logarithm would run away.
    expect(dewPoint(25, 0)).toBeNull();
  });

  it("refuses temperatures outside the formula's valid range", () => {
    expect(dewPoint(-60, 50)).toBeNull();
    expect(dewPoint(70, 50)).toBeNull();
  });
});

describe("pressure", () => {
  it("calls a depression passing overhead", () => {
    const h = hours();
    for (let i = 40; i < 60; i++) h[i].pressure = 988;
    expect(kinds(site({ hours: h }))).toContain("pressureDeepLow");
  });

  it("calls a ridge", () => {
    const h = hours();
    for (let i = 20; i < 90; i++) h[i].pressure = 1031;
    expect(kinds(site({ hours: h }))).toContain("pressureStrongHigh");
  });

  it("calls a flat barometer, which outside the tropics is the rare case", () => {
    const h = hours();
    h.forEach((x, i) => (x.pressure = 1012 + (i % 3)));
    expect(kinds(site({ hours: h }))).toContain("pressureFlat");
  });

  it("says nothing about an ordinary week", () => {
    // 1005–1020 is most of the temperate world most of the time. No kind may fire on it.
    const h = hours();
    h.forEach((x, i) => (x.pressure = 1005 + (i % 16)));
    const k = kinds(site({ hours: h }));
    expect(k).not.toContain("pressureDeepLow");
    expect(k).not.toContain("pressureStrongHigh");
    expect(k).not.toContain("pressureFlat");
  });

  it("will not call two days a week, however clear the signal in them is", () => {
    // Every hour-based sentence says "this week" in all 34 languages. The main forecast carries
    // forecast_days=16, so on the normal path there are 384 hourly points; the MET Norway fallback
    // is a different product with a shorter horizon. A field count of 48 inside a 60-hour array
    // would let two and a half days be described as a week — not a crash, not a wrong number, just
    // a sentence quietly overstating what it read, which is the hardest kind of error to find.
    const short = hours().slice(0, 60);
    short.forEach((h) => (h.pressure = 988));
    const k = kinds(site({ hours: short }));
    expect(k).not.toContain("pressureDeepLow");

    // …and the daily families are NOT gated on it, because they read the daily rows the fallback
    // still carries and their sentence talks about the {days}-day outlook, not about a week.
    expect(kinds(site({ hours: short, days: days(6) }))).toContain("arcWarming");
  });

  it("stays silent when the provider omits pressure, rather than reading undefined as zero", () => {
    // The MET Norway fallback has no pressure. A engine treating that as 0 hPa would announce the
    // deepest low in recorded history on every fallback page.
    const h = hours().map((hour) => { const rest: Partial<typeof hour> = { ...hour }; delete rest.pressure; return rest; });
    expect(kinds(site({ hours: h as CitySite["hours"] }))).not.toContain("pressureDeepLow");
  });
});

describe("moisture", () => {
  it("calls muggy air by its dew point, not its humidity", () => {
    // 28 °C at 70 % gives a dew point of ~22 °C: oppressive. The humidity alone (70 %) would look
    // unremarkable, which is exactly why the dew point is the number worth printing.
    expect(dewPoint(28, 70)!).toBeGreaterThan(18);
    expect(kinds(site({ hours: hours({ temperature: 28, humidity: 70 }) }))).toContain("airMuggy");
  });

  it("does not call a cold, saturated week muggy", () => {
    // 8 °C at 95 % is damp and raw, and its dew point is ~7 °C. Humidity-based rules get this
    // wrong; a dew-point rule does not.
    expect(kinds(site({ hours: hours({ temperature: 8, humidity: 95 }) }))).not.toContain("airMuggy");
  });

  it("calls desert air", () => {
    // 35 °C at 12 % is a depression of ~32 K.
    expect(kinds(site({ hours: hours({ temperature: 35, humidity: 12 }) }))).toContain("airDry");
  });

  it("says nothing about ordinary air", () => {
    const k = kinds(site({ hours: hours({ temperature: 18, humidity: 60 }) }));
    expect(k).not.toContain("airMuggy");
    expect(k).not.toContain("airDry");
  });
});

describe("arc — what the fortnight does as a whole", () => {
  it("reads a warming and a cooling second half", () => {
    expect(kinds(site({ days: days(6) }))).toContain("arcWarming");
    expect(kinds(site({ days: days(-6) }))).toContain("arcCooling");
  });

  it("ignores a shift inside the noise", () => {
    const k = kinds(site({ days: days(1) }));
    expect(k).not.toContain("arcWarming");
    expect(k).not.toContain("arcCooling");
  });

  it("refuses a short forecast, where two halves are not two halves", () => {
    expect(kinds(site({ days: days(6).slice(0, 6) }))).not.toContain("arcWarming");
  });
});

describe("cloud and visibility", () => {
  it("calls a closed sky and a clear one", () => {
    expect(kinds(site({ hours: hours({ cloudCover: 95 }) }))).toContain("cloudPersistent");
    expect(kinds(site({ hours: hours({ cloudCover: 5 }) }))).toContain("cloudBright");
  });

  it("says nothing about a mixed sky, which is most weeks in most places", () => {
    const h = hours();
    h.forEach((x, i) => (x.cloudCover = (i * 37) % 100));
    const k = kinds(site({ hours: h }));
    expect(k).not.toContain("cloudPersistent");
    expect(k).not.toContain("cloudBright");
  });

  it("reads a genuinely low visibility, and says nothing about a clear week", () => {
    const h = hours();
    for (let i = 0; i < 30; i++) h[i].visibility = 2_000;
    expect(kinds(site({ hours: h }))).toContain("visMurky");

    // 24 km is the top of Open-Meteo's scale — the value every current-weather fixture in this
    // repository uses for clear air, and the ceiling the dashboard gauge normalises against. There
    // is deliberately NO kind for it: a clipped number cannot support a claim about how far one can
    // see, and a clear week is already described by `cloudBright`.
    const clear = kinds(site({ hours: hours({ visibility: 24_000 }) }));
    expect(clear.filter((k) => k.startsWith("vis"))).toEqual([]);
  });

  it("stays silent when the provider omits visibility", () => {
    const h = hours().map((hour) => { const rest: Partial<typeof hour> = { ...hour }; delete rest.visibility; return rest; });
    const k = kinds(site({ hours: h as CitySite["hours"] }));
    expect(k).not.toContain("visFar");
    expect(k).not.toContain("visMurky");
  });
});

describe("the paragraph", () => {
  const rich = site({
    hours: hours({ temperature: 28, humidity: 70, cloudCover: 95, pressure: 988, visibility: 3_000 }),
    days: days(6),
  });

  it("takes at most one fact per family, and at most `limit` of them", () => {
    // The FACT layer is unaffected by the revision flag and is asserted either way — the engine's
    // arithmetic was never what failed the review; its sentences were.
    expect(new Set(citySiteFacts("en", rich).map((f) => f.kind)).size).toBe(5);

    if (COPY_UNDER_REVISION) {
      // Asserting the silence means the flag cannot be left on by accident: remove it and these
      // checks resume on the next run.
      expect(citySiteParagraph("en", rich, 2)).toBeNull();
      return;
    }
    const two = citySiteParagraph("en", rich, 2) as string;
    const four = citySiteParagraph("en", rich, 4) as string;
    expect(two).not.toBeNull();
    expect(four.length).toBeGreaterThan(two.length);
  });

  it("returns null for a language with no copy", () => {
    // Asserting that a PARTICULAR language is missing would quietly demand it stay missing — which
    // is what the climate engine's version of this test ended up doing once its translations
    // landed. The contract worth pinning is the branch: an absent dictionary yields null rather
    // than English text inside a localized page.
    expect(citySiteParagraph("xx" as PageLang, rich)).toBeNull();
  });

  it("returns null for an unremarkable week, which is the common case on 132,000 pages", () => {
    expect(citySiteParagraph("en", base)).toBeNull();
  });

  it("leaves no placeholder unfilled", () => {
    if (COPY_UNDER_REVISION) return;
    for (const lang of ["en", "de"] as const) {
      const out = citySiteParagraph(lang, rich, 5);
      expect(out).not.toBeNull();
      expect(out).not.toMatch(/\{\w+\}/);
    }
  });

  it("picks the same facts for the same city every time", () => {
    expect(citySiteParagraph("en", rich, 2)).toBe(citySiteParagraph("en", rich, 2));
  });
});

describe("the copy itself", () => {
  const LANGS = Object.keys(CITY_SITE_FACT_DATA) as Array<keyof typeof CITY_SITE_FACT_DATA>;

  it("has an entry for every kind the engine can emit, in every language present", () => {
    const emitted = new Set<string>();
    const press = [988, 1031, 1013];
    for (const p of press) {
      for (const [t, rh] of [[28, 70], [35, 12]] as const) {
        for (const cc of [95, 5]) {
          for (const vis of [40_000, 3_000]) {
            for (const sh of [6, -6]) {
              const h = hours({ temperature: t, humidity: rh, cloudCover: cc, pressure: p, visibility: vis });
              if (p === 1013) h.forEach((x, i) => (x.pressure = 1012 + (i % 3)));
              for (const f of citySiteFacts("en", site({ hours: h, days: days(sh) }))) emitted.add(f.kind);
            }
          }
        }
      }
    }
    // Ten, not eleven: the `vis` family is one-sided. See the visibility test above.
    expect(emitted.size).toBe(10);
    for (const lang of LANGS) {
      const dict = CITY_SITE_FACT_DATA[lang]!;
      const missing = [...emitted].filter((k) => !dict[k as keyof typeof dict]);
      expect(`${lang}: ${missing.join(",")}`).toBe(`${lang}: `);
    }
  });

  it("uses exactly the placeholders the English value uses, in every language", () => {
    const en = CITY_SITE_FACT_DATA.en!;
    const names = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
    for (const lang of LANGS) {
      if (lang === "en") continue;
      const dict = CITY_SITE_FACT_DATA[lang]!;
      for (const [kind, value] of Object.entries(en)) {
        expect(`${lang}.${kind}: ${names(dict[kind as keyof typeof dict] ?? "").join(",")}`).toBe(
          `${lang}.${kind}: ${names(value).join(",")}`,
        );
      }
    }
  });

  it("never writes a sign the engine already supplies", () => {
    // {dew} and {shift} arrive as "22.1 °C"; {closed} and {clear} as "78 %" or "78%". A template
    // adding its own produces "78 % %", which renders and reads as a typo rather than a bug.
    for (const lang of LANGS) {
      for (const [kind, value] of Object.entries(CITY_SITE_FACT_DATA[lang]!)) {
        const stripped = (value as string).replace(/\{\w+\}/g, "·");
        expect(`${lang}.${kind}`).toBe(stripped.includes("°") ? "" : `${lang}.${kind}`);
        expect(`${lang}.${kind}`).toBe(stripped.includes("%") ? "" : `${lang}.${kind}`);
      }
    }
  });

  it("writes sentences, not fragments — measured per script, not per character", () => {
    // ONE band for all scripts is wrong in principle. CJK carries far more meaning per character,
    // so the same thought is simply shorter on the page: the climate engine's identical test
    // rejected a perfectly good Japanese sentence at 145 characters against an English-calibrated
    // floor of 150. Measured across that engine's 374 values on 29.08.2026, CJK ran 100-192 and
    // every other script 228-429; these bounds sit outside those with headroom. The sentences here
    // are the same kind and length, so the bands are inherited — and re-measured when this engine's
    // own translations land rather than assumed to have transferred.
    const CJK = new Set(["ja", "zh", "ko"]);
    for (const lang of LANGS) {
      const [lo, hi] = CJK.has(lang as string) ? [80, 260] : [200, 520];
      for (const [kind, value] of Object.entries(CITY_SITE_FACT_DATA[lang]!)) {
        const v = value as string;
        expect(`${lang}.${kind}:${v.length}`).toBe(`${lang}.${kind}:${v.length >= lo && v.length <= hi ? v.length : "AUSSERHALB"}`);
      }
    }
  });
});
