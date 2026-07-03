// Which Tunisian BEACH towns get a real Wikipedia photo on their overview page — and
// through which path? Replicates the app's image chain (src/lib/wiki.ts): strict
// name→QID pass (P18 + per-language lead photos, coordinate-gated), then the GEOSEARCH
// pass (article georeferenced ≤5 km + loose title match → location proven → photos
// accepted without own coords). Prints one line per town + summary lists.
//   node scripts/audit-tn-coastal-images.mjs
import pg from "pg";

// Coarse Tunisian coastline (Tabarka → Bizerte → Cap Bon → Sahel → Djerba → Ben Gardane);
// a town is "coastal" within ~8 km of any segment.
const COAST = [
  [36.955, 8.758], [37.16, 9.20], [37.27, 9.87], [37.19, 10.18], [37.06, 10.28],
  [36.88, 10.33], [36.80, 10.30], [36.70, 10.39], [36.82, 10.57], [37.06, 11.04],
  [36.85, 11.09], [36.45, 10.73], [36.40, 10.61], [36.03, 10.51], [35.83, 10.64],
  [35.77, 10.83], [35.64, 10.95], [35.50, 11.07], [35.24, 11.15], [35.06, 11.02],
  [34.74, 10.76], [34.30, 10.07], [33.88, 10.10], [33.68, 10.35], [33.88, 10.86],
  [33.80, 11.00], [33.50, 11.11], [33.14, 11.22],
];
const KM_LAT = 111, COS = Math.cos((35 * Math.PI) / 180);
function distToCoastKm(lat, lon) {
  let best = Infinity;
  for (let i = 0; i < COAST.length - 1; i++) {
    const [ay, ax] = COAST[i], [by, bx] = COAST[i + 1];
    // point-to-segment in an equirectangular km projection
    const px = (lon - ax) * KM_LAT * COS, py = (lat - ay) * KM_LAT;
    const vx = (bx - ax) * KM_LAT * COS, vy = (by - ay) * KM_LAT;
    const t = Math.max(0, Math.min(1, (px * vx + py * vy) / (vx * vx + vy * vy || 1)));
    best = Math.min(best, Math.hypot(px - t * vx, py - t * vy));
  }
  return best;
}

const isPhoto = (url) => !/\.svg/i.test(url) &&
  !/(logo|coat[_ ]?of[_ ]?arms|wappen|blason|escudo|stemma|герб|flag|drapeau|bandera|seal|sceau|siegel|locator|location[_ ]?map|[_ /]map[_ .]|carte|mapa|karte|\bicon\b|orthographic)/i.test(url);
