// DEEP country audit for EVERY row in places (GeoNames id>0 AND OSM id<0): ray-cast each
// point against real country borders (Natural Earth 10m) and stage every mismatch into
// table country_mismatch for analysis. Nothing is modified here — this is the audit pass;
// apply-fix decisions happen afterwards (border rows need care: NE borders are ~1 km
// accurate, so a GeoNames border village whose polygon disagrees is NOT automatically
// wrong — only DEEP mismatches are).
//
//   node scripts/audit-country-polygon.mjs
import pg from "pg";

const GEOJSON_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson";

console.log("downloading country borders (Natural Earth 10m)…");
const res = await fetch(GEOJSON_URL);
if (!res.ok) throw new Error(`geojson fetch failed: ${res.status}`);
const gj = await res.json();

const iso = (p) => {
  const eh = p.ISO_A2_EH, a2 = p.ISO_A2;
  if (eh && eh !== "-99") return eh;
  if (a2 && a2 !== "-99") return a2;
  return null;
};
const ringBBox = (pts) => {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  return [minX, minY, maxX, maxY];
};
const mkRing = (coords) => ({ bbox: ringBBox(coords), pts: coords });

const feats = [];
for (const f of gj.features) {
  const cc = iso(f.properties);
  if (!cc || !f.geometry) continue;
  const g = f.geometry;
  const polys = [];
  if (g.type === "Polygon") polys.push(g.coordinates.map(mkRing));
  else if (g.type === "MultiPolygon") for (const poly of g.coordinates) polys.push(poly.map(mkRing));
  else continue;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const poly of polys) for (const r of poly) {
    if (r.bbox[0] < minX) minX = r.bbox[0]; if (r.bbox[1] < minY) minY = r.bbox[1];
    if (r.bbox[2] > maxX) maxX = r.bbox[2]; if (r.bbox[3] > maxY) maxY = r.bbox[3];
  }
  feats.push({ cc, bbox: [minX, minY, maxX, maxY], polys });
}
console.log(`loaded ${feats.length} country polygons`);

function inRing(ring, x, y) {
  const b = ring.bbox;
  if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
  const pts = ring.pts;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function countryAt(x, y) {
  for (const f of feats) {
    const b = f.bbox;
    if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
    for (const poly of f.polys) {
      if (!inRing(poly[0], x, y)) continue;
      let hole = false;
      for (let k = 1; k < poly.length; k++) if (inRing(poly[k], x, y)) { hole = true; break; }
      if (!hole) return f.cc;
    }
  }
  return null;
}

const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast", statement_timeout: 0 });
await p.query(`DROP TABLE IF EXISTS country_mismatch`);
await p.query(`CREATE TABLE country_mismatch (
  id bigint PRIMARY KEY, old_cc text, poly_cc text,
  lat double precision, lon double precision, is_osm boolean
)`);

const PAGE = 250000;
let after = null, scanned = 0, mismatches = 0, offshore = 0;
for (;;) {
  const { rows } = await p.query(
    `SELECT id, latitude AS lat, longitude AS lon, country_code AS cc FROM places
       WHERE latitude IS NOT NULL AND longitude IS NOT NULL ${after !== null ? "AND id > $1" : ""}
       ORDER BY id ASC LIMIT ${PAGE}`,
    after !== null ? [after] : []
  );
  if (!rows.length) break;
  const batch = [];
  for (const r of rows) {
    scanned++;
    const cc = countryAt(Number(r.lon), Number(r.lat));
    if (!cc) { offshore++; continue; }
    if (cc !== r.cc) batch.push([r.id, r.cc, cc, r.lat, r.lon, r.id < 0]);
  }
  for (let i = 0; i < batch.length; i += 800) {
    const chunk = batch.slice(i, i + 800);
    const vals = chunk.map((_, k) => `($${k * 6 + 1},$${k * 6 + 2},$${k * 6 + 3},$${k * 6 + 4},$${k * 6 + 5},$${k * 6 + 6})`).join(",");
    await p.query(`INSERT INTO country_mismatch VALUES ${vals} ON CONFLICT DO NOTHING`, chunk.flat());
  }
  mismatches += batch.length;
  after = rows[rows.length - 1].id;
  process.stdout.write(`\rscanned ${scanned}  mismatches ${mismatches}  offshore ${offshore}`);
}
console.log(`\nAUDIT DONE: ${scanned} rows scanned, ${mismatches} mismatches staged, ${offshore} offshore`);
await p.end();
