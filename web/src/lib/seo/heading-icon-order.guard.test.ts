import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * ── The <h1> comes before the decorative icon, not after it ───────────────────────────────────
 *
 * The Ahrefs crawl of 31.08.2026 reported exactly five indexable pages as "H1 tag missing or
 * empty", with `nrH1 = 0` and `h1Length = 0`:
 *
 *     /beach-weather   /ski-weather   /best-time-to-visit   /weather-compare   /weather-cities
 *
 * All five DO have a server-rendered <h1> with real text. It is in the served HTML (verified with
 * curl under Ahrefs' own mobile user agent) and it is in the hydrated DOM (verified in a live
 * Chrome at a 390 px viewport — `document.querySelectorAll("h1").length === 1` on each). So this
 * is not a rendering bug and there was nothing to "add".
 *
 * What the five had in common was the SHAPE of their header row. Each put a decorative icon chip
 * ahead of the heading, so the served markup ran:
 *
 *     …<span class="…"><svg …><path …/></svg></span><h1 class="…">Beach Weather Forecasts</h1>…
 *
 * Every other page in the crawl — hubs, per-city pages, country pages, the homepage — puts the
 * heading first and none of them was flagged. Sampled 12 unflagged pages across every page type:
 * 0 of 12 had an inline <svg> immediately ahead of the <h1>; 5 of 5 flagged pages did. Chrome's
 * parser handles both shapes; whatever Ahrefs uses to extract headings does not come back out of
 * the inline SVG in time to see the <h1>.
 *
 * Which parser is at fault is not the interesting question. A heading only some parsers can find
 * is not worth defending when the fix is free: put the <h1> first in the DOM and let `order-*`
 * place the icon chip back on its left. Nothing moves on screen, and the heading no longer sits
 * downstream of foreign content in any parser.
 *
 * This guard pins that. It is a text heuristic, not a parser — it looks at the markup that
 * precedes each <h1> in the same file and fails when a decorative icon element sits in it.
 */

const ROOTS = ["src/components", "src/app"];

/** How far back to look for an icon ahead of the heading. Long enough to span a chip <span> with
 *  a multi-line className and an inline style; short enough not to reach the previous section. */
const LOOKBEHIND = 700;

/**
 * A decorative icon element: a capitalised JSX tag (lucide-react and friends) or a literal <svg>,
 * carrying aria-hidden. The aria-hidden part is what keeps this specific — a <Link> or a <span>
 * ahead of a heading is fine and common; a hidden glyph is the thing that becomes inline <svg>.
 */
const ICON = /<(?:[A-Z][A-Za-z0-9]*|svg)\b[^>]*aria-hidden|<(?:NavIcon|IconTile)\b/;
// NavIcon and IconTile set aria-hidden INSIDE the component, so the JSX at the call site carries
// no attribute to match. They render exactly the <span><svg/></span> this guard exists for — the
// shared view header (ViewTitle, 22.09.2026) first put one ahead of its <h1> on ~90 pages and the
// attribute-only pattern never noticed.

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".tsx") && !e.name.includes(".test.")) out.push(p);
  }
  return out;
}

function stripComments(src: string): string {
  return src
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, " ") // JSX comment
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split(/\r?\n/)
    .filter((l) => !l.trim().startsWith("//"))
    .join("\n");
}

/**
 * Files where an icon-with-aria-hidden appears within LOOKBEHIND of an <h1> WITHOUT the heading
 * (or its wrapper) being pulled ahead of it.
 *
 * The `order-` check is what makes the rule expressible without a JSX parser: a header row that
 * has been corrected carries `order-1`/`order-2` in exactly that window, and one that has not
 * carries neither.
 */
const offenders = ROOTS.flatMap((r) => walk(r))
  .filter((f) => {
    const src = stripComments(readFileSync(f, "utf8"));
    for (let i = src.indexOf("<h1"); i !== -1; i = src.indexOf("<h1", i + 1)) {
      const before = src.slice(Math.max(0, i - LOOKBEHIND), i);
      if (ICON.test(before) && !/\border-[12]\b/.test(before)) return true;
    }
    return false;
  })
  .map((f) => f.replace(/\\/g, "/").replace(/^src\//, ""))
  .sort();

describe("no <h1> sits downstream of a decorative icon", () => {
  it("no header row puts its icon ahead of the heading", () => {
    expect(
      offenders,
      "These render a decorative icon before the <h1> in DOM order. That is the exact shape " +
        "Ahrefs reported as 'H1 missing' on all five pages that had it (31.08.2026). Move the " +
        "heading first and give the icon chip `order-1` / the heading `order-2` — the row looks " +
        `identical:\n  ${offenders.join("\n  ")}`,
    ).toEqual([]);
  });

  it("the five pages Ahrefs flagged are corrected, not merely excluded", () => {
    const fixed = [
      "components/seo/BeachHubView.tsx",
      "components/seo/SkiHubView.tsx",
      "components/seo/BestTimeHubView.tsx",
      "components/seo/CompareHubView.tsx",
      "components/seo/CitiesDirectory.tsx",
    ];
    for (const f of fixed) {
      const src = readFileSync(join("src", f), "utf8");
      // Since 22.09.2026 some of them draw their heading with the shared ViewTitle, and since
      // 24.09.2026 Strand und Ski mit dem geteilten SceneHero — beide tragen die Paarung selbst
      // (die zwei Tests darunter). Eine Datei, die einen davon rendert, hat nichts mehr zu ordnen.
      if (src.includes("<ViewTitle") || src.includes("<SceneHero")) continue;
      const h1 = src.indexOf("<h1");
      expect(h1, `${f}: no <h1> at all`).toBeGreaterThan(-1);
      expect(
        /\border-2\b/.test(src.slice(Math.max(0, h1 - LOOKBEHIND), h1 + 200)),
        `${f}: the heading row lost its order-* pairing`,
      ).toBe(true);
    }
  });

  it("der geteilte Szenen-Kopf rendert seine <h1> vor dem Symbol", () => {
    // Strand- und Ski-Hub — zwei der fuenf von Ahrefs gemeldeten Seiten — zeichnen ihren Kopf
    // seit dem 24.09.2026 mit diesem Baustein. Die Paarung muss also DORT stehen.
    const src = stripComments(readFileSync(join("src", "components/ui/SceneHero.tsx"), "utf8"));
    const h1 = src.indexOf("<h1");
    const icon = src.indexOf("{icon}");
    expect(h1).toBeGreaterThan(-1);
    expect(icon, "SceneHero zeichnet das Symbol vor seiner <h1>").toBeGreaterThan(h1);
    expect(src.slice(h1, h1 + 200)).toMatch(/\border-2\b/);
    expect(src.slice(h1, icon + 200)).toMatch(/\border-1\b/);
  });

  it("the shared view header renders its <h1> ahead of the tile", () => {
    const src = stripComments(readFileSync(join("src", "components/shell/ViewTitle.tsx"), "utf8"));
    const h1 = src.indexOf("<h1");
    const tile = src.indexOf("<NavIcon");
    expect(h1).toBeGreaterThan(-1);
    expect(tile, "ViewTitle draws the tile before its <h1> in DOM order").toBeGreaterThan(h1);
    expect(src.slice(tile, tile + 200)).toMatch(/\border-1\b/);
  });
});
