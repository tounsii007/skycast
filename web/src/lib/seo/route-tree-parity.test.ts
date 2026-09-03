import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// ── Two trees, one view ──────────────────────────────────────────────────────────────────────
//
// Every view exists twice: once under app/(en)/ and once under app/(intl)/[lang]/. Both call the
// same metadata builder, from two separate call sites — so an option set on one side and
// forgotten on the other produces no error, no warning and no failing test. It just ships a
// worse page in 33 languages.
//
// That is not hypothetical. `metaTitleView` selects the longer snippet <title> from
// VIEW_META_TITLES. The (en) tree passed it for all five views; the (intl) tree passed it for
// two. Measured on production:
//
//   /weather-copilot     "AI Weather Copilot — Ask Your Weather Questions — Weathervio"   60/62
//   /de/weather-copilot  "KI-Wetter-Copilot — Weathervio"                                 30/62
//
// while view-meta-titles.ts held "KI-Wetter-Copilot – Fragen zum Wetter stellen" the whole time.
// Half the SERP line, thrown away in every language, for three of the five views.
//
// This test does not try to police every difference between the trees — many are legitimate
// (the localized twin builds its title differently, adds a language canonical, and so on). It
// pins the OPTIONS WHOSE ABSENCE IS SILENT: the ones that degrade the page without breaking it.

const APP = resolve(__dirname, "..", "..", "app");
const EN = join(APP, "(en)");
const INTL = join(APP, "(intl)", "[lang]");

/** Options that make a page better and whose absence nothing else catches. */
const MUST_MATCH = ["metaTitleView"];

function routes(base: string, rel = "", out: string[] = []): string[] {
  const dir = join(base, rel);
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return out; }
  if (entries.includes("page.tsx") || entries.includes("layout.tsx")) out.push(rel);
  for (const e of entries) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) routes(base, join(rel, e), out);
  }
  return out;
}

/** Everything that shapes a route's metadata, read as one blob. */
function metaSource(base: string, rel: string): string {
  let text = "";
  for (const name of ["page.tsx", "layout.tsx", "metadata.ts"]) {
    const p = join(base, rel, name);
    if (existsSync(p)) text += readFileSync(p, "utf8") + "\n";
  }
  return text;
}

const sets = (text: string, opt: string) => new RegExp(`(?<![\\w.])${opt}\\s*:`).test(text);

describe("the two route trees do not drift apart", () => {
  const pairs = routes(EN)
    .map((rel) => ({ rel, en: metaSource(EN, rel), intl: metaSource(INTL, rel) }))
    .filter((p) => p.en && p.intl);

  it("finds the routes at all, so an empty walk cannot pass silently", () => {
    // ~104 families exist in both trees. A broken walk would make every assertion below vacuous.
    expect(pairs.length).toBeGreaterThan(80);
    expect(pairs.some((p) => p.rel.includes("hourly-weather"))).toBe(true);
    expect(pairs.some((p) => p.rel.includes("aviation-weather"))).toBe(true);
  });

  it.each(MUST_MATCH)("%s is set on both sides or neither", (opt) => {
    const missing = pairs
      .filter((p) => sets(p.en, opt) && !sets(p.intl, opt))
      .map((p) => `${p.rel.replace(/\\/g, "/")}: (en) sets ${opt}, (intl) does not`);
    expect(missing.join("\n")).toBe("");
  });

  it("every (en) layout that owns child routes declares a title template", () => {
    // Next resolves a plain-string title in a LAYOUT against the root template for that segment
    // but leaves the CHILDREN with no template — and `title.absolute` in a layout removes the
    // parent template for the whole subtree. Either way the per-city pages beneath ship without
    // the brand. Measured on production: /pollen/germany/berlin was 47 columns and unbranded
    // while /de/pollen/germany/berlin (whose tree has no such layout) shipped 57 with the brand.
    //
    // It was found once and fixed in weather-map-forecast/layout.tsx alone. Nine siblings still
    // had it. `hasChildren: true` is now the single place the rule lives, so this test asks for
    // that flag rather than for a hand-written template.
    const offenders: string[] = [];
    for (const rel of routes(EN)) {
      const dir = join(EN, rel);
      if (!existsSync(join(dir, "layout.tsx"))) continue;
      // A child route is a page.tsx strictly below this segment.
      const kids = routes(EN, rel).filter((r) => r !== rel && existsSync(join(EN, r, "page.tsx")));
      if (!kids.length) continue;
      const src = readFileSync(join(dir, "layout.tsx"), "utf8");
      if (!/localizedViewMetadata\(/.test(src)) continue;     // builds its metadata another way
      if (/hasChildren:\s*true/.test(src) || /template:/.test(src)) continue;
      offenders.push(`${rel.replace(/\\/g, "/")}: layout with ${kids.length} child route(s) and no title template`);
    }
    expect(offenders.join("\n")).toBe("");
  });

  it("the five views that have a snippet title all use it, in both trees", () => {
    // The concrete case this test was written for. Named individually so a regression says
    // WHICH view lost it rather than just "some route".
    for (const [rel, key] of [
      ["hourly-weather", "hourly"],
      ["professional-weather", "pro"],
      ["aviation-weather", "flight"],
      ["severe-weather", "severe"],
      ["weather-copilot", "copilot"],
    ]) {
      for (const [tree, base] of [["(en)", EN], ["(intl)", INTL]] as const) {
        const src = metaSource(base, rel);
        expect(src, `${tree}/${rel} has no metadata source`).not.toBe("");
        expect(src, `${tree}/${rel} must pass metaTitleView: "${key}"`).toContain(
          `metaTitleView: "${key}"`,
        );
      }
    }
  });
});
