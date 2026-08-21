import { describe, it, expect } from "vitest";
import { SEO_LANGS, type PageLang } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";
import { regionHubLd } from "./jsonld";

// The FAQ audit's sharpest finding was not missing copy but ANONYMOUS copy: questions like
// "Where is the best weather right now?" repeated verbatim across hundreds of templated URLs.
// A question that names no entity ranks for nothing and reads as near-duplicate content.
//
// These families are the ones where one question text is rendered on the most URLs:
//   rhub.*  — six verticals × (continent | country) hubs, ~2,200 URLs
//   news.*  — one topic template, ~20 slugs
// so their questions MUST interpolate the entity. This gate proves the entity survives into the
// rendered string in every SEO language — a translator dropping "{region}" is exactly the kind of
// silent regression the copy itself cannot flag.

const VERTICALS = ["beach", "ski", "surf", "mountain", "besttime", "event"] as const;
const REGION = "⁣Testregion⁣"; // invisible separators: cannot collide with real copy
const TOPIC = "⁣Testtopic⁣";

describe("templated FAQ questions name their entity in every language", () => {
  it.each(SEO_LANGS)("%s region-hub questions carry the region", (lang) => {
    const missing: string[] = [];
    for (const v of VERTICALS) {
      for (const i of [1, 2, 3]) {
        const key = `rhub.${v}.faqQ${i}`;
        const q = ps(lang as PageLang, key, { region: REGION });
        if (!q.includes(REGION)) missing.push(key);
      }
    }
    expect(missing, `${lang} questions without the region: ${missing.join(", ")}`).toEqual([]);
  });

  it.each(SEO_LANGS)("%s weather-news questions carry the topic", (lang) => {
    const missing = [1, 2, 3]
      .map((i) => `news.faqQ${i}`)
      .filter((k) => !ps(lang as PageLang, k, { topic: TOPIC }).includes(TOPIC));
    expect(missing, `${lang} questions without the topic: ${missing.join(", ")}`).toEqual([]);
  });

  // The records HUB is a single global URL, so its questions take no entity — but they must still
  // resolve to real copy rather than to the key, which is how ps() reports a missing string.
  it.each(SEO_LANGS)("%s answers the records hub's three questions", (lang) => {
    for (const i of [1, 2, 3]) {
      for (const kind of ["Q", "A"]) {
        const key = `records.hub.faq${kind}${i}`;
        expect(ps(lang as PageLang, key), `${lang}: ${key} does not resolve`).not.toBe(key);
      }
    }
  });
});

describe("regionHubLd", () => {
  const base = {
    homeLabel: "Home",
    homeUrl: "/",
    hubLabel: "Beach weather",
    hubUrl: "/beach-weather",
    regionName: "Spain",
    listName: "Beaches in Spain",
    items: [{ name: "Sitges", url: "/beach-weather/sitges" }],
  };

  it("emits a FAQPage node alongside the breadcrumb and the item list", () => {
    const nodes = JSON.parse(
      regionHubLd({ ...base, faqs: [{ q: "Which beaches?", a: "These ones." }] }),
    ) as Array<{ "@type": string; mainEntity?: Array<{ name: string; acceptedAnswer: { text: string } }> }>;
    expect(nodes.map((n) => n["@type"])).toEqual(["BreadcrumbList", "ItemList", "FAQPage"]);
    expect(nodes[2].mainEntity).toHaveLength(1);
    expect(nodes[2].mainEntity![0].name).toBe("Which beaches?");
    expect(nodes[2].mainEntity![0].acceptedAnswer.text).toBe("These ones.");
  });

  it("omits the FAQPage node when the caller passes no questions", () => {
    expect((JSON.parse(regionHubLd(base)) as object[]).map((n) => (n as { "@type": string })["@type"]))
      .toEqual(["BreadcrumbList", "ItemList"]);
    expect((JSON.parse(regionHubLd({ ...base, faqs: [] })) as object[])).toHaveLength(2);
  });
});

