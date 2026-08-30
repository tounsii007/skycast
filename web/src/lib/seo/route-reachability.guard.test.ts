import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, sep } from "node:path";
import { EN_DIR, INTL_DIR } from "@/test/app-tree";

/**
 * ── Every per-entity route must be reachable from OUTSIDE itself ──────────────────────────────
 *
 * This guard exists because of /air-quality-history. Its pages were indexable and listed in the
 * sitemap, and each one linked six sibling air-quality-history cities — so any "is this route
 * linked?" check that just greps the codebase said yes. Nothing outside the cluster linked in:
 * not the home page, not the city page, not the air-quality page it continues, not the country
 * page. It was crawled, indexed, and unreachable by anyone navigating the site, for as long as it
 * had existed. The same shape hid ten specialist verticals whose hubs listed only 24 world cities.
 *
 * A route linking itself is what makes that class invisible, so the rule here is deliberately
 * stricter than "is the string present":
 *   1. the route's own directories don't count (app/(en)/<seg>/… and app/(intl)/[lang]/<seg>/…);
 *   2. neither does its own view tree — whatever its page.tsx imports, which is where a
 *      self-referencing sibling mesh lives;
 *   3. comments don't count. Half the raw hits are prose mentioning the URL.
 *
 * What remains is a file whose job is to send a visitor there from somewhere else. If a new
 * vertical ships without one, this fails at the point the route is added — not months later when
 * someone notices they can't reach their own city.
 */

const SRC = "src";
// The routes live in two route groups (see src/test/app-tree): app/(en) is the un-prefixed
// English tree, app/(intl)/[lang] its localized twin. Pointing at src/app itself would list
// the GROUP folders, find no detail routes under them, and let this guard pass on nothing.
const APP = EN_DIR;
const LANG_APP = INTL_DIR;

/** Routes that are infrastructure or entry points, not navigable destinations. */
const NOT_DESTINATIONS = new Set([
  "sitemaps", // XML, served to crawlers
  "weather", // the canonical tree itself — linked from essentially every surface
]);

/**
 * Routes deliberately left without an inbound link, with the reason. An entry here is a decision
 * on the record, not an exemption to reach for: it has to be justified in review like any other
 * change, and the moment someone links the route the entry becomes wrong and should go.
 */
const DELIBERATE_ORPHANS: Record<string, string> = {};

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split(/\r?\n/)
    .filter((l) => {
      const t = l.trim();
      return !t.startsWith("//") && !t.startsWith("*");
    })
    .join("\n");
}

function sourceFiles(): string[] {
  const out: string[] = [];
  (function walk(d: string) {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(e.name) && !/\.test\.(ts|tsx)$/.test(e.name)) out.push(p);
    }
  })(SRC);
  return out;
}

/** Every source file, walked ONCE, with its comments already stripped.
 *
 *  The reachability case below runs for each of ~38 routes and used to call sourceFiles() and then
 *  read AND stripComments() every file inside that filter — about 26,000 reads and 26,000 regex
 *  passes for the file. It passed on its own in 70 s and timed out at the 20 s per-test limit inside
 *  the full suite on 30.08.2026, which is the worst way for a guard to fail: on machine load rather
 *  than on a defect, so the next person learns to re-run it rather than to read it.
 *
 *  Hoisted to one pass. The comment stripping is the expensive half and its result never varies by
 *  route, so caching it changes nothing about what the guard decides. */
const SOURCES = sourceFiles();
const STRIPPED = new Map(SOURCES.map((f) => [f, stripComments(readFileSync(f, "utf8"))] as const));

