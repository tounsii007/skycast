// Hand-curated places that exist in reality but in NEITHER GeoNames NOR OSM as a place
// node (verified before adding — e.g. Borj Erras is only present in OSM as a football
// pitch named after the quarter). Idempotent (fixed ids in the -3e12 "curated" space,
// ON CONFLICT DO NOTHING); safe to re-run after any DB rebuild.
//   node scripts/seed-curated-places.mjs
import pg from "pg";

// id space: -3_000_000_000_000 - n (node=0 / way=-1e12 / relation=-2e12 are used by the
// OSM importers; see import-osm-country.mjs).
const CURATED = [
  // Borj Erras (برج الرأس): the Cap-Afrique quarter at the northern tip of Mahdia city —
  // the fort/lighthouse promontory. Requested by a local user; resolves as
  // "Borj Erras · Mahdia" via the parent-city lookup.
  { id: -3_000_000_000_001, name: "Borj Erras", ascii: "Borj Erras", slug: "borj-erras",
    cc: "TN", admin1: "TN.15", fc: "PPLX", lat: 35.5068, lon: 11.0795, pop: 0 },
  // Borj Arif (برج عريف): western quarter of Mahdia around the Métro-du-Sahel halt of the
  // same name (the only OSM feature carrying the name — verified via Nominatim/Overpass).
  { id: -3_000_000_000_002, name: "Borj Arif", ascii: "Borj Arif", slug: "borj-arif",
    cc: "TN", admin1: "TN.15", fc: "PPLX", lat: 35.5062, lon: 11.0303, pop: 0 },
];

const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast" });
let ins = 0;
for (const c of CURATED) {
  const r = await p.query(
    `INSERT INTO places (id, name, ascii_name, slug, country_code, admin1_code, feature_code,
                         latitude, longitude, population)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
    [c.id, c.name, c.ascii, c.slug, c.cc, c.admin1, c.fc, c.lat, c.lon, c.pop]
  );
  ins += r.rowCount;
}
console.log(`curated places seeded: ${ins}/${CURATED.length}`);
await p.end();
