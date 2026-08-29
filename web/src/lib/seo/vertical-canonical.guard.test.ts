import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";

/**
 * A per-city page must build its canonical from the RESOLVED place, never from the requested slug.
 *
 * `resolveCityAny` answers on a place's aliases as well as its slug, and after the 2026-08-17
 * glyph-slug migration (Gießen `gie-en` → `giessen`, Hœnheim `h-nheim` → `hoenheim`, Wrocław
 * `wroc-aw` → `wroclaw`; 49 169 places) every superseded slug survives as an alias. So a page that
 * echoes `slug.join("/")` back into its canonical answers 200 on a dead slug and then declares
 * THAT dead slug canonical — the live URL is never named, and Google is left to pick a canonical
 * itself. That is the one duplicate class our own signal cannot settle; it lands in Search Console
 * as "Duplicate, Google chose different canonical than user", which is exactly where
 * /weather/france/h-nheim sat on 2026-08-29.
 *
 * Measured the same day: /flood-risk/turkey/sanl-urfa (Şanlıurfa, 449k, slug now `sanliurfa`)
 * served 200 with `<link rel=canonical>` pointing at itself. flood-risk is the view Googlebot
 * fetches MOST for cities over 100k — 192 of its 231 big-city crawls that day — so the wrong
 * canonical sat on the most-crawled big-city surface we have.
 *
 * The rule is a source-level one because the failure is invisible at runtime: the page renders
 * perfectly, answers 200, and the damage only shows up in Search Console weeks later.
 *
 * THE ONE EXEMPTION is the river branch of flood-risk / river-weather. A river's URL is the curated
 * `country`/`slug` pair in lib/seo/flood-rivers, and that hand-written country slug is deliberately
 * not always the one countrySlug() derives (TR is "turkey" there, CD "dr-congo", BA
 * "bosnia-and-herzegovina", MM "myanmar"). Sending those through cityPath would canonicalise ~200
 * river pages onto URLs that appear in no sitemap. Hence: `slug.join` is allowed only inside a
 * ternary that has already established `riverCity`.
 */

const APP = resolve(process.cwd(), "src", "app");

/** Every dynamic per-place page: app/**\/[...slug]/page.tsx, both route groups. */
function slugPages(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) slugPages(full, out);
    else if (entry === "page.tsx" && dir.endsWith("[...slug]")) out.push(full);
  }
  return out;
}

/** Statements assigning a URL path/canonical, comments stripped and folded onto one line each. */
function urlAssignments(source: string): string[] {
  const noComments = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((l) => l.replace(/^\s*\/\/.*$/, ""))
    .join("\n");
  const re = /const\s+(path|canonical|enUrl|floodPath|riverPath)\s*=([\s\S]*?);/g;
  const found: string[] = [];
  for (const m of noComments.matchAll(re)) found.push(`const ${m[1]} =${m[2].replace(/\s+/g, " ")};`);
  return found;
}

describe("per-city verticals canonicalise to the resolved place, not the requested slug", () => {
  const pages = slugPages(APP);

  it("finds the vertical pages at all (a silent empty sweep would pass forever)", () => {
    expect(pages.length).toBeGreaterThan(20);
  });

  it("no canonical is built from slug.join outside the curated river branch", () => {
    const offenders: string[] = [];
    for (const file of pages) {
      for (const stmt of urlAssignments(readFileSync(file, "utf8"))) {
        if (!stmt.includes("slug.join(")) continue;
        if (stmt.includes("riverCity ?")) continue; // the documented exemption
        offenders.push(`${relative(APP, file).replace(/\\/g, "/")}  →  ${stmt}`);
      }
    }
    expect(offenders, `Build these from cityPath(city).replace("/weather/", "/<view>/"):\n${offenders.join("\n")}`).toEqual([]);
  });

  it("the river exemption is still exercised (flood-risk/river-weather keep the curated pair)", () => {
    // If this drops to zero, either the river branch was refactored — then re-derive the rule
    // above — or the pages were deleted. Both deserve a look before the guard is relaxed.
    const withRiverBranch = pages.filter((f) =>
      urlAssignments(readFileSync(f, "utf8")).some((s) => s.includes("riverCity ?") && s.includes("slug.join(")),
    );
    expect(withRiverBranch.length).toBe(4); // flood-risk + river-weather, each (en) and (intl)
  });
});
