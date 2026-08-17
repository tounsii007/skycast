#!/usr/bin/env node
/**
 * Generate the set of place slugs that are AMBIGUOUS inside their own country.
 *
 * `/weather/germany/friedberg` serves Bavaria's Friedberg (29,953) purely because it out-populates
 * Hesse's (27,484) by 8%. Both pages then render the identical heading "Weather in Friedberg,
 * Germany" — the visitor cannot tell which town they are looking at, and to a crawler the
 * two-level and both three-level URLs look like the same page. Measured across places >= 2,000:
 * 4,986 slugs are held by more than one place in one country, 1,230 of them a near coin-flip
 * (runner-up within 80%).
 *
 * This emits the keys for which the page should append the region — "Friedberg (Hessen)" — so the
 * disambiguation costs no URL change and no runtime query.
 *
 * DUPLICATE ROWS ARE NOT AMBIGUITY. The place store holds some cities twice (Szczecin 395,513 and
 * 387,700; Queens 2,405,464 and 2,316,841). Those are one place, not two, and labelling them with
 * a region would be noise. Rows closer than DUP_KM to each other are treated as the same place.
 *
 * Usage:
 *   node scripts/gen-ambiguous-slugs.mjs                 # read the local compose stack
 *   node scripts/gen-ambiguous-slugs.mjs --tsv=dump.tsv  # "cc<TAB>slug<TAB>region<TAB>pop<TAB>lat<TAB>lon"
 *   node scripts/gen-ambiguous-slugs.mjs --min-pop=2000  # index floor (default 2000)
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");
const OUT = resolve(__dirname, "..", "src", "generated", "ambiguous-slugs.ts");

const TSV = process.argv.find((a) => a.startsWith("--tsv="))?.split("=")[1];
const MIN_POP = +(process.argv.find((a) => a.startsWith("--min-pop="))?.split("=")[1] || 2000);
/** Two rows this close together are the same settlement recorded twice, not two towns. */
const DUP_KM = 12;

function fromDb() {
  return execFileSync("docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t", "-c",
     `SELECT p.country_code, p.slug, COALESCE(p.region_slug,''), COALESCE(p.population,0), p.latitude, p.longitude,
             COALESCE(p.admin2_code,''), COALESCE(g.name,'')
        FROM places p
        LEFT JOIN regions g ON g.country_code = p.country_code AND g.slug = p.region_slug
       WHERE COALESCE(p.population,0) >= ${MIN_POP}
         AND (p.country_code, p.slug) IN (
           SELECT country_code, slug FROM places
            WHERE COALESCE(population,0) >= ${MIN_POP}
            GROUP BY 1,2 HAVING count(*) > 1)
       ORDER BY p.country_code, p.slug, p.population DESC`],
    { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
}

const km = (aLat, aLon, bLat, bLon) => {
  const R = 6371, d = Math.PI / 180;
  const dLat = (bLat - aLat) * d, dLon = (bLon - aLon) * d;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * d) * Math.cos(bLat * d) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
};

