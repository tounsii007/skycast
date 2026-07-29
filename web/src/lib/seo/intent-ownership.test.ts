import { describe, it, expect } from "vitest";
import {
  INTENT_OWNERSHIP,
  PAGE_TYPES,
  intentFor,
  anchorTextFor,
  isForbiddenAnchor,
  exampleTitle,
  exampleH1,
  routeFamilyPageType,
  type SeoPageType,
} from "./intent-ownership";
// Real, pure (server-only-free) title sources — the registry is bound to these so its
// examples can't silently drift from what pages actually render.
import { seoDict } from "./i18n-seo";
import { variantStrings } from "./forecast-variant";

const CITY = "Berlin";
const COUNTRY = "Germany";

// Tokenize an English title/intent to comparable content words (drop the substituted
// city/country and generic weather stopwords that legitimately recur everywhere).
const STOP = new Set([
  "the", "and", "for", "of", "in", "a", "to", "with", "weather", "forecast", "{city}", "{country}",
  "berlin", "germany", "&", "—", "-", "per", "by",
]);
const tokens = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 1 && !STOP.has(w)),
  );
const jaccard = (a: Set<string>, b: Set<string>) => {
  const inter = [...a].filter((x) => b.has(x)).length;
  const uni = new Set([...a, ...b]).size;
  return uni === 0 ? 0 : inter / uni;
};

describe("intent-ownership registry — completeness", () => {
  it("every page type has a well-formed entry keyed by its own name", () => {
    for (const pt of PAGE_TYPES) {
      const d = intentFor(pt);
      expect(d.pageType).toBe(pt);
      expect(d.primaryIntent.trim().length).toBeGreaterThan(4);
      expect(d.allowedAnchorTerms.length).toBeGreaterThan(0);
      expect(d.titleExampleEn).toContain("{city}");
    }
  });

  it("Object key matches the entry's pageType field (no copy-paste drift)", () => {
    for (const [key, d] of Object.entries(INTENT_OWNERSHIP)) expect(d.pageType).toBe(key);
  });

  it("every indexable page type declares required modules (data-driven info-gain contract)", () => {
    for (const pt of PAGE_TYPES) {
      if (intentFor(pt).canonicalPolicy === "noindex") continue;
      expect(intentFor(pt).requiredModules.length, `${pt} required modules`).toBeGreaterThan(0);
    }
  });
});

describe("intent-ownership registry — no cannibalization", () => {
  it("no two page types share the same primary intent", () => {
    const seen = new Map<string, SeoPageType>();
    for (const pt of PAGE_TYPES) {
      const key = intentFor(pt).primaryIntent.toLowerCase().trim();
      expect(seen.has(key), `duplicate primary intent "${key}" (${seen.get(key)} vs ${pt})`).toBe(false);
      seen.set(key, pt);
    }
  });

  it("primary intents are pairwise sufficiently distinct (token overlap < 0.5)", () => {
    for (let i = 0; i < PAGE_TYPES.length; i++) {
      for (let j = i + 1; j < PAGE_TYPES.length; j++) {
        const a = tokens(intentFor(PAGE_TYPES[i]).primaryIntent);
        const b = tokens(intentFor(PAGE_TYPES[j]).primaryIntent);
        expect(jaccard(a, b), `${PAGE_TYPES[i]} vs ${PAGE_TYPES[j]} primary intent`).toBeLessThan(0.5);
      }
    }
  });

  it("title examples are unique and pairwise distinct (token overlap < 0.5)", () => {
    const titles = PAGE_TYPES.map((pt) => exampleTitle(pt, CITY));
    expect(new Set(titles).size).toBe(titles.length);
    for (let i = 0; i < PAGE_TYPES.length; i++) {
      for (let j = i + 1; j < PAGE_TYPES.length; j++) {
        const a = tokens(INTENT_OWNERSHIP[PAGE_TYPES[i]].titleExampleEn);
        const b = tokens(INTENT_OWNERSHIP[PAGE_TYPES[j]].titleExampleEn);
        expect(jaccard(a, b), `${PAGE_TYPES[i]} vs ${PAGE_TYPES[j]} title`).toBeLessThan(0.5);
      }
    }
  });

  it("H1 examples are unique across page types", () => {
    const h1s = PAGE_TYPES.map((pt) => exampleH1(pt, CITY, COUNTRY));
    expect(new Set(h1s).size).toBe(h1s.length);
  });

  it("a type's allowed anchors never intersect its own forbidden anchors", () => {
    for (const pt of PAGE_TYPES) {
      const d = intentFor(pt);
      for (const allow of d.allowedAnchorTerms) {
        expect(isForbiddenAnchor(pt, allow), `${pt}: "${allow}" is both allowed and forbidden`).toBe(false);
      }
    }
  });
});

