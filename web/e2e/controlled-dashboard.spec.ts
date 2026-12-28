import { expect, test } from "@playwright/test";
import { seedApp } from "./helpers";

test("the dashboard uses controlled data for the selected place and shows its source", async ({ page, baseURL }) => {
  test.skip(!process.env.LOCAL_PREVIEW_FORECAST_MODE_FILE || !baseURL || new URL(baseURL).hostname !== "localhost",
    "requires the local provider fixture");
  test.setTimeout(120_000);
  await seedApp(page, { locale: "de", units: "imperial" });
  await page.route("**/*", route => new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort());
  const legacy: string[] = [];
  const unavailableRoutes = new Set(["/api/forecast", "/api/v1/forecast", "/api/air", "/api/v1/air-quality", "/api/briefs"]);
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (unavailableRoutes.has(path)) legacy.push(path);
  });
  const forecast = page.waitForResponse(response => response.url().endsWith("/api/weather/forecast")
    && response.request().method() === "POST");
  await page.goto("/de");
  const response = await forecast;
  expect(response.status()).toBe(200);
  expect(response.request().postDataJSON()).toMatchObject({ lat: 52.52, lon: 13.405, country: "DE", timezone: "Europe/Berlin" });
  expect(response.headers()["cache-control"]).toContain("no-store");
  const card = page.getByRole("region", { name: "Wettervorhersage", exact: true });
  await expect(card.getByRole("heading", { name: "Berlin" })).toBeVisible();
  await expect(card.getByText("55,4 °F", { exact: true })).toBeVisible();
  await expect(card.locator('a[href="https://www.weatherapi.com/"]')).toBeVisible();
  await expect(card.getByText(/UV/)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Weltweit/i }).first()).toBeVisible();
  expect(legacy).toEqual([]);
});
