import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { viewCityTarget } from "@/lib/seo/internal-links";
import { EN_DIR, INTL_DIR } from "@/test/app-tree";

// Guard for the hub → per-city entry point. ViewMyPlace takes the route `segment` (and URL
// `shape`) as props rather than importing the whole internal-links table into the client bundle,
// so nothing at compile time stops a hub from passing a segment its own view does not map to —
// the card would then link to a 404 for every visitor. This locks the two together, and fails if
// a hub with a per-city route ships without the card at all.
//
// The routes live in two route groups (app/(en) and app/(intl)/[lang]) — see src/test/app-tree.
// Walking src/app directly would now find only the group folders and silently match nothing.
const APP = join(process.cwd(), EN_DIR);
const LANG = join(process.cwd(), INTL_DIR);
const SEO = join(process.cwd(), "src", "components", "seo");
const CARD = /<ViewMyPlace view="([a-z-]+)" segment="([a-z-]+)"( shape="(city|country-city)")?/g;

function hubFiles(): string[] {
  const out: string[] = [];
  for (const base of [APP, LANG]) {
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("[")) continue;
      const page = join(base, entry.name, "page.tsx");
      if (existsSync(page)) out.push(page);
    }
  }
  // Two hubs render through a shared component instead of inlining their body in page.tsx.
  return out.concat([join(SEO, "ClimateRiskHub.tsx"), join(SEO, "BestTimeHubView.tsx")]);
}

/** Does `src/app/(en)/<segment>/` expose a per-city route that accepts the given URL shape? A
 *  catch-all takes any depth, so it serves both; a single [slug] serves only the bare-city form. */
function routeExists(segment: string, shape: string): boolean {
  const dir = join(APP, segment);
  if (existsSync(join(dir, "[...slug]"))) return true;
  return shape === "city" && existsSync(join(dir, "[slug]"));
}

describe("ViewMyPlace wiring", () => {
  const files = hubFiles();

  it("finds the hub pages", () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it("passes a segment that matches the view's own per-city route", () => {
    let countryCity = 0;
    let bareSlug = 0;
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(CARD)) {
        const [, view, segment, , shape = "country-city"] = m;
        expect(routeExists(segment, shape), `${f}: /${segment} hat keine ${shape}-Route`).toBe(true);
        if (shape === "city") {
          bareSlug++;
          continue;
        }
        countryCity++;
        // viewCityTarget is the single source of truth for "which URL does this view use per city".
        expect(viewCityTarget(view, "/weather/germany/marburg-an-der-lahn"), `${f} (view=${view})`)
          .toBe(`/${segment}/germany/marburg-an-der-lahn`);
      }
    }
    expect(countryCity).toBe(22); // 11 verticals × (English hub + /<lang>/ twin)
    expect(bareSlug).toBe(2); // climate-risk + best-time-to-visit (one shared component each)
  });

  it("puts the card on every hub whose view has a per-city route", () => {
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      const hero = src.match(/<ViewHero view="([a-z-]+)"/);
      if (!hero) continue;
      const view = hero[1];
      // A view whose per-city target is just the /weather path has no vertical leaf to link to.
      const hasLeaf = viewCityTarget(view, "/weather/x/y") !== "/weather/x/y";
      if (!hasLeaf) continue;
      expect(src, `${f} rendert <ViewHero view="${view}"> ohne ViewMyPlace`).toContain("<ViewMyPlace");
    }
  });
});
