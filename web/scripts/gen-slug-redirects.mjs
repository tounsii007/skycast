#!/usr/bin/env node
/**
 * Generate the app's 301 map from the `slug_redirect` table.
 *
 * fix-atomic-letter-slugs.mjs records every rename there (country_code, old_slug, new_slug). The
 * alias it also writes keeps the old URL from 404-ing, but the page then answers 200 with a
 * canonical pointing somewhere else — a 301 states the move outright and consolidates the old
 * URL's signals fastest.
 *
 * Why a MAP consumed by the proxy rather than next.config redirects(): a renamed slug appears in
 * far more than one URL. Each place has /weather/<country>/<slug>, its /hourly, /tomorrow,
 * /weekend, /14-days variants, ~18 vertical routes (/heat-stress/…, /uv-index/…, …), and all of
 * those again under 33 language prefixes — measured against the live sitemap, 1,038 renamed
 * places account for 175,005 URLs. Enumerating those as static rules is ~80 per place; the proxy
 * instead does one O(1) lookup on the "<country>/<slug>" pair, which covers every route and
 * language with a single rule.
 *
 * The existing TN map (src/generated/tn-slug-redirects.ts) stays where it is: it redirects
 * numeric OSM-id slugs, a different shape, and next.config already serves it fine at 1,190 rules.
 *
 * REGION renames come through this table too (fix-atomic-letter-region-slugs.mjs), and they must
 * not be filtered by --min-pop: a region has no population of its own, so the LEFT JOIN against
 * `places` yields NULL and the population floor would silently drop every region hub redirect.
 * They are let through by matching `regions` instead.
 *
 * Usage:
 *   node scripts/gen-slug-redirects.mjs                 # read the local compose stack
 *   node scripts/gen-slug-redirects.mjs --tsv=dump.tsv  # read "cc<TAB>old<TAB>new" lines
 *   node scripts/gen-slug-redirects.mjs --min-pop=2000  # only places a crawler can see
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");
const OUT = resolve(__dirname, "..", "src", "generated", "slug-redirects.ts");

const TSV = process.argv.find((a) => a.startsWith("--tsv="))?.split("=")[1];
const MIN_POP = +(process.argv.find((a) => a.startsWith("--min-pop="))?.split("=")[1] || 0);

function fromDb() {
  return execFileSync("docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t", "-c",
     `SELECT r.country_code, r.old_slug, r.new_slug
        FROM slug_redirect r
        -- A target may be two segments ("hesse/friedberg") when the destination is a shadowed
        -- twin whose canonical page is region-qualified. The place lives under the LAST segment,
        -- so the population join has to look there or every such row silently fails the gate.
        LEFT JOIN places p ON p.country_code = r.country_code
                          AND p.slug = regexp_replace(r.new_slug, '^.*/', '')
       WHERE COALESCE(p.population, 0) >= ${MIN_POP}
          OR EXISTS (SELECT 1 FROM regions g
                      WHERE g.country_code = r.country_code AND g.slug = r.new_slug)
          -- A bare numeric old_slug (/weather/tunisia/10002024787) is a raw store ID that
          -- leaked into a URL. It was never a name, nobody will ever type it again, and the
          -- only thing it can do is 404 — so it earns its redirect whatever the place's
          -- population. Without this the population gate silently dropped 61 live-verified
          -- Tunisian redirects the moment the map was regenerated.
          OR r.old_slug ~ '^[0-9]+$'
       ORDER BY r.country_code, r.old_slug`],
    { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
}

const raw = TSV ? readFileSync(resolve(process.cwd(), TSV), "utf8") : fromDb();

// ISO-2 → the English country SLUG the URLs use. Derived from Intl exactly like the app's
// countrySlug(), so a code we cannot resolve is dropped rather than guessed into a dead URL.
const names = new Intl.DisplayNames(["en"], { type: "region" });
const countrySlug = (cc) => {
  try {
    const en = names.of(cc.toUpperCase());
    return en && en !== cc.toUpperCase()
      ? en.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
      : null;
  } catch { return null; }
};

const seen = new Set();
const entries = [];
let dropped = 0;
for (const line of raw.split("\n")) {
  const [cc, oldSlug, newSlug] = line.split("\t").map((s) => (s ?? "").trim());
  if (!cc || !oldSlug || !newSlug || oldSlug === newSlug) continue;
  const cs = countrySlug(cc);
  if (!cs) { dropped++; continue; }
  const key = `${cs}/${oldSlug}`;
  if (seen.has(key)) continue; // first rename wins; a later one would point at a stale target
  seen.add(key);
  entries.push([key, newSlug]);
}
// ── Collapse chains ──────────────────────────────────────────────────────────────────────────
// Two independent passes can stack on one place: the atomic-letter migration renamed
// "gro-kreutz-havel" to "gross-kreutz-havel", and the OSM twin dedup then pointed
// "gross-kreutz-havel" at "gross-kreutz". Served as written, the first URL costs two hops —
// Google follows one reliably and treats longer chains as a reason to drop the signal, and every
// hop is crawl budget spent on a header instead of a page.
//
// Each target is therefore resolved to its FINAL destination here, in the generator, rather than
// by teaching the proxy to loop: the data is where the chain exists, and resolving it once at
// build time keeps the request path a single map lookup.
const byKey = new Map(entries);
const resolveFinal = (cs, to) => {
  const seenHops = new Set([to]);
  for (;;) {
    const next = byKey.get(`${cs}/${to}`);
    // A cycle would spin forever; stopping at the repeat leaves a valid single hop.
    if (!next || seenHops.has(next)) return to;
    seenHops.add(next);
    to = next;
  }
};
let collapsed = 0;
for (const e of entries) {
  const cs = e[0].slice(0, e[0].indexOf("/"));
  const final = resolveFinal(cs, e[1]);
  if (final !== e[1]) { e[1] = final; collapsed++; }
}
// A place that now redirects to itself is not a rename at all.
const chainFree = entries.filter(([k, v]) => k.slice(k.indexOf("/") + 1) !== v);

chainFree.sort((a, b) => (a[0] < b[0] ? -1 : 1));

const body = chainFree.map(([k, v]) => `  ["${k}", "${v}"],`).join("\n");
writeFileSync(OUT, `// AUTO-GENERATED by scripts/gen-slug-redirects.mjs — do not edit by hand.
// Source: Postgres \`slug_redirect\`${MIN_POP ? ` (population >= ${MIN_POP})` : ""}.
//
// Key is "<countrySlug>/<oldSlug>", value the new slug. The proxy looks up each adjacent
// segment pair of an incoming path, so ONE entry covers that place's /weather page, its
// forecast variants, every vertical route and all 33 language prefixes at once.
export const SLUG_REDIRECTS = new Map<string, string>([
${body}
]);
`, "utf8");
console.log(`${chainFree.length} Umleitungen geschrieben -> src/generated/slug-redirects.ts`
  + (dropped ? `  (${dropped} ohne aufloesbaren Laender-Slug verworfen)` : "")
  + (collapsed ? `  (${collapsed} Ketten aufgeloest, ${entries.length - chainFree.length} Selbstverweise verworfen)` : ""));
