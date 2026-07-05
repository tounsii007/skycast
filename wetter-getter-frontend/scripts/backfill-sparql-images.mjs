// FAST, throttle-free image backfill via the Wikidata Query Service (SPARQL): ONE query
// returns EVERY settlement of a country that has a P18 photo + coordinates — instead of
// thousands of per-place MediaWiki calls (which Wikimedia rate-limits hard). Each result is
// matched to the nearest DB place (coordinate-gated, + a name-match fallback for items typed
// as something other than "human settlement") and written to place_images under the exact
// app key `${name}@${lat.toFixed(2)},${lon.toFixed(2)}`.
//
//   node scripts/backfill-sparql-images.mjs <CC>     (default TN)
import pg from "pg";

const CC = (process.argv[2] || "TN").toUpperCase();
const COUNTRY_QID = { TN: "Q948", DE: "Q183", FR: "Q142", IT: "Q38", ES: "Q29", MA: "Q1028", DZ: "Q262" };
const qid = COUNTRY_QID[CC];
if (!qid) { console.error(`Kein Wikidata-QID fuer ${CC} hinterlegt.`); process.exit(1); }

const UA = "WetterGetter.de/1.0 (image backfill; abderrahmen.ridha@gmail.com)";
const isPhoto = (u) => !/\.svg/i.test(u) &&
  !/(logo|coat[_ ]?of[_ ]?arms|wappen|blason|escudo|stemma|герб|flag|drapeau|bandera|seal|sceau|siegel|locator|location[_ ]?map|[_ /]map[_ .]|carte|mapa|karte|\bicon\b|orthographic)/i.test(u);
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/\((.*?)\)/g, " ").replace(/^(la|le|el|al|the)\s+/, "").replace(/[^a-z0-9؀-ۿ]+/g, "");
const hav = (aLat, aLon, bLat, bLon) => {
  const R = 6371, dLat = (bLat - aLat) * Math.PI / 180, dLon = (bLon - aLon) * Math.PI / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
};
// SPARQL P18 → a Commons FilePath URL; normalise to a 1280px https thumbnail like the app.
const toThumb = (u) => {
  const file = decodeURIComponent(u.split("/Special:FilePath/").pop());
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1280`;
};

async function sparql(query) {
  for (let a = 0; a < 4; a++) {
    let res;
    try {
      res = await fetch("https://query.wikidata.org/sparql?" + new URLSearchParams({ query }),
        { headers: { Accept: "application/sparql-results+json", "User-Agent": UA }, signal: AbortSignal.timeout(60000) });
    } catch { await new Promise((r) => setTimeout(r, 3000 * (a + 1))); continue; }
    if (res.ok) return (await res.json()).results.bindings;
    if (res.status === 429 || res.status >= 500) { await new Promise((r) => setTimeout(r, 4000 * (a + 1))); continue; }
    throw new Error("sparql " + res.status);
  }
  throw new Error("sparql failed");
}

// Query A — settlement-typed items (precise). Query B — ALL items with P18 (name-match
// fallback for towns typed as municipality/delegation/… rather than "human settlement").
const qA = `SELECT ?itemLabel ?image ?lat ?lon WHERE {
  ?item wdt:P17 wd:${qid} ; wdt:P18 ?image ; wdt:P625 ?coord ; wdt:P31/wdt:P279* wd:Q486972 .
  BIND(geof:latitude(?coord) AS ?lat) BIND(geof:longitude(?coord) AS ?lon)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "de,en,fr,ar". } }`;
const qB = `SELECT ?itemLabel ?image ?lat ?lon WHERE {
  ?item wdt:P17 wd:${qid} ; wdt:P18 ?image ; wdt:P625 ?coord .
  BIND(geof:latitude(?coord) AS ?lat) BIND(geof:longitude(?coord) AS ?lon)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "de,en,fr,ar". } }`;

console.log(`SPARQL ${CC} (${qid}) …`);
const rowsA = await sparql(qA).catch((e) => { console.log("  qA fehlgeschlagen:", e.message); return []; });
const rowsB = await sparql(qB).catch((e) => { console.log("  qB fehlgeschlagen:", e.message); return []; });
console.log(`  Rohtreffer: qA=${rowsA.length}, qB=${rowsB.length}`);
const parse = (rows) => rows.map((r) => {
  if (!r?.image?.value || !r?.lat?.value || !r?.lon?.value) return null;
  return { label: r.itemLabel?.value ?? "", url: toThumb(r.image.value), lat: +r.lat.value, lon: +r.lon.value };
}).filter((x) => x && isPhoto(x.url) && Number.isFinite(x.lat) && Number.isFinite(x.lon));
const settle = parse(rowsA);
const byName = new Map();
for (const x of parse(rowsB)) { const k = norm(x.label); if (k.length >= 3 && !byName.has(k)) byName.set(k, x); }
console.log(`  ${settle.length} Siedlungen (P18), ${byName.size} benannte Items (P18) als Fallback`);

// Coarse 0.05° grid over the settlement results for fast nearest lookup.
const grid = new Map();
const gk = (la, lo) => `${Math.floor(la * 20)},${Math.floor(lo * 20)}`;
for (const x of settle) { const k = gk(x.lat, x.lon); (grid.get(k) || grid.set(k, []).get(k)).push(x); }
const nearest = (lat, lon) => {
  let best = null, bestKm = Infinity;
  const gy = Math.floor(lat * 20), gx = Math.floor(lon * 20);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
    for (const x of grid.get(`${gy + dy},${gx + dx}`) || []) {
      const km = hav(lat, lon, x.lat, x.lon);
      if (km < bestKm) { bestKm = km; best = x; }
    }
  return best && bestKm <= 2 ? best : null; // ≤2 km = same locality
};

const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast" });
await p.query(`CREATE TABLE IF NOT EXISTS place_images (key text PRIMARY KEY, url text, resolved_at timestamptz NOT NULL DEFAULT now())`);
await p.query(`ALTER TABLE place_images ADD COLUMN IF NOT EXISTS cc text`);
const have = new Set((await p.query(`SELECT key FROM place_images WHERE url IS NOT NULL`)).rows.map((r) => r.key));
const places = (await p.query(
  `SELECT name, latitude AS lat, longitude AS lon FROM places
    WHERE country_code=$1 AND id>0 AND name IS NOT NULL`, [CC])).rows;

let written = 0, byCoord = 0, byNameHit = 0, seen = new Set();
for (const pl of places) {
  const lat = +pl.lat, lon = +pl.lon;
  const key = `${pl.name}@${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (have.has(key) || seen.has(key)) continue;
  let hit = nearest(lat, lon), via = "coord";
  if (!hit) { const nm = byName.get(norm(pl.name)); if (nm && hav(lat, lon, nm.lat, nm.lon) <= 25) { hit = nm; via = "name"; } }
  if (!hit) continue;
  seen.add(key);
  await p.query(`INSERT INTO place_images(key,url,cc,resolved_at) VALUES($1,$2,$3,now())
                 ON CONFLICT(key) DO UPDATE SET url=EXCLUDED.url, cc=EXCLUDED.cc, resolved_at=now()`, [key, hit.url, CC]);
  written++; if (via === "coord") byCoord++; else byNameHit++;
}
const total = (await p.query(`SELECT count(*) c FROM place_images WHERE cc=$1`, [CC])).rows[0].c;
console.log(`FERTIG ${CC}: ${written} Orte mit Foto eingetragen (${byCoord} per Koordinate, ${byNameHit} per Name). ${CC} gesamt in place_images: ${total}.`);
await p.end();
