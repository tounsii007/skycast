/**
 * Generates lib/seo/surf-coverage-data.ts — the cities for which the MARINE MODEL actually
 * answers, which is the only thing /surf-weather's index gate (hasSurfData) cares about.
 *
 * WHY THIS REPLACED A RADIUS. The sitemap used to filter its surf list by distance to the nearest
 * curated beach or surf break, a proxy tuned on 132 sampled pages. Re-measured on 06.09.2026 by
 * fetching ALL 1,586 listed URLs: 282 of them (17.8%) answer `noindex` because the marine grid has
 * no wet cell there, and the proxy cannot separate them — the noindex rate climbs 2% (0–10 km),
 * 16% (15–20 km), 27% (20–25 km), 43% (35–40 km), so every radius trades roughly 1.4 indexable
 * URLs away per noindex URL it removes. There is no good cut point because distance to a beach is
 * not the question; whether the model has data at the coordinate is.
 *
 * So ask the model. The land/sea mask of a forecast grid is a fixed property of the model, not a
 * daily fluctuation — unlike the projection fetches that sitemap-gate.ts deliberately refuses to
 * predict — which is exactly what makes it safe to bake into a generated key set.
 *
 *   node scripts/gen-surf-coverage.mjs [--radius=150] [--batch=100] [--out=<path>] [--dry]
 *                                       [--source=marine|pages]
 *
 * `--source=marine` (default) asks the model directly and is the authority, but the free tier
 * allows a few thousand coordinates an hour — set OPEN_METEO_API_KEY to finish a wide radius in
 * one pass. `--source=pages` reads our own /surf-weather pages instead: same gate (hasSurfData),
 * no quota, one sequential request per city.
 *
 * Re-run it when BEACHES / SURF_SPOTS / NEARBY_POOL grow, or after an Open-Meteo model change.
 */
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, "").split("=");
  return [k, v ?? "true"];
}));
const RADIUS_KM = Number(args.radius ?? 150);
const BATCH = Number(args.batch ?? 100);
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
const OUT = args.out ?? path.join(SRC, "lib", "seo", "surf-coverage-data.ts");

registerHooks({
  resolve(specifier, context, next) {
    let target = null;
    if (specifier.startsWith("@/")) target = path.join(SRC, specifier.slice(2));
    else if (specifier.startsWith(".")) {
      const parent = context.parentURL ? fileURLToPath(context.parentURL) : SRC;
      target = path.resolve(path.dirname(parent), specifier);
    }
    if (target && !/\.[a-z]+$/i.test(target)) {
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        if (existsSync(target + ext)) return { url: pathToFileURL(target + ext).href, shortCircuit: true };
      }
    }
    if (target && existsSync(target)) return { url: pathToFileURL(target).href, shortCircuit: true };
    return next(specifier, context);
  },
});

const imp = (p) => import(pathToFileURL(path.join(SRC, p)).href);
const { BEACHES } = await imp("lib/travel-data.ts");
const { SURF_SPOTS } = await imp("lib/seo/surf-spots.ts");
const { NEARBY_POOL } = await imp("lib/nearby-pool.ts");
const { cityPath } = await imp("lib/seo/place-format.ts");
const { SECONDARY_CITY_MIN_POP } = await imp("lib/seo/robots.ts");

// ── candidate window ─────────────────────────────────────────────────────────────────────────
// Generous on purpose: the radius no longer decides anything, it only bounds how many
// coordinates get probed. 150 km comfortably contains the cities the old 40 km cut was known to
// lose (Palermo 55 km, Makati 87 km, Cork 103 km).
const KM_PER_DEG_LAT = 111.32;
const RAD = Math.PI / 180;
const distanceKm = (aLat, aLon, bLat, bLon) => {
  const dLat = (aLat - bLat) * KM_PER_DEG_LAT;
  let dLon = aLon - bLon;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  return Math.hypot(dLat, dLon * KM_PER_DEG_LAT * Math.cos(((aLat + bLat) / 2) * RAD));
};
const bands = new Map();
const add = (lat, lon) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
  const b = Math.floor(lat);
  const bucket = bands.get(b);
  if (bucket) bucket.push({ lat, lon });
  else bands.set(b, [{ lat, lon }]);
};
for (const b of BEACHES) add(b.lat, b.lon);
for (const s of SURF_SPOTS) add(s.lat, s.lon);
const span = Math.ceil(RADIUS_KM / KM_PER_DEG_LAT);
function nearestKm(lat, lon) {
  let best = Infinity;
  const band = Math.floor(lat);
  for (let b = band - span; b <= band + span; b++) {
    for (const p of bands.get(b) ?? []) {
      const d = distanceKm(lat, lon, p.lat, p.lon);
      if (d < best) best = d;
    }
  }
  return best;
}

