import { describe, it, expect } from "vitest";
import { jsonLdScript, webPageLd, datasetLd, breadcrumbLd, placeLd, countryLd } from "./jsonld";
import type { City } from "@/lib/world-cities";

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

// The breadcrumb beside these nodes has been localized all along; the entity nodes were not.
// Measured live on 04.09.2026 before the fix, /de/weather/austria/vienna served
// BreadcrumbList "Wien" next to City.name "Vienna" and containedInPlace "Austria", under a
// <title> reading "Wetter Wien" — one page making two different claims about one place.
describe("placeLd / countryLd — the entity says what the page says", () => {
  const city = (name: string, cc: string) =>
    ({ name, countryCode: cc, slug: name.toLowerCase(), region: "", regionName: "",
       lat: 48.2, lon: 16.4, pop: 1_900_000, timezone: "Europe/Vienna" }) as unknown as City;

  it("names the city and its country in the page's language", () => {
    const ld = placeLd(city("Vienna", "AT"), "", { city: "Wien", country: "Österreich" }) as Record<string, Record<string, string> & string>;
    expect(ld.name).toBe("Wien");
    expect(ld.containedInPlace.name).toBe("Österreich");
    // The stored name survives as alternateName — that is what keeps ONE entity findable
    // across 34 twins once each twin claims its own `name`.
    expect(ld.alternateName).toBe("Vienna");
  });

  it("does not leak a third language into the node", () => {
    // The store holds "München", so the FRENCH and JAPANESE pages were emitting German.
    // Neither the page language nor English — the one case no reader could explain.
    const fr = placeLd(city("München", "DE"), "", { city: "Munich", country: "Allemagne" }) as Record<string, string>;
    expect(fr.name).toBe("Munich");
    const ja = placeLd(city("München", "DE"), "", { city: "ミュンヘン", country: "ドイツ" }) as Record<string, string>;
    expect(ja.name).toBe("ミュンヘン");
    expect(ja.name).not.toBe("München");
  });

  it("adds nothing where the localized name is the stored one", () => {
    // An alternateName repeating `name` is dead weight in a node that ships twice per page
    // (the <script> and the Next flight payload).
    expect(placeLd(city("Berlin", "DE"), "", { city: "Berlin", country: "Deutschland" })).not.toHaveProperty("alternateName");
    expect(countryLd("US", "", "United States")).not.toHaveProperty("alternateName");
  });

  it("localizes the country page's own subject", () => {
    const de = countryLd("CZ", "", "Tschechien") as Record<string, string>;
    expect(de.name).toBe("Tschechien");
    expect(de.alternateName).toBe("Czechia");
  });

  it("without a language behaves exactly as before", () => {
    // `lang` is optional so any call site not passing it keeps its old output rather than
    // breaking — this pins that promise.
    const ld = placeLd(city("Vienna", "AT"), "") as Record<string, Record<string, string> & string>;
    expect(ld.name).toBe("Vienna");
    expect(ld.containedInPlace.name).toBe("Austria");
    expect(ld).not.toHaveProperty("alternateName");
  });

  // Vom zweiten Gegenlese-Tor der japanischen Charge 6 gefunden (08.10.2026): der Bestandsname
  // ist NICHT immer die andere Schreibweise desselben Ortes. GeoNames fuehrt 八代市 als
  // „Honmachi“ (本町, ein Viertel) und 清水町 als „Fushimi“ — und `alternateName` ist genau das
  // Feld, das Google zur Zusammenfuehrung von Entitaeten liest. Ein `null` vom Aufrufer, der es
  // weiss, unterdrueckt es; `ld-place-labels` setzt es fuer JA_SITZ_SLUGS.
  it("ein null vom Aufrufer unterdrueckt alternateName — und NUR dann", () => {
    const ohne = placeLd(city("Honmachi", "JP"), "", { city: "八代", country: "日本", alternateName: null });
    expect(ohne, "null muss das Feld entfernen").not.toHaveProperty("alternateName");

    // DER ABSTAND: ohne das null traegt dieselbe Stadt den Bestandsnamen weiter. Sonst wuerde
    // dieser Test auch dann gruen bleiben, wenn `alternateName` gar nicht mehr gesetzt wird.
    const mit = placeLd(city("Honmachi", "JP"), "", { city: "八代", country: "日本" }) as Record<string, string>;
    expect(mit.alternateName, "ohne null bleibt es wie bisher").toBe("Honmachi");

    // Und `undefined` ist nicht `null`: ein Aufrufer, der das Feld schlicht nicht kennt, aendert nichts.
    const egal = placeLd(city("Himeji", "JP"), "", { city: "姫路", country: "日本", alternateName: undefined }) as Record<string, string>;
    expect(egal.alternateName).toBe("Himeji");
  });
});
