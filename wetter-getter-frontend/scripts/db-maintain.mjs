// Post-import DB maintenance: merges the GIN pending lists (mass inserts park entries
// there, and every trigram search scans them linearly — searches degrade to seconds
// until vacuumed) and refreshes planner statistics.
//   node scripts/db-maintain.mjs   (run after big district imports)
import pg from "pg";
const p = new pg.Pool({ host:"localhost", port:5432, database:"skycast", user:"skycast", password:"skycast", statement_timeout:0 });
const t = Date.now();
console.log("VACUUM ANALYZE places … (merges GIN pending lists, refreshes stats)");
await p.query("VACUUM (ANALYZE) places");
console.log(`done (${((Date.now() - t) / 1000).toFixed(0)}s)`);
await p.end();
