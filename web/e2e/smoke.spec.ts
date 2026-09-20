import { test, expect } from "@playwright/test";

// Top-of-pyramid SMOKE tests: prove the real app boots and primary navigation
// works end-to-end in a browser. Everything below the surface (API routes,
// mappers, scoring, component behaviour) is covered by the vitest suite with
// mocked I/O — these specs deliberately assert on structural, locale-independent
// signals (URL, the SKYCAST wordmark, ARIA roles) so they don't break when the
// UI copy or the resolved language changes.

test.describe("SkyCast smoke", () => {
  test("home (dashboard) loads with the shell chrome", async ({ page }) => {
    await page.goto("/");

    // The app shell rendered: brand wordmark + the primary navigation landmark.
    await expect(page.getByText("Weathervio", { exact: false }).first()).toBeVisible();
    await expect(page.getByRole("navigation").first()).toBeVisible();

    // The skip-link (first focusable element) targets the main region — a stable
    // a11y anchor that exists on every page.
    await expect(page.locator("#main-content")).toBeVisible();

    // No client-side crash overlay / Next error boundary.
    await expect(page.locator("text=Application error")).toHaveCount(0);
  });

  test("sidebar navigation routes to the Travel page", async ({ page }) => {
    await page.goto("/");

    // Follow the persistent left-sidebar link to the travel view by its href (copy-proof;
    // href$= because in-app views carry the /<lang>/ prefix since locale routing). The bare
    // /travel segment was renamed to /travel-weather with the descriptive-URL move.
    const travelLink = page.locator('aside a[href$="/travel-weather"]').first();
    await expect(travelLink).toBeVisible();
    await travelLink.click();

    await expect(page).toHaveURL(/\/travel-weather$/);
    // The Travel view renders its category tablist (the Segmented control).
    await expect(page.getByRole("tablist").first()).toBeVisible();
  });

  test("travel category tabs switch the active panel", async ({ page }) => {
    await page.goto("/travel-weather");

    // Exclude the live-data Warnings tab: with zero active warnings it is a
    // no-op target and selecting it is legitimately refused.
    const tabs = page.locator('[role="tab"]:not([id*="warnings"])');
    await expect(tabs.first()).toBeVisible();
    const count = await tabs.count();
    expect(count).toBeGreaterThan(1);

    // The first tab starts selected (roving-tabindex / aria-selected wiring).
    const first = tabs.nth(0);
    const second = tabs.nth(1);
    await expect(first).toHaveAttribute("aria-selected", "true");

    // Activating a different category updates aria-selected and the panel's
    // aria-labelledby link (the panel is re-pointed at the new tab).
    // Retried as a unit: a click that lands in the pre-hydration window is
    // swallowed by the static SSR markup — re-click until React answers.
    await expect(async () => {
      await second.click();
      expect(await second.getAttribute("aria-selected")).toBe("true");
    }).toPass({ timeout: 20_000 });
    await expect(first).toHaveAttribute("aria-selected", "false");

    const panel = page.getByRole("tabpanel").first();
    await expect(panel).toBeVisible();
    const secondId = await second.getAttribute("id");
    expect(secondId).toBeTruthy();
    await expect(panel).toHaveAttribute("aria-labelledby", secondId!);
  });
});
