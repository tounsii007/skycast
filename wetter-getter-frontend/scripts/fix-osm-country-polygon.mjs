// Definitive country-code correction for OSM-imported rows (id<0) via POINT-IN-POLYGON
// against real country borders — the only fully-correct method (the grid/nearest-neighbour
// heuristics in fix-osm-country.mjs cannot resolve border-zone rows without flipping
// legitimate border villages).
//
// PostGIS isn't installed in the container, so we do it self-contained in Node: load Natural
// Earth admin-0 country polygons (10m) and ray-cast every OSM point into the country whose
// polygon contains it. Border-accurate to the Natural-Earth resolution (~1 km).
//
//   node scripts/fix-osm-country-polygon.mjs
//
// Idempotent. A pre-fix backup of every OSM country code lives in table osm_cc_backup.
import pg from "pg";

const GEOJSON_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson";

// ---- 1. Load country border polygons -------------------------------------------------
console.log("downloading country borders (Natural Earth 10m)…");
const res = await fetch(GEOJSON_URL);
if (!res.ok) throw new Error(`geojson fetch failed: ${res.status}`);
const gj = await res.json();

// Natural Earth quirk: ISO_A2 is "-99" for France, Norway, several others — ISO_A2_EH fills
// those in. Prefer EH, fall back to ISO_A2; skip features with no usable ISO code.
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
  if (!cc) continue;
  const g = f.geometry;
  if (!g) continue;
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

// Ray-casting point-in-ring (even-odd), with a bbox short-circuit.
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
// Inside a country: inside some polygon's outer ring and none of that polygon's holes.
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

// ---- 2. Stream OSM rows, resolve, collect corrections --------------------------------
const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast", statement_timeout: 0 });
await p.query(`DROP TABLE IF EXISTS poly_fix`);
await p.query(`CREATE TABLE poly_fix (id bigint PRIMARY KEY, cc text)`);

const PAGE = 200000;
let after = null, scanned = 0, fixes = 0, offshore = 0;
for (;;) {
  const { rows } = await p.query(
    `SELECT id, latitude AS lat, longitude AS lon, country_code AS cc FROM places
       WHERE id < 0 ${after !== null ? "AND id > $1" : ""}
       ORDER BY id ASC LIMIT ${PAGE}`,
    after !== null ? [after] : []
  );
  if (!rows.length) break;
  const batch = [];
  for (const r of rows) {
    scanned++;
    const cc = countryAt(Number(r.lon), Number(r.lat));
    if (!cc) { offshore++; continue; } // point outside every polygon (coastline sliver) — leave as-is
    if (cc !== r.cc) batch.push([r.id, cc]);
  }
  // bulk insert this page's corrections
  for (let i = 0; i < batch.length; i += 1000) {
    const chunk = batch.slice(i, i + 1000);
    const vals = chunk.map((_, k) => `($${k * 2 + 1},$${k * 2 + 2})`).join(",");
    await p.query(`INSERT INTO poly_fix(id,cc) VALUES ${vals} ON CONFLICT DO NOTHING`, chunk.flat());
  }
  fixes += batch.length;
  after = rows[rows.length - 1].id;
  process.stdout.write(`\rscanned ${scanned}  corrections ${fixes}  offshore ${offshore}`);
}
console.log(`\nresolved ${scanned} OSM rows → ${fixes} corrections staged (${offshore} offshore/unmatched)`);

// ---- 3. Apply -----------------------------------------------------------------------
const upd = await p.query(`UPDATE places p SET country_code = f.cc FROM poly_fix f WHERE p.id = f.id AND p.country_code <> f.cc`);
console.log(`country codes corrected: ${upd.rowCount}`);
await p.query(`DROP TABLE poly_fix`);
await p.end();
