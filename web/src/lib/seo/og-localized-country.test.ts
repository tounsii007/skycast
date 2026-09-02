import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

/**
 * ── The OG card must not say "Germany" on the German page ──────────────────────────────────
 *
 * Every localized view computes `localizedCountry(...)` for its title and description, and
 * seven of them then handed `countryName(...)` — the English one — to ogCityImage. The card is
 * what appears when the page is shared, so the leak was invisible on the site itself and
 * visible everywhere the page travelled.
 *
 * Seven times is not a design decision, it is a slip that repeats, which is what a test is for.
 * BeachView and BestTimeView had it right all along; this keeps everyone else there.
 *
 * The `app/(en)` tree is exempt by construction — an English country name is correct there.
 */
const ROOT = resolve(process.cwd(), "src");

function* sources(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "(en)" || name === "node_modules") continue;
      yield* sources(p);
      continue;
    }
    if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) yield p;
  }
}

describe("OG cards on localized routes", () => {
  it("never pass an English country name", () => {
    const offenders: string[] = [];
    for (const file of sources(ROOT)) {
      const src = readFileSync(file, "utf8");
      if (!src.includes("ogCityImage(")) continue;
      for (const m of src.matchAll(/ogCityImage\(([\s\S]{0,320}?)\)(?:\[0\])?/g)) {
        const args = m.group?.(1) ?? m[1];
        if (args.includes("countryName(") && !args.includes("localizedCountry")) {
          const line = src.slice(0, m.index ?? 0).split("\n").length;
          offenders.push(`${relative(ROOT, file).split(sep).join("/")}:${line}`);
        }
      }
    }
    expect(offenders, `these hand the OG card an English country: ${offenders.join(", ")}`).toEqual([]);
  });
});
