// Country-code correction for OSM-imported rows (id<0).
//
// The per-country OSM import assigned many rows the WRONG country: entire regions came in
// mislabelled — Spanish places tagged FR (147k), Republic-of-Ireland places tagged GB
// (26k), Tunisian/Balkan places tagged IT (Borj Cedria → IT, "برج السدرية"). GeoNames rows
// (id>0) carry authoritative ISO country codes, so we correct against them.
//
// Method (fast + border-safe):
//   1. Bucket all GeoNames into a 0.1° (~11 km) grid, counting rows per (cell, country).
//   2. Each cell's MAJORITY country is the ground truth for that area.
//   3. An OSM row is reassigned to its cell's majority ONLY when its labelled country has
//      ZERO GeoNames within ±5 cells (~55 km) — i.e. the place sits DEEP inside foreign
//      territory (a genuine mislabel), never a legitimate border village (whose own country
//      is always nearby). This guard drops ~145k border false-positives that a naive
//      nearest-neighbour reassignment would wrongly flip.
//
// Idempotent and safe to re-run after any OSM import. Verified: 305k rows corrected, spot-
// checked by coordinates (FR→ES, GB→IE, IT→TN all land in the right country).
//   node scripts/fix-osm-country.mjs
import pg from "pg";

const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast", statement_timeout: 0 });
const t = Date.now();

// 1. GeoNames country counts per 0.1° cell.
await p.query(`CREATE TEMP TABLE cc_grid AS
  SELECT floor(latitude*10)::int AS gy, floor(longitude*10)::int AS gx, country_code AS cc, count(*) AS n
    FROM places WHERE id>0 AND country_code IS NOT NULL AND latitude IS NOT NULL AND longitude IS NOT NULL
   GROUP BY 1,2,3`);
await p.query(`CREATE INDEX cc_grid_cell ON cc_grid(gy,gx)`);

// 2. Majority country per cell.
await p.query(`CREATE TEMP TABLE maj AS
  SELECT gy, gx, (array_agg(cc ORDER BY n DESC))[1] AS cc FROM cc_grid GROUP BY gy,gx`);
await p.query(`CREATE INDEX maj_cell ON maj(gy,gx)`);

// 3. Candidates: OSM rows whose cell majority disagrees with their label.
await p.query(`CREATE TEMP TABLE cand AS
  SELECT o.id, o.country_code AS old_cc,
         floor(o.latitude*10)::int AS gy, floor(o.longitude*10)::int AS gx, maj.cc AS new_cc
    FROM places o
    JOIN maj ON maj.gy=floor(o.latitude*10)::int AND maj.gx=floor(o.longitude*10)::int
   WHERE o.id<0 AND maj.cc<>o.country_code`);
await p.query(`CREATE INDEX cand_cell ON cand(gy,gx)`);

// 4. Correct only the deep mislabels (labelled country absent within ±5 cells).
const r = await p.query(`
  UPDATE places p SET country_code = c.new_cc
    FROM cand c
   WHERE p.id = c.id
     AND NOT EXISTS (
       SELECT 1 FROM cc_grid f
        WHERE f.cc = c.old_cc
          AND f.gy BETWEEN c.gy-5 AND c.gy+5
          AND f.gx BETWEEN c.gx-5 AND c.gx+5
     )`);

console.log(`country codes corrected: ${r.rowCount} (${((Date.now() - t) / 1000).toFixed(0)}s)`);
await p.end();