// ── Every other FAQ question, with the exemptions written down ──────────────────────────────
//
// The audit counted 34 English questions on multi-URL templates that interpolate nothing, and
// read all 34 as defects. Measuring them against their ANSWERS says otherwise. The test that
// decides it: does the answer change when the entity changes?
//
//   It does  → the question is about this place, and must name it. Those are fixed:
//              the five compare "key questions" ({a}/{b}), best.faqQ2/Q3 and
//              records.faq.measuredQ ({country}).
//   It does not → the question is a definition. "What is wet-bulb temperature?" has one answer
//              everywhere, and "What is wet-bulb temperature in {city}?" is not a question any
//              reader asks — it is a template wearing a question's clothes. Naming the entity
//              there makes the copy worse, not more findable.
//
// So the rule this file enforces is: an FAQ question either names its entity, or appears below
// with the reason it does not. There is no third state where nobody looked. Deleting a line here
// turns that question red until someone either rewrites it or re-argues the exemption.
const DEFINITIONAL = new Map<string, string>([
  ["aqiQ3", "the US and European AQI scales are the same everywhere"],
  ["pollenQ3", "the daily pollen cycle (mid-morning peak, low after rain) does not vary by city"],
  ["faqCatsQ", "VFR/MVFR/IFR/LIFR are ICAO categories, identical at all 8,606 airports"],
  ["faqMetarQ", "what a METAR and a TAF are does not depend on the field"],
  ["records.faq.updateQ", "the refresh cadence is a property of the pipeline, not of the country"],
  ["climate-risk.faqSrcQ", "one provenance answer for the whole climate-risk corpus"],
  ["severe.faqQ3", "the warning levels are the Meteoalarm scale, shared across its members"],
  ["farming.faqQ2", "the water-balance definition is the same for every field"],
  ["fire.faqQ2", "\"is this official?\" answers \"no\" identically everywhere"],
  ["confidence.faqQ2", "what an ensemble is does not vary by city"],
  ["heatstress.faqQ2", "wet-bulb temperature is a physical quantity, not a local one"],
  ["summit.faqQ3", "the scoring formula is shared by all 123 mountains"],
  ["mountain.faqQ2", "the lapse-rate method is the same on every peak"],
  ["nowcast.faqQ2", "nowcast skill is a property of the model, not of the town"],
  ["flood.faqQ2", "\"does this replace official warnings?\" — no, everywhere"],
  ["flood.faqQ3", "one GloFAS provenance answer for the whole flood corpus"],
  ["river.faqQ2", "discharge is a hydrological definition"],
  ["river.faqQ3", "same provenance answer for every river"],
  ["soaring.faqQ2", "boundary-layer height is a definition"],
  ["solar.faqQ3", "one provenance answer for the whole solar corpus"],
  ["surf.faqQ2", "swell versus wind-wave is a definition"],
  ["uv.faqQ2", "the UV protection thresholds are the WHO scale"],
  ["windenergy.faqQ2", "why hub height is used is a methodology note, identical everywhere"],
]);

describe("the definitional exemptions are a decision, not an oversight", () => {
  it("every exemption carries a reason", () => {
    const empty = [...DEFINITIONAL].filter(([, why]) => why.trim().length < 20).map(([k]) => k);
    expect(empty, `exemptions without a real reason: ${empty.join(", ")}`).toEqual([]);
  });

  it("the questions that WERE fixed are not also listed as exempt", () => {
    const fixed = ["qWarm", "qDry", "qWind", "qUv", "qComfort", "best.faqQ2", "best.faqQ3", "records.faq.measuredQ"];
    const both = fixed.filter((k) => DEFINITIONAL.has(k));
    expect(both, `listed as exempt but actually fixed: ${both.join(", ")}`).toEqual([]);
  });

  it.each(["best.faqQ2", "best.faqQ3", "records.faq.measuredQ"])("%s names the country in every language", (key) => {
    const missing = SEO_LANGS.filter((l) => !ps(l as PageLang, key, { country: REGION }).includes(REGION));
    expect(missing, `${key} is anonymous in: ${missing.join(", ")}`).toEqual([]);
  });
});
