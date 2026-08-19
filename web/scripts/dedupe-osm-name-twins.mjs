#!/usr/bin/env node
/**
 * One town, two indexable pages — consolidate them with a 301.
 *
 * The OSM import carries a place's OFFICIAL name including its parenthetical qualifier, while
 * GeoNames carries the short form. Both become slugs, both become pages:
 *
 *   /weather/germany/lingen-ems     (OSM, 51,177)   ≡  /weather/germany/lingen          (51,310)
 *   /weather/germany/oberursel-taunus (46,545)      ≡  /weather/germany/oberursel       (46,736)
 *   /weather/germany/friedberg-hessen (30,409)      ≡  /weather/germany/hesse/friedberg (27,484)
 *
 * Same town, same coordinates, populations within a rounding error — and to a crawler, two pages
 * competing for one query. Measured: 57 such pairs at or above the index floor.
 *
 * The GeoNames row wins because it is the better record — it carries the region, the admin codes
 * and the feature code — and because its slug is what a person types. The OSM twin gets a redirect
 * through the SAME `slug_redirect` table the atomic-letter migration uses, so one row covers
 * /weather, the forecast variants, all ~18 verticals and 33 language prefixes at once.
 *
 * TWO-SEGMENT TARGETS: where the GeoNames row is SHADOWED its canonical page is the
 * region-qualified URL, so the redirect target is "hesse/friedberg" rather than "friedberg". The
 * proxy substitutes the matched segment and rejoins the path, so a target containing a slash
 * yields the three-level URL without any special case — see proxy.slugRedirect and its test.
 *
 * Usage:
 *   node scripts/dedupe-osm-name-twins.mjs --dry-run   # report only
 *   node scripts/dedupe-osm-name-twins.mjs             # write slug_redirect rows
 *   node scripts/dedupe-osm-name-twins.mjs --rollback  # delete exactly the rows this wrote
 *
 * Afterwards regenerate the map and rebuild:
 *   node scripts/gen-slug-redirects.mjs --min-pop=2000
 */
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1] ?? d;
const DRY = process.argv.includes("--dry-run");
const ROLLBACK = process.argv.includes("--rollback");
const MIN_POP = +arg("min-pop", 2000);
/** Same settlement, recorded twice: a third of a degree is ~3 km at these latitudes. */
const DLAT = 0.03, DLON = 0.05;

const psql = (sql, { rows = true } = {}) =>
  execFileSync("docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q", ...(rows ? ["-t", "-A", "-F", "\t"] : []), "-c", sql],
    { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });

/** Journal, so --rollback removes exactly these rows and nothing a human added by hand. */
psql(`CREATE TABLE IF NOT EXISTS osm_twin_redirects (
        country_code text NOT NULL,
        old_slug text NOT NULL,
        new_slug text NOT NULL,
        written_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (country_code, old_slug))`, { rows: false });

if (ROLLBACK) {
  const n = psql(`SELECT count(*) FROM osm_twin_redirects`).trim();
  psql(`BEGIN;
        DELETE FROM slug_redirect r USING osm_twin_redirects t
         WHERE r.country_code = t.country_code AND r.old_slug = t.old_slug AND r.new_slug = t.new_slug;
        DELETE FROM osm_twin_redirects;
        COMMIT;`, { rows: false });
  console.log(`${n} Zwillings-Weiterleitungen entfernt.`);
  process.exit(0);
}

// The name comparison strips the parenthetical qualifier from the OSM side and every
// non-letter from both, so "Lingen (Ems)" meets "Lingen" and "Borgonovo Val Tidone" meets
// "Borgonovo Valtidone". Proximity alone is NOT enough: two different towns 3 km apart are
// ordinary, and merging them would be the worse error.
const PAIRS = `
WITH osm AS (SELECT id, country_code, slug, name, latitude lat, longitude lon, population
               FROM places WHERE id < 0 AND COALESCE(population,0) >= ${MIN_POP}),
     geo AS (SELECT id, country_code, slug, name, region_slug, latitude lat, longitude lon,
                    population, is_shadowed
               FROM places WHERE id > 0 AND COALESCE(population,0) >= ${MIN_POP})
SELECT o.country_code, o.slug,
       CASE WHEN g.is_shadowed AND COALESCE(g.region_slug,'') <> ''
            THEN g.region_slug || '/' || g.slug ELSE g.slug END AS target,
       o.population, g.population, g.is_shadowed
  FROM osm o
  JOIN LATERAL (
    SELECT * FROM geo g
     WHERE g.country_code = o.country_code
       AND g.lat BETWEEN o.lat - ${DLAT} AND o.lat + ${DLAT}
       AND g.lon BETWEEN o.lon - ${DLON} AND o.lon + ${DLON}
     ORDER BY abs(g.lat - o.lat) + abs(g.lon - o.lon) LIMIT 1) g ON true
 WHERE lower(regexp_replace(split_part(o.name, '(', 1), '[^a-zA-Z]', '', 'g'))
     = lower(regexp_replace(g.name, '[^a-zA-Z]', '', 'g'))
   AND o.slug <> g.slug
   -- A shadowed twin with no region has no page of its own to point at.
   AND NOT (g.is_shadowed AND COALESCE(g.region_slug,'') = '')
 ORDER BY o.population DESC`;

const rows = psql(PAIRS).split("\n").map((l) => l.split("\t")).filter(([cc]) => cc)
  .map(([cc, slug, target, opop, gpop, shadowed]) =>
    ({ cc, slug, target, opop: +opop, gpop: +gpop, shadowed: shadowed === "t" }));

console.log(`${rows.length} Zwillingspaare (${rows.filter((r) => r.shadowed).length} mit 3-stufigem Ziel)`);
for (const r of rows.slice(0, 12))
  console.log(`  ${r.cc}/${r.slug} (${r.opop}) -> ${r.target} (${r.gpop})`);
if (DRY) process.exit(0);

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const values = rows.map((r) => `(${q(r.cc)}, ${q(r.slug)}, ${q(r.target)})`).join(",");
if (!values) { console.log("Nichts zu tun."); process.exit(0); }
psql(`BEGIN;
      INSERT INTO osm_twin_redirects (country_code, old_slug, new_slug)
        VALUES ${values} ON CONFLICT DO NOTHING;
      INSERT INTO slug_redirect (country_code, old_slug, new_slug)
        VALUES ${values} ON CONFLICT DO NOTHING;
      COMMIT;`, { rows: false });
console.log(`${rows.length} Weiterleitungen geschrieben. Jetzt gen-slug-redirects.mjs --min-pop=2000 laufen lassen.`);
