// Coverage verification for the places DB — answers "are all places present, by
// country / region / continent?" against the loaded Postgres database.
//
// Run (DB must be up + loaded — see load-geonames-db.mjs):
//   node scripts/verify-coverage.mjs
//   or: DATABASE_URL=postgres://... node scripts/verify-coverage.mjs
//
// Reads the precomputed `place_coverage` materialized view (fast) for the
// continent/country rollup, and the base tables to flag gaps (countries/regions
// with zero places). Read-only; never mutates.
import pg from "pg";

const conn = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.POSTGRES_HOST || "localhost",
      port: +(process.env.POSTGRES_PORT || 5432),
      database: process.env.POSTGRES_DB || "skycast",
      user: process.env.POSTGRES_USER || "skycast",
      password: process.env.POSTGRES_PASSWORD || "skycast",
    };

const n = (v) => Number(v).toLocaleString("en");

async function main() {
  const client = new pg.Client(conn);
  await client.connect();
  console.log(`connected ${conn.connectionString ? "(DATABASE_URL)" : `${conn.host}:${conn.port}/${conn.database}`}\n`);

  // Totals.
  const totals = (
    await client.query(
      `SELECT (SELECT count(*) FROM places)   AS places,
              (SELECT count(*) FROM countries) AS countries,
              (SELECT count(*) FROM regions)   AS regions,
              (SELECT count(*) FROM place_aliases) AS aliases`,
    )
  ).rows[0];
  console.log("=== TOTALS ===");
  console.log(`places: ${n(totals.places)} | countries: ${n(totals.countries)} | regions: ${n(totals.regions)} | aliases: ${n(totals.aliases)}\n`);

  // Per-continent rollup (from the materialized coverage view).
  console.log("=== BY CONTINENT ===");
  const cont = (
    await client.query(
      `SELECT continent,
              count(*)        AS countries,
              sum(places)     AS places,
              sum(indexable)  AS indexable
         FROM place_coverage
        GROUP BY continent
        ORDER BY sum(places) DESC`,
    )
  ).rows;
  const CONT = { AF: "Africa", AS: "Asia", EU: "Europe", NA: "N.America", SA: "S.America", OC: "Oceania", AN: "Antarctica", "??": "(unknown)" };
  for (const r of cont) {
    console.log(`${(CONT[r.continent] || r.continent).padEnd(11)} countries:${String(r.countries).padStart(4)}  places:${n(r.places).padStart(12)}  indexable:${n(r.indexable).padStart(12)}`);
  }

  // Countries that have ZERO places loaded (gap).
  const empty = (
    await client.query(
      `SELECT c.code, c.name, c.continent
         FROM countries c
        WHERE NOT EXISTS (SELECT 1 FROM places p WHERE p.country_code = c.code)
        ORDER BY c.continent, c.name`,
    )
  ).rows;
  console.log(`\n=== COUNTRIES WITH ZERO PLACES (${empty.length}) ===`);
  console.log(empty.length ? empty.map((r) => `${r.code}=${r.name}`).join(", ") : "(none — every country has at least one place)");

  // Regions (admin1) that have ZERO places (gap).
  const emptyRegions = (
    await client.query(
      `SELECT count(*)::int AS n
         FROM regions r
        WHERE NOT EXISTS (SELECT 1 FROM places p WHERE p.admin1_code = r.code)`,
    )
  ).rows[0].n;
  const regionsTotal = Number(totals.regions);
  console.log(`\n=== REGIONS (admin1) COVERAGE ===`);
  console.log(`${n(regionsTotal - emptyRegions)} / ${n(regionsTotal)} regions have >=1 place  (${emptyRegions} empty)`);

  // Places missing a region_slug (informational — those resolve to a 2-level URL only).
  const noRegion = (
    await client.query(`SELECT count(*)::bigint AS n FROM places WHERE region_slug IS NULL OR region_slug = ''`)
  ).rows[0].n;
  console.log(`places without a region_slug: ${n(noRegion)} (${((Number(noRegion) / Number(totals.places)) * 100).toFixed(1)}%)`);

  // Per-country detail: largest 15 + smallest 15 by place count.
  const byCountry = (
    await client.query(`SELECT country_code, country_name, places, indexable, regions FROM place_coverage ORDER BY places DESC`)
  ).rows;
  const fmt = (r) => `${r.country_code} ${String(r.country_name).slice(0, 18).padEnd(18)} places:${n(r.places).padStart(10)} idx:${n(r.indexable).padStart(10)} regions:${String(r.regions).padStart(3)}`;
  console.log(`\n=== TOP 15 COUNTRIES BY PLACES ===`);
  for (const r of byCountry.slice(0, 15)) console.log(fmt(r));
  console.log(`\n=== BOTTOM 15 COUNTRIES BY PLACES ===`);
  for (const r of byCountry.slice(-15)) console.log(fmt(r));

  await client.end();
  console.log("\n✓ coverage report complete");
}

main().catch((e) => {
  console.error("verify-coverage failed:", e.message);
  if (/place_coverage/.test(e.message)) console.error("  → run scripts/load-geonames-db.mjs first (it creates + refreshes place_coverage).");
  process.exit(1);
});
