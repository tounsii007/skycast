import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { viewCityTarget } from "@/lib/seo/internal-links";

// Guard for the hub → per-city entry point. ViewMyPlace takes the route `segment` as a prop
// (rather than importing the whole internal-links table into the client bundle), so nothing at
// compile time stops a hub from passing a segment that does not match the route its own view maps
// to — the card would then link to a 404 for every visitor. This test locks the two together, and
// also fails if a hub with a per-city route is added without the card at all.
const APP = join(process.cwd(), "src", "app");
const CARD = /<ViewMyPlace view="([a-z-]+)" segment="([a-z-]+)"/g;

function hubFiles(): string[] {
  const out: string[] = [];
  for (const base of [APP, join(APP, "[lang]")]) {
    for (const entry of readdirSync(base, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith("[")) continue;
      const page = join(base, entry.name, "page.tsx");
      if (existsSync(page)) out.push(page);
    }
  }
  return out;
}

describe("ViewMyPlace wiring", () => {
  const files = hubFiles();

  it("finds the hub pages", () => {
    expect(files.length).toBeGreaterThan(20);
  });

  it("passes a segment that matches the view's own per-city route", () => {
    let cards = 0;
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(CARD)) {
        cards++;
        const [, view, segment] = m;
        // viewCityTarget is the single source of truth for "which URL does this view use per city".
        expect(viewCityTarget(view, "/weather/germany/marburg-an-der-lahn"), `${f} (view=${view})`)
          .toBe(`/${segment}/germany/marburg-an-der-lahn`);
      }
    }
    expect(cards).toBe(22); // 11 verticals × (English hub + /<lang>/ twin)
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
