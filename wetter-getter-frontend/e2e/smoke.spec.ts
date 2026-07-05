import { test, expect } from "@playwright/test";

// Proves the real Next 16 app boots and the dark-luxury shell renders.
test.describe("smoke — app boots and renders", () => {
  test("home (/de) renders the shell, hero and footer", async ({ page }) => {
    await page.goto("/de");

    await expect(page).toHaveTitle(/WetterGetter/i);

    // Brand wordmark (in the sidebar on desktop, the top bar on mobile)
    await expect(page.getByRole("link", { name: /WetterGetter/i }).first()).toBeVisible();

    // Local-weather hero
    await expect(page.getByRole("heading", { name: "Dein lokales Wetter" })).toBeVisible();

    // Footer information architecture
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("heading", { name: "Wetter & Prognosen" })).toBeVisible();
    await expect(footer.getByRole("heading", { name: "Beliebte Städte" })).toBeVisible();

    // Dark-luxury theme is the default
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("the worldwide-weather section renders city cards", async ({ page }) => {
    await page.goto("/de");
    await expect(page.getByRole("heading", { name: "Wetter weltweit" })).toBeVisible();
    // At least a handful of live/fallback city cards
    const cards = page.getByRole("main").getByRole("link");
    expect(await cards.count()).toBeGreaterThan(3);
  });
});
