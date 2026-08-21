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
