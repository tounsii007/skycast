// Loads the GeoNames dumps in scripts/ into Postgres (the place store the app
// reads at runtime). Replaces the old gen-world-places.mjs TS-codegen: the data
// now lives in the DB, so it never enters git or the server's RAM as one big array.
//
// Sources (download into scripts/ first — see .env.example / README):
//   cities500.txt          worldwide pop>=500 / admin seats
//   <CC>.txt               per-country full dumps (deep coverage; add more for 5M)
//   admin1CodesASCII.txt -> admin1.txt   (regions)
//   countryInfo.txt        (countries)
//
// Connection comes from the same env vars the app uses (POSTGRES_* or DATABASE_URL).
// Run:  node scripts/load-geonames-db.mjs            (uses env / .env)
//   or: DATABASE_URL=postgres://... node scripts/load-geonames-db.mjs
import { readFileSync, readdirSync, existsSync, createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { from as copyFrom } from "pg-copy-streams";
import { fixPlaceName, unusedPlaceNameFixes } from "./lib/place-name-fixes.mjs";
import { isForeignCountryAlias } from "./lib/country-slug-alias.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SCHEMA = join(__dirname, "..", "db", "schema.sql");

const conn = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.POSTGRES_HOST || "localhost",
      port: +(process.env.POSTGRES_PORT || 5432),
      database: process.env.POSTGRES_DB || "skycast",
      user: process.env.POSTGRES_USER || "skycast",
      password: process.env.POSTGRES_PASSWORD || "skycast",
    };

const ALIAS_MIN_POP = 50000;
const ALIAS_CAP = 60;
// Includes PPLX (section of a populated place = city district / Stadtteil) so urban
// quarters like Wieseck (Gießen) are searchable, not just standalone villages.
const KEEP_FCODE = new Set(["PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLA5", "PPLC", "PPLG", "PPLF", "PPLL", "PPLS", "PPLR", "PPLX"]);

// Must match lib/seo/locations.ts slugify EXACTLY (and the old generator).
// Atomic Latin letters (no NFKD decomposition) transliterated the way each language romanises
// them — without this ß/ø/ł/đ/þ/æ fall through to the dash rule and are DELETED from the slug
// ("Gießen" -> "gie-en"). MUST stay identical to web/src/lib/slug.ts (slug-parity.test.ts pins it).
const TRANSLITERATE = [
  [/ß/g, "ss"],
  [/æ/g, "ae"], [/Æ/g, "AE"],
  [/œ/g, "oe"], [/Œ/g, "OE"],
  [/þ/g, "th"], [/Þ/g, "TH"],
  [/ø/g, "o"], [/Ø/g, "O"],
  [/ł/g, "l"], [/Ł/g, "L"],
  [/đ/g, "d"], [/Đ/g, "D"],
  [/ð/g, "d"], [/Ð/g, "D"],
  [/ħ/g, "h"], [/Ħ/g, "H"],
  [/ŧ/g, "t"], [/Ŧ/g, "T"],
  [/ı/g, "i"], [/İ/g, "I"],
  [/ŀ/g, "l"], [/Ŀ/g, "L"],
  [/ĸ/g, "k"],
];

