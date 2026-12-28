#!/usr/bin/env node
/**
 * Put the curated place-name corrections into an ALREADY-LOADED store.
 *
 * load-geonames-db.mjs applies scripts/lib/place-name-fixes.mjs while importing, so a full
 * reload needs nothing from this script. A reload of the planet is hours of work, though, and a
 * misspelled commune name sits in the <title>, the h1 and every sentence that names the place in
 * all 34 languages until then — so this retro-fits the same table onto the rows that are already
 * there.
 *
 * THE SLUG IS NEVER TOUCHED. Not "is not normally touched": the UPDATE writes `name` alone, and
 * before writing anything the script recomputes slugify(old) and slugify(new) with the loader's
 * own rule and REFUSES any entry where they differ. The URLs are indexed; moving one needs a
 * redirect map (see fix-atomic-letter-slugs.mjs + gen-slug-redirects.mjs), which this has not got
 * and does not need, because every curated correction is a diacritic or a hyphen-for-space.
 *
 * Undoable: every write is recorded in `places_name_rewrite` (place_id, old_name, new_name), and
 * --rollback restores exactly those rows. Idempotent: a second run finds nothing to do, because
 * a row whose name already matches is not selected.
 *
 * Usage:
 *   node scripts/fix-place-names.mjs --dry-run    # report what would change, write nothing
 *   node scripts/fix-place-names.mjs              # apply
 *   node scripts/fix-place-names.mjs --rollback   # restore the recorded old names
 *
 * Afterwards the app serves the corrected name everywhere immediately — the name is read per
 * request from the store — except where a shared cache still holds a rendered page; the SEO read
 * memo is per-process (30 min) and the Redis place lists 30 days, so for a visible surface pair
 * this with deploy/post-deploy-cache.sh.
 *
 * Reads and writes through `docker compose exec postgres psql`, like the other DB-repair scripts
 * here, so it needs no pg driver.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PLACE_NAME_FIXES } from "./lib/place-name-fixes.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");

const DRY = process.argv.includes("--dry-run");
const ROLLBACK = process.argv.includes("--rollback");

/** Run SQL in the postgres container, tab-separated and unadorned. */
function psql(sql) {
  return execFileSync(
    "docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t", "-c", sql],
    { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 26 },
  );
}

/** Run a SQL script by piping it to psql's stdin. */
function psqlScript(sql) {
  return execFileSync(
    "docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q"],
    { cwd: REPO, encoding: "utf8", input: sql, maxBuffer: 1 << 26 },
  );
}

/** Load slugify() out of the loader, so exactly one slug rule is ever in play. */
function loadSlugify() {
  const src = readFileSync(resolve(__dirname, "load-geonames-db.mjs"), "utf8");
  const table = src.match(/const TRANSLITERATE = \[[\s\S]*?\n\];/);
  const fn = src.match(/function slugify\(s\) \{[\s\S]*?\n\}/);
  if (!table || !fn) throw new Error("load-geonames-db.mjs: TRANSLITERATE/slugify not found");
  // eslint-disable-next-line no-new-func
  return new Function(`${table[0]}\n${fn[0]}\nreturn slugify;`)();
}
const slugify = loadSlugify();

const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";

psqlScript(`
  CREATE TABLE IF NOT EXISTS places_name_rewrite (
    place_id     bigint PRIMARY KEY,
    old_name     text NOT NULL,
    new_name     text NOT NULL,
    rewritten_at timestamptz NOT NULL DEFAULT now()
  );`);

if (ROLLBACK) {
  const n = psql("SELECT count(*) FROM places_name_rewrite").trim();
  console.log(`Rollback: ${n} aufgezeichnete Umbenennungen`);
  if (DRY) {
    console.log("--dry-run: nichts zurückgesetzt.");
  } else {
    psqlScript(`
BEGIN;
UPDATE places p SET name = r.old_name FROM places_name_rewrite r WHERE p.id = r.place_id;
DELETE FROM places_name_rewrite;
COMMIT;`);
    console.log("Alte Namen wiederhergestellt.");
  }
  process.exit(0);
}

