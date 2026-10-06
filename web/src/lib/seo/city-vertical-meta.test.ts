// The composed description for the per-CITY verticals, over every view × every language × a
// latitude spread that reaches both polar circles and both sides of the equator.
//
// This is by far the largest surface the composer touches — /uv-index alone is ~57,000 canonical
// URLs — and its failure mode is silent, so the invariants are pinned here rather than trusted:
// the snippet must stay inside the budget, must still say what the page is IN THAT PAGE'S OWN
// LANGUAGE, and must not open with the template every other city in the vertical also ships.
//
// The templates are resolved per language on purpose. Pairing a localized lead with an English
// template is a combination that never ships, and it hides real bugs — a word-boundary clamp
// lands harmlessly inside a spacey English tail, but a Japanese tail has no spaces at all.
import { describe, it, expect } from "vitest";
import { cityVerticalDescription, windowVariantDescription, VIEW_CAP } from "./city-vertical-meta";
import { cityVerticalContext, type ContextView } from "./city-vertical-context";
import { ps } from "./i18n-seo-pages";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";
import { variantStrings } from "./forecast-variant";
import { capitalCityCopy } from "./capital-city-copy";

const LANGS = ["en", ...TRANSLATION_LANGS] as PageLang[];

/** Latitudes chosen for the edges the paragraph generator has to survive: inside both polar
 *  circles (where a winter midday sun is below the horizon), both mid-latitudes, and the equator. */
const PLACES = [
  { name: "Longyearbyen", lat: 78.22, countryCode: "SJ" },
  { name: "Reykjavik", lat: 64.14, countryCode: "IS" },
  { name: "Berlin", lat: 52.52, countryCode: "DE" },
  { name: "Cairo", lat: 30.04, countryCode: "EG" },
  { name: "Singapore", lat: 1.35, countryCode: "SG" },
  { name: "Wellington", lat: -41.29, countryCode: "NZ" },
  { name: "Ushuaia", lat: -54.8, countryCode: "AR" },
];

/** ContextView -> the i18n-seo-pages key whose template that route actually interpolates. */
const PS_VIEWS: Array<[ContextView, string]> = [
  ["air", "aqi.metaDesc"],
  ["farming", "farming.metaDesc"],
  ["fire", "fire.metaDesc"],
  ["flood", "flood.metaDesc"],
  ["confidence", "confidence.metaDesc"],
  ["heat", "heatstress.metaDesc"],
  ["mountain", "mountain.metaDesc"],
  ["rain", "nowcast.metaDesc"],
  ["soaring", "soaring.metaDesc"],
  ["solar", "solar.metaDesc"],
  ["uv", "uv.metaDesc"],
  ["wind", "windenergy.metaDesc"],
  ["outdoor", "outdoor.metaDesc"],
];

/** How much of the template has to survive for the snippet to still say what the page is. */
const INTENT_CHARS = 20;

interface Row { id: string; base: string; out: string }

function rows(): Row[] {
  const out: Row[] = [];
  for (const [view, key] of PS_VIEWS) {
    for (const lang of LANGS) {
      for (const p of PLACES) {
        const base = ps(lang, key, { city: p.name, country: p.countryCode });
        out.push({ id: `${view}/${lang}/${p.name}`, base, out: cityVerticalDescription(view, lang, p, base) });
      }
    }
  }
  return out;
}