function slugify(s) {
  let out = s;
  for (const [re, to] of TRANSLITERATE) out = out.replace(re, to);
  return out
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// COPY TEXT-format escaping: NULL is \N, and \ \t \n \r must be backslash-escaped.
const esc = (v) =>
  v === null || v === undefined || v === ""
    ? "\\N"
    : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r");
const num = (v) => (v === null || v === undefined || v === "" ? "\\N" : String(v));

/** Stream pre-formatted TSV lines into a table via COPY FROM STDIN, respecting
 *  backpressure so millions of rows never buffer in memory. Accepts a sync OR
 *  async iterable of lines (`for await` handles both). */
async function copyInto(client, sql, lines) {
  const stream = client.query(copyFrom(sql));
  for await (const line of lines) {
    if (!stream.write(line)) await new Promise((r) => stream.once("drain", r));
  }
  await new Promise((res, rej) => {
    stream.on("finish", res);
    stream.on("error", rej);
    stream.end();
  });
}

function read(name) {
  const p = join(__dirname, name);
  return existsSync(p) ? readFileSync(p, "utf8") : null;
}

async function main() {
  const client = new pg.Client(conn);
  await client.connect();
  console.log(`connected ${conn.connectionString ? "(DATABASE_URL)" : `${conn.host}:${conn.port}/${conn.database}`}`);

  console.log("applying schema…");
  await client.query(readFileSync(SCHEMA, "utf8"));
  // Idempotent: add is_shadowed to a places table created before this column existed.
  await client.query("ALTER TABLE places ADD COLUMN IF NOT EXISTS is_shadowed BOOLEAN NOT NULL DEFAULT false");
  await client.query("TRUNCATE places, regions, countries, place_aliases");

  // ---- regions (admin1) ----
  const regionSlug = new Map(); // 'DE.05' -> 'hesse'
  const admin1 = read("admin1.txt");
  if (admin1) {
    const seenCode = new Set();
    const seenCcSlug = new Set();
    const lines = [];
    for (const line of admin1.split("\n")) {
      if (!line) continue;
      const f = line.split("\t");
      if (!f[0] || !f[1]) continue;
      const slug = slugify(f[1]);
      regionSlug.set(f[0], slug);
      const cc = f[0].split(".")[0];
      if (seenCode.has(f[0])) continue;
      const ccSlug = `${cc}/${slug}`;
      if (seenCcSlug.has(ccSlug)) continue; // honour UNIQUE(country_code, slug)
      seenCode.add(f[0]);
      seenCcSlug.add(ccSlug);
      lines.push(`${esc(f[0])}\t${esc(cc)}\t${esc(f[1])}\t${esc(slug)}\n`);
    }
    await copyInto(client, "COPY regions (code, country_code, name, slug) FROM STDIN", lines);
    console.log(`regions: ${lines.length}`);
  }

  // ---- countries ----
  // Slug → ISO-Code, aus genau den Namen, aus denen auch die Laenderseiten ihren Slug ziehen.
  // Gebraucht wird das unten in `collectAliases`: ein Alias, der wie ein LAND heisst, darf nicht
  // auf einen Ort in einem ANDEREN Land zeigen (`egypt` → Goodyear/Arizona).
  const countrySlugCc = new Map();
  const cinfo = read("countryInfo.txt");
  if (cinfo) {
    const seen = new Set();
    const seenSlug = new Set();
    const lines = [];
    for (const line of cinfo.split("\n")) {
      if (!line || line.startsWith("#")) continue;
      const f = line.split("\t");
      const code = f[0];
      if (!code || seen.has(code)) continue;
      const name = f[4] || code;
      const slug = slugify(name);
      if (seenSlug.has(slug)) continue; // honour UNIQUE(slug)
      seen.add(code);
      seenSlug.add(slug);
      countrySlugCc.set(slug, code);
      // 0 ISO,1 ISO3,4 Country,5 Capital,6 Area,7 Population,8 Continent,10 Currency,12 Phone,15 Languages
      lines.push(
        [esc(code), esc(f[1]), esc(name), esc(slug), esc(f[5]), esc(f[8]), num(f[7]), num(f[6]), esc(f[10]), esc(f[15]), esc(f[12])].join("\t") + "\n",
      );
    }
    await copyInto(
      client,
      "COPY countries (code, iso3, name, slug, capital, continent, population, area_km2, currency_code, languages, phone) FROM STDIN",
      lines,
    );
    console.log(`countries: ${lines.length}`);
  }

  // ---- places (cities500 + every per-country dump, full depth, deduped by id) ----
  const seenId = new Set();
  const nameFixesApplied = new Set();
  const aliasBest = new Map(); // `${cc}|${aSlug}` -> { id, pop }
  const aliasFremdesLand = []; // verworfene Laender-Aliasse, nur fuer das Protokoll
  let placeCount = 0;

  // Parse ONE tab-split GeoNames row → a COPY TSV line (or null to skip). Dedupes
  // by GeoNames id and collects exonym aliases as a side effect.
  function placeLine(f) {
    if (f[6] !== "P" || !KEEP_FCODE.has(f[7])) return null;
    const id = f[0];
    if (!id || seenId.has(id)) return null;
    // GeoNames ships a handful of names misspelled in its `name` column while carrying the
    // right spelling on its own ADM row or in alternateNames; this puts those back. Slug-neutral
    // by construction, so no URL moves — see scripts/lib/place-name-fixes.mjs.
    const name = fixPlaceName(f[0], f[1], nameFixesApplied);
    const lat = +f[4];
    const lon = +f[5];
    const cc = f[8];
    if (!name || !cc || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    seenId.add(id);
    const admin1Code = f[10] ? `${cc}.${f[10]}` : "";
    const regSlug = regionSlug.get(admin1Code) ?? "";
    const pop = Number(f[14]) || 0;
    // slug must be non-empty (NOT NULL + the URL segment). A non-Latin name
    // (e.g. "Октябрьский") slugifies to "" → fall back to the ASCII name GeoNames
    // ships ("Oktjabr'skij" → "oktjabrskij"), then to the id, so every place stays
    // addressable.
    const slug = slugify(name) || slugify(f[2] || "") || id;
    if (pop >= ALIAS_MIN_POP && f[3]) collectAliases(id, cc, name, f[3], pop);
    placeCount++;
    return (
      [
        num(id), esc(name), esc(f[2]), esc(slug), esc(cc), esc(admin1Code), esc(regSlug),
        esc(f[11]), esc(f[7]), num(Math.round(lat * 1e5) / 1e5), num(Math.round(lon * 1e5) / 1e5),
        num(pop), num(f[15]), esc(f[17]),
      ].join("\t") + "\n"
    );
  }

  // Stream every source file line-by-line (createReadStream + readline) so a 1.5 GB
  // allCountries.txt is never read into memory at once.
  async function* streamPlaceLines(srcFiles) {
    for (const src of srcFiles) {
      const p = join(__dirname, src);
      if (!existsSync(p)) continue;
      const rl = createInterface({ input: createReadStream(p, "utf8"), crlfDelay: Infinity });
      for await (const line of rl) {
        if (!line) continue;
        const out = placeLine(line.split("\t"));
        if (out) yield out;
      }
    }
  }

  function collectAliases(id, cc, name, altCsv, pop) {
    const citySlug = slugify(name);
    let added = 0;
    for (const raw of altCsv.split(",")) {
      if (added >= ALIAS_CAP) break;
      const aSlug = slugify(raw);
      if (!aSlug || aSlug.length < 2 || aSlug === citySlug) continue;
      if (!/^[a-z][a-z0-9-]*$/.test(aSlug)) continue;
      // Ein Laendername ist kein Ortsalias in einem ANDEREN Land — Begruendung und Messung
      // stehen an `isForeignCountryAlias`.
      if (isForeignCountryAlias(aSlug, cc, countrySlugCc)) {
        if (aliasFremdesLand.length < 40) {
          aliasFremdesLand.push(`${aSlug} (${countrySlugCc.get(aSlug)}) !-> ${name}/${cc}`);
        }
        continue;
      }
      const key = `${cc}|${aSlug}`;
      const prev = aliasBest.get(key);
      if (prev && prev.pop >= pop) continue;
      aliasBest.set(key, { id, pop });
      if (!prev) added++;
    }
  }

  const PLACES_COLS =
    "COPY places (id, name, ascii_name, slug, country_code, admin1_code, region_slug, admin2_code, feature_code, latitude, longitude, population, elevation, timezone) FROM STDIN";

  // Source selection: allCountries.txt is the full planet (every settlement, ~4.5M
  // P-class) — when present it's the single superset source. Otherwise fall back to
  // cities500 + every per-country dump present. Deduped by id either way.
  let sources;
  if (existsSync(join(__dirname, "allCountries.txt"))) {
    sources = ["allCountries.txt"];
    console.log("source: allCountries.txt (full planet)");
  } else {
    sources = [];
    if (existsSync(join(__dirname, "cities500.txt"))) sources.push("cities500.txt");
    for (const f of readdirSync(__dirname)) if (/^[A-Z]{2}\.txt$/.test(f)) sources.push(f);
  }
  await copyInto(client, PLACES_COLS, streamPlaceLines(sources));
  console.log(`places: ${placeCount} from ${sources.length} source file(s)`);
  console.log(`name fixes applied: ${nameFixesApplied.size}/${nameFixesApplied.size + unusedPlaceNameFixes(nameFixesApplied).length}`);
  // A curated fix that never fired means its `stored` guard no longer matches the dump —
  // GeoNames may have corrected the record itself, in which case the entry belongs deleted.
  for (const f of unusedPlaceNameFixes(nameFixesApplied)) {
    console.warn(`  (unused name fix: ${f.id} ${f.cc} "${f.stored}" -> "${f.name}" — dump no longer carries that spelling)`);
  }

  // ---- place_aliases ----
  const aliasLines = [];
  for (const [key, { id }] of aliasBest) {
    const [cc, aSlug] = key.split("|");
    aliasLines.push(`${esc(aSlug)}\t${esc(cc)}\t${num(id)}\n`);
  }
  if (aliasLines.length) {
    await copyInto(client, "COPY place_aliases (alias_slug, country_code, place_id) FROM STDIN", aliasLines);
  }
  console.log(`aliases: ${aliasLines.length}`);
  if (!countrySlugCc.size) {
    console.warn("aliases: WARNUNG — countryInfo.txt fehlte, die Laendernamen-Sperre lief NICHT");
  } else if (aliasFremdesLand.length) {
    console.log(`aliases: ${aliasFremdesLand.length} Laendernamen verworfen — ${aliasFremdesLand.join(", ")}`);
  }

  // Mark the most-populous place of each (country_code, slug) as primary — it owns
  // the clean 2-level URL; same-name shadows get a region-qualified URL (cityPath).
  // Mark only the SHADOW minority (the non-most-populous same-name places) — a tiny
  // fraction of rows, so this stays light even at planet scale. The default (false)
  // already gives every unique slug the correct clean 2-level URL, so this is a
  // best-effort refinement: a failure (e.g. memory pressure) never aborts the load.
  // ANALYZE FIRST — the shadow UPDATE's window function (PARTITION BY country_code,
  // slug ORDER BY population DESC) can use the places_country_slug_pop index for an
  // ordered scan ONLY if the planner has fresh stats. Without this, a 5M-row table
  // just COPY'd (zero stats) gets an external sort of all 5M rows → the UPDATE ran
  // 14+ min. With stats first it's index-ordered and fast.
  await client.query("ANALYZE places");
  console.log("marking shadowed places…");
  try {
    // A place is a SHADOW iff another same-(country_code, slug) place outranks it
    // (higher population, or equal population + lower id as a stable tiebreak). The
    // EXISTS form plans as a MERGE SEMI JOIN over the places_country_slug index — a
    // single ordered pass, NO 5M-row sort — so it scales. (The old row_number()
    // window approach external-sorted all 5M rows and ran 15+ min / hung.) Lift
    // work_mem just for this session so the merge's Materialize stays in RAM.
    await client.query("SET work_mem = '512MB'");
    await client.query(`UPDATE places p SET is_shadowed = true
      WHERE EXISTS (
        SELECT 1 FROM places q
        WHERE q.country_code = p.country_code AND q.slug = p.slug
          AND (q.population > p.population OR (q.population = p.population AND q.id < p.id))
      )`);
  } catch (e) {
    console.warn(`  (skipped is_shadowed refinement: ${e.message})`);
  }
  // Rebuild the per-country anchor summary + the coverage rollup from the freshly
  // loaded places (place_coverage answers "all places present by country/region/continent?").
  await client.query("REFRESH MATERIALIZED VIEW country_anchors");
  await client.query("REFRESH MATERIALIZED VIEW place_coverage");
  const { rows } = await client.query("SELECT count(*)::bigint AS n FROM places");
  console.log(`done — places in DB: ${rows[0].n}`);
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
