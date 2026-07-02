// Worldwide METRO district import: OSM place nodes/areas for the world's most-searched
// metropolitan areas (small bbox each — fast), so districts like Williamsburg (NYC),
// Shibuya (Tokyo) or Copacabana (Rio) are searchable. Uses a separate Overpass mirror
// by default so it can run alongside the Europe country queue. Resumable via
// .metros-state.json.
//   node scripts/import-osm-metros.mjs [--only NAME,NAME] [--reset]
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STATE = join(__dirname, ".metros-state.json");
const MIRROR = process.env.OVERPASS_URL || "https://overpass.kumi.systems/api/interpreter";

// [key, cc, S, W, N, E] — ±~0.4–0.7° around each metro.
const METROS = [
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
  ["mexico-city", "MX", 19.20, -99.40, 19.60, -98.90],
  ["sao-paulo", "BR", -23.80, -46.90, -23.30, -46.30],
  ["rio-de-janeiro", "BR", -23.10, -43.80, -22.70, -43.10],
  ["buenos-aires", "AR", -34.90, -58.80, -34.40, -58.20],
  ["bogota", "CO", 4.40, -74.30, 4.90, -73.90],
  ["lima", "PE", -12.30, -77.20, -11.80, -76.80],
  ["santiago", "CL", -33.70, -70.90, -33.20, -70.40],
  ["istanbul", "TR", 40.80, 28.50, 41.30, 29.40],
  ["moscow", "RU", 55.50, 37.20, 56.00, 38.00],
  ["cairo", "EG", 29.80, 31.00, 30.30, 31.60],
  ["tunis", "TN", 36.60, 10.00, 37.00, 10.40],
  ["casablanca", "MA", 33.40, -7.80, 33.80, -7.40],
  ["algiers", "DZ", 36.60, 2.90, 36.90, 3.30],
  ["lagos", "NG", 6.30, 3.10, 6.80, 3.70],
  ["nairobi", "KE", -1.50, 36.60, -1.10, 37.10],
  ["johannesburg", "ZA", -26.40, 27.70, -25.90, 28.30],
  ["cape-town", "ZA", -34.20, 18.30, -33.70, 18.80],
  ["dubai", "AE", 24.90, 54.90, 25.40, 55.60],
  ["riyadh", "SA", 24.40, 46.40, 25.00, 47.00],
  ["tel-aviv", "IL", 31.90, 34.60, 32.30, 35.00],
  ["mumbai", "IN", 18.85, 72.70, 19.30, 73.10],
  ["delhi", "IN", 28.40, 76.90, 28.90, 77.50],
  ["bangalore", "IN", 12.80, 77.40, 13.20, 77.80],
  ["bangkok", "TH", 13.50, 100.30, 14.00, 100.80],
  ["singapore", "SG", 1.20, 103.60, 1.50, 104.10],
  ["kuala-lumpur", "MY", 3.00, 101.50, 3.30, 101.90],
  ["jakarta", "ID", -6.40, 106.60, -6.00, 107.10],
  ["manila", "PH", 14.40, 120.90, 14.80, 121.20],
  ["hong-kong", "HK", 22.15, 113.80, 22.60, 114.40],
  ["shanghai", "CN", 30.90, 121.10, 31.50, 121.90],
  ["beijing", "CN", 39.70, 116.10, 40.20, 116.70],
  ["seoul", "KR", 37.40, 126.70, 37.70, 127.20],
  ["tokyo", "JP", 35.40, 139.30, 35.90, 140.10],
  ["osaka", "JP", 34.50, 135.30, 34.90, 135.70],
  ["sydney", "AU", -34.10, 150.70, -33.60, 151.40],
  ["melbourne", "AU", -38.10, 144.70, -37.60, 145.30],
  ["auckland", "NZ", -37.10, 174.50, -36.70, 175.00],
];

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
if (args.includes("--reset")) writeFileSync(STATE, "{}");
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 1));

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

for (const [key, cc, S, W, N, E] of METROS) {
  if (only && !only.includes(key)) continue;
  if (state[key] === "done") { console.log(`[${key}] skipped (done)`); continue; }
  const done = await run(cc, S, W, N, E);
  state[key] = done ? "done" : "partial";
  save();
  console.log(`[${key}] ${state[key]}`);
  await new Promise((r) => setTimeout(r, 3000));
}
console.log("METROS QUEUE FINISHED:", JSON.stringify(state));
