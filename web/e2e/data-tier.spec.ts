import { test, expect } from "@playwright/test";

test.describe("PostgreSQL → Java → Next integration", () => {
  test.skip(process.env.E2E_DB !== "1", "requires the disposable places fixture");

  test("localized search resolves an alias to its canonical city", async ({ request }) => {
    const response = await request.get("/de/search?q=muenchen", { maxRedirects: 0 });
    expect([307, 308]).toContain(response.status());
    expect(response.headers().location).toMatch(/\/de\/weather\/germany\/munich$/);
  });

  test("the city sitemap contains fixture cities and excludes the tiny shadow", async ({ request }) => {
    const response = await request.get("/sitemaps/cities-0.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();
    expect(xml).toContain("/weather/germany/berlin</loc>");
    expect(xml).toContain("/weather/germany/munich</loc>");
    expect(xml).not.toContain("/weather/germany/bavaria/berlin</loc>");
  });

  test("unknown places have real 404 semantics", async ({ request }) => {
    const response = await request.get("/weather/germany/definitely-not-a-real-place-xyz");
    expect(response.status()).toBe(404);
  });
});