describe("per-city vertical meta descriptions", () => {
  it("covers every view the body renders a paragraph for", () => {
    // A view added to city-vertical-context without being wired into its route's metadata is the
    // exact regression this whole change removes; keep the two lists honest about each other.
    const wired = new Set<string>([...PS_VIEWS.map(([v]) => v), "longrange", "faq", "besttime", "ski", "beach", "surf", "tomorrow", "weekend"]);
    const known: ContextView[] = ["uv", "solar", "wind", "farming", "heat", "fire", "rain", "mountain", "ski", "beach", "surf", "soaring", "confidence", "besttime", "flood", "longrange", "air", "outdoor", "tomorrow", "weekend", "faq"];
    expect(known.filter((v) => !wired.has(v))).toEqual([]);
  });

  it("never exceeds the 160-character snippet budget", () => {
    const over = rows().filter((r) => r.out.length > 160).map((r) => `${r.id} (${r.out.length})`);
    expect(over).toEqual([]);
  });

  it("always keeps the opening of the template, in that page's own language", () => {
    const lost = rows().filter((r) => !r.out.includes(r.base.slice(0, INTENT_CHARS))).map((r) => r.id);
    expect(lost).toEqual([]);
  });

  it("opens with the place's own words wherever a paragraph exists", () => {
    // Asserted against the LEAD, not against "does not start with the template": a template and
    // its paragraph often open on the same words — Vietnamese air quality begins "Chất lượng
    // không khí" in both — so "starts with the template" cannot tell the two apart.
    //
    // WHICH lead is the point. The composer now has four language layers in front of the
    // latitude paragraph, and this test has to resolve the SAME precedence or it asserts a lead
    // that never ships. For a long time it got away with the latitude one because all three
    // earlier layers demand a language this test's `en` rows do not use; the capital layer
    // demands English, so Berlin, Cairo and Singapore started leading with their own paragraph
    // and 34 rows went red at once. The right answer is the precedence, not the old lead.
    const bad = rows()
      .filter((r) => {
        const [view, lang, name] = r.id.split("/");
        const place = PLACES.find((p) => p.name === name)!;
        // Through the composer's OWN map, not the raw view name: ContextView calls the radar
        // page "rain" and the capital layer calls it "nowcast", so a test that skips the
        // translation asserts the latitude lead on exactly the three rows that have another one.
        const capView = VIEW_CAP[view as ContextView];
        const cap = capView
          ? capitalCityCopy(capView, lang as PageLang, { name: place.name, countryCode: place.countryCode })
          : undefined;
        const lead = cap ?? cityVerticalContext(view as ContextView, lang as PageLang, place);
        // No paragraph for this language yet → the plain template is the correct output.
        if (!lead) return false;
        return !r.out.startsWith(lead.slice(0, 12));
      })
      .map((r) => r.id);
    expect(bad).toEqual([]);
  });

  it("gives two cities in the same vertical different descriptions", () => {
    // The measurable form of the finding: before this, every city in a vertical shipped ONE
    // sentence with the name swapped. Latitude drives the paragraph, so distinct places differ.
    for (const [view, key] of PS_VIEWS) {
      const outs = PLACES.map((p) => cityVerticalDescription(view, "en", p, ps("en", key, { city: p.name, country: p.countryCode })));
      expect(new Set(outs).size, view).toBe(outs.length);
    }
  });

  it("never leaves a doubled separator or stranded punctuation at the seam", () => {
    // Checked AT the join, not anywhere in the string: Russian and Ukrainian use a spaced em dash
    // as ordinary in-sentence punctuation ("Ветровая система, в которой …, — это пояс …"), so a
    // pattern that flags ", — " anywhere flags correct typography inside the lead.
    const seams = rows()
      .filter((r) => {
        if (r.out.includes("  ") || r.out.includes("— —")) return true;
        const at = r.out.indexOf(r.base.slice(0, INTENT_CHARS));
        if (at < 3) return false; // template absent or at the very start — other tests cover that
        return r.out.slice(at - 3, at) !== " — " || /[\s,;:]$/u.test(r.out.slice(0, at - 3));
      })
      .map((r) => r.id);
    expect(seams).toEqual([]);
  });

  it("falls back to the untouched template when the place has no usable latitude", () => {
    const base = ps("en", "uv.metaDesc", { city: "Nowhere", country: "XX" });
    expect(cityVerticalDescription("uv", "en", { name: "Nowhere", lat: Number.NaN }, base)).toBe(base);
  });

  describe("forecast-window variants", () => {
    it("leads only on /tomorrow and /weekend", () => {
      // The 14-day and hourly variants measured neither thin nor duplicate and carry no paragraph
      // in the body; the bare city page measured 0.10 sibling similarity. None may grow a lead.
      const p = PLACES[2];
      for (const v of ["hourly", "14-day", null, undefined] as const) {
        const base = variantStrings("en").metaDesc.tomorrow(p.name, "Germany");
        expect(windowVariantDescription(v, "en", p, base), String(v)).toBe(base);
      }
    });

    it("leads with the paragraph on the two window variants, inside budget", () => {
      for (const variant of ["tomorrow", "weekend"] as const) {
        for (const lang of LANGS) {
          for (const p of PLACES) {
            const base = variantStrings(lang).metaDesc[variant](p.name, p.countryCode);
            const out = windowVariantDescription(variant, lang, p, base);
            expect(out.length, `${variant}/${lang}/${p.name}`).toBeLessThanOrEqual(160);
            expect(out, `${variant}/${lang}/${p.name}`).toContain(base.slice(0, INTENT_CHARS));
          }
        }
      }
    });
  });
});
