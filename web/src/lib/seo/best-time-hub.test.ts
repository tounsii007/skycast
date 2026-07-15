import { describe, it, expect, vi } from "vitest";

// bestTimeSeeds/bestTimeHubLd now stream destinations from the Java-primary lib/db/seo (via
// travel-destinations). Mock it: these tests check the hub metadata/JSON-LD shape + the seed
// slug format, not the data source. looseCitySlug just echoes each place's slug here.
vi.mock("@/lib/db/seo", () => ({
  topWorldCities: async (n: number) =>
    Array.from({ length: Math.min(n, 200) }, (_, i) => ({
      name: `City${i}`, countryCode: "DE", lat: i % 89, lon: i % 179, pop: 1_000_000 - i, slug: `city${i}`,
    })),
  looseCitySlug: async (c: { slug?: string }) => c.slug ?? "x",
}));

import { bestTimeSeeds, bestTimeHubMetadata, bestTimeHubLd } from "./best-time-hub";
import { hasHubLocale } from "./hub-i18n";
import { SITE_URL } from "@/lib/site";

const TRANSLATED = ["de", "fr", "es", "it"].find((l) => hasHubLocale(l))!;
const P = "/best-time-to-visit";

describe("bestTimeSeeds", () => {
  it("resolves a non-empty pool of famous destinations", async () => {
    const seeds = await bestTimeSeeds();
    expect(seeds.length).toBeGreaterThan(10);
    for (const s of seeds.slice(0, 50)) {
      if ("slug" in s) expect(String((s as { slug: string }).slug)).toMatch(/^[a-z0-9]+(?:[/-][a-z0-9]+)*$/);
    }
  });
});

describe("bestTimeHubMetadata — canonical per language", () => {
  it("English → /best-time-to-visit; translated → /<lang>/…; unknown → EN fallback", () => {
    expect(bestTimeHubMetadata("en").alternates?.canonical).toBe(`${SITE_URL}${P}`);
    expect(bestTimeHubMetadata(TRANSLATED).alternates?.canonical).toBe(`${SITE_URL}/${TRANSLATED}${P}`);
    expect(bestTimeHubMetadata("zz").alternates?.canonical).toBe(`${SITE_URL}${P}`);
    expect(String(bestTimeHubMetadata("en").title).length).toBeGreaterThan(0);
  });
});

describe("bestTimeHubLd — structured data", () => {
  it("emits valid JSON with Breadcrumb + ItemList + WebPage and language-prefixed URLs", async () => {
    const en = await bestTimeHubLd("en");
    const types = (JSON.parse(en) as Array<{ "@type": string }>).map((b) => b["@type"]);
    expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "ItemList", "WebPage"]));
    expect(en).toContain(`${SITE_URL}${P}/`);
    expect(await bestTimeHubLd(TRANSLATED)).toContain(`${SITE_URL}/${TRANSLATED}${P}/`);
  });
});
