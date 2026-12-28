import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis } from "./helpers";

// SEO essentials: the crawl-facing plumbing (robots, sitemap index, manifest,
// canonical + hreflang, 404 semantics). These are the pages Google sees —
// a regression here silently costs the 1.3M-page footprint its reach.

test.describe("crawl plumbing", () => {
  test("robots.txt allows /, disallows /api/, points at the sitemap index", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toMatch(/Allow: \//);
    expect(body).toMatch(/Disallow: \/api\//);
    expect(body).toMatch(/Sitemap: .*sitemap/);
  });

  test("the sitemap index serves XML with chunk references", async ({ request }) => {
    // Needs the Postgres place store (cityChunkCount keyset counting) — set
    // E2E_DB=1 in environments where the DB is provisioned and healthy.
    test.skip(process.env.E2E_DB !== "1", "requires the Postgres place store");
    const res = await request.get("/sitemap.xml", { maxRedirects: 0 });
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain("<sitemapindex");
    expect(body).toContain("<loc>");
  });

  test("the legacy sitemap path redirects permanently to the canonical index", async ({ request }) => {
    const res = await request.get("/sitemap-index.xml", { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers().location).toMatch(/\/sitemap\.xml$/);
  });

  test("the PWA manifest is served with app identity + icons", async ({ request }) => {
    const res = await request.get("/manifest.webmanifest");
    expect(res.status()).toBe(200);
    const manifest = await res.json();
    expect(manifest.name).toContain("Weathervio");
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThan(0);
  });
});

test.describe("page-level SEO", () => {
  test("city response contains SEO markup before browser scripts run", async ({ request }) => {
    const path = "/de/weather/germany/berlin";
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    const html = await response.text();
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

    expect(markup).toMatch(/<html\b[^>]*\blang="de-DE"/i);
    expect(markup).toMatch(/<title>[^<]*Berlin[^<]*<\/title>/i);
    expect(markup).toMatch(/<h1\b[^>]*>[^<]*Berlin[^<]*<\/h1>/i);
    expect(markup).toMatch(/<meta\b[^>]*\bname="description"[^>]*>/i);
    expect(markup).toMatch(/<link\b[^>]*\brel="canonical"[^>]*\/de\/weather\/germany\/berlin"/i);

    const structuredData = [...html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    expect(structuredData.length).toBeGreaterThan(0);
    for (const [, body] of structuredData) expect(() => JSON.parse(body)).not.toThrow();
  });

  test("city page emits canonical + JSON-LD", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/weather/germany/berlin");

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute("href", /\/weather\/germany\/berlin$/);

    // Structured data: at least one JSON-LD block naming the City/BreadcrumbList.
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.length).toBeGreaterThan(0);
    expect(ld.join(" ")).toMatch(/"@type":\s*"(City|BreadcrumbList|WebPage)"/);
  });

  test("city page emits a full hreflang set", async ({ page }) => {
    // Needs the Postgres place store, for the same reason as the sitemap spec above — and the
    // chain is worth naming, because the failure looks like an SEO regression and is not one.
    // Without the store `resolveCityLoose` and `resolveCityDbSafe` both answer null, so the page
    // falls back to the live geocode, which returns a COORDINATE STUB: name + lat/lon, population
    // 0, no slug (see lib/seo/resolve-city-server.ts). Population 0 is index tier D, so the route
    // ships `noindex, follow` — correctly — and `alternates.languages` is dropped with it. The
    // page still renders the full forecast, which is why the body-level specs pass alongside this.
    test.skip(process.env.E2E_DB !== "1", "requires the Postgres place store");
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/weather/germany/berlin");

    // hreflang alternates: all SEO languages + x-default (30+ links).
    const alternates = page.locator('link[rel="alternate"][hreflang]');
    expect(await alternates.count()).toBeGreaterThan(25);
    expect(await page.locator('link[rel="alternate"][hreflang="x-default"]').count()).toBe(1);
  });

  test("an unknown city 404s (no soft-200 doorway)", async ({ page }) => {
    // The slug fallback consults the Postgres place store; with a broken/absent
    // DB the page currently 500s (tracked as a hardening task) — gate on a
    // provisioned DB so this asserts the SEO contract, not the local env.
    test.skip(process.env.E2E_DB !== "1", "requires the Postgres place store");
    await seedApp(page);
    const res = await page.goto("/weather/germany/definitely-not-a-real-place-xyz");
    expect(res?.status()).toBe(404);
  });

  test("the homepage social card endpoints respond with images", async ({ request }) => {
    for (const path of ["/opengraph-image", "/twitter-image"]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["content-type"] ?? "", path).toContain("image/png");
    }
  });
});
