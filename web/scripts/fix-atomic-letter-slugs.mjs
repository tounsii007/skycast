#!/usr/bin/env node
/**
 * Re-slug the places whose name contains an ATOMIC Latin letter (ß ø ł đ þ æ œ ð ħ ŧ ı ŀ ĸ).
 *
 * Those letters have no NFKD decomposition, so the old slugifier let them fall through to the
 * "non-alphanumeric → dash" rule and DELETED them: Gießen became "gie-en", Landstraße
 * "landstra-e", Tromsø "troms", Łódź "odz". The canonical URL was unreadable and, worse, lost the
 * exact keyword people search for. slugify() now transliterates them; this script brings the
 * stored slugs in line with it.
 *
 * The new slug is computed HERE, by the same function the app uses (lifted from the loader, which
 * slug-parity.test.ts pins against src/lib/slug.ts). Deriving it in SQL instead — with unaccent(),
 * say — would reintroduce exactly the drift that caused the bug: two rules, one silent mismatch.
 *
 * Every replaced slug is inserted into place_aliases, so URLs already indexed by search engines
 * keep resolving instead of 404ing. There is no UNIQUE(country_code, slug): where two places end
 * up sharing a slug the resolver picks the more populous one, which is what it does for
 * same-named places anyway.
 *
 * Reads and writes through `docker compose exec postgres psql`, so it needs no pg driver (the web
 * package has none). Idempotent and resumable: a second run finds nothing to do. Writes in
 * committed batches, so it can be interrupted and so the 20 indexes on `places` are not maintained
 * inside one giant transaction — that mistake made the timezone backfill take 41 minutes.
 *
 * Every replaced slug also lands in slug_redirect, which gen-slug-redirects.mjs turns into the
 * app's 301 map: the alias keeps the old URL alive, the 301 states the move outright.
 *
 * Usage:  node scripts/fix-atomic-letter-slugs.mjs [--dry-run] [--batch=5000]
 *                                                  [--min-pop=50000] [--with-collisions]
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, "..", "..");

const DRY = process.argv.includes("--dry-run");
const BATCH = +(process.argv.find((a) => a.startsWith("--batch="))?.split("=")[1] || 5000);
/**
 * Population floor for THIS run. Of the ~48.7k places carrying a wrong slug only ~1k sit above
 * SITEMAP_MIN_POP (2000) — the rest are noindex and in no sitemap, so renaming them is invisible
 * to search engines. Staging by population lets the visible tier go first and be watched in
 * Search Console before the long tail follows:
 *     --min-pop=50000   the ~87 places carrying essentially all of the ranking value
 *     --min-pop=2000    everything a crawler can see
 *     (omitted)         the whole set, tail included
 */
const MIN_POP = +(process.argv.find((a) => a.startsWith("--min-pop="))?.split("=")[1] || 0);
/**
 * Rename even when another place in the same country already holds the target slug. OFF by
 * default: there is no UNIQUE(country_code, slug), so the write would succeed and the resolver's
 * most-populous rule would then silently make the smaller of the two unreachable at its own
 * canonical URL. Skipping those keeps the migration lossless; they need a manual decision.
 */
const WITH_COLLISIONS = process.argv.includes("--with-collisions");
/**
 * Put every slug recorded in places_slug_rewrite back the way it was, and leave.
 *
 * The forward run is only safe to attempt because it is undoable: the snapshot table holds
 * (place_id, old_slug, new_slug) for every row it touched. Rollback restores the old slug and
 * drops the 301 entries, but deliberately LEAVES the aliases in place — an alias only ever adds a
 * way to reach a place, so keeping them means neither the old nor the new URL can 404 while
 * search engines still hold a mix of both.
 */
const ROLLBACK = process.argv.includes("--rollback");

/** Run SQL in the postgres container and return stdout. */
function psql(sql, { file } = {}) {
  const args = ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
                "-v", "ON_ERROR_STOP=1", "-q", "-t", "-A", "-F", "\t"];
  return execFileSync("docker", file ? [...args, "-f", file] : [...args, "-c", sql], {
    cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28,
    input: file ? readFileSync(file, "utf8") : undefined,
  });
}

