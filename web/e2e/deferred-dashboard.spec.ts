import { test, expect } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { seedApp, mockWeatherApis } from "./helpers";

test("secondary dashboard modules load near the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedApp(page);
  await mockWeatherApis(page);
  await page.goto("/");
  await expect(page.locator("[data-weather-hero]").first()).toBeVisible();
  await page.waitForTimeout(1500);
  const initial = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
    const scripts = resources.filter(r => new URL(r.name).origin === location.origin && /\.js(?:\?|$)/.test(new URL(r.name).pathname));
    return { version: document.querySelector('meta[name="version"]')?.getAttribute("content"),
      scripts: scripts.map(r => ({ url: new URL(r.name).pathname, encoded: r.encodedBodySize, decoded: r.decodedBodySize })),
      encoded: scripts.reduce((sum,r) => sum+r.encodedBodySize,0), decoded: scripts.reduce((sum,r) => sum+r.decodedBodySize,0) };
  });
  const report = process.env.REVIEW_ASSET_REPORT ?? test.info().outputPath("initial-assets.json");
  writeFileSync(report, JSON.stringify(initial, null, 2));
  // Records the existing production build before rebuilding the workspace changes.
  if (process.env.REVIEW_ASSET_BASELINE === "1") return;
  if (process.env.E2E_PRODUCTION === "1") {
    // Same mobile route and measurement window as the controlled local baseline.
    // Decoded size is independent of gzip/Brotli choice; fail closed on missing timings.
    expect(initial.scripts.length).toBeGreaterThan(0);
    expect(initial.decoded).toBeGreaterThan(0);
    expect(initial.decoded, "initial dashboard JavaScript budget (decoded bytes)").toBeLessThanOrEqual(3_600_000);
  }
  await expect(page.locator('[data-viewport-deferred="waiting"]').first()).toBeAttached();
  const index = await page.locator('[data-viewport-deferred]').evaluateAll(nodes => nodes.findIndex(n => n.getAttribute('data-viewport-deferred') === 'waiting'));
  const parent = page.locator('[data-viewport-deferred]').nth(index);
  await parent.scrollIntoViewIfNeeded();
  await expect(parent).toHaveAttribute("data-viewport-deferred", "ready");
  await expect(parent.locator("section, canvas, svg, [role='img']").first()).toBeVisible();
});
