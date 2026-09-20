import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis, BERLIN } from "./helpers";

// User preference journeys: theme + units toggles must apply immediately AND
// survive a reload (the no-flash script must stamp the stored theme before
// first paint). These are the retention-critical settings paths.
//
// BOTH CONTROLS LIVE IN THE TOP-BAR MENU (TopBarMenu), not on the bar itself: appearance is a
// `menuitemcheckbox` (checked = light), units a `menuitemradio` (checked = imperial). This spec
// used to reach for a `theme-toggle` test id and a bare `header button[aria-pressed]` with "°C"
// — neither has existed since the menu was introduced, so all three tests were failing on the
// SELECTOR while the preferences themselves worked. The roles are the durable handle.

/** Open the top-bar menu and return its panel. Retried: a click that lands before hydration is
 *  swallowed by the SSR markup, exactly as in smoke.spec.ts. */
async function openMenu(page: import("@playwright/test").Page) {
  const trigger = page.locator('header button[aria-haspopup="menu"]').first();
  await expect(trigger).toBeVisible();
  await expect(async () => {
    if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click();
    expect(await trigger.getAttribute("aria-expanded")).toBe("true");
  }).toPass({ timeout: 20_000 });
  return page.getByRole("menu").first();
}

test.describe("theme preference", () => {
  test("toggle flips to light, syncs meta theme-color, survives reload", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/");
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    const menu = await openMenu(page);
    const themeRow = menu.getByRole("menuitemcheckbox");
    // checked = LIGHT is active — the default since 03.09.2026.
    await expect(themeRow).toHaveAttribute("aria-checked", "true");
    await themeRow.click();

    // Seit 03.09.2026 ist HELL die Vorgabe — der erste Klick fuehrt also nach DUNKEL,
    // nicht mehr nach hell. Vorher stand hier die umgekehrte Reihenfolge.
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect
      .poll(async () => page.evaluate(() => localStorage.getItem("weathervio.theme")))
      .toBe("dark");
    // The head ships the media-scoped PAIR; the browser reads whichever matches the OS, so the
    // choice has to reach both (lib/theme.ts::applyTheme). Assert the set, not the first tag.
    await expect
      .poll(async () =>
        page
          .locator('meta[name="theme-color"]')
          .evaluateAll((els) => els.map((e) => (e as HTMLMetaElement).content)),
      )
      .toEqual(["#060914", "#060914"]);

    // Neu laden: das No-Flash-Skript muss die gespeicherte Wahl stempeln, BEVOR React mountet.
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Und zurueck nach hell — erst warten, bis der Schalter den gemounteten Zustand zeigt,
    // damit der Klick die echte Praeferenz trifft und nicht die SSR-Vorgabe.
    const menuAfter = await openMenu(page);
    const themeRowAfter = menuAfter.getByRole("menuitemcheckbox");
    await expect(themeRowAfter).toHaveAttribute("aria-checked", "false");
    await themeRowAfter.click();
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
    // aria-checked mirrors the state on the menu row (checked = light active).
    const menu = await openMenu(page);
    await expect(menu.getByRole("menuitemcheckbox")).toHaveAttribute("aria-checked", "true");
  });
});

test.describe("units preference", () => {
  test("°C/°F toggle persists and survives reload", async ({ page }) => {
    await seedApp(page, { units: "metric" });
    await mockWeatherApis(page);
    await page.goto("/");
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    // The units row exposes aria-checked (checked = imperial).
    const menu = await openMenu(page);
    const unitsRow = menu.getByRole("menuitemradio");
    await expect(unitsRow).toBeVisible();
    await expect(unitsRow).toHaveAttribute("aria-checked", "false");
    await unitsRow.click();
    await expect(unitsRow).toHaveAttribute("aria-checked", "true");
    await expect
      .poll(async () => page.evaluate(() => localStorage.getItem("weathervio.units")))
      .toBe("imperial");

    await page.reload();
    const menuAfter = await openMenu(page);
    await expect(menuAfter.getByRole("menuitemradio")).toHaveAttribute("aria-checked", "true");
  });
});
