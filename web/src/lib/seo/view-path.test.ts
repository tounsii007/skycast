import { describe, it, expect } from "vitest";
import { viewPath, riverViewPath, placeSlug, placeCountrySlug, withLangPrefix, BARE_SLUG_VIEWS } from "./view-path";
import { cityPath } from "./place-format";
import { countrySlugFromCode } from "@/lib/slug";
import { RIVERS, resolveRiverPlace, riverPaths } from "./flood-rivers";
import type { City } from "@/lib/world-cities";

const city = (o: Partial<City>): City => ({ name: "X", countryCode: "DE", lat: 0, lon: 0, pop: 100_000, ...o });

// The four defects this module exists to make impossible, measured live on 2026-08-29. Each one is
// a URL that was actually served, so each case below states the URL, not just a shape.
describe("view-path — the live 29.08. canonicals", () => {
  // /flood-risk/turkey/sanl-urfa answered 200 with a self-canonical on that dead slug. `sanl-urfa`
  // was retired by the 17.08. glyph migration; the store now says `sanliurfa`.
  it("Şanlıurfa: names the live slug from the resolved place, never the dead one", () => {
    const sanliurfa = city({ name: "Şanlıurfa", countryCode: "TR", slug: "sanliurfa", pop: 449_549 });
    expect(viewPath("uv-index", sanliurfa)).toBe("/uv-index/turkiye/sanliurfa");
    expect(viewPath("flood-risk", sanliurfa)).toBe("/flood-risk/turkiye/sanliurfa");
    expect(viewPath("weather", sanliurfa)).toBe("/weather/turkiye/sanliurfa");
    // The request may still arrive on the alias; nothing in the API accepts a request segment, so
    // the dead slug cannot reach the output at all.
    expect(viewPath("flood-risk", sanliurfa)).not.toContain("sanl-urfa");
  });

  // /climate/munich canonicalised to /climate/munchen — the page used slugify(name), the sitemap
  // the store's curated exonym.
  it("München: /climate uses the store slug, not slugify(name)", () => {
    const munich = city({ name: "München", countryCode: "DE", slug: "munich" });
    expect(viewPath("climate", munich)).toBe("/climate/munich");
    expect(viewPath("climate-risk", munich)).toBe("/climate-risk/munich");
    expect(viewPath("climate", munich, "future")).toBe("/climate/munich/future");
    expect(viewPath("best-time-to-visit", munich)).toBe("/best-time-to-visit/munich");
    expect(viewPath("climate", munich)).not.toBe("/climate/munchen");
  });

  // /climate/369490429 canonicalised to https://weathervio.com/climate/ — the HUB — because
  // slugify("桂城街道") is "". 732,909 inhabitants, indexable, in the sitemap.
  it("桂城街道: an unslugifiable name never yields the hub", () => {
    const withStoreSlug = city({ name: "桂城街道", countryCode: "CN", slug: "369490429", pop: 732_909 });
    expect(viewPath("climate", withStoreSlug)).toBe("/climate/369490429");

    // And with nothing usable at all: null, so the caller must decide — never "/climate/".
    const noSlug = city({ name: "桂城街道", countryCode: "CN", pop: 732_909 });
    expect(placeSlug(noSlug)).toBeNull();
    expect(viewPath("climate", noSlug)).toBeNull();
    expect(viewPath("climate-risk", noSlug)).toBeNull();
    expect(viewPath("uv-index", noSlug)).toBeNull();
    expect(viewPath("climate", noSlug, "heat-risk")).toBeNull();
  });

  // /flood-risk/Turkey/Sakarya answered 200 with a mixed-case self-canonical and 70 hreflang
  // entries pointing at it. The curated pair comes from the register, so the casing of the request
  // is irrelevant.
  it("Sakarya: a river's canonical is the curated pair, whatever case was requested", () => {
    const lower = resolveRiverPlace(["turkey", "sakarya"]);
    const mixed = resolveRiverPlace(["Turkey", "Sakarya"]);
    expect(lower).not.toBeNull();
    expect(mixed).not.toBeNull();
    expect(riverViewPath("flood-risk", mixed!)).toBe("/flood-risk/turkey/sakarya");
    expect(riverViewPath("flood-risk", lower!)).toBe(riverViewPath("flood-risk", mixed!));
    expect(riverViewPath("river-weather", mixed!)).toBe("/river-weather/turkey/sakarya");
    // TR is one of the four drifting countries: the derived slug would be a URL in no sitemap.
    expect(viewPath("flood-risk", { name: "Sakarya", countryCode: "TR", slug: "sakarya" })).toBe("/flood-risk/turkiye/sakarya");
    expect(riverViewPath("flood-risk", mixed!)).not.toBe("/flood-risk/turkiye/sakarya");
  });

  // Position 2 of the /de/uv-index/turkey/elmal breadcrumb pointed at .../weather/turkiye/elmali
  // while position 3 pointed at .../uv-index/turkey/elmal — two place identities in ONE list.
  // One resolved place through one function cannot produce two.
  it("Elmalı: the /weather crumb and the view crumb name the same place", () => {
    const elmali = city({ name: "Elmalı", countryCode: "TR", slug: "elmali" });
    expect(withLangPrefix(viewPath("weather", elmali)!, "de")).toBe("/de/weather/turkiye/elmali");
    expect(withLangPrefix(viewPath("uv-index", elmali)!, "de")).toBe("/de/uv-index/turkiye/elmali");
  });
});

