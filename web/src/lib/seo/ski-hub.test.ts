import { describe, it, expect, beforeAll } from "vitest";
import { skiResortSeeds, skiHubMetadata, skiHubLd } from "./ski-hub";
import { hasHubLocale } from "./hub-i18n";
import { SITE_URL } from "@/lib/site";

beforeAll(() => {
  skiResortSeeds();
}, 120_000);

const TRANSLATED = ["de", "fr", "es", "it"].find((l) => hasHubLocale(l))!;

describe("skiResortSeeds", () => {
  it("resolves the curated resorts to non-empty seeds", () => {
    const seeds = skiResortSeeds();
    expect(seeds.length).toBeGreaterThan(20);
    for (const s of seeds.slice(0, 50)) {
      expect(typeof s).toBe("object");
      if ("slug" in s) expect(String((s as { slug: string }).slug)).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });
});

describe("skiHubMetadata — canonical per language", () => {
  it("English → /ski; translated → /<lang>/ski; unknown → EN fallback", () => {
    expect(skiHubMetadata("en").alternates?.canonical).toBe(`${SITE_URL}/ski-weather`);
    expect(skiHubMetadata(TRANSLATED).alternates?.canonical).toBe(`${SITE_URL}/${TRANSLATED}/ski-weather`);
    expect(skiHubMetadata("zz").alternates?.canonical).toBe(`${SITE_URL}/ski-weather`);
    expect(String(skiHubMetadata("en").title).length).toBeGreaterThan(0);
  });
});

describe("skiHubLd — structured data", () => {
  it("emits valid JSON with Breadcrumb + ItemList + CollectionPage and language-prefixed URLs", () => {
    const types = (JSON.parse(skiHubLd("en")) as Array<{ "@type": string }>).map((b) => b["@type"]);
    expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "ItemList", "CollectionPage"]));
    expect(skiHubLd("en")).toContain(`${SITE_URL}/ski-weather/`);
    expect(skiHubLd(TRANSLATED)).toContain(`${SITE_URL}/${TRANSLATED}/ski-weather/`);
  });
});
