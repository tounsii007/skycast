#!/usr/bin/env node
/**
 * Give the region-less places their region back.
 *
 * 4,158 places at or above the index floor carry NO `region_slug` — 92% of them from the OSM
 * import (id < 0), which never had one. The consequences are all visible:
 *   · no region in the breadcrumb, so the place is a dead end above its own country;
 *   · it counts toward no region hub, the very pages the crawl-fix campaign built;
 *   · and it cannot be disambiguated — cityLabelWithRegion() has no region to print, so 528
 *     rows whose name is shared inside their country keep rendering the bare, ambiguous name.
 *
 * Only 282 of them even have an `admin1_code`, and just 38 of those join to a row in `regions`,
 * so the region has to be INFERRED from geography. The rule is deliberately conservative:
 * ask the K nearest places that DO carry a region, and accept their answer only when they
 * agree. Near a regional border the neighbours disagree and the place is left alone — an
 * empty region is a smaller error than a confidently wrong one.
 *
 * Reversible: every write is journalled to `places_region_backfill` first; --rollback replays it.
 *
 * Usage:
 *   node scripts/backfill-region-slugs.mjs --dry-run     # report only, no writes
 *   node scripts/backfill-region-slugs.mjs               # apply
 *   node scripts/backfill-region-slugs.mjs --rollback    # undo, exactly
 *   node scripts/backfill-region-slugs.mjs --min-pop=2000 --k=5 --max-km=60
 */
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (n, d) => {
  const v = process.argv.find((a) => a.startsWith(`--${n}=`));
  return v ? v.split("=")[1] : d;
};
const DRY = process.argv.includes("--dry-run");
const ROLLBACK = process.argv.includes("--rollback");
/**
 * Hold-out accuracy check. Takes places whose region IS known, hides it, runs the very same
 * inference, and compares — so the error rate is measured on real geography instead of assumed
 * from the vote rule. Run it before applying to production.
 */
const VALIDATE = process.argv.includes("--validate");
const MIN_POP = +arg("min-pop", 2000);
const K = +arg("k", 5);
const MAX_KM = +arg("max-km", 60);
/** Donors may be smaller than the candidates — a nearby village pins the region just as well. */
const DONOR_MIN_POP = +arg("donor-min-pop", 500);
const psql = (sql, { rows = true } = {}) =>
  execFileSync("docker",
    ["compose", "exec", "-T", "postgres", "psql", "-U", "skycast", "-d", "skycast",
     "-v", "ON_ERROR_STOP=1", "-q", ...(rows ? ["-t", "-A", "-F", "\t"] : []), "-c", sql],
    { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28 });

const km = (aLat, aLon, bLat, bLon) => {
  const R = 6371, d = Math.PI / 180;
  const dLat = (bLat - aLat) * d, dLon = (bLon - aLon) * d;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * d) * Math.cos(bLat * d) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
};

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

psql(`CREATE TABLE IF NOT EXISTS places_region_backfill (
        id bigint PRIMARY KEY,
        old_region_slug text,
        old_admin1_code text,
        new_region_slug text NOT NULL,
        new_admin1_code text,
        donor_km double precision,
        agreement int,
        filled_at timestamptz NOT NULL DEFAULT now())`, { rows: false });

if (ROLLBACK) {
  const n = psql(`SELECT count(*) FROM places_region_backfill`).trim();
  psql(`BEGIN;
        UPDATE places p SET region_slug = NULLIF(b.old_region_slug, ''),
                            admin1_code = NULLIF(b.old_admin1_code, '')
          FROM places_region_backfill b WHERE b.id = p.id;
        DELETE FROM places_region_backfill;
        COMMIT;`, { rows: false });
  console.log(`${n} Orte auf ihren alten (leeren) Regionsstand zurückgesetzt.`);
  process.exit(0);
}

// ── 1) The free ones: an admin1_code that already joins to a region ──────────────────────────
const exact = psql(`SELECT p.id, g.slug FROM places p JOIN regions g
                      ON g.country_code = p.country_code AND g.code = p.admin1_code
                     WHERE COALESCE(p.population,0) >= ${MIN_POP} AND COALESCE(p.region_slug,'') = ''`)
  .split("\n").map((l) => l.split("\t")).filter(([id]) => id);

// ── 2) The rest: ask the neighbours ──────────────────────────────────────────────────────────
const cands = psql(`SELECT id, country_code, latitude, longitude, COALESCE(admin1_code,''), name
                      FROM places
                     WHERE COALESCE(population,0) >= ${MIN_POP} AND COALESCE(region_slug,'') = ''
                       AND latitude IS NOT NULL AND longitude IS NOT NULL`)
  .split("\n").map((l) => l.split("\t")).filter(([id]) => id)
  .map(([id, cc, lat, lon, a1, name]) => ({ id, cc, lat: +lat, lon: +lon, a1, name }));

