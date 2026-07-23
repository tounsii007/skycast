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
 * Usage:  node scripts/fix-atomic-letter-slugs.mjs [--dry-run] [--batch=5000]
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

const raw = psql(
  `SELECT id, country_code, slug, replace(replace(name, E'\\t', ' '), E'\\n', ' ')
     FROM places WHERE name ~ ${q(ATOMIC_SQL)} ORDER BY id`);

const rows = raw.split("\n").filter(Boolean).map((line) => {
  const [id, cc, slug, name] = line.split("\t");
  return { id, cc, slug, name };
});
console.log(`Kandidaten mit atomarem Buchstaben: ${rows.length}`);

const changes = [];
for (const r of rows) {
  const neu = slugify(r.name);
  // Skip no-ops, and the degenerate case where a name transliterates to nothing usable.
  if (!neu || neu === r.slug) continue;
  changes.push({ id: r.id, cc: r.cc, alt: r.slug, neu, name: r.name });
}
console.log(`zu ändern: ${changes.length}   bereits korrekt: ${rows.length - changes.length}`);
if (changes.length) {
  console.log("Beispiele:\n" + changes.slice(0, 8)
    .map((c) => `  ${c.name}: ${c.alt} -> ${c.neu}`).join("\n"));
}

if (DRY) {
  console.log("--dry-run: nichts geschrieben.");
} else if (changes.length) {
  const dir = mkdtempSync(join(tmpdir(), "slugfix-"));
  let done = 0;
  for (let i = 0; i < changes.length; i += BATCH) {
    const slice = changes.slice(i, i + BATCH);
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
COMMIT;
`;
    const f = join(dir, `batch-${i}.sql`);
    writeFileSync(f, sql, "utf8");
    psqlScript(sql);
    done += slice.length;
    console.log(`  ${done}/${changes.length}`);
  }
  const left = psql(
    `SELECT count(*) FROM places WHERE name ~ ${q(ATOMIC_SQL)} AND slug ~ '(^|-)-|-$'`).trim();
  console.log(`fertig. Slugs mit verwaisten Bindestrichen: ${left}`);
}