/** Run a SQL script by piping it to psql's stdin (avoids copying files into the container). */
function psqlScript(sql) {
  return execFileSync("docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q"],
    { cwd: REPO, encoding: "utf8", input: sql, maxBuffer: 1 << 28 });
}

/** Load slugify() out of the loader script, so exactly one rule is in play. */
function loadSlugify() {
  const src = readFileSync(resolve(__dirname, "load-geonames-db.mjs"), "utf8");
  const table = src.match(/const TRANSLITERATE = \[[\s\S]*?\n\];/);
  const fn = src.match(/function slugify\(s\) \{[\s\S]*?\n\}/);
  if (!table || !fn) throw new Error("load-geonames-db.mjs: TRANSLITERATE/slugify not found");
  return new Function(`${table[0]}\n${fn[0]}\nreturn slugify;`)();
}

const slugify = loadSlugify();

// The letters that used to vanish. Everything else already slugged correctly.
const ATOMIC_SQL = "[ßøØłŁđĐæÆœŒþÞðÐħĦŧŦıİŀĿĸ]";

const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";

psqlScript(`
  CREATE TABLE IF NOT EXISTS places_slug_rewrite (
    place_id     bigint PRIMARY KEY,
    old_slug     text NOT NULL,
    new_slug     text NOT NULL,
    rewritten_at timestamptz NOT NULL DEFAULT now()
  );`);

if (ROLLBACK) {
  const n = psql(`SELECT count(*) FROM places_slug_rewrite`).trim();
  console.log(`Rollback: ${n} aufgezeichnete Umbenennungen`);
  if (DRY) {
    console.log("--dry-run: nichts zurückgesetzt.");
  } else {
    psqlScript(`
BEGIN;
UPDATE places p SET slug = r.old_slug FROM places_slug_rewrite r WHERE p.id = r.place_id;
DELETE FROM slug_redirect s USING places_slug_rewrite r
 WHERE s.old_slug = r.old_slug AND s.new_slug = r.new_slug;
DELETE FROM places_slug_rewrite;
COMMIT;`);
    console.log("zurückgesetzt. Aliase bleiben bewusst bestehen (sie können nur zusätzlich auflösen).");
  }
  process.exit(0);
}

const raw = psql(
  `SELECT id, country_code, slug, replace(replace(name, E'\\t', ' '), E'\\n', ' ')
     FROM places WHERE name ~ ${q(ATOMIC_SQL)}
       AND COALESCE(population, 0) >= ${MIN_POP} ORDER BY id`);

const rows = raw.split("\n").filter(Boolean).map((line) => {
  const [id, cc, slug, name] = line.split("\t");
  return { id, cc, slug, name };
});
console.log(`Kandidaten mit atomarem Buchstaben${MIN_POP ? ` (ab ${MIN_POP} Einwohnern)` : ""}: ${rows.length}`);

const changes = [];
for (const r of rows) {
  const neu = slugify(r.name);
  // Skip no-ops, and the degenerate case where a name transliterates to nothing usable.
  if (!neu || neu === r.slug) continue;
  changes.push({ id: r.id, cc: r.cc, alt: r.slug, neu, name: r.name });
}
console.log(`zu ändern: ${changes.length}   bereits korrekt: ${rows.length - changes.length}`);

