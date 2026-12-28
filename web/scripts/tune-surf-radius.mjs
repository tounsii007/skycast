/**
 * Re-tunes COASTAL_RADIUS_KM (lib/seo/surf-coverage.ts) against a MEASURED corpus.
 *
 * The radius in the lib was chosen from 132 sampled cities on 2026-08-21. This re-derives the
 * same curve from a full enumeration of the live /surf-weather sitemap slice — every one of the
 * 1,586 URLs fetched and read for its robots meta — so the trade-off is picked on the whole
 * population instead of a sample of it.
 *
 *   node scripts/tune-surf-radius.mjs <census.tsv>
 *
 * The TSV is what scripts/../probe wrote: chunk, url, status, robots, canonical, words.
 * Prints, per candidate radius: how many URLs survive, how many of them are indexable, and how
 * many indexable ones the radius throws away (the recall cost).
 */
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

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
  (bands.get(b) ?? bands.set(b, []).get(b)).push({ lat, lon });
};
for (const b of BEACHES) add(b.lat, b.lon);
for (const s of SURF_SPOTS) add(s.lat, s.lon);

/** Nearest curated coastal point, in km (searching ±2 latitude bands = ±222 km). */
function nearestKm(lat, lon) {
  let best = Infinity;
  const band = Math.floor(lat);
  for (let b = band - 2; b <= band + 2; b++) {
    for (const p of bands.get(b) ?? []) {
      const d = distanceKm(lat, lon, p.lat, p.lon);
      if (d < best) best = d;
    }
  }
  return best;
}

// path → distance, for every city the coverage filter can see at all.
const dist = new Map();
for (const c of NEARBY_POOL) {
  if (!(c.pop >= SECONDARY_CITY_MIN_POP)) continue;
  dist.set(cityPath(c), nearestKm(c.lat, c.lon));
}

// Measured verdicts.
const rows = [];
for (const line of readFileSync(process.argv[2], "utf8").split("\n").slice(1)) {
  const [, url, status, robots] = line.split("\t");
  if (!url || !url.includes("/surf-weather/")) continue;
  const weatherPath = url.replace("https://weathervio.com", "").replace("/surf-weather/", "/weather/");
  const d = dist.get(weatherPath);
  if (d == null) continue; // listed from a DB slug the in-bundle pool spells differently
  rows.push({ url, d, indexable: status === "200" && !/noindex/i.test(robots) });
}

const total = rows.length;
const indexable = rows.filter((r) => r.indexable).length;
console.log(`gemessen: ${total} URLs mit bekannter Distanz, davon ${indexable} indexierbar (${((100 * indexable) / total).toFixed(1)} %)`);
console.log(`(die Sitemap-Liste hat 1.586 Eintraege; ${1586 - total} davon fehlen im In-Bundle-Pool)\n`);

console.log("Radius   behalten   davon indexierbar   Praezision   verworfen indexierbar");
for (const r of [10, 15, 20, 25, 30, 35, 40]) {
  const kept = rows.filter((x) => x.d <= r);
  const keptOk = kept.filter((x) => x.indexable).length;
  console.log(
    `${String(r).padStart(5)} km ${String(kept.length).padStart(9)} ${String(keptOk).padStart(18)} ${((100 * keptOk) / Math.max(1, kept.length)).toFixed(1).padStart(11)} % ${String(indexable - keptOk).padStart(21)}`,
  );
}

console.log("\nVerteilung der NICHT indexierbaren nach Distanz:");
const buckets = [0, 5, 10, 15, 20, 25, 30, 35, 40];
for (let i = 0; i < buckets.length - 1; i++) {
  const inB = rows.filter((x) => x.d >= buckets[i] && x.d < buckets[i + 1]);
  const bad = inB.filter((x) => !x.indexable).length;
  console.log(`${String(buckets[i]).padStart(3)}–${String(buckets[i + 1]).padStart(3)} km: ${String(inB.length).padStart(5)} URLs, ${String(bad).padStart(4)} noindex (${((100 * bad) / Math.max(1, inB.length)).toFixed(0)} %)`);
}
