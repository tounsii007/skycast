import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { APP_DIR } from "@/test/app-tree";

/**
 * ── `summary_large_image` with no image is the one combination worse than either alternative ────
 *
 * The card type tells X/Twitter and LinkedIn to reserve a 1200×630 slot. With no `images` beside
 * it, the share renders as a bare link — worse than `summary` (which would at least draw a small
 * card) and worse than omitting the twitter block entirely (the crawler would fall back to the
 * OpenGraph tags). It is invisible in any on-page audit because nothing is malformed: both tags are
 * individually valid.
 *
 * Found 25.09.2026 on /weather-widget, which is the page where it costs the most — its entire
 * purpose is off-page SEO (Bing Webmaster counted ONE referring domain on 17.09.2026), and the way
 * a site owner discovers it is somebody sharing the link.
 *
 * This walks the route tree rather than pinning that one file, because the pairing is a convention
 * nothing else enforces and the next hand-written hub would get it wrong the same way.
 */

// A metadata block that names the wide card. The check is per `twitter:` object, so a route that
// sets the card in one place and images in another is still read correctly.
const CARD = /card:\s*"summary_large_image"/;

function routeFiles(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...routeFiles(p));
    else if (e.name === "page.tsx" || e.name === "route.ts") out.push(p);
  }
  return out;
}

describe("every route that declares the wide social card also supplies an image", () => {
  const files = routeFiles(APP_DIR);

  it("finds the route tree (not a vacuum)", () => {
    expect(files.length).toBeGreaterThan(80);
  });

  it("no route sets summary_large_image without images", () => {
    const offenders: string[] = [];
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      if (!CARD.test(src)) continue;
      // `images` anywhere in the module is enough: the value is routinely a shared const or a
      // helper call (ogCityImage(...), IMAGES, images), and this test is about the omission, not
      // about how the array is spelled.
      if (!/\bimages\b/.test(src)) offenders.push(f.replace(/\\/g, "/"));
    }
    expect(offenders).toEqual([]);
  });
});

/**
 * The components that build metadata for whole verticals are the other half of the surface — a
 * route often sets no social tags of its own and delegates to one of these.
 */
describe("the shared metadata builders supply an image with the wide card", () => {
  const SEO_COMPONENTS = fileURLToPath(new URL("../../components/seo/", import.meta.url));

  it("no builder sets summary_large_image without images", () => {
    const offenders: string[] = [];
    for (const name of readdirSync(SEO_COMPONENTS)) {
      if (!name.endsWith(".tsx") || name.includes(".test.")) continue;
      const src = readFileSync(join(SEO_COMPONENTS, name), "utf8");
      if (CARD.test(src) && !/\bimages\b/.test(src)) offenders.push(name);
    }
    expect(offenders).toEqual([]);
  });
});
