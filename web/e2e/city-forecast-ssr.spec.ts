import { writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { SEO_LANGS } from "../src/lib/seo/i18n-seo";

test.use({ javaScriptEnabled: false, serviceWorkers: "block" });
test.describe.configure({ mode: "serial" });

test("the controlled weather head and forecast states remain visible without JavaScript", async ({ page, baseURL }) => {
  const modeFile = process.env.LOCAL_PREVIEW_FORECAST_MODE_FILE;
  test.skip(!modeFile || !baseURL || new URL(baseURL).hostname !== "localhost", "requires the local provider fixture");
  test.setTimeout(240_000);
  const run = randomUUID();
  const changeProvider = (mode: "online" | "partial" | "offline") => writeFile(modeFile!, `${mode}\n${run}`);
  // Bypass the dev server's fetch replay so every phase sees the current fixture mode.
  await page.setExtraHTTPHeaders({ "Cache-Control": "no-cache" });
  // Keep the real page styles, while skipping image requests that can recompile
  // a separate API route and invalidate the dev server's in-process cache.
  await page.route("**/*", (route) => {
    const request = route.request();
    return new URL(request.url()).origin === baseURL && request.resourceType() !== "image"
      ? route.continue() : route.abort();
  });

  const visit = async (path: string, place: string) => {
    const response = await page.goto(path, { waitUntil: "domcontentloaded", timeout: 90_000 });
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("main h1")).toContainText(place);
  };
  const source = page.locator('main a[href="https://www.weatherapi.com/"]');
  const robots = page.locator('meta[name="robots"]');
  const romanian = page.locator('link[hreflang="ro"]');

  try {
    await changeProvider("online");
    await visit("/weather/germany/berlin", "Berlin");
    await expect(page.getByText("13 °C", { exact: true })).toBeVisible();
    await expect(source).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/weather\/germany\/berlin$/);
    await expect(page.locator('meta[name="robots"][content*="noindex" i]')).toHaveCount(0);
    await expect(romanian).toHaveAttribute("href", /\/ro\/weather\/germany\/berlin$/);

    // The local preview uses the existing in-process cache without Redis.
    // Warm this route bundle before switching the providers off.
    await changeProvider("offline");
    await visit("/ro/weather/germany/berlin", "Berlin");
    await expect(page.getByText("Cached forecast", { exact: true })).toBeVisible();
    await expect(source).toBeVisible();
    await expect(romanian).toHaveAttribute("href", /\/ro\/weather\/germany\/berlin$/);

    await visit("/de/weather/germany/hamburg", "Hamburg");
    await expect(source).toHaveCount(0);
    await expect(robots).toHaveAttribute("content", /noindex/);
    await expect(romanian).toHaveCount(0);

    await changeProvider("partial");
    await visit("/de/weather/germany/dresden", "Dresden");
    await expect(source).toBeVisible();
    await expect(page.getByText("Weitere Vorhersagetage sind derzeit nicht verfügbar.", { exact: true })).toBeVisible();

    await changeProvider("online");
    await visit("/de/weather/germany/hamburg", "Hamburg");
    await expect(source).toBeVisible();
    await expect(romanian).toHaveAttribute("href", /\/ro\/weather\/germany\/hamburg$/);
    await expect(page.locator('meta[name="robots"][content*="noindex" i]')).toHaveCount(0);
  } finally {
    await changeProvider("online");
  }
});

test("all published city languages serve attributable forecast HTML", async ({ request, baseURL }) => {
  const modeFile = process.env.LOCAL_PREVIEW_FORECAST_MODE_FILE;
  test.skip(!modeFile || !baseURL || new URL(baseURL).hostname !== "localhost", "requires the local provider fixture");
  test.setTimeout(180_000);
  await writeFile(modeFile!, "online");
  const paths = ["/weather/germany/berlin", ...SEO_LANGS.map(lang => `/${lang}/weather/germany/berlin`)];
  expect(paths).toHaveLength(34);
  for (let offset = 0; offset < paths.length; offset += 2) {
    await Promise.all(paths.slice(offset, offset + 2).map(async path => {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      expect(html, path).toContain('href="https://www.weatherapi.com/"');
      expect(html, path).toMatch(new RegExp(`<link rel="canonical" href="[^"]*${path}"`));
      expect(html, path).not.toMatch(/<meta name="robots" content="[^"]*noindex/i);
    }));
  }
});