describe("view-path — shapes", () => {
  it("country-segmented views mirror cityPath exactly (the sitemap's own construction)", () => {
    const samples = [
      city({ name: "München", countryCode: "DE", slug: "munich" }),
      city({ name: "Barcelona", countryCode: "ES" }),
      city({ name: "Şanlıurfa", countryCode: "TR", slug: "sanliurfa" }),
      city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", shadowed: true, region: "hesse" }),
      city({ name: "Gießen", countryCode: "DE", slug: "giessen" }),
    ];
    for (const view of ["uv-index", "flood-risk", "pollen", "air-quality-history", "weather-history"]) {
      for (const c of samples) {
        expect(viewPath(view, c)).toBe(cityPath(c).replace("/weather/", `/${view}/`));
      }
    }
  });

  it("a shadowed twin keeps its region-qualified 3-segment URL", () => {
    const twin = city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", shadowed: true, region: "hesse" });
    expect(viewPath("uv-index", twin)).toBe("/uv-index/germany/hesse/friedberg");
    expect(viewPath("weather", twin)).toBe("/weather/germany/hesse/friedberg");
    // The primary of the same name holds the 2-segment URL — the twin must never claim it.
    const primary = city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", region: "bavaria" });
    expect(viewPath("uv-index", primary)).toBe("/uv-index/germany/friedberg");
  });

  it("a shadowed place with no region slug returns null rather than the primary's URL", () => {
    const orphanTwin = city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", shadowed: true });
    expect(viewPath("uv-index", orphanTwin)).toBeNull();
    expect(viewPath("weather", orphanTwin)).toBeNull();
  });

  it("BARE_SLUG_VIEWS drop the country segment; everything else keeps it", () => {
    const c = city({ name: "München", countryCode: "DE", slug: "munich" });
    for (const view of BARE_SLUG_VIEWS) expect(viewPath(view, c)).toBe(`/${view}/munich`);
    expect(viewPath("uv-index", c)).toBe("/uv-index/germany/munich");
  });

  it("rejects an unpublishable segment instead of emitting a hole", () => {
    const c = city({ name: "München", countryCode: "DE", slug: "munich" });
    expect(viewPath("", c)).toBeNull();
    expect(viewPath("UV-Index", c)).toBeNull();
    expect(viewPath("climate", c, "")).toBeNull();
    expect(viewPath("climate", c, "Future")).toBeNull();
    // A capitalised or blank store slug is treated as absent — this is the /Turkey/Sakarya class.
    expect(placeSlug(city({ name: "München", slug: "Munich" }))).toBe("munchen");
    expect(placeCountrySlug(city({ countryCode: "" }))).toBeNull();
    // ICU answers "Unknown Region" for an unassigned code, which slugs to a country hub that does
    // not exist. Real codes are unaffected — Kosovo's non-standard XK still resolves.
    expect(countrySlugFromCode("ZZ")).toBe("unknown-region");
    expect(placeCountrySlug(city({ countryCode: "ZZ" }))).toBeNull();
    expect(viewPath("uv-index", city({ name: "Nowhere", countryCode: "ZZ" }))).toBeNull();
    expect(placeCountrySlug(city({ countryCode: "XK" }))).toBe("kosovo");
  });

  it("withLangPrefix is mechanical — en and en-US stay bare", () => {
    expect(withLangPrefix("/climate/munich", "en")).toBe("/climate/munich");
    expect(withLangPrefix("/climate/munich", "en-US")).toBe("/climate/munich");
    expect(withLangPrefix("/climate/munich", undefined)).toBe("/climate/munich");
    expect(withLangPrefix("/climate/munich", "de")).toBe("/de/climate/munich");
  });
});

describe("view-path — curated rivers", () => {
  it("every river route riverPaths() advertises is reproducible from the resolved place", () => {
    for (const view of ["flood-risk", "river-weather"] as const) {
      const advertised = new Set(riverPaths(view));
      for (const r of RIVERS) {
        const place = resolveRiverPlace([r.country, r.slug]);
        expect(place, `${r.country}/${r.slug} must resolve`).not.toBeNull();
        const path = riverViewPath(view, place!);
        expect(advertised.has(path!), `${path} is not in riverPaths("${view}")`).toBe(true);
      }
    }
  });

  it("exactly 4 of 96 river countries drift from the derived slug (9 of 385 entries)", () => {
    // Measured 2026-08-29 and pinned here: these nine are the whole reason the curated pair may not
    // be replaced by countrySlugFromCode(). If a river is added for a fifth drifting country this
    // fails, which is the moment to look — not months later in Search Console.
    const drifting = new Map<string, string>();
    for (const r of RIVERS) if (r.country !== countrySlugFromCode(r.countryCode)) drifting.set(r.countryCode, r.country);
    const entries = RIVERS.filter((r) => r.country !== countrySlugFromCode(r.countryCode));
    expect(new Set(RIVERS.map((r) => r.countryCode)).size).toBe(96);
    expect(RIVERS.length).toBe(385);
    expect([...drifting.keys()].sort()).toEqual(["BA", "CD", "MM", "TR"]);
    expect(entries.length).toBe(9);
  });

  it("refuses to build a river path from an incomplete curated pair", () => {
    expect(riverViewPath("flood-risk", { slug: "sakarya" })).toBeNull();
    expect(riverViewPath("flood-risk", { countrySlugOverride: "turkey" })).toBeNull();
    expect(riverViewPath("flood-risk", {})).toBeNull();
    expect(resolveRiverPlace(["turkey"])).toBeNull();
    expect(resolveRiverPlace(["turkey", "not-a-river"])).toBeNull();
  });

  it("viewPath honours the override too, so a river never lands on a derived country slug", () => {
    const congo = resolveRiverPlace(["dr-congo", "congo"]);
    expect(congo).not.toBeNull();
    expect(congo!.countrySlugOverride).toBe("dr-congo");
    expect(viewPath("flood-risk", congo!)).toBe("/flood-risk/dr-congo/congo");
    expect(countrySlugFromCode("CD")).toBe("congo-kinshasa");
  });
});
