import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis } from "./helpers";

// Regressions for the 30.08.2026 quality pass. Two properties that unit tests cannot see because
// they are about ORDER and RENDERED POSITION in a real document, and one SEO invariant that the
// reorder had to leave untouched.
//
// Per ADR-0006 these assert structure and geometry, never copy.

/** Vertical offset of an element's box in the document, or null when it is absent. */
async function topOf(page: import("@playwright/test").Page, selector: string): Promise<number | null> {
  const el = page.locator(selector).first();
  if ((await el.count()) === 0) return null;
  const box = await el.boundingBox();
  if (!box) return null;
  const scrollY = await page.evaluate(() => window.scrollY);
  return Math.round(box.y + scrollY);
}

test.describe("city page information hierarchy", () => {
  test.beforeEach(async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
  });

  test("the current temperature comes before the lead prose and the range tabs", async ({ page }) => {
    // 375x812 — the viewport the audit measured. Before the reorder the hero sat at y≈529,
    // behind the breadcrumb, the H1, a six-line lead paragraph and a row of tab chips.
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/weather/germany/berlin");
    await page.waitForSelector("h1");

    const h1 = await topOf(page, "h1");
    const hero = await topOf(page, '[aria-label]:has(> div > .tnum)');
    const lead = await topOf(page, "p[data-speakable]");
    expect(h1).not.toBeNull();
    expect(lead).not.toBeNull();

    // The big current-conditions number: the only 6xl/tnum span on the page.
    const heroTop = await page.evaluate(() => {
      const el = [...document.querySelectorAll<HTMLElement>("span")].find(
        (e) => !e.children.length && parseFloat(getComputedStyle(e).fontSize) >= 48,
      );
      return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : null;
    });
    expect(heroTop, "no hero temperature found").not.toBeNull();

    expect(heroTop!, "hero must follow the H1").toBeGreaterThan(h1!);
    expect(heroTop!, "hero must precede the lead paragraph").toBeLessThan(lead!);
    // …and it must be reachable without a full screen of scrolling on a 4.7" phone.
    expect(heroTop!, "hero pushed below the fold again").toBeLessThan(500);
    void hero;
  });

  test("exactly one H1, on the city page and on the homepage", async ({ page }) => {
    await page.goto("/weather/germany/berlin");
    await page.waitForSelector("h1");
    expect(await page.locator("h1").count()).toBe(1);

    await page.goto("/");
    await page.waitForSelector("h1");
    expect(await page.locator("h1").count()).toBe(1);
  });

  test("the reorder left canonical and the JSON-LD graph intact", async ({ page }) => {
    await page.goto("/weather/germany/berlin");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/weather\/germany\/berlin$/);

    // The lead paragraph is still the speakable one; the H1 and the FAQ are still in the graph.
    expect(await page.locator("p[data-speakable]").count()).toBeGreaterThan(0);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(" ");
    for (const type of ["BreadcrumbList", "WebPage", "FAQPage"]) {
      expect(ld, `${type} disappeared from the graph`).toContain(`"${type}"`);
    }
  });

  test("the hreflang cluster survives the reorder", async ({ page }) => {
    // Gated like the other DB-dependent specs in seo.spec.ts: the EN city route emits the
    // language cluster only when the place resolves as `indexable`, which needs the Postgres
    // place store. Without it the route legitimately ships canonical-only, and asserting a
    // count here would test the fixture, not the page.
    test.skip(process.env.E2E_DB !== "1", "requires the Postgres place store");
    await page.goto("/weather/germany/berlin");
    expect(await page.locator('link[rel="alternate"][hreflang]').count()).toBeGreaterThan(25);
    expect(await page.locator('link[rel="alternate"][hreflang="x-default"]').count()).toBe(1);
  });
});

test.describe("UV reads the same on every surface", () => {
  test("the fact tile's band matches the UV card's band for the same value", async ({ page }) => {
    await seedApp(page);
    await mockWeatherApis(page);
    await page.goto("/weather/germany/berlin");
    await page.waitForSelector("h1");

    // Both surfaces print Math.round(uv); the WHO band of THAT integer is the one truth.
    // Read the tile's number + badge straight out of the <dl>, then band it here.
    const tile = await page.evaluate(() => {
      const dt = [...document.querySelectorAll("dt")].find((d) => /^UV/i.test(d.textContent?.trim() ?? ""));
      if (!dt) return null;
      const cell = dt.parentElement!;
      const value = cell.querySelector("dd")?.textContent?.trim() ?? "";
      // The badge is the tile's own trailing <span> — not one inside the <dd>, which holds the
      // number, and not the decorative blurred glow, which carries no text.
      const badge = [...cell.children]
        .filter((e): e is HTMLElement => e.tagName === "SPAN" && !!e.textContent?.trim())
        .pop()?.textContent?.trim() ?? "";
      return { value, badge };
    });
    expect(tile, "no UV fact tile on the page").not.toBeNull();

    const shown = Number(tile!.value.replace(/[^\d.]/g, ""));
    expect(Number.isFinite(shown), `unparseable UV value "${tile!.value}"`).toBe(true);

    // English fixture → the English WHO labels.
    const expected =
      shown < 3 ? "Low" : shown < 6 ? "Moderate" : shown < 8 ? "High" : shown < 11 ? "Very high" : "Extreme";
    expect(tile!.badge, `UV ${shown} banded as "${tile!.badge}"`).toBe(expected);
  });
});
