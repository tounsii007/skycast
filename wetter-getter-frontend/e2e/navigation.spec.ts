import { test, expect } from "@playwright/test";

// Primary navigation must be live (proves hydration + client routing), and the
// deep section routes must render.
test.describe("navigation — section routes", () => {
  test("clicking a primary nav link navigates client-side", async ({ page }) => {
    await page.goto("/de");
    // "Stündlich" (hourly) is the sidebar nav on desktop; .first() picks it over
    // the footer duplicate. Proves hydration + Next client-side routing.
    await page.getByRole("link", { name: "Stündlich" }).first().click();
    await expect(page).toHaveURL(/\/de\/stundenwetter/);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });

  test.describe("section pages render", () => {
    for (const seg of ["regenradar", "wetterkarten", "stundenwetter", "unwetterwarnungen", "sonne-mond"]) {
      test(`/de/${seg}`, async ({ page }) => {
        const res = await page.goto(`/de/${seg}`);
        expect(res?.ok()).toBeTruthy();
        await expect(page.getByRole("heading").first()).toBeVisible();
        await expect(page).toHaveTitle(/WetterGetter|Wetter|Regen|Pollen|Sonne|Karte/i);
      });
    }
  });
});
