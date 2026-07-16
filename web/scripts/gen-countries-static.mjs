// Regenerates src/lib/seo/countries-static.ts — the bundled fallback country list used when the
// Java places API is unreachable (notably at "docker build" time, so the /countries grid never
// bakes empty). The country set is fixed, so this only needs re-running if a country's canonical
// slug/name or its most-populous-place coordinate changes.
//
// Usage (backend must be reachable):
//   WEATHERVIO_API=http://localhost:8081/api/v1 node scripts/gen-countries-static.mjs
//   # or point at the in-cluster api, e.g. via `docker exec … wget …` then pipe the JSON in:
//   #   node scripts/gen-countries-static.mjs < countries.json
import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "seo", "countries-static.ts");

async function load() {
  // Prefer piped JSON (stdin) so this works in a network-restricted build/CI too.
  let piped = "";
  try { piped = readFileSync(0, "utf8").trim(); } catch { /* no stdin */ }
  if (piped) return JSON.parse(piped);
  const base = (process.env.WEATHERVIO_API ?? "http://localhost:8081/api/v1").replace(/\/+$/, "");
  const res = await fetch(`${base}/places/countries`);
  if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
  return res.json();
}

const data = await load();
if (!Array.isArray(data) || data.length < 200) throw new Error(`unexpected country payload (${data?.length})`);
data.sort((a, b) => (a.name || "").localeCompare(b.name || "", "en", { sensitivity: "base" }));
const rows = data
  .map((c) => `  { slug: ${JSON.stringify(c.slug)}, name: ${JSON.stringify(c.name)}, cc: ${JSON.stringify(c.cc)}, lat: ${c.lat}, lon: ${c.lon} },`)
  .join("\n");
const kb = Math.round((data.length * 90) / 1024);
writeFileSync(
  OUT,
  `// GENERATED — do not edit by hand. The canonical worldwide country list (fixed set of ${data.length}),
// snapshotted from the Java places API (GET /api/v1/places/countries). coords = each country's
// most-populous place. Regenerate with: scripts/gen-countries-static.mjs (see there).
//
// WHY a static copy in the frontend: the country list is a FIXED set, but the /countries page is
// built at "docker build" time when the Java backend is UNREACHABLE — so the live fetch returned
// empty and the page baked an empty grid (served stale for the ISR window). This bundled list is
// the build-time + any-runtime-blip fallback, so the grid is never empty. It is ~${kb} KB, not the
// retired multi-million place set, so it does not reintroduce the build-OOM.
export interface CountryDetail { slug: string; name: string; cc: string; lat: number; lon: number }

export const COUNTRIES_STATIC: readonly CountryDetail[] = [
${rows}
];
`,
);
console.log(`wrote ${OUT} with ${data.length} countries`);
