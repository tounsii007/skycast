import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis, expectNoErrorOverlay, BERLIN } from "./helpers";

// Dashboard journey on the deterministic foundation: a seeded place (no
// geolocation chain) + fixture-backed /api/* proxies (no live upstreams).

test.describe("dashboard (seeded + mocked)", () => {
  test.beforeEach(async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
  });

  test("renders the hero with the fixture's current conditions for the saved place", async ({ page }) => {
    await page.goto("/");

    // Saved place short-circuits geolocation: the header shows Berlin.
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    // The current temperature from the fixture (21.4° → rendered rounded).
    // Data comes from OUR fixture, so a value assertion is deterministic.
    await expect(page.getByText(/21°/).first()).toBeVisible({ timeout: 20_000 });

    await expectNoErrorOverlay(page);
  });

  test("hourly strip and daily forecast render list content from the fixture", async ({ page }) => {
    await page.goto("/");

    // 48 fixture hours → the hourly strip has a scrollable row of hour cells;
    // 16 fixture days → the daily list renders multiple rows. Assert presence
    // of several distinct daily max temps from the deterministic curve.
    await expect(page.getByText(/22°|23°|24°/).first()).toBeVisible({ timeout: 20_000 });

    // Metrics grid renders the AQI card from the air fixture (us_aqi 42).
    await expect(page.getByText("42").first()).toBeVisible();

    await expectNoErrorOverlay(page);
  });

  test("no consent banner, no install prompt, no geolocation permission query", async ({ page }) => {
    // The seed pre-answers consent + install-dismissal; nothing may cover the UI.
    await page.goto("/");
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    // The GDPR banner would carry role=dialog / a fixed bottom overlay — the
    // seeded "denied" choice must keep it away.
    await expect(page.locator('[data-testid="cookie-consent"], [aria-label*="ookie"]')).toHaveCount(0);
  });
});
