import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { CITY_SITEMAP_CAP } from "@/lib/seo/search-surface";

// The guard between the two tiers' population floors. Java decides WHICH cities the sitemap lists,
// this tier decides whether a city page is indexable. From 07.09. to 15.09.2026 the api image was
// never rebuilt: it kept the 2.000 floor against the pages' 20.000, and the sitemap advertised
// ~61.000 URLs whose own page said noindex. Every unit test was green, because each tier was right
// on its own — so this test pins the COMBINATION.
const api = vi.hoisted(() => ({ answer: null as null | { count: number; minPop: number | null } }));
vi.mock("@/lib/api/places", () => ({ sitemapCount: async () => api.answer }));

import { PRIMARY_CITY_MIN_POP } from "@/lib/seo/place-format";

// Fresh module per test: the "unknown floor" warning is once-per-process by design.
async function load() {
  vi.resetModules();
  return await import("./seo");
}

describe("sitemap floor guard", () => {
  let error: ReturnType<typeof vi.spyOn>;
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    error = vi.spyOn(console, "error").mockImplementation(() => {});
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  // Die Zahl geht durch — bis zum DECKEL (19.09.2026, CITY_SITEMAP_CAP = 25.000). Er ist eine
  // Crawl-Budget-Entscheidung und keine Indexierungs-Entscheidung: die Staedte darunter bleiben
  // indexierbar, sie werden nur nicht mehr beworben. Begruendung an cityChunkCount.
  it("passes the count through when the api uses the same floor", async () => {
    api.answer = { count: 67_273, minPop: PRIMARY_CITY_MIN_POP };
    const seo = await load();
    expect(await seo.indexableCityPathCount(), "der ungedeckelte Bestand").toBe(67_273);
    expect(await seo.cityChunkCountSafe(4000), "der Deckel greift nicht").toBe(Math.ceil(CITY_SITEMAP_CAP / 4000));
    expect(error).not.toHaveBeenCalled();
  });

  it("accepts a STRICTER api floor", async () => {
    api.answer = { count: 40_000, minPop: PRIMARY_CITY_MIN_POP + 10_000 };
    const seo = await load();
    expect(await seo.cityChunkCountSafe(4000)).toBe(Math.ceil(CITY_SITEMAP_CAP / 4000));
  });

  // Gegenprobe: unter dem Deckel entscheidet weiterhin die Schnittstelle, nicht der Deckel —
  // sonst waere „17 -> 7" auch dann gruen, wenn cityChunkCount gar nicht mehr zaehlte.
  it("laesst einen kleineren Bestand unangetastet", async () => {
    api.answer = { count: 8_000, minPop: PRIMARY_CITY_MIN_POP };
    const seo = await load();
    expect(await seo.cityChunkCountSafe(4000)).toBe(2);
  });

  it("refuses a lower api floor — the 15.09.2026 state — and omits the city chunks loudly", async () => {
    api.answer = { count: 128_587, minPop: 2_000 };
    const seo = await load();
    await expect(seo.indexableCityPathCount()).rejects.toBeInstanceOf(seo.SitemapFloorMismatchError);
    expect(await seo.cityChunkCountSafe(4000)).toBe(0);
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0].join(" "))).toMatch(/2000 is below the page index floor 20000/);
  });

  it("an env of 2000 does not lower our side of the comparison", async () => {
    // The VPS .env carried SITEMAP_MIN_POP=2000 on 15.09.2026; sitemapMinPop() clamps it up.
    vi.stubEnv("SITEMAP_MIN_POP", "2000");
    api.answer = { count: 128_587, minPop: 2_000 };
    const seo = await load();
    expect(seo.sitemapMinPop()).toBe(PRIMARY_CITY_MIN_POP);
    expect(await seo.cityChunkCountSafe(4000)).toBe(0);
  });

  it("an api that does not report its floor is warned about once, not refused", async () => {
    api.answer = { count: 67_273, minPop: null };
    const seo = await load();
    expect(await seo.cityChunkCountSafe(4000)).toBe(Math.ceil(CITY_SITEMAP_CAP / 4000));
    expect(await seo.cityChunkCountSafe(4000)).toBe(Math.ceil(CITY_SITEMAP_CAP / 4000));
    expect(error).not.toHaveBeenCalled();
    expect(warn.mock.calls.filter((c: unknown[]) => String(c[0]).includes("does not report its sitemap floor"))).toHaveLength(1);
  });

  it("an unreachable api is still an outage, not a floor mismatch", async () => {
    api.answer = null;
    const seo = await load();
    expect(await seo.cityChunkCountSafe(4000)).toBe(0);
    expect(error).not.toHaveBeenCalled();
    expect(String(warn.mock.calls[0]?.[0])).toMatch(/place backend unavailable/);
  });
});