/** Route segments that expose a per-entity detail route. */
function detailRoutes(): string[] {
  const out: string[] = [];
  for (const e of readdirSync(APP, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    if (e.name.startsWith("[") || e.name.startsWith("_") || e.name === "api" || e.name === "og") continue;
    const kids = readdirSync(join(APP, e.name), { withFileTypes: true });
    if (kids.some((k) => k.isDirectory() && k.name.startsWith("["))) out.push(e.name);
  }
  return out.filter((s) => !NOT_DESTINATIONS.has(s));
}

/**
 * The files the DETAIL page renders through — its page.tsx plus what that imports from src/.
 *
 * Only the detail route counts as "itself". The segment's own HUB (app/<seg>/page.tsx) is an entry
 * point, not a self-reference: it is reachable from the nav, and a hub listing its own cities is
 * precisely the reachability we want. Excluding it would flag climate-risk, severe-weather and
 * surf-spots — all properly reachable — while the case this guard exists for, /air-quality-history,
 * has no hub at all and is caught either way.
 */
function ownViewTree(segment: string): Set<string> {
  const own = new Set<string>();
  const pages: string[] = [];
  for (const base of [join(APP, segment), join(LANG_APP, segment)]) {
    if (!existsSync(base)) continue;
    for (const e of readdirSync(base, { withFileTypes: true })) {
      if (!e.isDirectory() || !e.name.startsWith("[")) continue; // detail routes only, skip the hub
      (function walk(d: string) {
        for (const k of readdirSync(d, { withFileTypes: true })) {
          const p = join(d, k.name);
          if (k.isDirectory()) walk(p);
          else if (k.name === "page.tsx") pages.push(p);
        }
      })(join(base, e.name));
    }
  }
  for (const page of pages) {
    const src = readFileSync(page, "utf8");
    for (const m of src.matchAll(/from\s+"@\/([^"]+)"/g)) {
      for (const ext of [".tsx", ".ts"]) {
        const cand = join(SRC, m[1].split("/").join(sep) + ext);
        if (existsSync(cand)) own.add(cand);
      }
    }
  }
  return own;
}

describe("route reachability", () => {
  const routes = detailRoutes();

  it("finds the per-entity routes", () => {
    expect(routes.length).toBeGreaterThan(25);
  });

  it.each(routes)("/%s is linked from outside its own view tree", (segment) => {
    const ownTree = ownViewTree(segment);
    // Only the DETAIL sub-routes are "itself" — app/<seg>/[...slug]/, app/<seg>/[country]/ …
    // The hub (app/<seg>/page.tsx) and static sub-hubs (app/<seg>/continent/…) stay in scope:
    // they are reachable from the nav, so a link from them is real reachability.
    const ownDirs: string[] = [];
    for (const base of [join(APP, segment), join(LANG_APP, segment)]) {
      if (!existsSync(base)) continue;
      for (const e of readdirSync(base, { withFileTypes: true })) {
        if (e.isDirectory() && e.name.startsWith("[")) ownDirs.push(join(base, e.name) + sep);
      }
    }
    // A link to this view is no longer always a path LITERAL. Since the canonical-source migration
    // (2026-08-29) a view is addressed by name — viewPagePath("air-quality-history", city, prefix),
    // viewPath("uv-index", city) — so the literal "/air-quality-history/" vanished from
    // AirQuality.tsx, which was that view's ONLY entry point from outside its own tree. This guard
    // went red on a link that still renders. Worse than the false alarm: the literal is now a dead
    // needle for all 14 migrated views, so a REAL orphan would only be caught for as long as some
    // old-style literal happened to survive somewhere. DELIBERATE_ORPHANS would have been the wrong
    // repair twice over — it would record a claim ("nothing links here") that is measurably false,
    // and it would blind the guard view by view as the migration continues.
    const needles = [`/${segment}/`, `viewPagePath("${segment}"`, `viewPath("${segment}"`];

    const linkers = SOURCES.filter((f) => {
      if (ownDirs.some((d) => f.startsWith(d))) return false; // the detail route itself
      if (ownTree.has(f)) return false; // its own view — a sibling mesh is not an entry point
      if (/sitemap|robots\.|proxy\.|indexnow|warm-/i.test(f)) return false; // crawl plumbing
      const src = STRIPPED.get(f)!;
      return needles.some((n) => src.includes(n));
    });

    const reason = DELIBERATE_ORPHANS[segment];
    if (reason) {
      expect(linkers, `/${segment} ist als bewusste Waise gefuehrt ("${reason}"), wird aber von ${linkers[0]} verlinkt — Eintrag in DELIBERATE_ORPHANS entfernen`).toEqual([]);
      return;
    }
    expect(
      linkers.length,
      `/${segment} ist von nirgends ausserhalb des eigenen Renderbaums verlinkt. Entweder einen Einstieg bauen (Chip auf der Elternseite, ViewMyPlace auf dem Hub, …) oder mit Begruendung in DELIBERATE_ORPHANS eintragen.`,
    ).toBeGreaterThan(0);
  });
});
