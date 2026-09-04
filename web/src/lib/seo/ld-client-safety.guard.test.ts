import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

/**
 * ── jsonld.ts resolves no place names of its own ─────────────────────────────────────────────
 *
 * Five `"use client"` hubs import `lib/seo/jsonld.ts` (BeachRegionHub, BestTimeRegionHub,
 * EventsHubView, MountainRegionHub, SkiRegionHub), so whatever it imports is reachable from a
 * browser bundle. `lib/place-i18n.ts` carries four exonym tables behind it — 1.44 MB of source,
 * `place-region-exonyms` alone 924 kB.
 *
 * The rule was written down after the 23.08.2026 LD-localization fix and broken again on
 * 04.09.2026 by the obvious way to localize `City.name`: importing `localizedCity` right here.
 * Type-check green, 7327 tests green — nothing measured what a client can reach.
 *
 * HONEST SCOPE, measured the same day: 39 of 182 client files ALREADY reach place-i18n, among
 * them AppShell and TopBar, which are on every page. The tables are therefore in the shared
 * chunk regardless, and that one import would have added no measurable bytes. This guard is
 * kept for the reason the architecture has always given, not for a rescued regression: the LD
 * builders take FINISHED strings (`PlaceLabels`, `CrumbLabels`) that a server component
 * resolved, so localization never becomes their concern. Whoever fixes the 39 will find this
 * file already on the right side of the line.
 *
 * The fix shape when this fails: resolve the label in the server component and pass it in —
 * see lib/seo/ld-place-labels.ts.
 */

const SRC = resolve(process.cwd(), "src");
const FORBIDDEN = ["place-i18n", "ld-place-labels", "region-dict"];

/** Import specifiers of one file — quote-split rather than a regex, so no escape can rot. */
function importsOf(file: string): string[] {
  const out: string[] = [];
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const t = line.trim();
    if (!t.startsWith("import ") && !t.startsWith("export ")) continue;
    if (!t.includes(" from ")) continue;
    const after = t.slice(t.indexOf(" from ") + 6).trim();
    const q = after[0];
    if (q !== '"' && q !== "'") continue;
    const end = after.indexOf(q, 1);
    if (end > 1) out.push(after.slice(1, end));
  }
  return out;
}

function sources(dir: string, out: string[] = []): string[] {
  for (const n of readdirSync(dir)) {
    if (n === "node_modules" || n === ".next") continue;
    const p = join(dir, n);
    if (statSync(p).isDirectory()) sources(p, out);
    else if ((n.endsWith(".ts") || n.endsWith(".tsx")) && !n.includes(".test.")) out.push(p);
  }
  return out;
}

describe("jsonld.ts stays free of the exonym tables", () => {
  const JSONLD = join(SRC, "lib", "seo", "jsonld.ts");

  it("reads the file at all, so an empty scan cannot pass silently", () => {
    const specs = importsOf(JSONLD);
    expect(specs.length).toBeGreaterThan(3);
    expect(specs.some((s) => s.includes("place-format"))).toBe(true);
  });

  it("imports nothing that drags the place tables in", () => {
    const bad = importsOf(JSONLD).filter((s) => FORBIDDEN.some((f) => s.includes(f)));
    expect(bad).toEqual([]);
  });

  it("the five client hubs that import it are still client hubs", () => {
    // If they ever stop being client components the rule loses its reason, and a future reader
    // should re-derive it rather than obey a note whose premise expired.
    const hubs = sources(SRC).filter((f) => {
      const text = readFileSync(f, "utf8");
      return text.slice(0, 400).includes("use client") && text.includes("seo/jsonld");
    });
    expect(hubs.length).toBeGreaterThan(0);
  });
});
