import { describe, it, expect, beforeAll } from "vitest";
import { beachSeeds, beachHubMetadata, beachHubLd } from "./beach-hub";
import { hasHubLocale } from "./hub-i18n";
import { SITE_URL } from "@/lib/site";

// beach-hub → jsonld → locations pulls the ~50 MB dataset; warm it once.
beforeAll(() => {
  beachSeeds();
}, 120_000);

const TRANSLATED = ["de", "fr", "es", "it"].find((l) => hasHubLocale(l))!; // a real translated hub lang

describe("beachSeeds", () => {
  it("resolves the curated beaches to clean seeds", () => {
    const seeds = beachSeeds();
    expect(seeds.length).toBeGreaterThan(50);
    for (const s of seeds.slice(0, 100)) {
      expect(s.cc).toMatch(/^[A-Z]{2}$/);
      expect(s.name.length).toBeGreaterThan(0);
      expect(s.country.length).toBeGreaterThan(0);
      expect(s.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });
  it("has unique slugs (no /beach/<slug> collisions)", () => {
    const slugs = beachSeeds().map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("beachHubMetadata — canonical + hreflang per language", () => {
  it("English canonicalises to the un-prefixed /beach", () => {
    const m = beachHubMetadata("en");
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/beach-weather`);
    expect(String(m.title).length).toBeGreaterThan(0);
    expect(m.alternates?.languages?.["x-default"]).toBe(`${SITE_URL}/beach-weather`);
  });
  it("a translated language canonicalises to /<lang>/beach", () => {
    const m = beachHubMetadata(TRANSLATED);
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/${TRANSLATED}/beach-weather`);
  });
  it("an untranslated/unknown language falls back to the EN canonical", () => {
    expect(beachHubMetadata("zz").alternates?.canonical).toBe(`${SITE_URL}/beach-weather`);
  });
});

describe("beachHubLd — structured data", () => {
  it("emits Breadcrumb + ItemList + CollectionPage as valid JSON", () => {
    const blocks = JSON.parse(beachHubLd("en")) as Array<{ "@type": string; description?: string }>;
    const types = blocks.map((b) => b["@type"]);
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("ItemList");
    // The hub is a directory → CollectionPage (a WebPage subtype) carrying a localized description.
    expect(types).toContain("CollectionPage");
    const coll = blocks.find((b) => b["@type"] === "CollectionPage");
    expect(coll?.description && coll.description.length).toBeGreaterThan(0);
  });
  it("prefixes item + breadcrumb URLs with the language for a translated hub", () => {
    const en = beachHubLd("en");
    expect(en).toContain(`${SITE_URL}/beach-weather/`);
    const loc = beachHubLd(TRANSLATED);
    expect(loc).toContain(`${SITE_URL}/${TRANSLATED}/beach-weather/`);
  });
});
