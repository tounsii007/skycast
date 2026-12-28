import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis } from "./helpers";

for (const width of [320, 768, 1440]) {
  test(`language menu and search remain keyboard accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await seedApp(page, { locale: "de" });
    await mockWeatherApis(page);
    await page.route("**/api/geocode?**", route => route.fulfill({ json: { results: [{
      id: 2925533, name: "Frankfurt am Main", latitude: 50.11, longitude: 8.68,
      country: "Germany", country_code: "DE", timezone: "Europe/Berlin",
    }] } }));
    await page.goto("/de");
    await page.waitForFunction(() => (window as Window & { __wvHydrated?: boolean }).__wvHydrated === true);
    const trigger = page.locator('header [aria-haspopup="menu"]');
    await trigger.click();
    const language = page.getByRole("menuitem", { name: /^Sprache\b/ });
    await language.click();
    const selected = page.getByRole("menuitemradio", { checked: true });
    await expect(selected).toBeFocused();
    await page.keyboard.press("End");
    await expect(page.getByRole("menuitemradio").last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(page.getByRole("menuitem").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(language).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();

    await page.locator('[data-open-search]:visible').first().click();
    await page.getByRole("combobox").fill("Frankfurt");
    await expect(page.getByRole("option").first()).toBeVisible();
    await expect(page.locator('[role="listbox"] button:not([role="option"])')).toHaveCount(0);
    const favorite = page.getByRole("button", { name: /Favorit.*Frankfurt|Frankfurt.*Favorit/ });
    await favorite.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    // A changed query has no selectable results until that query has settled.
    const input = page.getByRole("combobox");
    await input.fill("Frankfurt am Main");
    await input.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("option").first()).toBeVisible();
    // Enter belongs to the text input method while a composition is active.
    await input.evaluate(element => element.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true })));
    await expect(page.getByRole("dialog")).toBeVisible();
    await input.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
