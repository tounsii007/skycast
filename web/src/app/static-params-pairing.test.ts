import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/**
 * ── `revalidate` without `generateStaticParams` is a promise the route cannot keep ─────────────
 *
 * Next's own documentation for the version in this repo says it outright
 * (node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-static-params.md,
 * "Good to know"):
 *
 *   "You must return an empty array from generateStaticParams … in order to revalidate (ISR)
 *    paths at runtime."
 *
 * So a route behind a dynamic segment that declares `export const revalidate = N` but exports no
 * `generateStaticParams` renders ON REQUEST. The window is decoration: nothing reaches the ISR
 * cache, Next answers `no-store` with no ETag and no `x-nextjs-cache`, and deploy/nginx.conf has no
 * validator left to turn into a 304 — which is crawl budget spent on bytes Google already has.
 * intl-static-params.test.ts measured the difference in production on 07.09.2026 and has the
 * numbers, including the 490 `<template id="P:n">` postponed shells a streamed dynamic render adds.
 *
 * ── Why this file exists next to that one ──────────────────────────────────────────────────────
 *
 * intl-static-params.test.ts walks `app/(intl)/[lang]` and nothing else. The same rule applies to
 * every dynamic route in the ENGLISH tree, and on 26.09.2026 SEVEN of them broke it — all of them
 * indexable content routes that the sitemap advertises:
 *
 *   /climate/<city>                        revalidate 86400
 *   /climate/<city>/future                 revalidate 604800
 *   /climate/<city>/heat-risk              revalidate 604800
 *   /climate/<city>/rainfall-change        revalidate 604800
 *   /climate/<city>/temperature-change     revalidate 604800
 *   /climate-risk/<city>                   revalidate 86400
 *   /best-time-to-visit/<city>             revalidate 86400
 *
 * The existing guard could not see them, so this one walks the WHOLE app tree and both trees are
 * held to the same rule.
 *
 * ── What is deliberately NOT asserted ──────────────────────────────────────────────────────────
 *
 * A route with NO `revalidate` is skipped. Dynamic-by-choice is legitimate and several routes are
 * exactly that: the legal pages, /weather-copilot, the map's optional catch-all. The rule is about
 * the PAIRING — claiming an ISR window and then not being eligible for one — not about every route
 * being static. And it is about the EXPORT, not its return value: `[]` is the correct answer here,
 * because `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a runtime env, not a build arg), so
 * a build-time prerender of a route that reads the place store would bake an EMPTY list and serve
 * it for the whole window.
 */

const APP = resolve(process.cwd(), "src/app");

const HAS_REVALIDATE = /^export const revalidate\s*=\s*[1-9]\d*/m;
const HAS_STATIC_PARAMS = /export\s+(?:async\s+)?function\s+generateStaticParams\b|export\s+const\s+generateStaticParams\b/;

/** Every page.tsx under `dir`, skipping the API and OG-image trees (not indexable routes). */
function pageFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "api" || entry === "og") continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) pageFiles(p, out);
    else if (entry === "page.tsx") out.push(p);
  }
  return out;
}

/** True when any path segment is a dynamic one — [slug], [...slug], [[...slug]], [lang]. */
function isDynamicRoute(file: string): boolean {
  return relative(APP, file).split(/[\\/]/).some((s) => s.startsWith("["));
}

const DYNAMIC = pageFiles(APP).filter(isDynamicRoute);

describe("dynamic routes that declare an ISR window are ISR-eligible", () => {
  it("walks the whole app tree, both language trees included", () => {
    const rel = DYNAMIC.map((f) => relative(APP, f).replace(/\\/g, "/"));
    expect(rel.length).toBeGreaterThan(140);
    // Not a vacuum in either tree — a glob that quietly stopped matching one of them would
    // otherwise leave this file green while covering half the site.
    expect(rel.filter((r) => r.startsWith("(en)/")).length).toBeGreaterThan(40);
    expect(rel.filter((r) => r.startsWith("(intl)/")).length).toBeGreaterThan(90);
  });

  const withWindow = DYNAMIC.filter((f) => HAS_REVALIDATE.test(readFileSync(f, "utf8")));

  it("a decent share of them do declare a window (the filter is not swallowing everything)", () => {
    expect(withWindow.length).toBeGreaterThan(80);
  });

  it.each(withWindow.map((f) => [relative(APP, f).replace(/\\/g, "/"), f] as const))(
    "%s exports generateStaticParams",
    (_name, file) => {
      expect(HAS_STATIC_PARAMS.test(readFileSync(file, "utf8"))).toBe(true);
    },
  );

  it("the seven English routes that were missing it in v1.35.15 have it", () => {
    const ROUTES = [
      "climate/[slug]",
      "climate/[slug]/future",
      "climate/[slug]/heat-risk",
      "climate/[slug]/rainfall-change",
      "climate/[slug]/temperature-change",
      "climate-risk/[slug]",
      "best-time-to-visit/[...slug]",
    ];
    for (const r of ROUTES) {
      const src = readFileSync(join(APP, "(en)", r, "page.tsx"), "utf8");
      expect(HAS_REVALIDATE.test(src), `${r} lost its revalidate`).toBe(true);
      expect(HAS_STATIC_PARAMS.test(src), `${r} lost generateStaticParams`).toBe(true);
    }
  });
});
