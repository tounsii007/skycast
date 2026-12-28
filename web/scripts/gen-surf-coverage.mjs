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
 * The land/sea mask is a property of the model. Regeneration consumes an explicitly
 * supplied, complete local TSV of verified model verdicts, one city path and 0 or 1
 * per line. A dry run only counts local candidates.
 *
 *   node scripts/gen-surf-coverage.mjs [--radius=150] [--out=<path>] --dry
 *   node scripts/gen-surf-coverage.mjs --verdicts=<path> [--radius=150] [--out=<path>]
 */
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, "").split("=");
  return [k, v ?? "true"];
}));
const RADIUS_KM = Number(args.radius ?? 150);
if ((args.source && args.source !== "cache") || (!args.dry && typeof args.verdicts !== "string")) {
  console.error("Surf-Abdeckung erfordert eine verifizierte lokale --verdicts-Datei. Onlinequellen sind gesperrt.");
  process.exit(2);
}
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
if (args.dry) process.exit(0);

const verdicts = new Map();
const lines = readFileSync(args.verdicts, "utf8").split(/\r?\n/);
for (const line of lines) {
  if (!line) continue;
  const entry = /^(\/weather\/[^\s]+)\t([01])$/.exec(line);
  if (!entry || (verdicts.has(entry[1]) && verdicts.get(entry[1]) !== entry[2])) {
    console.error("Abbruch: Ung?ltiger oder widerspr?chlicher Eintrag in der lokalen Verdict-Datei.");
    process.exit(1);
  }
  verdicts.set(entry[1], entry[2]);
}
const missing = candidates.filter(city => !verdicts.has(city.path)).length;
if (missing > 0) {
  console.error(`Abbruch: F?r ${missing} von ${candidates.length} Kandidaten fehlen lokale Verdicts.`);
  process.exit(1);
}
const covered = candidates.filter(city => verdicts.get(city.path) === "1").map(city => city.path);

covered.sort();
const header = `// GENERATED by scripts/gen-surf-coverage.mjs on ${new Date().toISOString().slice(0, 10)} — do not edit by hand.
//
// The cities for which /surf-weather actually has sea state — the only thing its index gate
// (hasSurfData: a finite current wave height plus at least six finite hourly values) asks.
// ${candidates.length} candidates checked against local verdicts, ${covered.length} covered.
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
