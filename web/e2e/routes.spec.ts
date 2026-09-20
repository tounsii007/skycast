import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis, expectNoErrorOverlay } from "./helpers";

// Route boot matrix (ADR-0006): every major surface must serve (<400), mount
// its main region and stay free of the error boundary. Purely structural —
// no copy, no data values — so it survives i18n and content changes.
//
// The matrix is the E2E answer to "56 routes, 4 smoke tests": a cheap,
// wide net that catches broken imports, crashed server components and
// route-level regressions on every surface at once.

// The DESCRIPTIVE paths the app-view URLs were moved to. The bare segments this list used to
// name (/map, /travel, /pro, …) 404 BY DESIGN: the rename shipped 301s, then dropped them again
// because the app had never been published, so there were no indexed old URLs to preserve.
// The matrix kept asking for them regardless — thirteen red tests that were reading a decision,
// not a defect.
const APP_VIEWS = [
  "/",
  "/weather-map",
  "/weather-map-forecast",
  "/travel-weather",
  "/professional-weather",
  "/weather-copilot",
  "/climate",
  "/weather-history",
  "/aviation-weather",
  "/severe-weather",
  "/long-range-forecast",
  "/weather-countries",
  "/weather-compare",
  "/air-quality",
  "/best-weather",
];

const CONTENT_PAGES = [
  "/about",
  "/privacy",
  "/imprint",
  "/contact",
  "/best-weather-for-hiking",
  "/best-weather-for-running",
  "/best-weather-for-cycling",
  "/best-weather-for-camping",
  "/best-weather-for-grilling",
];

const SEO_PAGES = [
  "/weather/germany/berlin",
  "/search?q=berlin",
];

// Server-side heavyweights: these rank/aggregate MANY cities against live
// upstreams during SSR, so they get Playwright's slow-test allowance (3×)
// instead of dragging the whole matrix's timeout up.
// (Airport: BER, not TXL — Tegel closed and its IATA code 404s by design.
// /weather-news is the news hub: it ranks many cities server-side, hence heavy.
// Its "weather" topic folds into the hub with a 301, so the hub is the honest URL to name.)
const HEAVY_SEO_PAGES = ["/country/germany", "/airport-weather/ber", "/weather-news"];

test.describe("route boot matrix", () => {
  test.beforeEach(async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
  });

  for (const path of [...APP_VIEWS, ...CONTENT_PAGES, ...SEO_PAGES]) {
    test(`boots ${path}`, async ({ page }) => {
      const res = await page.goto(path);
      // Redirects are fine (locale/location smart-redirects); errors are not.
      expect(res?.status() ?? 0, `${path} responded ${res?.status()}`).toBeLessThan(400);
      await expect(page.locator("#main-content")).toBeVisible();
      await expectNoErrorOverlay(page);
    });
  }

  for (const path of HEAVY_SEO_PAGES) {
    test(`boots ${path} (heavy SSR)`, async ({ page }) => {
      test.slow();
      // waitUntil "commit": these pages STREAM while ranking cities against
      // live upstreams — waiting for the load event couples the test to
      // upstream latency; the status + shell are the boot contract.
      const res = await page.goto(path, { waitUntil: "commit" });
      expect(res?.status() ?? 0, `${path} responded ${res?.status()}`).toBeLessThan(400);
      await expect(page.locator("#main-content")).toBeVisible({ timeout: 90_000 });
      await expectNoErrorOverlay(page);
    });
  }
});