// ── Guard first, write second ────────────────────────────────────────────────
// A correction that would move the slug is a URL rename in disguise. Refuse the whole run rather
// than apply the safe subset: a half-applied table is harder to reason about than none.
const movesUrl = PLACE_NAME_FIXES.filter((f) => slugify(f.stored) !== slugify(f.name));
if (movesUrl.length) {
  for (const f of movesUrl) {
    console.error(`  ${f.id} "${f.stored}" -> "${f.name}": slug ${slugify(f.stored)} -> ${slugify(f.name)}`);
  }
  console.error(
    `\n${movesUrl.length} Korrektur(en) wuerden den Slug verschieben. Das ist eine URL-Umbenennung` +
    " und braucht eine Redirect-Karte (fix-atomic-letter-slugs.mjs + gen-slug-redirects.mjs)." +
    " Nichts geschrieben.",
  );
  process.exit(1);
}

// What the store actually holds right now, for exactly the curated ids.
const ids = PLACE_NAME_FIXES.map((f) => f.id).join(",");
const live = new Map();
for (const line of psql(`SELECT id, name, slug FROM places WHERE id IN (${ids})`).split("\n")) {
  if (!line.trim()) continue;
  const [id, name, slug] = line.split("\t");
  live.set(id, { name, slug });
}

const todo = [];
for (const f of PLACE_NAME_FIXES) {
  const row = live.get(String(f.id));
  if (!row) {
    console.warn(`  ÜBERSPRUNGEN ${f.id} ${f.cc}: nicht im Speicher`);
    continue;
  }
  if (row.name === f.name) continue; // already correct — idempotent
  if (row.name !== f.stored) {
    // The store holds a third spelling: neither the one this entry was written against nor the
    // correction. Something else has edited it, or the dump moved on. Not ours to overwrite.
    console.warn(`  ÜBERSPRUNGEN ${f.id} ${f.cc}: Speicher fuehrt "${row.name}", erwartet "${f.stored}"`);
    continue;
  }
  if (row.slug !== slugify(f.name)) {
    // The stored slug is not what the corrected name slugifies to. Writing the name is still
    // harmless (the slug column is what builds URLs), but it means this place's URL was never
    // derived from its name, so flag it rather than pretend the invariant was checked.
    console.warn(`  HINWEIS ${f.id} ${f.cc}: Slug "${row.slug}" != slugify("${f.name}") — Name wird dennoch korrigiert, URL bleibt`);
  }
  todo.push({ ...f, oldName: row.name, slug: row.slug });
}

console.log(`${todo.length} von ${PLACE_NAME_FIXES.length} Namen zu korrigieren:`);
for (const t of todo) console.log(`  ${t.id} ${t.cc} /${t.slug}   "${t.oldName}" -> "${t.name}"`);

if (!todo.length) {
  console.log("Nichts zu tun.");
  process.exit(0);
}
if (DRY) {
  console.log("--dry-run: nichts geschrieben.");
  process.exit(0);
}

const sql = [
  "BEGIN;",
  ...todo.map(
    (t) =>
      `INSERT INTO places_name_rewrite (place_id, old_name, new_name) VALUES (${t.id}, ${q(t.oldName)}, ${q(t.name)})` +
      ` ON CONFLICT (place_id) DO UPDATE SET new_name = EXCLUDED.new_name, rewritten_at = now();`,
  ),
  // `name` and nothing else. The slug stays whatever the loader wrote.
  ...todo.map((t) => `UPDATE places SET name = ${q(t.name)} WHERE id = ${t.id} AND name = ${q(t.oldName)};`),
  "COMMIT;",
].join("\n");
psqlScript(sql);

// Read back, so the report is what the store says and not what the script intended.
const after = psql(`SELECT id, name, slug FROM places WHERE id IN (${ids}) ORDER BY name`);
console.log("\nStand im Speicher:");
for (const line of after.split("\n")) if (line.trim()) console.log(`  ${line.replace(/\t/g, "  ")}`);