describe("intent-ownership registry — targeted ownership rules", () => {
  it("climate does not claim the 'today/now' intent; it claims averages/normals", () => {
    const p = intentFor("climate").primaryIntent.toLowerCase();
    expect(p).not.toMatch(/\btoday\b|\bnow\b/);
    expect(p).toMatch(/average|normal|climate|seasonal/);
  });

  it("city-weather does not claim best-time / historical / climate-average intents", () => {
    const p = intentFor("city-weather").primaryIntent.toLowerCase();
    expect(p).not.toMatch(/best time|historical|climate average|by month/);
    expect(p).toMatch(/current|forecast/);
  });

  it("city-weather forbids the sibling anchors (climate / best-time / historical)", () => {
    expect(isForbiddenAnchor("city-weather", "Berlin climate")).toBe(true);
    expect(isForbiddenAnchor("city-weather", "best time to visit Berlin")).toBe(true);
    expect(isForbiddenAnchor("city-weather", "historical weather Berlin")).toBe(true);
  });

  it("climate forbids the 'weather today' anchor", () => {
    expect(isForbiddenAnchor("climate", "Berlin weather today")).toBe(true);
  });

  it("air-quality and pollen do not cannibalize each other", () => {
    expect(isForbiddenAnchor("air-quality", "Berlin pollen forecast")).toBe(true);
    expect(isForbiddenAnchor("pollen", "Berlin air quality")).toBe(true);
  });
});

describe("intent-ownership registry — bound to the real title sources", () => {
  it("registry city-weather examples match i18n-seo seoDict('en')", () => {
    const dict = seoDict("en");
    expect(exampleTitle("city-weather", CITY)).toBe(dict.metaTitle(CITY));
    expect(exampleH1("city-weather", CITY, COUNTRY)).toBe(dict.h1(CITY, COUNTRY));
  });

  it("the real city-weather title differs from the real hourly-variant title", () => {
    const cityTitle = seoDict("en").metaTitle(CITY);
    const hourlyTitle = variantStrings("en").metaTitle.hourly(CITY);
    expect(cityTitle).not.toBe(hourlyTitle);
    expect(jaccard(tokens(cityTitle), tokens(hourlyTitle))).toBeLessThan(0.5);
  });
});

describe("intent-ownership registry — policy matches route indexability", () => {
  // Routes that render genuinely unique, indexable content (self-canonical when data exists). If a
  // route indexes, its OWNING intent must not declare canonicalPolicy "noindex" — otherwise the
  // registry and the route silently disagree. This is the aviation drift the report flagged: the
  // airport-weather/[iata] route indexes, but the registry once said aviation = noindex, and the
  // older test only compared TITLES, never the policy against the route. Now it does.
  const INDEXABLE_ROUTES = [
    "/airport-weather/eddf",
    "/weather/germany/berlin",
    "/climate/germany/berlin",
    "/air-quality/germany/berlin",
  ];
  it("no indexable route resolves to a noindex intent", () => {
    for (const r of INDEXABLE_ROUTES) {
      const pt = routeFamilyPageType(r);
      expect(pt, `${r} resolves to a page type`).not.toBeNull();
      expect(intentFor(pt!).canonicalPolicy, `${r} → ${pt} must be indexable`).not.toBe("noindex");
    }
  });

  it("aviation is indexable (airport-weather/[iata] self-canonicals when data exists)", () => {
    expect(intentFor("aviation").canonicalPolicy).toBe("self");
  });
});

describe("anchorTextFor / routeFamilyPageType helpers", () => {
  it("anchorTextFor yields a city-substituted, non-forbidden anchor", () => {
    for (const pt of PAGE_TYPES) {
      for (let i = 0; i < 4; i++) {
        const anchor = anchorTextFor(pt, CITY, i);
        expect(anchor).toContain(CITY);
        expect(anchor).not.toContain("{city}");
        expect(isForbiddenAnchor(pt, anchor)).toBe(false);
      }
    }
  });

  it("resolves route families (with and without a locale prefix) to the owning type", () => {
    expect(routeFamilyPageType("/weather/germany/berlin")).toBe("city-weather");
    expect(routeFamilyPageType("/de/weather/deutschland/berlin")).toBe("city-weather");
    expect(routeFamilyPageType("/climate/germany/berlin")).toBe("climate");
    expect(routeFamilyPageType("/air-quality/germany/berlin")).toBe("air-quality");
    expect(routeFamilyPageType("/airport-weather/eddf")).toBe("aviation");
    expect(routeFamilyPageType("/")).toBeNull();
    expect(routeFamilyPageType("/about")).toBeNull();
  });
});
