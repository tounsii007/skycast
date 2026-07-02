import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis, expectNoErrorOverlay } from "./helpers";

// i18n / RTL proof (ADR-0006): localized SEO routes carry the right <html
// lang>, RTL languages flip the direction, and the seeded locale drives the
// app views. Structural only — no translated copy is asserted.

test.describe("localized SEO routes", () => {
  test("/de city page: html[lang=de], localized h1 present", async ({ page }) => {
    await seedApp(page, { locale: "de" });
    await mockWeatherApis(page);
    await page.goto("/de/weather/germany/berlin");
    await expect(page.locator("html")).toHaveAttribute("lang", /^de/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Berlin/i);
    await expectNoErrorOverlay(page);
  });

  test("/ar city page: content renders right-to-left", async ({ page }) => {
    await seedApp(page, { locale: "ar" });
    await mockWeatherApis(page);
    await page.goto("/ar/weather/germany/berlin");
    // Either the root or the content wrapper must carry dir=rtl.
    const rtl = page.locator('html[dir="rtl"], [dir="rtl"]');
    await expect(rtl.first()).toBeAttached();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectNoErrorOverlay(page);
  });

  test("app view honors the seeded locale (de) after the cookie-routed redirect", async ({ page }) => {
    await seedApp(page, { locale: "de" });
    await mockWeatherApis(page);
    await page.goto("/");
    // The proxy routes "/" onto the saved locale's prefix.
    await expect(page).toHaveURL(/\/de(\/|$)/);
    await expectNoErrorOverlay(page);
  });
});
