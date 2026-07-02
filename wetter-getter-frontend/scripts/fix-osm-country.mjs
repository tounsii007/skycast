// Country-code correction for OSM-imported rows (id<0): the per-country import bboxes
// overlap neighbours (DE's box clips France/Belgium/…), so border places can carry the
// wrong cc. Reassign each OSM row to the country of its nearest GeoNames row (id>0)
// within ~8 km — GeoNames rows have authoritative country codes.
//   node scripts/fix-osm-country.mjs
import pg from "pg";
const p = new pg.Pool({ host:"localhost", port:5432, database:"skycast", user:"skycast", password:"skycast", statement_timeout:0 });
const t = Date.now();
const r = await p.query(`
  UPDATE places o SET country_code = fix.cc
    FROM (
      SELECT o.id, g.country_code AS cc
        FROM places o
        JOIN LATERAL (
          SELECT g.country_code
            FROM places g
           WHERE g.id > 0
             AND g.latitude BETWEEN o.latitude - 0.08 AND o.latitude + 0.08
             AND g.longitude BETWEEN o.longitude - 0.12 AND o.longitude + 0.12
           ORDER BY (g.latitude - o.latitude)^2 + ((g.longitude - o.longitude) * cos(radians(o.latitude)))^2
           LIMIT 1
        ) g ON true
       WHERE o.id < 0 AND g.country_code <> o.country_code
    ) fix
   WHERE o.id = fix.id`);
console.log(`country codes corrected: ${r.rowCount} (${((Date.now() - t) / 1000).toFixed(0)}s)`);
await p.end();
