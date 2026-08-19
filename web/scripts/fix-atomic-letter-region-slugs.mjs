#!/usr/bin/env node
/**
 * Re-slug the REGIONS whose name carries an atomic Latin letter — the sibling of
 * fix-atomic-letter-slugs.mjs, which did the same for places.
 *
 * The same slugifier bug hit admin1 names: Şanlıurfa became "sanl-urfa", Elazığ "elaz-g",
 * Adıyaman Province "ad-yaman-province". Those slugs are not cosmetic — they are the middle
 * segment of two URL families:
 *     /weather/<country>/<region>            the region hub
 *     /weather/<country>/<region>/<city>     the canonical URL of every SHADOWED place there
 *
 * Two tables have to move together: `regions.slug` and the `places.region_slug` copy the resolver
 * matches on. Updating one without the other silently 404s every three-level URL in that region,
 * so both happen inside one transaction per batch.
 *
 * Old region URLs are preserved the same way place URLs are: the old slug is recorded in
 * slug_redirect (country_code, old_slug, new_slug) BEFORE the update, so gen-slug-redirects.mjs
 * picks it up and the proxy 301s it. There is no alias table for regions, so unlike places the
 * redirect is the ONLY thing keeping the old URL alive — which is why it is written first.
 *
 * Usage:  node scripts/fix-atomic-letter-region-slugs.mjs [--dry-run] [--rollback]
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");
const DRY = process.argv.includes("--dry-run");
const ROLLBACK = process.argv.includes("--rollback");

const psql = (sql) => execFileSync("docker",
  ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
   "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t", "-c", sql],
  { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });
const run = (sql) => execFileSync("docker",
  ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
   "-v", "ON_ERROR_STOP=1", "-q"],
  { cwd: REPO, encoding: "utf8", input: sql, maxBuffer: 1 << 28 });

/** The loader's slugify, so exactly one rule is in play (pinned by slug-parity.test.ts). */
function loadSlugify() {
  const src = readFileSync(resolve(__dirname, "load-geonames-db.mjs"), "utf8");
  const table = src.match(/const TRANSLITERATE = \[[\s\S]*?\n\];/);
  const fn = src.match(/function slugify\(s\) \{[\s\S]*?\n\}/);
  if (!table || !fn) throw new Error("load-geonames-db.mjs: TRANSLITERATE/slugify not found");
  return new Function(`${table[0]}\n${fn[0]}\nreturn slugify;`)();
}
const slugify = loadSlugify();
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";

run(`CREATE TABLE IF NOT EXISTS regions_slug_rewrite (
       code text PRIMARY KEY, country_code text NOT NULL,
       old_slug text NOT NULL, new_slug text NOT NULL,
       rewritten_at timestamptz NOT NULL DEFAULT now());`);

if (ROLLBACK) {
  const n = psql(`SELECT count(*) FROM regions_slug_rewrite`).trim();
  console.log(`Rollback: ${n} aufgezeichnete Regionen`);
  if (DRY) { console.log("--dry-run: nichts zurückgesetzt."); process.exit(0); }
  run(`BEGIN;
       UPDATE places p SET region_slug = r.old_slug FROM regions_slug_rewrite r
        WHERE p.country_code = r.country_code AND p.region_slug = r.new_slug;
       UPDATE regions g SET slug = r.old_slug FROM regions_slug_rewrite r WHERE g.code = r.code;
       DELETE FROM slug_redirect s USING regions_slug_rewrite r
        WHERE s.country_code = r.country_code AND s.old_slug = r.old_slug AND s.new_slug = r.new_slug;
       DELETE FROM regions_slug_rewrite;
       COMMIT;`);
  console.log("zurückgesetzt.");
  process.exit(0);
}

const rows = psql(`SELECT code, country_code, slug, replace(replace(name, E'\t', ' '), E'\n', ' ') FROM regions ORDER BY code`)
  .split("\n").filter(Boolean).map((l) => { const [code, cc, slug, name] = l.split("\t"); return { code, cc, slug, name }; });
console.log(`Regionen gesamt: ${rows.length}`);

const changes = [];
for (const r of rows) {
  const neu = slugify(r.name);
  if (!neu || neu === r.slug) continue;
  changes.push({ ...r, neu });
}
// A region slug must stay unique inside its country, or two hubs collapse onto one URL.
const taken = new Set(rows.map((r) => `${r.cc}\t${r.slug}`));
const wanted = new Map();
for (const c of changes) wanted.set(`${c.cc}\t${c.neu}`, (wanted.get(`${c.cc}\t${c.neu}`) ?? 0) + 1);
const blocked = changes.filter((c) => taken.has(`${c.cc}\t${c.neu}`) || (wanted.get(`${c.cc}\t${c.neu}`) ?? 0) > 1);
const safe = changes.filter((c) => !blocked.includes(c));

console.log(`zu ändern: ${changes.length}   Kollisionen übersprungen: ${blocked.length}   wird geschrieben: ${safe.length}`);
for (const c of safe.slice(0, 10)) console.log(`  ${c.name} [${c.cc}]: ${c.slug} -> ${c.neu}`);
if (DRY) { console.log("--dry-run: nichts geschrieben."); process.exit(0); }
if (!safe.length) process.exit(0);

const values = safe.map((c) => `(${q(c.code)},${q(c.cc)},${q(c.slug)},${q(c.neu)})`).join(",\n");
run(`
BEGIN;
CREATE TEMP TABLE _rfix (code text, cc text, old_slug text, new_slug text) ON COMMIT DROP;
INSERT INTO _rfix VALUES
${values};
-- Redirect FIRST: regions have no alias table, so this is the ONLY thing that keeps the old
-- hub URL alive. A crash after the update but before this would 404 every region page.
INSERT INTO slug_redirect (country_code, old_slug, new_slug)
SELECT cc, old_slug, new_slug FROM _rfix ON CONFLICT DO NOTHING;
UPDATE regions g SET slug = f.new_slug FROM _rfix f WHERE g.code = f.code;
UPDATE places p SET region_slug = f.new_slug FROM _rfix f
 WHERE p.country_code = f.cc AND p.region_slug = f.old_slug;
INSERT INTO regions_slug_rewrite (code, country_code, old_slug, new_slug)
SELECT code, cc, old_slug, new_slug FROM _rfix ON CONFLICT (code) DO NOTHING;
COMMIT;`);
console.log(`fertig: ${safe.length} Regionen umbenannt (rückgängig mit --rollback).`);
