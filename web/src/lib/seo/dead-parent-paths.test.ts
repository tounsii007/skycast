import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { NextRequest } from "next/server";
import { proxy, PARENT_ALIAS } from "@/proxy";
import { EN_DIR, INTL_DIR } from "@/test/app-tree";
import { isSeoLang } from "@/lib/seo/i18n-seo";

/**
 * ── No path the site's own structure implies may answer 404 ────────────────────────────────
 *
 * Measured live 25.08.2026: `/country`, `/weather-maps`, `/faq`, `/outdoor-weather`,
 * `/air-quality-history` and `/airport-weather` all returned 404 while their CHILDREN were
 * indexable and listed in the sitemap. `/weather-maps/rain` even names `/weather-map` as its own
 * breadcrumb parent — so the page asserted a parent that did not exist.
 *
 * Two remedies, and which one applies is a real decision rather than a preference:
 *   • a hub already owns those children → 301 the parent onto it (PARENT_ALIAS);
 *   • no hub exists → build one (that is what /weather-news got).
 *
 * A dynamic route whose parent segment offers neither must fail here, so the choice gets made
 * deliberately instead of leaving another dead end behind.
 */

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

/** Route segments that expose a dynamic child (`[slug]`, `[...slug]`, `[iata]`, …). */
function segmentsWithDynamicChild(): string[] {
  return readdirSync(EN_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("[") && !e.name.startsWith("_") && e.name !== "api" && e.name !== "og")
    .filter((e) => readdirSync(join(EN_DIR, e.name), { withFileTypes: true }).some((k) => k.isDirectory() && k.name.startsWith("[")))
    .map((e) => e.name);
}

/** `/weather` is the canonical tree; its directories ARE /weather-cities + /weather-countries,
 *  which is a different shape from a vertical's own hub. Kept explicit rather than silent. */
const NOT_A_VERTICAL = new Set(["weather"]);

/** Verticals still waiting for a hub, each with what it is waiting for. An entry here is a
 *  decision on the record, not a place to park a dead end: every one of these answers 404 today
 *  while its children are indexed, and the list is meant to reach zero. */
const PENDING_HUB: Record<string, string> = {};

/** A hub can also be the segment's own optional catch-all (`[[...slug]]`), which answers the bare
 *  path as well as its children — /weather-map-forecast is built that way and returns 200. */
function hasHubPage(seg: string, root = EN_DIR): boolean {
  const directory = join(root, seg);
  if (!existsSync(directory)) return false;
  if (existsSync(join(directory, "page.tsx"))) return true;
  return readdirSync(directory, { withFileTypes: true }).some(
    (k) => k.isDirectory() && k.name.startsWith("[[") && existsSync(join(directory, k.name, "page.tsx")),
  );
}

const req = (path: string) => new NextRequest(new URL(`https://weathervio.com${path}`));

describe("every vertical parent resolves", () => {
  const segments = segmentsWithDynamicChild().filter((s) => !NOT_A_VERTICAL.has(s));

  it("finds the verticals at all", () => {
    expect(segments.length).toBeGreaterThan(15);
    expect(segments).toContain("weather-news");
  });

  it.each(segments)("/%s has a hub page or an alias to one", (seg) => {
    if (PENDING_HUB[seg]) return;
    expect(
      hasHubPage(seg) || Boolean(PARENT_ALIAS[seg]),
      `/${seg} answers 404 while /${seg}/<child> is indexable — build a hub page or add a PARENT_ALIAS entry`,
    ).toBe(true);
  });

  it("the pending list only names verticals that really still lack a hub", () => {
    // Once a hub lands, its entry has to go — otherwise the list quietly becomes permission.
    const stale = Object.keys(PENDING_HUB).filter((seg) => hasHubPage(seg) || PARENT_ALIAS[seg]);
    expect(stale, "these now have a hub; drop them from PENDING_HUB").toEqual([]);
  });

  it("aliases point at a hub that actually exists", () => {
    for (const [from, to] of Object.entries(PARENT_ALIAS)) {
      expect(hasHubPage(to), `${from} → ${to}, but /${to} has no page`).toBe(true);
    }
  });

  it("301s the bare parent, and only the bare parent", () => {
    const res = proxy(req("/country"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://weathervio.com/weather-countries");
    // A child must pass straight through — the alias is for the empty parent only.
    expect(proxy(req("/country/germany")).status).toBe(200);
  });

  it("carries the language through in one hop", () => {
    const res = proxy(req("/de/weather-maps"));
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://weathervio.com/de/weather-map");
  });
});

describe("llms.txt advertises only live URLs", () => {
  // It is the file AI answer engines read to learn what the site is. A 404 in it is a dead
  // recommendation, repeated by every engine that ingests it — /copilot sat there from the
  // pre-launch URL rename until 25.08.2026.
  const src = read("src/app/llms.txt/route.ts");
  const paths = [...new Set([...src.matchAll(/\$\{SITE_URL\}(\/[A-Za-z0-9/_-]*)/g)].map((m) => m[1]))]
    .filter((p) => p !== "/" && !p.endsWith("/")); // prose prefixes like "/air-quality/…"

  it("finds the advertised paths", () => {
    expect(paths.length).toBeGreaterThan(10);
  });

  it.each(paths)("%s resolves to a route", (path) => {
    const [, first, second] = path.split("/");
    const localized = first !== "en" && isSeoLang(first);
    const seg = localized ? second ?? "" : first;
    const root = localized ? INTL_DIR : EN_DIR;
    const dir = join(root, seg);
    const resolves =
      hasHubPage(seg, root) || // a hub
      Boolean(PARENT_ALIAS[seg]) || // or an alias to one
      (existsSync(dir) && readdirSync(dir).some((k) => k.startsWith("[") && existsSync(join(dir, k, "page.tsx"))));
    expect(resolves, `llms.txt advertises ${path}, which has no route`).toBe(true);
  });
});