const donors = psql(`SELECT country_code, latitude, longitude, region_slug, COALESCE(admin1_code,'')
                       FROM places
                      WHERE COALESCE(population,0) >= ${DONOR_MIN_POP} AND COALESCE(region_slug,'') <> ''
                        AND latitude IS NOT NULL AND longitude IS NOT NULL`)
  .split("\n").map((l) => l.split("\t")).filter(([cc]) => cc)
  .map(([cc, lat, lon, region, a1]) => ({ cc, lat: +lat, lon: +lon, region, a1 }));

// One-degree buckets per country keep the neighbour search local instead of scanning the world.
const grid = new Map();
const cell = (cc, lat, lon) => `${cc}/${Math.floor(lat)}/${Math.floor(lon)}`;
for (const d of donors) {
  const key = cell(d.cc, d.lat, d.lon);
  if (!grid.has(key)) grid.set(key, []);
  grid.get(key).push(d);
}

/**
 * The region the K nearest region-carrying places agree on, or a reason they could not agree.
 * `minKm` drops donors that sit on top of the query point — used by --validate so a place cannot
 * answer its own question through its duplicate record.
 */
function infer(c, minKm = 0) {
  let near = [];
  // Widen the ring until it holds enough donors or reaches the distance ceiling.
  for (let r = 1; r <= 3 && near.length < K * 3; r++) {
    near = [];
    for (let dLat = -r; dLat <= r; dLat++)
      for (let dLon = -r; dLon <= r; dLon++)
        near.push(...(grid.get(cell(c.cc, c.lat + dLat, c.lon + dLon)) ?? []));
  }
  const knn = near
    .map((d) => ({ ...d, km: km(c.lat, c.lon, d.lat, d.lon) }))
    .filter((d) => d.km <= MAX_KM && d.km >= minKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, K);
  if (!knn.length) return { reason: "lonely" };
  const tally = new Map();
  for (const d of knn) tally.set(d.region, (tally.get(d.region) ?? 0) + 1);
  const [region, votes] = [...tally].sort((a, b) => b[1] - a[1])[0];
  const nearest = knn.find((d) => d.region === region);
  // UNANIMITY, nothing less. Measured on 5,637 places whose region is known:
  //   5/5 → 99.7% right · 4/5 → 86.1% · 3/5 → 67.8%
  // The dissent is the signal — a split vote means a regional border runs through the
  // neighbourhood, and the place is as likely to be on the far side as not. Proximity does not
  // rescue it either: Coppet (VD) took Geneva's vote from 3.8 km away, Munster (IN) took
  // Illinois' from 2.2 km. Requiring all K still answers ~91% of the questions.
  return votes === K && knn.length === K
    ? { region, a1: nearest.a1, km: nearest.km, votes }
    : { reason: "split" };
}

