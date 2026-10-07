// Incremental top-up of the places DB from per-country GeoNames dumps — the
// maintenance counterpart to load-geonames-db.mjs (which TRUNCATEs + reloads the
// whole planet). This one only ADDS places that are missing (new GeoNames ids)
// and refreshes population/coordinates of existing rows, so a country can be
// brought up to date from a fresh <CC>.txt without dropping 7M+ rows.
//
// Usage (DB up, dumps downloaded into scripts/):
//   node scripts/topup-geonames-db.mjs US CA
//
// What it does per country:
//   1. streams scripts/<CC>.txt → COPY into a TEMP staging table
//   2. INSERT ... ON CONFLICT (id) DO NOTHING            (new places only)
//   3. UPDATE population / lat / lon of existing rows     (no slug/URL changes)
//   4. collects exonym aliases for NEW pop>=50k places    (ON CONFLICT DO NOTHING)
// Afterwards (once, over all listed countries):
//   5. recomputes is_shadowed scoped to those countries
//   6. REFRESHes country_anchors + place_coverage
import { readFileSync, existsSync, createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { from as copyFrom } from "pg-copy-streams";
import { fixPlaceName } from "./lib/place-name-fixes.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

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
// Must match load-geonames-db.mjs (incl. PPLX city districts).
const KEEP_FCODE = new Set(["PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLA5", "PPLC", "PPLG", "PPLF", "PPLL", "PPLS", "PPLR", "PPLX"]);

// Must match lib/seo/locations.ts slugify EXACTLY (and the loader).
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

const esc = (v) =>
  v === null || v === undefined || v === ""
    ? "\\N"
    : String(v).replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r");
const num = (v) => (v === null || v === undefined || v === "" ? "\\N" : String(v));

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

async function main() {
  const ccs = process.argv.slice(2).map((s) => s.toUpperCase()).filter((s) => /^[A-Z]{2}$/.test(s));
  if (!ccs.length) {
    console.error("usage: node scripts/topup-geonames-db.mjs <CC> [<CC> ...]  (dumps in scripts/<CC>.txt)");
    process.exit(1);
  }

  // admin1 code ('US.TX') -> region slug ('texas'), same source the loader uses.
  const regionSlug = new Map();
  const admin1Path = join(__dirname, "admin1.txt");
  if (existsSync(admin1Path)) {
    for (const line of readFileSync(admin1Path, "utf8").split("\n")) {
      if (!line) continue;
      const f = line.split("\t");
      if (f[0] && f[1]) regionSlug.set(f[0], slugify(f[1]));
    }
  }

  const client = new pg.Client(conn);
  await client.connect();
  console.log(`connected ${conn.connectionString ? "(DATABASE_URL)" : `${conn.host}:${conn.port}/${conn.database}`}`);

  const COLS = "id, name, ascii_name, slug, country_code, admin1_code, region_slug, admin2_code, feature_code, latitude, longitude, population, elevation, timezone";

  for (const cc of ccs) {
    const p = join(__dirname, `${cc}.txt`);
    if (!existsSync(p)) {
      console.warn(`skip ${cc} — no dump at scripts/${cc}.txt`);
      continue;
    }

    await client.query("CREATE TEMP TABLE places_stage (LIKE places INCLUDING DEFAULTS)");

    // Stream the dump into staging. alt-names kept aside for the alias pass.
    const altById = new Map(); // id -> { cc, name, alt, pop }
    async function* lines() {
      const seen = new Set();
      const rl = createInterface({ input: createReadStream(p, "utf8"), crlfDelay: Infinity });
      for await (const line of rl) {
        if (!line) continue;
        const f = line.split("\t");
        if (f[6] !== "P" || !KEEP_FCODE.has(f[7])) continue;
        const id = f[0];
        if (!id || seen.has(id)) continue;
        // Same curated correction the full loader applies, so a per-country top-up cannot
        // reintroduce a misspelling the reload had fixed (slug-neutral, no URL moves).
        const name = fixPlaceName(f[0], f[1]);
        const lat = +f[4];
        const lon = +f[5];
        const fcc = f[8];
        if (!name || !fcc || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        seen.add(id);
        const admin1Code = f[10] ? `${fcc}.${f[10]}` : "";
        const pop = Number(f[14]) || 0;
        const slug = slugify(name) || slugify(f[2] || "") || id;
        if (pop >= ALIAS_MIN_POP && f[3]) altById.set(id, { cc: fcc, name, alt: f[3], pop });
        yield (
          [
            num(id), esc(name), esc(f[2]), esc(slug), esc(fcc), esc(admin1Code),
            esc(regionSlug.get(admin1Code) ?? ""), esc(f[11]), esc(f[7]),
            num(Math.round(lat * 1e5) / 1e5), num(Math.round(lon * 1e5) / 1e5),
            num(pop), num(f[15]), esc(f[17]),
          ].join("\t") + "\n"
        );
      }
    }
    await copyInto(client, `COPY places_stage (${COLS}) FROM STDIN`, lines());
    const staged = (await client.query("SELECT count(*)::bigint AS n FROM places_stage")).rows[0].n;

    // New places only — existing ids keep their row (and their slug/URL).
    const ins = await client.query(
      `INSERT INTO places (${COLS})
         SELECT ${COLS} FROM places_stage
         ON CONFLICT (id) DO NOTHING`,
    );

    // Refresh volatile facts on existing rows. Slug/name stay untouched on purpose —
    // a rename must go through a full reload, URLs never silently change here.
    const upd = await client.query(
      `UPDATE places p
          SET population = s.population, latitude = s.latitude, longitude = s.longitude,
              elevation = s.elevation, timezone = s.timezone
         FROM places_stage s
        WHERE p.id = s.id
          AND (p.population IS DISTINCT FROM s.population
            OR p.latitude   IS DISTINCT FROM s.latitude
            OR p.longitude  IS DISTINCT FROM s.longitude
            OR p.elevation  IS DISTINCT FROM s.elevation
            OR p.timezone   IS DISTINCT FROM s.timezone)`,
    );

    // Exonym aliases for prominent NEW places (existing ones already carry theirs).
    let aliasCount = 0;
    if (altById.size) {
      const aliasLines = [];
      const newIds = new Set(
        (await client.query(
          `SELECT s.id::text FROM places_stage s
            WHERE s.population >= $1
              AND NOT EXISTS (SELECT 1 FROM place_aliases a WHERE a.place_id = s.id)`,
          [ALIAS_MIN_POP],
        )).rows.map((r) => r.id),
      );
      for (const [id, { cc: acc, name, alt }] of altById) {
        if (!newIds.has(id)) continue;
        const citySlug = slugify(name);
        let added = 0;
        for (const raw of alt.split(",")) {
          if (added >= ALIAS_CAP) break;
          const aSlug = slugify(raw);
          if (!aSlug || aSlug.length < 2 || aSlug === citySlug) continue;
          if (!/^[a-z][a-z0-9-]*$/.test(aSlug)) continue;
          aliasLines.push([aSlug, acc, id]);
          added++;
        }
      }
      for (const [aSlug, acc, id] of aliasLines) {
        await client.query(
          "INSERT INTO place_aliases (alias_slug, country_code, place_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
          [aSlug, acc, id],
        );
      }
      aliasCount = aliasLines.length;
    }

    await client.query("DROP TABLE places_stage");
    console.log(`${cc}: staged ${staged} | inserted ${ins.rowCount} new | refreshed ${upd.rowCount} existing | +${aliasCount} aliases`);
  }

  // Recompute is_shadowed scoped to the touched countries — new/updated rows can
  // change which same-(country, slug) place is the most populous, in BOTH directions.
  console.log("recomputing is_shadowed for", ccs.join(", "), "…");
  await client.query("SET work_mem = '512MB'");
  await client.query("ANALYZE places");
  const sh = await client.query(
    `UPDATE places p
        SET is_shadowed = sub.sh
       FROM (SELECT p2.id,
                    EXISTS (SELECT 1 FROM places q
                             WHERE q.country_code = p2.country_code AND q.slug = p2.slug
                               AND (q.population > p2.population
                                 OR (q.population = p2.population AND q.id < p2.id))) AS sh
               FROM places p2
              WHERE p2.country_code = ANY($1)) sub
      WHERE p.id = sub.id AND p.is_shadowed IS DISTINCT FROM sub.sh`,
    [ccs],
  );
  console.log(`is_shadowed changed on ${sh.rowCount} rows`);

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
