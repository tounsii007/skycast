// Europe-wide district/village import: runs import-osm-country.mjs for every European
// country sequentially (Overpass-friendly), tracking progress in .europe-state.json so
// it is fully resumable — re-running skips countries already DONE.
//   node scripts/import-osm-europe.mjs [--only CC,CC] [--reset]
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const STATE = join(__dirname, ".europe-state.json");

// [cc, S, W, N, E, tile] — generous mainland bboxes; islands of ES/PT included via
// extra entries. DE/AT are already fully imported (kept here for completeness, skipped
// via state below).
const COUNTRIES = [
  ["CH", 45.80, 5.90, 47.90, 10.60, 0.8],
  ["NL", 50.70, 3.30, 53.60, 7.30, 0.8],
  ["BE", 49.40, 2.50, 51.60, 6.50, 0.8],
  ["LU", 49.40, 5.70, 50.20, 6.60, 0.8],
  ["FR", 41.30, -5.20, 51.10, 9.60, 1.0],
  ["IT", 36.60, 6.60, 47.10, 18.60, 1.0],
  ["ES", 36.00, -9.40, 43.80, 3.40, 1.0],
  ["ES2", 27.50, -18.30, 29.50, -13.30, 1.0], // Canary Islands (cc fixed later by fix-osm-country)
  ["PT", 36.90, -9.60, 42.20, -6.20, 0.8],
  ["GB", 49.90, -8.70, 60.90, 1.80, 1.0],
  ["IE", 51.40, -10.60, 55.40, -5.90, 0.8],
  ["DK", 54.50, 8.00, 57.80, 15.30, 0.8],
  ["PL", 49.00, 14.10, 54.90, 24.20, 1.0],
  ["CZ", 48.50, 12.00, 51.10, 18.90, 0.8],
  ["SK", 47.70, 16.80, 49.70, 22.60, 0.8],
  ["HU", 45.70, 16.10, 48.60, 22.90, 0.8],
  ["SI", 45.40, 13.30, 46.90, 16.60, 0.8],
  ["HR", 42.30, 13.40, 46.60, 19.50, 0.8],
  ["BA", 42.50, 15.70, 45.30, 19.70, 0.8],
  ["RS", 42.20, 18.80, 46.20, 23.10, 0.8],
  ["ME", 41.80, 18.40, 43.60, 20.40, 0.8],
  ["MK", 40.80, 20.40, 42.40, 23.10, 0.8],
  ["AL", 39.60, 19.20, 42.70, 21.10, 0.8],
  ["GR", 34.70, 19.30, 41.80, 28.30, 1.0],
  ["BG", 41.20, 22.30, 44.30, 28.70, 0.8],
  ["RO", 43.60, 20.20, 48.30, 29.80, 1.0],
  ["MD", 45.40, 26.60, 48.50, 30.20, 0.8],
  ["LT", 53.90, 20.90, 56.50, 26.90, 0.8],
  ["LV", 55.60, 20.90, 58.10, 28.30, 0.8],
  ["EE", 57.50, 21.70, 59.70, 28.20, 0.8],
  ["SE", 55.30, 10.90, 69.10, 24.20, 1.2],
  ["NO", 57.90, 4.50, 71.20, 31.10, 1.2],
  ["FI", 59.70, 20.50, 70.10, 31.60, 1.2],
  ["IS", 63.20, -24.60, 66.60, -13.40, 1.0],
  ["MT", 35.80, 14.10, 36.10, 14.60, 0.5],
  ["CY", 34.50, 32.20, 35.80, 34.60, 0.8],
  ["UA", 44.30, 22.10, 52.40, 40.30, 1.2],
  ["BY", 51.20, 23.10, 56.20, 32.80, 1.0],
];

const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
if (args.includes("--reset")) writeFileSync(STATE, "{}");
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {};
const save = () => writeFileSync(STATE, JSON.stringify(state, null, 1));

function run(cc, S, W, N, E, tile) {
  return new Promise((resolve) => {
    // ES2 etc. → real cc is the leading letters; fix-osm-country corrects borders later.
    const realCc = cc.replace(/[0-9]+$/, "");
    const child = spawn(process.execPath, [join(__dirname, "import-osm-country.mjs"), realCc, S, W, N, E, tile], { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => { out += d; process.stdout.write(`[${cc}] ${d}`); });
    child.stderr.on("data", (d) => process.stdout.write(`[${cc}!] ${d}`));
    child.on("close", (code) => resolve({ code, done: out.includes("DONE") }));
  });
}

for (const [cc, S, W, N, E, tile] of COUNTRIES) {
  if (only && !only.includes(cc)) continue;
  if (state[cc] === "done") { console.log(`[${cc}] skipped (done)`); continue; }
  console.log(`\n=== ${cc} (${S},${W} → ${N},${E}) ===`);
  const { done } = await run(cc, S, W, N, E, tile);
  state[cc] = done ? "done" : "partial";
  save();
  await new Promise((r) => setTimeout(r, 5000)); // breathe between countries
}
console.log("\nEUROPE QUEUE FINISHED:", JSON.stringify(state));
