import { test, expect } from "@playwright/test";

// Locale routing: the root consolidates onto /de, and each locale sets the
// correct html lang for hreflang/SEO correctness.
test.describe("i18n — locale routing", () => {
  test("root redirects to the German home", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/de\/?$/);
  });

  test("/de sets html lang=de", async ({ page }) => {
    await page.goto("/de");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
  });

  test("/en sets html lang=en-GB and still renders", async ({ page }) => {
    const res = await page.goto("/en");
    expect(res?.ok()).toBeTruthy();
    await expect(page.locator("html")).toHaveAttribute("lang", "en-GB");
    await expect(page).toHaveTitle(/WetterGetter/i);
  });
});
