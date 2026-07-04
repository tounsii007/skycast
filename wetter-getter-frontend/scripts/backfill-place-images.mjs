// Backfill the hero-image cache (place_images) for ALL places of a COUNTRY, so the app serves
// their photo instantly instead of resolving it live on first visit. Resolves each place's
// own Wikipedia/Wikidata photo (coordinate-gated + geosearch, PARALLEL like the app) and
// writes the result under the EXACT key the app reads: `${name}@${lat.toFixed(2)},${lon…}`.
// A `cc` column records the country so cases-per-country are exactly countable.
//
// Resumable & iterative: skips places already in place_images; writes a found URL or a
// DEFINITIVE null ("no photo"); on a TRANSIENT failure (429/timeout) it writes nothing so a
// later run retries. Gentle on Wikimedia (global ~3 req/s rate limiter + backoff).
//
//   node scripts/backfill-tn-images.mjs [CC] [BATCH] [POP_FLOOR]
//     CC         = ISO country code (default TN)
//     BATCH      = how many NEW places to resolve this run (default 150)
//     POP_FLOOR  = only places with population >= this (default 0 = all)
import pg from "pg";

const CC = (process.argv[2] || "TN").toUpperCase();
const BATCH = parseInt(process.argv[3] || "150", 10);
const POP_FLOOR = parseInt(process.argv[4] || "0", 10);

const QID_LANGS = ["de", "en", "fr", "ar", "es", "it"];
const IMG_LANGS = ["de", "en", "fr", "ar", "es", "it", "pt", "nl"];
const GEO_LANGS = ["de", "en", "fr", "ar"];
const MAX_KM = 75;

const isPhoto = (u) => !/\.svg/i.test(u) &&
  !/(logo|coat[_ ]?of[_ ]?arms|wappen|blason|escudo|stemma|герб|flag|drapeau|bandera|seal|sceau|siegel|locator|location[_ ]?map|[_ /]map[_ .]|carte|mapa|karte|\bicon\b|orthographic)/i.test(u);
const looseMatch = (a, b) => {
  const n = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/\((.*?)\)/g, " ").replace(/^(la|le|el|al|the)\s+/, "").replace(/[^a-z0-9؀-ۿ]+/g, "");
  const x = n(a), y = n(b);
  return x.length >= 3 && y.length >= 3 && (x === y || x.includes(y) || y.includes(x));
};
const hav = (aLat, aLon, bLat, bLon) => {
  const R = 6371, dLat = ((bLat - aLat) * Math.PI) / 180, dLon = ((bLon - aLon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
};
const commons = (f) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1280`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// GLOBAL rate limiter: space EVERY Wikimedia request ~350 ms apart (~3/s) regardless of how
// parallel the callers are, so a batch never bursts and trips Wikimedia's anti-abuse throttle.
let nextSlot = 0;
const PACE_MS = 350;
async function pace() {
  const now = Date.now();
  const wait = Math.max(0, nextSlot - now);
  nextSlot = Math.max(now, nextSlot) + PACE_MS;
  if (wait) await sleep(wait);
}

// jget: returns parsed JSON, or throws with `.transient=true` on 429/5xx/network/timeout.
async function jget(url) {
  await pace();
  for (let a = 0; a < 3; a++) {
    let res;
    try { res = await fetch(url, { headers: { "User-Agent": "WetterGetter.de/1.0 (image backfill)" }, signal: AbortSignal.timeout(12000) }); }
    catch { if (a < 2) { await sleep(1200 * (a + 1)); continue; } const e = new Error("network"); e.transient = true; throw e; }
    if (res.ok) return res.json();
    if (res.status === 429 || res.status >= 500) { if (a < 2) { await sleep(1500 * (a + 1)); continue; } const e = new Error(String(res.status)); e.transient = true; throw e; }
    throw new Error(String(res.status)); // 404 etc. = definitive
  }
}

// Resolve a place's own photo. Returns { url, transient }. Mirrors src/lib/wiki.ts.
async function resolveImage(name, lat, lon) {
  let transient = false;
  const near = (a, b) => a != null && b != null && hav(lat, lon, a, b) <= MAX_KM;
  const titleToQid = async (nm, lang) => {
    const d = await jget(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(nm)}`);
    const p = Object.values(d?.query?.pages || {})[0];
    return p?.pageprops?.wikibase_item ?? null;
  };
  const tryQid = async (qid, locVerified) => {
    const d = await jget(`https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&entity=${qid}&property=P18|P625`);
    const file = d?.claims?.P18?.[0]?.mainsnak?.datavalue?.value ?? null;
    const c = d?.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
    const wLat = c?.latitude ?? null, wLon = c?.longitude ?? null;
    if (wLat != null && !near(wLat, wLon)) return null;
    const ok = (a, b) => near(a, b) || locVerified;
    if (typeof file === "string" && file && ok(wLat, wLon)) return commons(file);
    const sl = await jget(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&ids=${qid}&props=sitelinks&sitefilter=${IMG_LANGS.map((l) => l + "wiki").join("|")}`);
    const links = sl?.entities?.[qid]?.sitelinks ?? {};
    const urls = await Promise.all(IMG_LANGS.map(async (l) => {
      const t = links[`${l}wiki`]?.title; if (!t) return null;
      try {
        const pd = await jget(`https://${l}.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|coordinates&piprop=thumbnail&pithumbsize=1280&redirects=1&titles=${encodeURIComponent(t)}`);
        const p = Object.values(pd?.query?.pages || {})[0];
        const u = p?.thumbnail?.source, co = p?.coordinates?.[0];
        return (typeof u === "string" && u && isPhoto(u) && ok(co?.lat ?? wLat, co?.lon ?? wLon)) ? u : null;
      } catch (e) { if (e.transient) transient = true; return null; }
    }));
    return urls.find(Boolean) ?? null;
  };
  try {
    // strict name pass (parallel)
    const qArr = await Promise.all(QID_LANGS.map((s) => titleToQid(name, s).catch((e) => { if (e.transient) transient = true; return null; })));
    const qids = [...new Set(qArr.filter(Boolean))];
    for (const q of qids) { try { const u = await tryQid(q, false); if (u) return { url: u, transient: false }; } catch (e) { if (e.transient) transient = true; } }
    // geosearch pass (parallel)
    const geoArr = await Promise.all(GEO_LANGS.map(async (s) => {
      try {
        const d = await jget(`https://${s}.wikipedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=${lat}%7C${lon}&gsradius=5000&gslimit=10`);
        const hit = (d?.query?.geosearch ?? []).find((h) => typeof h?.title === "string" && looseMatch(name, h.title));
        return hit ? await titleToQid(hit.title, s) : null;
      } catch (e) { if (e.transient) transient = true; return null; }
    }));
    for (const q of [...new Set(geoArr.filter(Boolean))]) { try { const u = await tryQid(q, true); if (u) return { url: u, transient: false }; } catch (e) { if (e.transient) transient = true; } }
  } catch (e) { if (e.transient) transient = true; }
  return { url: null, transient };
}

