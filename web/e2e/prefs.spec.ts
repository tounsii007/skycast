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

    // Seit 03.09.2026 ist HELL die Vorgabe — der erste Klick fuehrt also nach DUNKEL,
    // nicht mehr nach hell. Vorher stand hier die umgekehrte Reihenfolge.
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect
      .poll(async () => page.evaluate(() => localStorage.getItem("weathervio.theme")))
      .toBe("dark");
    const meta = page.locator('meta[name="theme-color"]');
    await expect(meta).toHaveAttribute("content", "#060914");

    // Neu laden: das No-Flash-Skript muss die gespeicherte Wahl stempeln, BEVOR React mountet.
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Und zurueck nach hell — erst warten, bis der Schalter den gemounteten Zustand zeigt,
    // damit der Klick die echte Praeferenz trifft und nicht die SSR-Vorgabe.
    const toggleAfter = page.getByTestId("theme-toggle");
    await expect(toggleAfter).toHaveAttribute("aria-pressed", "false");
    await toggleAfter.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  // Betreiberentscheidung 14.09.2026: ohne gespeicherte Wahl folgt der erste Anstrich dem
  // Dunkelmodus des Geraets. Der einzige Test, der das am LAUFENDEN Server prueft.
  for (const scheme of ["light", "dark"] as const) {
    test(`ohne gespeicherte Wahl folgt der erste Anstrich dem System (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await seedApp(page);
      await mockWeatherApis(page);
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
      await expect
        .poll(async () => page.evaluate(() => localStorage.getItem("weathervio.theme")))
        .toBeNull();
    });
  }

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