// ── Collision check ──────────────────────────────────────────────────────────────────────────
// Two ways the target slug can already be spoken for: another place in the country holds it
// today, or two places in this very batch transliterate to the same thing (Şanlıurfa/Sanliurfa).
// Neither raises an error — there is no UNIQUE(country_code, slug) — so without this check the
// write silently succeeds and the resolver's most-populous rule decides which of the two keeps
// its canonical URL. The other becomes unreachable at its own address. Report, and skip.
//
// The lookup is CHUNKED. Passing every candidate as one `IN (…)` list works at a few thousand and
// then dies with spawnSync E2BIG — the full run has ~48k candidates, and the tuple list blows past
// the OS argument-size limit for `docker … psql -c`. Splitting keeps each command small; the
// results are unioned in memory, which the whole candidate set already fits in.
const KEY_CHUNK = 2000;
const wantedKeys = [...new Set(changes.map((c) => `${c.cc}\t${c.neu}`))];
const taken = new Set();
for (let i = 0; i < wantedKeys.length; i += KEY_CHUNK) {
  const slice = wantedKeys.slice(i, i + KEY_CHUNK);
  const tuples = slice.map((k) => { const [cc, sl] = k.split("\t"); return `(${q(cc)},${q(sl)})`; }).join(",");
  const raw = psql(`SELECT country_code, slug FROM places WHERE (country_code, slug) IN (${tuples})`);
  for (const line of raw.split("\n")) if (line) taken.add(line); // psql already emits "cc\tslug"
}
const seenInBatch = new Map();
for (const c of changes) {
  const k = `${c.cc}\t${c.neu}`;
  seenInBatch.set(k, (seenInBatch.get(k) ?? 0) + 1);
}
const collides = (c) => taken.has(`${c.cc}\t${c.neu}`) || (seenInBatch.get(`${c.cc}\t${c.neu}`) ?? 0) > 1;
const blocked = changes.filter(collides);
const safe = WITH_COLLISIONS ? changes : changes.filter((c) => !collides(c));
if (blocked.length) {
  console.log(`Kollisionen: ${blocked.length} (Zielslug im Land bereits vergeben oder doppelt im Lauf)`);
  console.log("  " + blocked.slice(0, 5).map((c) => `${c.name} [${c.cc}] ${c.alt} -> ${c.neu}`).join("\n  "));
  console.log(WITH_COLLISIONS ? "  --with-collisions: werden TROTZDEM geschrieben." : "  übersprungen (--with-collisions erzwingt sie).");
}
console.log(`wird geschrieben: ${safe.length}`);
if (safe.length) {
  console.log("Beispiele:\n" + safe.slice(0, 8)
    .map((c) => `  ${c.name}: ${c.alt} -> ${c.neu}`).join("\n"));
}

if (DRY) {
  console.log("--dry-run: nichts geschrieben.");
} else if (safe.length) {
  const dir = mkdtempSync(join(tmpdir(), "slugfix-"));
  let done = 0;
  for (let i = 0; i < safe.length; i += BATCH) {
    const slice = safe.slice(i, i + BATCH);
    const values = slice.map((c) => `(${c.id},${q(c.cc)},${q(c.alt)},${q(c.neu)})`).join(",\n");
    const sql = `
BEGIN;
CREATE TEMP TABLE _fix (place_id bigint, cc text, old_slug text, new_slug text) ON COMMIT DROP;
INSERT INTO _fix VALUES
${values};
-- Alias FIRST: a crash between the statements then leaves the old URL resolvable, not dead.
INSERT INTO place_aliases (alias_slug, country_code, place_id)
SELECT old_slug, cc, place_id FROM _fix
ON CONFLICT DO NOTHING;
UPDATE places p SET slug = f.new_slug FROM _fix f WHERE p.id = f.place_id;
INSERT INTO places_slug_rewrite (place_id, old_slug, new_slug)
SELECT place_id, old_slug, new_slug FROM _fix
ON CONFLICT (place_id) DO NOTHING;
-- slug_redirect is what gen-slug-redirects.mjs turns into the app's 301 map. The alias above
-- already keeps the old URL from 404-ing, but it answers 200 with a canonical pointing elsewhere;
-- a 301 states the move outright and is what consolidates the old URL's signals fastest.
INSERT INTO slug_redirect (country_code, old_slug, new_slug)
SELECT cc, old_slug, new_slug FROM _fix
ON CONFLICT DO NOTHING;
COMMIT;
`;
    const f = join(dir, `batch-${i}.sql`);
    writeFileSync(f, sql, "utf8");
    psqlScript(sql);
    done += slice.length;
    console.log(`  ${done}/${safe.length}`);
  }
  const left = psql(
    `SELECT count(*) FROM places WHERE name ~ ${q(ATOMIC_SQL)} AND slug ~ '(^|-)-|-$'`).trim();
  console.log(`fertig. Slugs mit verwaisten Bindestrichen: ${left}`);
}
