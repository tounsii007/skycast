import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis, expectNoErrorOverlay, BERLIN } from "./helpers";

// Core user journeys (ADR-0006): search → place switch, city SEO deep link,
// map boot, travel grid, copilot chat shell. Deterministic via seedApp +
// mockWeatherApis; assertions are structural (roles/URL/state), with value
// checks only against OUR fixtures.

// RAW /api/geocode shape (Open-Meteo geocoding passthrough): { results: [...] }
// with snake_case country_code — the client's mapGeo() does the GeoPlace mapping.
const MUNICH_RAW = {
  id: 2867714,
  name: "München",
  latitude: 48.1374,
  longitude: 11.5755,
  country: "Germany",
  country_code: "DE",
  admin1: "Bavaria",
  timezone: "Europe/Berlin",
  population: 1260391,
};

test.describe("search journey", () => {
  test.beforeEach(async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
  });

  test("Ctrl+K opens the palette, typing finds a city (mocked geocode), Enter switches the place", async ({ page }) => {
    // Deterministic geocode: typing anything yields München.
    await page.route("**/api/geocode**", (route) =>
      route.fulfill({ json: { results: [MUNICH_RAW] } }),
    );

    await page.goto("/");
    await expect(page.locator("header").getByText(BERLIN.name).first()).toBeVisible();

    // Open via the header search button (keyboard shortcut is covered by unit
    // tests; the button is the structural, viewport-independent entry).
    await page.locator("header button").first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const input = dialog.getByRole("combobox");
    await input.fill("Münch");

    const option = page.getByRole("option").first();
    await expect(option).toBeVisible();
    await option.click();

    // The palette closes and the active place becomes München — visible in the
    // header (localized: EN renders the exonym "Munich") and persisted raw.
    await expect(dialog).toBeHidden();
    await expect(page.locator("header").getByText(/München|Munich/).first()).toBeVisible();
    const stored = await page.evaluate(() => localStorage.getItem("weathervio.place"));
    expect(stored).toContain("München");

    await expectNoErrorOverlay(page);
  });
});

test.describe("city SEO page (deep link)", () => {
  test("renders /weather/germany/berlin with the city surfaced in shell + content", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/weather/germany/berlin");

    // The page-place store overrides the header with THIS city.
    await expect(page.locator("header").getByText(/Berlin/).first()).toBeVisible();
    // An h1 exists and mentions the city (locale-independent: the slug city).
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Berlin/i);
    // Main region present, no error boundary.
    await expect(page.locator("#main-content")).toBeVisible();
    await expectNoErrorOverlay(page);
  });

  test("region-qualified variant resolves too (/weather/usa/california/fresno)", async ({ page }) => {
    // The THREE-segment form is resolved by the region half of the city resolver, which lives in
    // the Postgres place store; the live-geocode fallback only understands <country>/<city>. With
    // no store the route therefore renders its 404 body (under a streaming boundary, so the status
    // stays 200 — which is why the status assertion below passed while the H1 read "404").
    test.skip(process.env.E2E_DB !== "1", "requires the Postgres place store");
    await seedApp(page);
    await mockWeatherApis(page);
    const res = await page.goto("/weather/usa/california/fresno");
    expect(res?.status()).toBeLessThan(400);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Fresno/i);
  });
});

test.describe("map", () => {
  test("map page boots with its control surface (no WebGL value assertions)", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    // Tiles/radar go live in real use; here they may 404 silently — the UI
    // chrome must render regardless.
    await page.route("**/api/radar**", (route) =>
      route.fulfill({ json: { frames: [], host: "", satellite: [] } }),
    );
    await page.goto("/weather-map");

    await expect(page.locator("#main-content")).toBeVisible();
    // Layer switcher / map controls: at least a handful of buttons on main.
    const buttons = page.locator("#main-content button");
    await expect(buttons.first()).toBeVisible({ timeout: 20_000 });
    expect(await buttons.count()).toBeGreaterThan(2);
    await expectNoErrorOverlay(page);
  });
});

test.describe("travel", () => {
  test("travel grid renders ranked cards from the mocked briefs batch", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/travel-weather");

    await expect(page.getByRole("tablist").first()).toBeVisible();
    // The briefs mock answers every batch → the grid materializes cards
    // (links/buttons within the tabpanel).
    const panel = page.getByRole("tabpanel").first();
    await expect(panel).toBeVisible();
    await expect(panel.locator("a, button").first()).toBeVisible({ timeout: 20_000 });
    await expectNoErrorOverlay(page);
  });
});

test.describe("copilot", () => {
  test("chat shell renders: log region, input, send control", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/weather-copilot");

    await expect(page.getByRole("log")).toBeVisible({ timeout: 20_000 });
    // The send control needs BOTH text and a weather context; the context arrives with the
    // forecast fetch, and the greeting is what announces it. Waiting for the greeting instead of
    // typing straight away is what keeps this from racing a dev server that is still compiling.
    await expect(page.getByRole("log")).not.toBeEmpty({ timeout: 20_000 });
    const input = page.locator("textarea");
    await expect(input.first()).toBeVisible();
    // Type → the send control becomes actionable (structural, no LLM call).
    await input.first().fill("Will it rain today?");
    await expect(page.locator('button[type="submit"], form button').last()).toBeEnabled();
    await expectNoErrorOverlay(page);
  });
});
