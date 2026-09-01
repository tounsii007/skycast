import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT_METADATA } from "./root-metadata";
import { OG_CARD } from "./og-card-root";
import { APP_DIR } from "@/test/app-tree";

/**
 * ── The site's own link preview must name a picture ───────────────────────────────────────────
 *
 * Ahrefs' crawl of 31.08.2026 found exactly ONE page on the site with incomplete Open Graph tags,
 * and it was the homepage — the URL with 5.015 internal inlinks, the one most likely to be pasted
 * into a chat. It carried og:title, og:description, og:url, og:site_name and og:type, and no
 * og:image. `twitter:card` said `summary_large_image`, promising a large picture, with no
 * twitter:image to show.
 *
 * Nothing was broken: app/opengraph-image.tsx renders a proper branded 1200×630 card and the route
 * answers 200 with 114 KB of PNG. It was simply never linked. The comment in root-metadata said
 * Next's file convention wires it automatically; measured against production, it does not — most
 * likely because the pages live inside the (en)/(intl) route groups while the image file sits
 * above them (two root layouts, see components/shell/RootDocument).
 *
 * A missing picture is invisible in every check that reads the page's own markup for errors, which
 * is why it survived. This test reads the metadata object instead.
 */

const og = ROOT_METADATA.openGraph as { images?: unknown } | undefined;
const tw = ROOT_METADATA.twitter as { card?: string; images?: unknown } | undefined;
const list = (v: unknown) => (Array.isArray(v) ? v : v == null ? [] : [v]);

describe("root social card", () => {
  it("Open Graph names an image", () => {
    const imgs = list(og?.images);
    expect(imgs.length, "ROOT_METADATA.openGraph.images is empty — the homepage would ship no og:image").toBeGreaterThan(0);
  });

  it("the Open Graph image carries dimensions and alt text", () => {
    const [img] = list(og?.images) as Array<{ url?: string; width?: number; height?: number; alt?: string }>;
    // Some scrapers skip an image whose size they cannot know before fetching it, and alt text is
    // what a screen reader announces for a shared link.
    expect(img?.url).toBe(OG_CARD.url);
    expect(img?.width).toBe(OG_CARD.width);
    expect(img?.height).toBe(OG_CARD.height);
    expect(img?.alt, "no alt on the card").toBeTruthy();
  });

  it("a summary_large_image card actually has an image", () => {
    if (tw?.card !== "summary_large_image") return; // a plain summary card needs none
    expect(list(tw?.images).length, "twitter:card promises a large image and none is named").toBeGreaterThan(0);
  });

  it("the renderer and the meta tag agree on the size", () => {
    // app/opengraph-image.tsx exports `size` for Next's file convention and root-metadata writes
    // width/height into <head>. Both read og-card-root; this pins that they still do, because a
    // hand-edited literal in either place is silent until a scraper crops the card.
    const src = readFileSync(join(APP_DIR, "opengraph-image.tsx"), "utf8");
    expect(src).toMatch(/export const size = OG_CARD_SIZE;/);
    expect(src).toMatch(/export const alt = OG_CARD\.alt;/);
  });

  // The root default is a safety net, not the fix. A page that declares `openGraph` at all
  // REPLACES the parent's object — Next does not merge it field by field — so the page that
  // actually shipped without a picture has to be checked where it declares one.
  // Read as SOURCE, not imported: app/(en)/page.tsx pulls HomeBody and the place datasets, and a
  // guard that boots the homepage to inspect two strings takes 20 s and times out.
  it("the ENGLISH homepage names its own image, and ONE card for both networks", () => {
    const src = readFileSync(join(APP_DIR, "(en)", "page.tsx"), "utf8");
    const og = src.slice(src.indexOf("openGraph:"), src.indexOf("openGraph:") + 900);
    const tw = src.slice(src.indexOf("twitter:"), src.indexOf("twitter:") + 400);
    const card = /images:\s*\[(\w+)\]/;
    const ogCard = card.exec(og)?.[1];
    const twCard = card.exec(tw)?.[1];
    expect(ogCard, "app/(en)/page.tsx declares openGraph without images").toBeTruthy();
    expect(twCard, "twitter:card promises an image the page does not name").toBeTruthy();
    // Two different pictures for one URL is what inheriting the root twitter block produced.
    expect(twCard, "og:image and twitter:image name different cards").toBe(ogCard);
  });

  it("every page that declares openGraph declares images with it", () => {
    // The class, not the instance: /de had a card and / did not, for a year, because the fix went
    // into the localized twin only. Both home routes are pinned here.
    for (const f of ["(en)/page.tsx", "(intl)/[lang]/page.tsx"]) {
      const src = readFileSync(join(APP_DIR, f), "utf8");
      const i = src.indexOf("openGraph:");
      expect(i, `${f}: no openGraph block`).toBeGreaterThan(-1);
      expect(/images[,:]/.test(src.slice(i, i + 900)), `${f}: openGraph block names no images`).toBe(true);
    }
  });

  it("the card is cacheable", () => {
    // force-dynamic keeps satori out of the build; without an explicit header Next also served
    // `max-age=0, must-revalidate`, so every preview fetch re-rendered the PNG.
    const src = readFileSync(join(APP_DIR, "opengraph-image.tsx"), "utf8");
    expect(src).toMatch(/"cache-control":\s*"public, max-age=\d+, s-maxage=\d+/);
  });
});
