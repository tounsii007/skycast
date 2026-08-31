import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * ── A page may not navigate away from itself on mount ─────────────────────────────────────────
 *
 * A client-side `router.replace()` in a mount effect is not a redirect. It never leaves the
 * document: Next mounts the destination route's metadata into the SAME <head> the current page
 * already filled, and both sets stay there. A crawler that executes JavaScript — Google does,
 * and so does Ahrefs' site-audit renderer — reads the merged head.
 *
 * Measured in a live browser on 31.08.2026, /weather-map-forecast (which bounced the bare hub
 * onto /weather-map-forecast/<detected-cc>/today) ended up with:
 *
 *     <title>          2   "Germany Weather Map & Forecast" + "Weather Forecast Map by Country"
 *     rel="canonical"  2   /weather-map-forecast + /weather-map-forecast/de
 *
 * Ahrefs recorded exactly that shape from a US exit node — two titles, two meta descriptions,
 * canonical naming /weather-map-forecast/us — and marked the page NON-INDEXABLE. The page holds
 * 5.011 internal inlinks, more than any other URL on the site, so the hub was pouring its entire
 * share of the internal link graph into a URL it simultaneously disavowed.
 *
 * The rule is therefore about the ROUTE, not the technique: a page a crawler is meant to index
 * must still be that page after hydration. Where a redirect shell is genuinely wanted, the route
 * itself carries `robots: { index: false }` and the crawler never weighs the merged head at all.
 *
 * Anything user-triggered — a click handler, a form submit, a timeout after a visible message —
 * is untouched by this guard: it only looks at what runs unconditionally on mount.
 */

const ROOTS = ["src/components", "src/app"];

/**
 * The components that DO navigate on mount, each with the reason it is allowed to.
 *
 * An entry here is a decision on the record. Adding one means asserting that no indexable route
 * renders the component — which is a claim a reviewer can check, unlike a silent exemption.
 */
const ALLOWED: Record<string, string> = {
  "components/seo/LocationRedirect.tsx":
    "Rendered only by /best-weather and /<lang>/best-weather, both of which set robots index:false — " +
    "a personal 'open my country' shell, never a canonical URL. /air-quality and /pollen used to " +
    "render it too and were converted to real indexable hubs (LocalCityCta is a LINK, not a bounce).",
  "components/seo/LocaleRedirect.tsx":
    "Language handoff, not a destination change: it only fires when the visitor's SAVED language " +
    "differs from the un-prefixed route they opened. A crawler carries no such preference, so the " +
    "effect returns before touching the router and the head stays single.",
  "components/seo/NotFoundView.tsx":
    "404s only. The status line is already sent and the route is non-indexable by definition; the " +
    "2.5 s delay exists so the message is readable first.",
};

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
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .split(/\r?\n/)
    .filter((l) => !l.trim().startsWith("//"))
    .join("\n");
}

/**
 * The argument list of every `useEffect(` call, as source text.
 *
 * Counting parens is enough here and a parser is not: the question is only "does the text that
 * runs on mount contain a navigation", and a nested handler inside the effect would be a false
 * positive we WANT — `useEffect(() => { el.onclick = () => router.push(…) })` is vanishingly rare
 * in this codebase and worth a second look if it ever appears.
 */
function effectBodies(src: string): string[] {
  const out: string[] = [];
  const needle = "useEffect(";
  for (let i = src.indexOf(needle); i !== -1; i = src.indexOf(needle, i + 1)) {
    let depth = 0;
    for (let j = i + needle.length - 1; j < src.length; j++) {
      if (src[j] === "(") depth++;
      else if (src[j] === ")" && --depth === 0) {
        out.push(src.slice(i, j + 1));
        break;
      }
    }
  }
  return out;
}

const NAVIGATES = /\brouter\.(replace|push)\s*\(|\blocation\.(assign|replace)\s*\(|\bwindow\.location\s*=/;

const offenders = ROOTS.flatMap((r) => walk(r))
  .filter((f) => {
    const src = stripComments(readFileSync(f, "utf8"));
    return effectBodies(src).some((b) => NAVIGATES.test(b));
  })
  .map((f) => f.replace(/\\/g, "/").replace(/^src\//, ""))
  .sort();

describe("no indexable page navigates away from itself on mount", () => {
  it("the scan finds something — an empty result would mean the detector broke", () => {
    expect(offenders.length).toBeGreaterThan(0);
  });

  it("every mount-navigating component is on the allowlist", () => {
    const unlisted = offenders.filter((f) => !(f in ALLOWED));
    expect(
      unlisted,
      `These navigate on mount and would merge a second <title>/<canonical> into the head of ` +
        `whatever route renders them. Either drive the navigation from a user action, or mark ` +
        `the route noindex and add it to ALLOWED with the reason:\n  ${unlisted.join("\n  ")}`,
    ).toEqual([]);
  });

  it("the allowlist has no stale entries", () => {
    const gone = Object.keys(ALLOWED).filter((f) => !offenders.includes(f));
    expect(gone, `no longer navigates on mount — drop the exemption: ${gone.join(", ")}`).toEqual([]);
  });

  it("the /weather-map-forecast hub is not one of them", () => {
    expect(offenders).not.toContain("components/outlook/OutlookView.tsx");
  });
});
