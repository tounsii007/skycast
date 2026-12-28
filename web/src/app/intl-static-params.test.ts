import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/**
 * ── Every localized route must stay ISR-ELIGIBLE ───────────────────────────────────────────
 *
 * In the App Router a route behind a DYNAMIC segment that exports no `generateStaticParams` is
 * rendered ON REQUEST. `export const revalidate` is then decoration: nothing reaches the ISR
 * cache, Next answers `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`,
 * emits no `x-nextjs-cache` header and no ETag — so deploy/nginx.conf has no validator to turn
 * into a 304 either. EVERYTHING under `app/(intl)/[lang]/` sits behind such a segment, and until
 * v1.25.59 that is what 80 of its 105 pages did. `next build` said so itself: 95 of 105 `[lang]`
 * routes were `ƒ (Dynamic)`.
 *
 * Measured against production on 07.09.2026 (v1.25.58) — the same page, once per tree:
 *
 *     /mountains/zugspitze     (ISR)      s-maxage=1800 · x-nextjs-cache · ETag ·   0 postponed
 *     /de/mountains/zugspitze  (dynamic)  private, no-cache, no-store · no ETag ·  19 postponed
 *
 * "postponed" counts `<template id="P:n">`: a dynamic render is STREAMED, so React flushes the
 * shell and appends whatever was still awaiting data to the END of the document, leaving an empty
 * template where it belongs for an inline `$RS(…)` script to fill. Across 22 dynamic URLs sampled
 * that day the count was 490 (worst: /de/air-quality-history/berlin with 376); the three ISR
 * controls had 0, cold MISS included — an ISR entry is rendered to completion before it is stored.
 *
 * The guard is about the EXPORT, not about what it returns. Returning `[]` is legitimate and, for
 * most of this tree, correct: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a runtime env,
 * not a build arg), so a build-time prerender of a page that reads the place store would bake an
 * EMPTY list and serve it for the whole revalidate window. What must not happen is the export
 * going missing, because then the route silently falls back to dynamic.
 *
 * NOT cured by any of this: the page body of every route in BOTH trees is wrapped in the Suspense
 * boundary that `loading.tsx` creates, so React emits it inside a `<div hidden id="S:0">` at the
 * end of the document regardless of render mode — measured identical on `/` (static),
 * `/de/outdoor-weather` (ISR) and `/de/pollen` (dynamic). That is a defect of the loading
 * boundary, not of ISR, and it is still open.
 */
const LANG_DIR = resolve(process.cwd(), "src/app/(intl)/[lang]");

function pageFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...pageFiles(p));
    else if (entry === "page.tsx") out.push(p);
  }
  return out;
}

const HAS_REVALIDATE = /^export const revalidate\s*=\s*[1-9]\d*/m;
const HAS_STATIC_PARAMS = /export\s+(async\s+)?function\s+generateStaticParams\b/;

describe("app/(intl)/[lang] — ISR eligibility", () => {
  const pages = pageFiles(LANG_DIR);

  it("walks the whole localized page tree", () => {
    expect(pages.length).toBeGreaterThan(100);
  });

  it.each(pages.map((p) => [relative(LANG_DIR, p).replace(/\\/g, "/"), p] as const))(
    "%s exports generateStaticParams when it declares a positive revalidate",
    (_name, file) => {
      const src = readFileSync(file, "utf8");
      if (!HAS_REVALIDATE.test(src)) return; // claims no ISR window → nothing to hold it to
      expect(HAS_STATIC_PARAMS.test(src)).toBe(true);
    },
  );

  it("the localized homepage keeps both exports", () => {
    const src = readFileSync(join(LANG_DIR, "page.tsx"), "utf8");
    expect(src).toMatch(HAS_STATIC_PARAMS);
    expect(src).toMatch(HAS_REVALIDATE);
  });
});