const raw = TSV ? readFileSync(resolve(process.cwd(), TSV), "utf8") : fromDb();
const groups = new Map();
for (const line of raw.split("\n")) {
  const [cc, slug, region, pop, lat, lon, admin2, regionName] = line.split("\t").map((s) => (s ?? "").trim());
  if (!cc || !slug) continue;
  const key = `${cc}/${slug}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push({ region, regionName, admin2, pop: +pop, lat: +lat, lon: +lon });
}

const keys = [];
const sameRegion = [];
/** "<cc>/<slug>" -> the region slugs the twins sit in, so the page can link to the other one. */
const twins = [];
let dropped = 0;
for (const [key, rows] of groups) {
  // Collapse rows that are the same settlement recorded twice.
  const distinct = [];
  for (const r of rows) {
    if (distinct.some((d) => km(d.lat, d.lon, r.lat, r.lon) < DUP_KM)) continue;
    distinct.push(r);
  }
  if (distinct.length < 2) { dropped++; continue; }
  // Naming the REGION only disambiguates when the twins sit in DIFFERENT regions. Rheinau
  // (Baden-Württemberg 10,997 / Baden-Württemberg 10,976), Oelsnitz (Saxony/Saxony) and Wickede
  // (NRW/NRW) would otherwise BOTH read "Rheinau (Baden-Württemberg)" — a label that repeats
  // instead of distinguishing. Those need the level below, the district.
  if (new Set(distinct.map((d) => d.region)).size < distinct.length) sameRegion.push(key);
  keys.push(key);
  // EVERY row of the group, not just the runners-up: the reader has to get between these pages in
  // both directions, and the most populous one is a destination as much as a starting point. Only
  // rows that resolve to a reachable page are kept — a twin with no region has no three-level URL.
  //
  // The region NAME travels with the slug: the slug builds the URL, but localizedRegion() looks
  // its table up by name ("North Rhine-Westphalia"), which a slug does not reconstruct.
  //
  // The primary is flagged rather than inferred from position: if it happens to carry no region
  // it drops out of this list entirely, and then "first entry" would silently mean the wrong row.
  const seen = new Set();
  const pairs = distinct
    .map((d, i) => ({ ...d, primary: i === 0 }))
    .filter((d) => d.region && d.regionName && !seen.has(d.region) && seen.add(d.region))
    .map((d) => [d.region, d.regionName, d.primary]);
  if (pairs.length) twins.push([key, pairs]);
}
keys.sort();
sameRegion.sort();
twins.sort((a, b) => (a[0] < b[0] ? -1 : 1));

writeFileSync(OUT, `// AUTO-GENERATED by scripts/gen-ambiguous-slugs.mjs — do not edit by hand.
// Source: Postgres \`places\` (population >= ${MIN_POP}).
//
// "<countryCode>/<slug>" for every slug that more than ONE distinct settlement holds inside the
// same country. The city page appends the region to its heading and title for these, so
// "Weather in Friedberg, Germany" becomes "Friedberg (Hessen)" — the visitor can tell which town
// they are on, and two same-named pages stop looking like duplicates to a crawler.
//
// Rows within ${DUP_KM} km of each other were collapsed first: the store holds some cities twice
// (Szczecin, Queens), and that is a duplicate record, not an ambiguity.
export const AMBIGUOUS_SLUGS: ReadonlySet<string> = new Set([
${keys.map((k) => `  "${k}",`).join("\n")}
]);

// The SUBSET whose twins share a region. Naming the region there repeats rather than
// distinguishes — Rheinau (Baden-Württemberg) twice, Oelsnitz (Saxony) twice — so the page must
// fall back to the district instead.
export const SAME_REGION_SLUGS: ReadonlySet<string> = new Set([
${sameRegion.map((k) => `  "${k}",`).join("\n")}
]);

// The regions the OTHER twins sit in, so the page holding the bare URL can point at them:
// a visitor who wanted Hesse's Friedberg lands on Bavaria's and needs a way across. Only
// regions are stored — the twins share the name by definition — and only reachable ones, i.e.
// a twin that carries a region and therefore owns a /weather/<country>/<region>/<slug> page.
// The third field marks the most populous row — the one holding the BARE URL, so the link back
// to it is built without a region segment.
export const AMBIGUOUS_TWINS: ReadonlyMap<string, readonly (readonly [string, string, boolean])[]> = new Map([
${twins.map(([k, rs]) => `  ["${k}", [${rs.map(([sl, nm, pr]) => `["${sl}", "${nm.replace(/"/g, '\\"')}", ${pr}]`).join(", ")}]],`).join("\n")}
]);
`, "utf8");
console.log(`${keys.length} mehrdeutige Slugs (${sameRegion.length} im selben Bundesland, ${twins.length} mit verlinkbarem Zwilling) -> src/generated/ambiguous-slugs.ts  (${dropped} als Doppel-Datensatz verworfen)`);
