#!/usr/bin/env node
/**
 * Mark the leftover duplicate twins as shadowed, so one canonical URL points at one settlement.
 *
 * The store carries some places twice — imported from GeoNames AND OpenStreetMap, or as a city
 * plus a same-named PPLX "section of a city" at the same spot. Measured: 40,475 same-name pairs
 * sit within 2 km of each other in one country.
 *
 * DELETING them would be the wrong tool. 39,431 of those pairs (97.4%) already carry is_shadowed
 * on one side — the mechanism the app already uses to keep a twin out of the canonical URL — and
 * 37,177 are two rows that both have no population at all. Removing 623,628 rows to fix what is
 * left would also cut the ground out from under place_aliases, places_slug_rewrite and
 * slug_redirect, all of which reference place ids.
 *
 * What actually remains broken is small and specific: 93 pairs where NEITHER side is shadowed and
 * one side has real population — a city (PPL/PPLA2) beside a population-less PPLX twin, e.g.
 * Samandağ 123,447 + 0, Krymsk 57,555 + 0. For those the resolver has two equal candidates and
 * picks by population, which happens to work, but the twin still competes for the same slug.
 *
 * So: shadow the empty twin. Reversible (--rollback), uses the app's own rule, touches ~93 rows
 * instead of 623,628, and deletes nothing.
 *
 * Usage:  node scripts/shadow-duplicate-twins.mjs [--dry-run] [--km=2] [--rollback]
 */
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");
const DRY = process.argv.includes("--dry-run");
const ROLLBACK = process.argv.includes("--rollback");
const KM = +(process.argv.find((a) => a.startsWith("--km="))?.split("=")[1] || 2);

const psql = (sql) => execFileSync("docker",
  ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
   "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t", "-c", sql],
  { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
const run = (sql) => execFileSync("docker",
  ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
   "-v", "ON_ERROR_STOP=1", "-q"],
  { cwd: REPO, encoding: "utf8", input: sql, maxBuffer: 1 << 28 });

run(`CREATE TABLE IF NOT EXISTS places_shadowed_twin (
       place_id bigint PRIMARY KEY, shadowed_at timestamptz NOT NULL DEFAULT now());`);

if (ROLLBACK) {
  const n = psql(`SELECT count(*) FROM places_shadowed_twin`).trim();
  console.log(`Rollback: ${n} markierte Zwillinge`);
  if (!DRY) {
    run(`BEGIN;
         UPDATE places p SET is_shadowed = false FROM places_shadowed_twin t WHERE p.id = t.place_id;
         DELETE FROM places_shadowed_twin;
         COMMIT;`);
    console.log("zurückgesetzt.");
  } else console.log("--dry-run: nichts zurückgesetzt.");
  process.exit(0);
}

// The empty twin of a populated place at the same spot. GREATEST/LEAST on (id) keeps the pair
// direction stable; the row WITHOUT population is the one that loses the canonical URL.
const DUP = `
  WITH p AS (SELECT id, country_code cc, slug, name, COALESCE(population,0) pop, latitude la, longitude lo, is_shadowed FROM places)
  SELECT CASE WHEN a.pop = 0 THEN a.id ELSE b.id END AS loser
    FROM p a JOIN p b ON a.cc = b.cc AND a.slug = b.slug AND a.name = b.name AND a.id < b.id
   WHERE NOT a.is_shadowed AND NOT b.is_shadowed
     AND GREATEST(a.pop, b.pop) > 0 AND LEAST(a.pop, b.pop) = 0
     AND (6371*acos(least(1, cos(radians(a.la))*cos(radians(b.la))*cos(radians(b.lo)-radians(a.lo))
                          + sin(radians(a.la))*sin(radians(b.la))))) < ${KM}`;

const ids = psql(`${DUP}`).split("\n").map((s) => s.trim()).filter(Boolean);
console.log(`leere Zwillinge neben einem bewohnten Ort (< ${KM} km): ${ids.length}`);
if (!ids.length) { console.log("nichts zu tun."); process.exit(0); }

console.log(psql(`
  SELECT name || '  [' || country_code || ']  pop=' || COALESCE(population,0) || '  ' || feature_code
    FROM places WHERE id IN (${ids.join(",")}) ORDER BY name LIMIT 8`).trim());

if (DRY) { console.log("--dry-run: nichts geschrieben."); process.exit(0); }
run(`BEGIN;
     INSERT INTO places_shadowed_twin (place_id)
     SELECT id FROM places WHERE id IN (${ids.join(",")}) AND NOT is_shadowed
     ON CONFLICT (place_id) DO NOTHING;
     UPDATE places SET is_shadowed = true WHERE id IN (${ids.join(",")});
     COMMIT;`);
console.log(`${ids.length} Zwillinge als shadowed markiert (rückgängig mit --rollback).`);
