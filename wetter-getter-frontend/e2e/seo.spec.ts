import { test, expect } from "@playwright/test";

// SEO is a first-class product requirement: every page must carry a canonical
// URL, a description and the correct language for hreflang correctness.
test.describe("seo — head correctness", () => {
  test("home carries canonical, description and og metadata", async ({ page }) => {
    await page.goto("/de");

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    const href = await canonical.getAttribute("href");
    expect(href, "canonical href").toBeTruthy();
    expect(href).toContain("/de");

    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc, "meta description").toBeTruthy();
    expect((desc ?? "").length).toBeGreaterThan(20);

    // Open Graph basics for social/link unfurls
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:type"]')).toHaveCount(1);
  });

  // City pages resolve against the Postgres place store; only assert them when a
  // seeded DB is available (set E2E_DB=1), so the suite stays green in DB-less CI.
  test("a city page is indexable and self-canonical", async ({ page }) => {
    test.skip(!process.env.E2E_DB, "requires a seeded Postgres place store (set E2E_DB=1)");
    await page.goto("/de/wetter/deutschland/berlin");
    // robots must not be noindex on a real, resolvable city
    const robots = await page.locator('meta[name="robots"]').getAttribute("content").catch(() => null);
    if (robots) expect(robots).not.toContain("noindex");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical, "city canonical").toContain("/berlin");
  });
});
