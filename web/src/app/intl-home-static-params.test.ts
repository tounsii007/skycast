import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * ── The localized homepage must stay ISR-ELIGIBLE ──────────────────────────────────────────
 *
 * `app/(intl)/[lang]/page.tsx` sits behind a DYNAMIC segment. In the App Router a route whose
 * dynamic segment has no `generateStaticParams` is rendered ON REQUEST, dynamically —
 * `export const revalidate` is then decoration: nothing reaches the ISR cache, Next answers
 * `Cache-Control: private, no-cache, no-store, …` and emits no `x-nextjs-cache` header.
 *
 * That is not only a caching cost. A dynamic render is STREAMED, so React flushes the shell
 * first and appends everything that was still awaiting data at the END of the document, inside
 * `<div hidden id="S:n">`, leaving an empty `<template id="P:n">` at the place it belongs; an
 * inline `$RS(…)` script moves it back. Measured against production on 04.09.2026 (v1.25.5):
 *
 *     /      →  32 city links, in the document flow,      0 postponed slots, x-nextjs-cache: HIT
 *     /de    →  32 city links, in a hidden div at the end, 11 postponed slots, no ISR at all
 *
 * So on all 33 translated homepages the only deep links they set into the /weather tree
 * themselves — the HomeExplore grid — were `hidden` at parse time and reached their position
 * only through JS. The English `/` has no dynamic segment, which is the whole reason it never
 * showed the symptom.
 *
 * The guard is deliberately about the EXPORT, not about what it returns: emitting no params
 * (the localized homepage does — the place store is unreachable at `docker build`, so a
 * build-time prerender would bake the grid EMPTY) is a legitimate answer. What must not happen
 * is the export disappearing, because then the route silently falls back to dynamic.
 */
describe("app/(intl)/[lang]/page.tsx", () => {
  const src = readFileSync(resolve(process.cwd(), "src/app/(intl)/[lang]/page.tsx"), "utf8");

  it("exports generateStaticParams, so the [lang] segment renders under ISR and not per request", () => {
    expect(src).toMatch(/export\s+(async\s+)?function\s+generateStaticParams\b/);
  });

  it("still declares a revalidate window for that ISR entry", () => {
    expect(src).toMatch(/export\s+const\s+revalidate\s*=\s*\d+/);
  });
});
