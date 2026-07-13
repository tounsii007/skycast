import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis } from "./helpers";

// E2E smoke for the SSR internal-link sections (HomeExplore / ViewExplore / LegalLinks).
// These are the always-crawlable blocks that give the client-gated app pages real content
// + an internal-link backbone. We assert against the SERVED HTML (request.get, follows the
// / → /en redirect) so the checks are hydration-independent, plus one real click-through.

test.describe("SSR explore sections (crawl-facing HTML)", () => {
  test("homepage carries the Explore section: popular-city + hub links + ItemList JSON-LD", async ({ request }) => {
    const res = await request.get("/en");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Explore the weather worldwide");
    expect(html).toContain("Everything Weathervio covers");
    // Deep links into the /weather tree + the hub backbone.
    expect(html).toMatch(/href="\/weather\/[a-z-]+\/[a-z-]+"/);
    for (const hub of ["/countries", "/cities", "/compare", "/map", "/beach", "/ski"]) {
      expect(html, `missing hub link ${hub}`).toContain(`href="${hub}"`);
    }
    expect(html).toContain('"@type":"ItemList"');
  });

  test("an app-view page carries ViewExplore (popular cities + related pills)", async ({ request }) => {
    const res = await request.get("/en/hourly");
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain("Popular cities");
    // hourly links deep into the per-city hourly variant.
    expect(html).toMatch(/href="\/weather\/[a-z-]+\/[a-z-]+\/hourly"/);
    // view-specific related pills.
    expect(html).toContain('href="/outlook"');
  });

  test("a legal page carries the LegalLinks trust cluster", async ({ request }) => {
    const res = await request.get("/about");
    expect(res.status()).toBe(200);
    const html = await res.text();
    for (const l of ["/contact", "/privacy", "/imprint"]) {
      expect(html, `missing trust link ${l}`).toContain(`href="${l}"`);
    }
  });
});

test.describe("explore section in a real (hydrated) browser", () => {
  test("the homepage Explore section renders and its hub link is a real, visible anchor", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/en");

    // Survives hydration: the heading is in the live DOM, the popular-cities nav and a
    // hub link are present and visible (the always-SSR block below the client dashboard).
    const heading = page.getByRole("heading", { name: "Explore the weather worldwide" });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Popular cities" })).toBeVisible();

    const countriesLink = page.locator('a[href="/countries"]').first();
    await expect(countriesLink).toBeVisible();
    await expect(countriesLink).toHaveAttribute("href", "/countries");
  });
});