const candidates = [];
const seen = new Set();
for (const c of NEARBY_POOL) {
  if (!(c.pop >= SECONDARY_CITY_MIN_POP)) continue;
  if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) continue;
  if (nearestKm(c.lat, c.lon) > RADIUS_KM) continue;
  const p = cityPath(c);
  if (seen.has(p)) continue;
  seen.add(p);
  candidates.push({ path: p, lat: c.lat, lon: c.lon, name: c.name });
}
console.error(`Kandidaten (pop>=${SECONDARY_CITY_MIN_POP}, <=${RADIUS_KM} km): ${candidates.length}`);
console.error(`Quelle: ${args.source ?? "marine"}`);
if (args.dry) process.exit(0);

// ── probe ────────────────────────────────────────────────────────────────────────────────────
// Mirrors hasSurfData (lib/seo/data-quality.ts): a finite CURRENT wave height plus at least six
// finite hourly values. Nothing else the page shows can carry the page on its own.
const MIN_HOURS = 6;
// Free tier unless OPEN_METEO_API_KEY is set (it lives in the production environment, not in the
// repo). Its limit is HOURLY, and the 150 km window is ~5,000 coordinates — right at it. Hence the
// verdict cache below: a run that dies on a 429 loses nothing, and the next one picks up where it
// stopped. With the commercial key, `--radius=150` finishes in a single pass.
const SOURCE = args.source ?? "marine";   // "marine" (authoritative, quota-bound) | "pages" (our own gate)
const KEY = (process.env.OPEN_METEO_API_KEY ?? "").trim();
const ENDPOINT = KEY
  ? "https://customer-marine-api.open-meteo.com/v1/marine"
  : "https://marine-api.open-meteo.com/v1/marine";
const CACHE = `${OUT}.cache.tsv`;
const verdicts = new Map();
if (existsSync(CACHE)) {
  for (const line of readFileSync(CACHE, "utf8").split("\n")) {
    const [p, v] = line.split("\t");
    if (p) verdicts.set(p, v === "1");
  }
  console.error(`Cache: ${verdicts.size} Koordinaten bereits geprueft`);
}
const covered = [];
let probed = 0;
let failed = 0;
let rateLimited = false;

const finite = (v) => typeof v === "number" && Number.isFinite(v);

/**
 * SECOND SOURCE — our own rendered pages (`--source=pages`).
 *
 * The marine API is the authority, but its free tier allows a few thousand coordinates an hour and
 * the commercial key lives in the production environment, not the repo. `/surf-weather/<city>`
 * gates its robots meta on exactly the same hasSurfData(), so reading the page answers the same
 * question one step later — no quota, one request per city, and it also catches a city the marine
 * grid covers but our own fetch path cannot reach.
 *
 * Deliberately SEQUENTIAL. A page whose gate hangs on a live upstream renders its empty state
 * under concurrent load and that state is `noindex`: crawling this 4-wide would measure my own
 * load, not the model. Measured 06.09.2026, that artefact turned 64 real findings into 137.
 */
async function probePage(city) {
  const url = `https://weathervio.com${city.path.replace("/weather/", "/surf-weather/")}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": "weathervio-surf-coverage" } });
      // 404 is an ANSWER, not a failure: the in-bundle pool spells this place's slug differently
      // from the DB, so no such URL exists. The coverage set is only ever intersected with the
      // authoritative DB paths, so recording it as uncovered costs nothing and cannot invent a URL.
      if (res.status === 404 || res.status === 410) return false;
      if (res.status !== 200) return null;
      const html = (await res.text()).replace(/<script[\s\S]*?<\/script>/gi, " ");
      const robots = /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i.exec(html)?.[1] ?? "";
      return !/noindex/i.test(robots);
    } catch {
      await new Promise((r) => setTimeout(r, 2_000 * (attempt + 1)));
    }
  }
  return null;
}

async function probeBatch(batch) {
  const lat = batch.map((b) => b.lat.toFixed(4)).join(",");
  const lon = batch.map((b) => b.lon.toFixed(4)).join(",");
  const url = `${ENDPOINT}?latitude=${lat}&longitude=${lon}&current=wave_height&hourly=wave_height&forecast_days=1&timezone=auto${KEY ? `&apikey=${KEY}` : ""}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": "weathervio-surf-coverage" } });
      if (res.status === 429) {
        // The free tier's limit is hourly, so retrying is pointless — every later batch will fail
        // the same way and the split-retry turns a dead quota into a very slow no-op. Stop, keep
        // the cache, and say what to do.
        const body = await res.text().catch(() => "");
        console.error(`\n429 vom Marine-Endpunkt: ${body.slice(0, 160)}`);
        console.error(`Cache steht in ${CACHE} — denselben Aufruf nach dem Zuruecksetzen des Limits erneut starten.`);
        rateLimited = true;
        return null;
      }
      if (res.status >= 500) {
        await new Promise((r) => setTimeout(r, 5_000 * (attempt + 1)));
        continue;
      }
      if (!res.ok) return null;
      const body = await res.json();
      return Array.isArray(body) ? body : [body];
    } catch {
      await new Promise((r) => setTimeout(r, 3_000 * (attempt + 1)));
    }
  }
  return null;
}

