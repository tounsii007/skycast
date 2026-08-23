import { describe, it, expect } from "vitest";
import { jsonLdScript, webPageLd, datasetLd, breadcrumbLd } from "./jsonld";

// jsonLdScript is the XSS boundary for every inline <script type="application/ld+json">
// across the SEO pages (20+ call sites). It must escape "<" so a value (e.g. a city
// name pulled from upstream data) can never break out of the <script> element with
// </script>, while still emitting valid, round-trippable JSON.
describe("jsonLdScript (inline ld+json XSS escaping)", () => {
  it("escapes every '<' as \\u003c so a payload can't break out of the script tag", () => {
    const out = jsonLdScript([{ name: "</script><img src=x onerror=alert(1)>" }]);
    expect(out).not.toContain("<"); // no literal '<' survives
    expect(out.toLowerCase()).not.toContain("</script");
    expect(out).toContain("\\u003c");
  });

  it("still produces valid JSON that round-trips the original data", () => {
    const blocks = [{ "@type": "Place", name: "Aix <test>", n: 3 }];
    // < parses back to '<', so the data is preserved for crawlers.
    expect(JSON.parse(jsonLdScript(blocks))).toEqual(blocks);
  });

  it("escapes '<' in keys as well as values", () => {
    const out = jsonLdScript([{ "<k>": "<v>" }]);
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual([{ "<k>": "<v>" }]);
  });

  it("serializes multiple blocks as a JSON array", () => {
    expect(JSON.parse(jsonLdScript([{ a: 1 }, { b: 2 }]))).toEqual([{ a: 1 }, { b: 2 }]);
  });
});

describe("webPageLd", () => {
  it("links into the site/org entity graph and omits optional fields when unset", () => {
    const ld = webPageLd({ path: "/weather/france/paris", name: "Paris Weather Forecast" }) as Record<string, unknown>;
    expect(ld["@type"]).toBe("WebPage");
    expect(ld.isPartOf).toEqual({ "@id": expect.stringContaining("/#website") });
    expect(ld.publisher).toEqual({ "@id": expect.stringContaining("/#org") });
    expect(ld).not.toHaveProperty("speakable");
    expect(ld).not.toHaveProperty("primaryImageOfPage");
  });

  it("emits a SpeakableSpecification and primaryImageOfPage when provided", () => {
    const ld = webPageLd({
      path: "/weather/france/paris",
      name: "Paris Weather Forecast",
      speakable: ["[data-speakable]"],
      primaryImage: "https://weathervio.com/og/city?c=Paris",
    }) as Record<string, unknown>;
    expect(ld.speakable).toEqual({ "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] });
    expect(ld.primaryImageOfPage).toEqual({ "@type": "ImageObject", url: "https://weathervio.com/og/city?c=Paris" });
  });
});

describe("datasetLd", () => {
  // Regression: Google Search Console flagged "Invalid object type for field isPartOf"
  // because a Dataset's isPartOf pointed at the WebSite node. A Dataset must not carry
  // that; it links to its catalog via includedInDataCatalog (→ DataCatalog).
  it("links its catalog via includedInDataCatalog and never emits isPartOf", () => {
    const ld = datasetLd({
      name: "Bouaké river discharge",
      description: "GloFAS current level, ensemble forecast & climatology",
      path: "/flood-risk/cote-divoire/bouake",
    }) as Record<string, unknown>;
    expect(ld["@type"]).toBe("Dataset");
    expect(ld).not.toHaveProperty("isPartOf");
    expect(ld.includedInDataCatalog).toMatchObject({ "@type": "DataCatalog" });
    expect(ld.creator).toEqual({ "@id": expect.stringContaining("/#org") });
    expect(ld.publisher).toEqual({ "@id": expect.stringContaining("/#org") });
  });

  // Regression: Google Search Console flagged "Missing field 'license'" on Dataset
  // pages. license is a recommended property and must be a license URL.
  it("emits a license URL by default and honours an override", () => {
    const ld = datasetLd({
      name: "Safi rain nowcast",
      description: "15-minute precipitation & hourly rain probability",
      path: "/rain-nowcast/malta/safi",
    }) as Record<string, unknown>;
    expect(ld.license).toBe("https://creativecommons.org/licenses/by/4.0/");

    const custom = datasetLd({
      name: "x",
      description: "y",
      path: "/z",
      license: "https://example.com/terms",
    }) as Record<string, unknown>;
    expect(custom.license).toBe("https://example.com/terms");
  });
});

describe("breadcrumbLd (city → region → city tier)", () => {
  const base = { name: "Serra", countryCode: "BR", lat: -20.13, lon: -40.31, pop: 500_000, slug: "serra" };
  type Item = { position: number; name: string; item: string };
  const items = (ld: object) => (ld as { itemListElement: Item[] }).itemListElement;

  it("inserts the region hub as position 3 (city → 4) when the region is indexable", () => {
    const list = items(breadcrumbLd({ ...base, region: "espirito-santo", regionName: "Espírito Santo", regionHubIndexable: true }));
    expect(list.map((i) => i.position)).toEqual([1, 2, 3, 4]); // sequential, no gap
    expect(list[2]).toMatchObject({ position: 3, name: "Espírito Santo", item: expect.stringContaining("/weather/brazil/espirito-santo") });
    expect(list[3]).toMatchObject({ position: 4, name: "Serra" });
  });

  it("omits the region tier when the hub is NOT indexable (city stays position 3)", () => {
    const list = items(breadcrumbLd({ ...base, region: "espirito-santo", regionName: "Espírito Santo", regionHubIndexable: false }));
    expect(list).toHaveLength(3);
    expect(list.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(list[2]).toMatchObject({ position: 3, name: "Serra" });
    expect(JSON.stringify(list)).not.toContain("espirito-santo");
  });

  it("omits the region tier when the display name is missing, even if indexable", () => {
    expect(items(breadcrumbLd({ ...base, region: "espirito-santo", regionHubIndexable: true }))).toHaveLength(3);
  });

  it("is unchanged for a region-less city (Home / Country / City)", () => {
    const list = items(breadcrumbLd({ ...base }));
    expect(list).toHaveLength(3);
    expect(list[1].item).toContain("/country/brazil");
    expect(list[2]).toMatchObject({ position: 3, name: "Serra" });
  });

  it("renders every rung in the caller's language when crumb labels are passed", () => {
    const list = items(
      breadcrumbLd({ ...base, region: "espirito-santo", regionName: "Espírito Santo", regionHubIndexable: true }, "/ja", {
        home: "天気予報",
        country: "ブラジル",
        region: "エスピリトサント州",
        city: "セーラ",
      }),
    );
    expect(list.map((i) => i.name)).toEqual(["天気予報", "ブラジル", "エスピリトサント州", "セーラ"]);
    // The URLs stay on the /ja twin — a localized label must never point at the English page.
    expect(list.every((i) => i.item.includes("/ja"))).toBe(true);
  });

  it("keeps the English defaults when a caller passes no labels (en pages)", () => {
    const list = items(breadcrumbLd({ ...base }, "", {}));
    expect(list.map((i) => i.name)).toEqual(["Home", "Brazil", "Serra"]);
  });
});
