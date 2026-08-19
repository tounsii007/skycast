import { describe, it, expect } from "vitest";
import { readFileSync, globSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Every per-city route must put the DISAMBIGUATED label in its <title>.
 *
 * "UV Index in Friedberg" is exactly as ambiguous as "Weather in Friedberg" was, and 1,083
 * same-name slugs clear the 50k floor these routes index at — so the label cannot stop at the
 * forecast page. There are 32 title call sites across the English routes and their localized
 * twins; the first sweep matched 26 of them by pattern and left the three river/history routes
 * behind, which is precisely the kind of gap a count-based guard catches and a spot check does not.
 */
const ROOT = resolve(process.cwd(), "src/app");
const ROUTES = globSync("**/[[]...slug[]]/page.tsx", { cwd: ROOT }).map((p) => ({
  path: p,
  src: readFileSync(resolve(ROOT, p), "utf8"),
}));

describe("per-city route titles carry the region label", () => {
  it("finds the routes at all, so an empty glob cannot pass silently", () => {
    expect(ROUTES.length).toBeGreaterThan(30);
  });

  it("no metaTitle is handed the raw city name", () => {
    const raw = ROUTES.filter((r) => /metaTitle[^)]*city: (?:city\.name|cityLoc)\b/.test(r.src));
    expect(raw.map((r) => r.path), "Route ohne Label im <title>").toEqual([]);
  });

  it("every route that uses the helper also imports it", () => {
    const missing = ROUTES.filter(
      (r) => r.src.includes("cityLabelWithRegion(") && !r.src.includes('from "@/lib/seo/place-disambiguation"'),
    );
    expect(missing.map((r) => r.path), "Helfer benutzt, aber nicht importiert").toEqual([]);
  });
});
