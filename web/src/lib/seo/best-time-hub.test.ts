import { describe, it, expect, beforeAll } from "vitest";
import { bestTimeSeeds, bestTimeHubMetadata, bestTimeHubLd } from "./best-time-hub";
import { hasHubLocale } from "./hub-i18n";
import { SITE_URL } from "@/lib/site";

beforeAll(() => {
  bestTimeSeeds();
}, 120_000);

const TRANSLATED = ["de", "fr", "es", "it"].find((l) => hasHubLocale(l))!;
const P = "/best-time-to-visit";

describe("bestTimeSeeds", () => {
  it("resolves a non-empty pool of famous destinations", () => {
    const seeds = bestTimeSeeds();
    expect(seeds.length).toBeGreaterThan(10);
    for (const s of seeds.slice(0, 50)) {
      // looseCitySlug qualifies same-name cities with a country/region segment
      // (e.g. "canada/london"), so a slug may contain '/' segment separators.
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
  it("emits valid JSON with Breadcrumb + ItemList + WebPage and language-prefixed URLs", () => {
    const types = (JSON.parse(bestTimeHubLd("en")) as Array<{ "@type": string }>).map((b) => b["@type"]);
    expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "ItemList", "WebPage"]));
    expect(bestTimeHubLd("en")).toContain(`${SITE_URL}${P}/`);
    expect(bestTimeHubLd(TRANSLATED)).toContain(`${SITE_URL}/${TRANSLATED}${P}/`);
  });
});
