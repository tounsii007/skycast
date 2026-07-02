// Worldwide METRO district import: OSM place nodes/areas for EVERY metropolitan area
// worldwide — a curated seed list PLUS every city with population ≥ 1M straight from the
// places DB (565+), each with a small bbox. Districts like Williamsburg (NYC), Shibuya
// (Tokyo) or Zamalek (Cairo) become searchable. Uses a separate Overpass mirror by
// default so it can run alongside the Europe country queue. Resumable via
// .metros-state.json.
//   node scripts/import-osm-metros.mjs [--only KEY,KEY] [--reset] [--min-pop N]
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STATE = join(__dirname, ".metros-state.json");
const MIRROR = process.env.OVERPASS_URL || "https://overpass.kumi.systems/api/interpreter";

// Curated seed (kept so existing state keys stay valid). [key, cc, S, W, N, E]
const SEED = [
  ["new-york", "US", 40.45, -74.30, 41.00, -73.60],
  ["los-angeles", "US", 33.60, -118.70, 34.40, -117.60],
  ["chicago", "US", 41.55, -88.10, 42.20, -87.40],
  ["san-francisco", "US", 37.20, -122.60, 38.10, -121.70],
  ["miami", "US", 25.40, -80.60, 26.40, -80.00],
  ["washington", "US", 38.70, -77.30, 39.10, -76.80],
  ["boston", "US", 42.20, -71.30, 42.60, -70.90],
  ["toronto", "CA", 43.40, -79.90, 44.00, -79.00],
  ["vancouver", "CA", 49.00, -123.30, 49.40, -122.50],
  ["montreal", "CA", 45.30, -74.00, 45.80, -73.30],
  ["tunis", "TN", 36.60, 10.00, 37.00, 10.40],
  ["tel-aviv", "IL", 31.90, 34.60, 32.30, 35.00],
  ["singapore", "SG", 1.20, 103.60, 1.50, 104.10],
  ["hong-kong", "HK", 22.15, 113.80, 22.60, 114.40],
  ["sydney", "AU", -34.10, 150.70, -33.60, 151.40],
  ["melbourne", "AU", -38.10, 144.70, -37.60, 145.30],
  ["auckland", "NZ", -37.10, 174.50, -36.70, 175.00],
];

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const minPop = args.includes("--min-pop") ? +args[args.indexOf("--min-pop") + 1] : 1_000_000;
if (args.includes("--reset")) writeFileSync(STATE, "{}");
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 1));

// Generate the FULL worldwide metro list from the DB: every city ≥ minPop, biggest
// first, merging metros whose centres are within ~0.5° of an already-accepted one
// (Tokyo/Yokohama → one box). European countries already fully imported by the country
// queue are skipped to avoid duplicate Overpass work.
const EU_DONE_CC = new Set(["DE", "AT", "CH", "NL", "BE", "LU", "FR"]);
const pgc = new pg.Pool({ host:"localhost", port:5432, database:"skycast", user:"skycast", password:"skycast" });
const { rows } = await pgc.query(
  `SELECT name, slug, country_code cc, latitude lat, longitude lon, population pop
     FROM places WHERE population >= $1 AND feature_code LIKE 'PPL%' AND id > 0
    ORDER BY population DESC`, [minPop]);
await pgc.end();
const metros = [...SEED];
const centers = SEED.map(([, , S, W, N, E]) => [(S + N) / 2, (W + E) / 2]);
for (const r of rows) {
  if (EU_DONE_CC.has(r.cc)) continue;
  if (centers.some(([la, lo]) => Math.abs(la - r.lat) < 0.5 && Math.abs(lo - r.lon) < 0.5)) continue;
  const key = `${r.slug}-${r.cc}`.toLowerCase();
  metros.push([key, r.cc, r.lat - 0.30, r.lon - 0.40, r.lat + 0.30, r.lon + 0.40]);
  centers.push([r.lat, r.lon]);
}
console.log(`metro queue: ${metros.length} metros (seed ${SEED.length} + DB ≥${minPop})`);

function run(cc, S, W, N, E) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [join(__dirname, "import-osm-country.mjs"), cc, S, W, N, E, "0.7"], {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, OVERPASS_URL: MIRROR },
    });
    let out = "";
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { out += d; });
    child.on("close", () => resolve(out.includes("DONE")));
  });
}

let n = 0;
for (const [key, cc, S, W, N, E] of metros) {
  if (only && !only.includes(key)) continue;
  if (state[key] === "done") { continue; }
  const done = await run(cc, S.toFixed(2), W.toFixed(2), N.toFixed(2), E.toFixed(2));
  state[key] = done ? "done" : "partial";
  save();
  n++;
  console.log(`[${key}] ${state[key]} (${Object.values(state).filter((v) => v === "done").length}/${metros.length} done)`);
  await new Promise((r) => setTimeout(r, 3000));
}
console.log("METROS QUEUE FINISHED");