if (VALIDATE) {
  // Donors closer than 1 km are withheld, so the check is if anything HARDER than the real run,
  // where the nearest donor is often a few hundred metres away.
  //
  // Sampled from the countries the real candidates live in, and only from those: donor density
  // varies enormously between them, so a global sample would measure the wrong geography. 92% of
  // the region-less places sit in Western Europe, where neighbours are close and plentiful.
  const sample = psql(`WITH cc AS (
                         SELECT DISTINCT country_code FROM places
                          WHERE COALESCE(population,0) >= ${MIN_POP} AND COALESCE(region_slug,'') = '')
                       SELECT p.country_code, p.latitude, p.longitude, p.region_slug, p.name
                         FROM places p JOIN cc USING (country_code)
                        WHERE COALESCE(p.population,0) >= ${MIN_POP} AND COALESCE(p.region_slug,'') <> ''
                          AND p.latitude IS NOT NULL AND p.longitude IS NOT NULL
                        ORDER BY random() LIMIT 6000`)
    .split("\n").map((l) => l.split("\t")).filter(([cc]) => cc)
    .map(([cc, lat, lon, region, name]) => ({ cc, lat: +lat, lon: +lon, region, name }));
  let hit = 0, miss = 0, abstain = 0;
  const wrong = [];
  const perCc = new Map();
  const perVote = new Map();
  for (const s of sample) {
    const g = infer(s, 1);
    if (!perCc.has(s.cc)) perCc.set(s.cc, { hit: 0, miss: 0 });
    if (g.reason) { abstain++; continue; }
    if (!perVote.has(g.votes)) perVote.set(g.votes, { hit: 0, miss: 0 });
    if (g.region === s.region) { hit++; perCc.get(s.cc).hit++; perVote.get(g.votes).hit++; }
    else {
      miss++; perCc.get(s.cc).miss++; perVote.get(g.votes).miss++;
      if (wrong.length < 8) wrong.push(`${s.name} (${s.cc}): ${g.region} statt ${s.region} — ${g.votes}/${K}, ${g.km.toFixed(1)} km`);
    }
  }
  const judged = hit + miss;
  console.log(`Stichprobe: ${sample.length} Orte mit bekannter Region (aus den Kandidatenländern)`);
  console.log(`  ${abstain} Enthaltungen (uneinig oder ohne Nachbarn)`);
  console.log(`  ${hit}/${judged} richtig = ${((hit / judged) * 100).toFixed(2)} %`);
  // The countries that actually carry the region-less places decide whether this is safe to run.
  const top = [...perCc].filter(([, v]) => v.hit + v.miss >= 20)
    .sort((a, b) => (b[1].hit + b[1].miss) - (a[1].hit + a[1].miss)).slice(0, 10);
  for (const [cc, v] of top)
    console.log(`    ${cc}: ${((v.hit / (v.hit + v.miss)) * 100).toFixed(1)} % von ${v.hit + v.miss}`);
  // Accuracy BY vote count — the misses are border towns whose nearest neighbours sit across the
  // line, so they cluster at the weak end of the vote scale. This says where to set the bar.
  console.log(`  nach Einigkeit:`);
  for (const v of [...perVote.keys()].sort((a, b) => b - a)) {
    const r = perVote.get(v);
    console.log(`    ${v}/${K} Stimmen: ${((r.hit / (r.hit + r.miss)) * 100).toFixed(1)} % von ${r.hit + r.miss}`);
  }
  console.log(`  Beispiele für Fehlgriffe:`);
  for (const w of wrong) console.log(`    ${w}`);
  process.exit(0);
}

const exactIds = new Set(exact.map(([id]) => id));
const decided = [];
let split = 0, lonely = 0;
for (const c of cands) {
  if (exactIds.has(c.id)) continue;
  const g = infer(c);
  if (g.reason === "lonely") { lonely++; continue; }
  if (g.reason === "split") { split++; continue; }
  decided.push({ id: c.id, region: g.region, a1: g.a1, km: g.km, votes: g.votes });
}

console.log(`Kandidaten: ${cands.length}`);
console.log(`  ${exact.length} über admin1_code direkt aufgelöst`);
console.log(`  ${decided.length} über ${K} Nachbarn abgeleitet`);
console.log(`  ${split} an einer Regionsgrenze — uneinig, bleiben leer`);
console.log(`  ${lonely} ohne Nachbarn in ${MAX_KM} km — bleiben leer`);

if (DRY) {
  for (const d of decided.slice(0, 10))
    console.log(`    ${d.id} -> ${d.region}  (${d.votes}/${K}, nächster Geber ${d.km.toFixed(1)} km)`);
  process.exit(0);
}

const CHUNK = 500;
const values = [
  ...exact.map(([id, region]) => `(${id}, ${q(region)}, NULL, NULL, 0)`),
  ...decided.map((d) => `(${d.id}, ${q(d.region)}, ${d.a1 ? q(d.a1) : "NULL"}, ${d.km.toFixed(3)}, ${d.votes})`),
];
for (let i = 0; i < values.length; i += CHUNK) {
  const batch = values.slice(i, i + CHUNK).join(",");
  // Journal BEFORE the update, so a crash between the two leaves a replayable record rather
  // than a silent change: the journal keeps the old value, the update sets the new one.
  psql(`BEGIN;
        INSERT INTO places_region_backfill (id, old_region_slug, old_admin1_code, new_region_slug, new_admin1_code, donor_km, agreement)
        SELECT v.id, p.region_slug, p.admin1_code, v.region, v.a1, v.km, v.votes
          FROM (VALUES ${batch}) AS v(id, region, a1, km, votes)
          JOIN places p ON p.id = v.id
        ON CONFLICT (id) DO NOTHING;
        UPDATE places p SET region_slug = v.region,
                            admin1_code = COALESCE(NULLIF(p.admin1_code, ''), v.a1)
          FROM (VALUES ${batch}) AS v(id, region, a1, km, votes) WHERE p.id = v.id;
        COMMIT;`, { rows: false });
  process.stdout.write(`\r  geschrieben: ${Math.min(i + CHUNK, values.length)}/${values.length}`);
}
console.log(`\n${values.length} Orte haben wieder eine Region.`);