/** Read one batch, splitting on failure — a whole batch must never be lost to one bad
 *  coordinate, and a silently short list is a silently truncated sitemap. */
function record(pathStr, ok) {
  verdicts.set(pathStr, ok);
  appendFileSync(CACHE, `${pathStr}	${ok ? 1 : 0}
`);
  if (ok) covered.push(pathStr);
}

async function collect(batch) {
  if (rateLimited) return;
  if (SOURCE === "pages") {
    for (const c of batch) {
      if (verdicts.has(c.path)) { probed++; if (verdicts.get(c.path)) covered.push(c.path); continue; }
      probed++;
      const ok = await probePage(c);
      if (ok === null) { failed++; console.error(`  SEITE FEHLGESCHLAGEN: ${c.path}`); }
      else record(c.path, ok);
      await new Promise((r) => setTimeout(r, 250));
    }
    return;
  }
  const fresh = batch.filter((b) => !verdicts.has(b.path));
  for (const b of batch) if (verdicts.has(b.path)) { probed++; if (verdicts.get(b.path)) covered.push(b.path); }
  if (!fresh.length) return;
  batch = fresh;
  const out = await probeBatch(batch);
  if (out && out.length === batch.length) {
    for (let j = 0; j < batch.length; j++) {
      probed++;
      const r = out[j];
      const cur = r?.current?.wave_height;
      const hours = Array.isArray(r?.hourly?.wave_height) ? r.hourly.wave_height.filter(finite).length : 0;
      record(batch[j].path, finite(cur) && hours >= MIN_HOURS);
    }
    return;
  }
  if (rateLimited) return;
  if (batch.length === 1) {
    probed++;
    failed++;
    console.error(`  KOORDINATE FEHLGESCHLAGEN: ${batch[0].name} ${batch[0].lat},${batch[0].lon}`);
    return;
  }
  const mid = Math.floor(batch.length / 2);
  await new Promise((r) => setTimeout(r, 2_000));
  await collect(batch.slice(0, mid));
  await new Promise((r) => setTimeout(r, 2_000));
  await collect(batch.slice(mid));
}

for (let i = 0; i < candidates.length; i += BATCH) {
  await collect(candidates.slice(i, i + BATCH));
  if ((i / BATCH) % 10 === 0) console.error(`  ${probed}/${candidates.length} geprueft, ${covered.length} mit Seegang`);
  await new Promise((r) => setTimeout(r, 700));
}

console.error(`geprueft ${probed}, abgedeckt ${covered.length}, fehlgeschlagen ${failed}`);
if (rateLimited) {
  console.error("ABBRUCH: Kontingent erschoepft — ein Teilergebnis waere eine stille Kuerzung der Sitemap.");
  process.exit(2);
}
if (failed > candidates.length * 0.02) {
  console.error("ABBRUCH: zu viele fehlgeschlagene Batches — ein Teilergebnis waere eine stille Kuerzung der Sitemap.");
  process.exit(1);
}

covered.sort();
const header = `// GENERATED by scripts/gen-surf-coverage.mjs on ${new Date().toISOString().slice(0, 10)} — do not edit by hand.
//
// The cities for which /surf-weather actually has sea state — the only thing its index gate
// (hasSurfData: a finite current wave height plus at least six finite hourly values) asks.
// ${probed} coastal-window candidates probed via ${SOURCE === "pages" ? "the rendered pages' own robots meta" : "the Open-Meteo marine model"}, ${covered.length} covered, ${failed} unreachable.
//
// This replaced a distance-to-nearest-beach proxy. Measured 06.09.2026 over all 1,586 URLs the
// proxy produced, 282 (17.8 %) were noindex, and no radius separated them: the noindex rate runs
// 2 % at 0-10 km, 16 % at 15-20 km, 27 % at 20-25 km and 43 % at 35-40 km, so every cut traded
// about 1.4 indexable URLs for each noindex one it removed. Distance to a beach is not the
// question the page asks.
//
// Safe to bake: a forecast model's land/sea mask is fixed, not a per-request outcome. Regenerate
// when BEACHES / SURF_SPOTS / NEARBY_POOL grow or Open-Meteo changes the marine model.
`;
writeFileSync(OUT, `${header}export const SURF_COVERED_PATHS: readonly string[] = [\n${covered.map((p) => `  ${JSON.stringify(p)},`).join("\n")}\n];\n`, "utf8");
console.error(`geschrieben: ${OUT}`);

// If a previous measurement is around, report the delta against it.
const prev = process.env.SURF_PREV;
if (prev && existsSync(prev)) {
  const old = new Set(readFileSync(prev, "utf8").split("\n").filter(Boolean));
  const now = new Set(covered);
  console.error(`neu: ${[...now].filter((p) => !old.has(p)).length}, entfallen: ${[...old].filter((p) => !now.has(p)).length}`);
}