// ── main ──────────────────────────────────────────────────────────────────────────────
const p = new pg.Pool({ host: "localhost", port: 5432, database: "skycast", user: "skycast", password: "skycast" });
await p.query(`CREATE TABLE IF NOT EXISTS place_images (key text PRIMARY KEY, url text, resolved_at timestamptz NOT NULL DEFAULT now())`);
await p.query(`ALTER TABLE place_images ADD COLUMN IF NOT EXISTS cc text`);
const done = new Set((await p.query(`SELECT key FROM place_images`)).rows.map((r) => r.key));
const { rows } = await p.query(
  `SELECT name, latitude AS lat, longitude AS lon FROM places
    WHERE country_code=$1 AND id>0 AND name IS NOT NULL AND population >= $2
    ORDER BY population DESC NULLS LAST`, [CC, POP_FLOOR]);
console.log(`Backfill ${CC}: ${rows.length} Orte (pop>=${POP_FLOOR}), Cache hat schon ${done.size} Keys. Batch ${BATCH}.`);

let resolved = 0, foto = 0, kein = 0, skip = 0, seen = 0;
for (const r of rows) {
  if (resolved >= BATCH) break;
  const lat = Number(r.lat), lon = Number(r.lon);
  const key = `${r.name}@${lat.toFixed(2)},${lon.toFixed(2)}`;
  if (done.has(key)) continue;
  done.add(key); seen++;
  const { url, transient } = await resolveImage(r.name, lat, lon);
  if (url === null && transient) { skip++; continue; } // transient → retry on a later run
  await p.query(`INSERT INTO place_images(key,url,cc,resolved_at) VALUES($1,$2,$3,now()) ON CONFLICT(key) DO UPDATE SET url=EXCLUDED.url, cc=EXCLUDED.cc, resolved_at=now()`, [key, url, CC]);
  resolved++; if (url) { foto++; } else { kein++; }
  if ((resolved + skip) % 10 === 0) process.stdout.write(`\r… ${resolved} geschrieben (${foto} Foto, ${kein} kein), ${skip} transient-skip`);
}
const handled = (await p.query(`SELECT count(*) c FROM place_images WHERE cc=$1`, [CC])).rows[0].c;
console.log(`\nITERATION FERTIG (${CC}): ${resolved} neu verarbeitet — ${foto} mit Foto, ${kein} definitiv kein Foto, ${skip} transient uebersprungen. ${CC} insgesamt behandelt: ${handled}.`);
await p.end();
