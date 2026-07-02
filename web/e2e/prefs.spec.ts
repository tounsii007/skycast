import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis, BERLIN } from "./helpers";

// User preference journeys: theme + units toggles must apply immediately AND
// survive a reload (the no-flash script must stamp the stored theme before
// first paint). These are the retention-critical settings paths.

test.describe("theme preference", () => {
  test("toggle flips to light, syncs meta theme-color, survives reload", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/");
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    const toggle = page.getByTestId("theme-toggle");
    await expect(toggle).toBeVisible();
    await toggle.click();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect
      .poll(async () => page.evaluate(() => localStorage.getItem("weathervio.theme")))
      .toBe("light");
    const meta = page.locator('meta[name="theme-color"]');
    await expect(meta).toHaveAttribute("content", "#eef3fb");

    // Reload: the pre-hydration script must stamp light BEFORE React mounts.
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // And back to dark — wait until the toggle reflects the light state
    // (mounted) so the click targets the real preference, not the SSR default.
    const toggleAfter = page.getByTestId("theme-toggle");
    await expect(toggleAfter).toHaveAttribute("aria-pressed", "true");
    await toggleAfter.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("a seeded light preference paints light on first load", async ({ page }) => {
    await seedApp(page, { theme: "light" });
    await mockWeatherApis(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    // aria-pressed mirrors the state on the toggle (pressed = light active).
    await expect(page.getByTestId("theme-toggle")).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("units preference", () => {
  test("°C/°F toggle persists and survives reload", async ({ page }) => {
    await seedApp(page, { units: "metric" });
    await mockWeatherApis(page);
    await page.goto("/");
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    // The units button exposes aria-pressed (pressed = imperial).
    const unitsBtn = page.locator('header button[aria-pressed]').filter({ hasText: "°C" }).first();
    await expect(unitsBtn).toBeVisible();
    await expect(unitsBtn).toHaveAttribute("aria-pressed", "false");
    await unitsBtn.click();
    await expect(unitsBtn).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(async () => page.evaluate(() => localStorage.getItem("weathervio.units")))
      .toBe("imperial");

    await page.reload();
    await expect(
      page.locator('header button[aria-pressed]').filter({ hasText: "°C" }).first(),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