const looseMatch = (a, b) => {
  const n = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/\((.*?)\)/g, " ").replace(/^(la|le|el|al|the)\s+/, "").replace(/[^a-z0-9؀-ۿ]+/g, "");
  const x = n(a), y = n(b);
  return x.length >= 3 && y.length >= 3 && (x === y || x.includes(y) || y.includes(x));
};
const hav = (aLat, aLon, bLat, bLon) => {
  const R = 6371, dLat = ((bLat - aLat) * Math.PI) / 180, dLon = ((bLon - aLon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function jget(url) {
  for (let a = 0; a < 4; a++) {
    let res;
    try { res = await fetch(url, { headers: { "User-Agent": "WetterGetter.de/1.0 (image audit)" }, signal: AbortSignal.timeout(15000) }); }
    catch { await sleep(1500 * (a + 1)); continue; }
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500) { await sleep(2500 * (a + 1)); continue; }
    throw new Error(String(res.status));
  }
  throw new Error("throttled");
}

const QID_LANGS = ["de", "en", "fr", "ar", "es", "it"];
const IMG_LANGS = ["de", "en", "fr", "ar", "es", "it", "pt", "nl"];
const GEO_LANGS = ["de", "en", "fr", "ar"];
const MAX_KM = 75;

async function titleToQid(name, lang) {
  const d = await jget(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(name)}`);
  return Object.values(d?.query?.pages || {})[0]?.pageprops?.wikibase_item ?? null;
}
async function resolveImage(name, lat, lon) {
  const near = (a, b) => a != null && b != null && hav(lat, lon, a, b) <= MAX_KM;
  const tryQid = async (qid, locVerified) => {
    const d = await jget(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&entity=${qid}&property=P18|P625`);
    const file = d?.claims?.P18?.[0]?.mainsnak?.datavalue?.value ?? null;
    const c = d?.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
    const wLat = c?.latitude ?? null, wLon = c?.longitude ?? null;
    if (wLat != null && !near(wLat, wLon)) return null;
    const ok = (a, b) => near(a, b) || locVerified;
    if (typeof file === "string" && file && ok(wLat, wLon)) return `commons:${file}`;
    const sl = await jget(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&ids=${qid}&props=sitelinks&sitefilter=${IMG_LANGS.map((l) => l + "wiki").join("|")}`);
    const links = sl?.entities?.[qid]?.sitelinks ?? {};
    for (const l of IMG_LANGS) {
      const t = links[`${l}wiki`]?.title;
      if (!t) continue;
      const pd = await jget(`https://${l}.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|coordinates&piprop=thumbnail&pithumbsize=1280&redirects=1&titles=${encodeURIComponent(t)}`);
      const pg2 = Object.values(pd?.query?.pages || {})[0];
      const url = pg2?.thumbnail?.source, co = pg2?.coordinates?.[0];
      if (typeof url === "string" && url && isPhoto(url) && ok(co?.lat ?? wLat, co?.lon ?? wLon)) return url;
      await sleep(120);
    }
    return null;
  };
  // strict name pass
  const qids = [];
  for (const s of QID_LANGS) {
    try { const q = await titleToQid(name, s); if (q && !qids.includes(q)) qids.push(q); } catch {}
    await sleep(100);
  }
  for (const q of qids) { try { const u = await tryQid(q, false); if (u) return { url: u, via: "name" }; } catch {} }
  // geosearch pass
  const tried = new Set();
  for (const s of GEO_LANGS) {
    try {
      const d = await jget(`https://${s}.wikipedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=${lat}%7C${lon}&gsradius=5000&gslimit=10`);
      const hit = (d?.query?.geosearch ?? []).find((h) => typeof h?.title === "string" && looseMatch(name, h.title));
      if (!hit) continue;
      const q = await titleToQid(hit.title, s);
      if (!q || tried.has(q)) continue;
      tried.add(q);
      const u = await tryQid(q, true);
      if (u) return { url: u, via: `geosearch:${s}:${hit.title}` };
    } catch {}
    await sleep(120);
  }
  return null;
}

const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast" });
const { rows } = await p.query(`
  SELECT p.name, p.latitude AS lat, p.longitude AS lon, p.population, r.name AS region
    FROM places p LEFT JOIN regions r ON r.code = p.admin1_code
   WHERE p.country_code='TN' AND p.id>0 AND p.population >= 3000
   ORDER BY p.population DESC`);
await p.end();
const coastal = rows.filter((r) => distToCoastKm(Number(r.lat), Number(r.lon)) <= 8);
console.log(`${rows.length} TN-Städte ≥3000 Einw., davon ${coastal.length} an der Küste (≤8 km)\n`);

const byName = [], byGeo = [], none = [];
for (const t of coastal) {
  const res = await resolveImage(t.name, Number(t.lat), Number(t.lon));
  const reg = (t.region || "").replace(/ Governorate$/, "");
  if (!res) { none.push(`${t.name} (${reg})`); console.log(`✗ ${t.name} (${reg}): KEIN Bild`); }
  else if (res.via === "name") { byName.push(`${t.name} (${reg})`); console.log(`✓ ${t.name} (${reg}): Bild [Namens-Pfad]`); }
  else { byGeo.push(`${t.name} (${reg}) ← ${res.via.split(":").slice(2).join(":")}`); console.log(`★ ${t.name} (${reg}): Bild NEU via Geosearch [${res.via}]`); }
  await sleep(250);
}
console.log(`\n===== ERGEBNIS =====`);
console.log(`Bild über Namens-Pfad (${byName.length}): ${byName.join(", ")}`);
console.log(`\n★ NEU über Geosearch wie Chebba/Rafraf (${byGeo.length}):\n  ${byGeo.join("\n  ")}`);
console.log(`\nOhne Wiki-Bild (${none.length}): ${none.join(", ")}`);
