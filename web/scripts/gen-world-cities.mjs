// AUTO-GENERATES src/lib/world-cities.ts from the GeoNames `cities15000` dump
// (every city with population > 15,000) so a country zoom reveals many named
// cities, not just a handful. We keep a population-thresholded, compact subset
// (tuples not objects, 2-decimal coords) so the /cities chunk stays lean.
//
// DEEP per-country coverage: for the countries in DEEP we additionally pull EVERY
// populated place (down to that country's pop floor, 0 = include zero/unknown-pop
// hamlets too) from its full per-country GeoNames dump (<CC>.txt), so those
// countries surface their small + medium towns and the surrounding villages, not
// just the worldwide pop>=30k cities. Deduped by GeoNames id against the
// worldwide pass, so a city is never listed twice.
//
// Refresh the source data first:
//   Invoke-WebRequest https://download.geonames.org/export/dump/cities15000.zip -OutFile scripts/cities15000.zip
//   Expand-Archive scripts/cities15000.zip scripts -Force
//   # per-country dumps for DEEP (gitignored), e.g. AU/CA/NZ/US:
//   Invoke-WebRequest https://download.geonames.org/export/dump/AU.zip -OutFile scripts/AU.zip
//   Expand-Archive scripts/AU.zip scripts -Force
//   node scripts/gen-world-cities.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SRC = join(__dirname, "cities15000.txt");
const OUT = join(__dirname, "..", "src", "lib", "world-cities.ts");
// Compact CLIENT-SAFE subset (top-N per country) for the /outlook map — see below.
const OUT_OUTLOOK = join(__dirname, "..", "src", "lib", "outlook-cities.ts");
// Compact subset (worldwide pop >= NEARBY_MIN_POP) for the /travel "Nearby" scan.
const OUT_NEARBY = join(__dirname, "..", "src", "lib", "nearby-pool.ts");
// Mirrors NEARBY_MIN_POP in lib/nearby.ts — only real towns feed the proximity scan.
const NEARBY_MIN_POP = 30000;
// Max cities per country shipped to the /outlook map client. The map only ever shows
// a spread of ≤120 per country, so this is generous; keeps the client bundle ~1 MB
// instead of the full multi-MB world-cities dataset.
const OUTLOOK_N = 200;

// Worldwide population floor for inclusion. Lower = denser country views, bigger
// bundle.
const MIN_POP = 30000;

// Per-country DEEP coverage: countryCode -> pop floor. For each listed country we
// read scripts/<CC>.txt (the full GeoNames dump, gitignored) and add every
// settlement with population >= floor (0 = all, incl. unknown/zero-pop hamlets),
// deduped by GeoNames id against the worldwide pass above. Enable countries here
// to grow their large/medium/small-town coverage.
const DEEP = {
  AU: 0,
  CA: 0,
  NZ: 0,
  US: 0,
  NL: 0,
  DK: 0,
  TN: 0,
  DE: 0,
  ES: 0,
  BE: 0,
  IT: 0,
  AT: 0,
  CH: 0,
  GB: 0,
  JP: 0,
  FR: 0,
  KR: 0,
  MX: 0,
  SE: 0,
  FI: 0,
  NO: 0,
  BR: 0,
  CO: 0,
  CL: 0,
  MA: 0,
  EG: 0,
  KE: 0,
  NG: 0,
  LU: 0,
  PT: 0,
  TR: 0,
  QA: 0,
  AE: 0,
  LB: 0,
  IL: 0,
  // North/Central America + Caribbean — full settlement depth (2026-07 expansion).
  GT: 0, BZ: 0, SV: 0, HN: 0, NI: 0, CR: 0, PA: 0, CU: 0, DO: 0, HT: 0, JM: 0, TT: 0,
  BS: 0, BB: 0, PR: 0,
  // South America — full settlement depth (2026-07 expansion).
  AR: 0, BO: 0, EC: 0, GY: 0, PE: 0, PY: 0, SR: 0, UY: 0, VE: 0, GF: 0,
  // Africa / MENA / Southern Europe — full settlement depth (2026-07 expansion).
  ZA: 0, LY: 0, GR: 0, MT: 0,
  // Eastern Europe — full settlement depth (2026-07 expansion).
  RU: 0, UA: 0,
  // North Africa — full settlement depth (2026-07 world expansion).
  DZ: 0, SD: 0, SS: 0,
  // West Africa I — full settlement depth (2026-07 world expansion).
  GH: 0, CI: 0, SN: 0, BJ: 0, TG: 0,
  // West Africa II — full settlement depth (2026-07 world expansion).
  ML: 0, BF: 0, NE: 0, GN: 0, GW: 0, GM: 0, SL: 0, LR: 0, MR: 0, CV: 0,
  // Central Africa I — full settlement depth (2026-07 world expansion).
  CD: 0, CM: 0, TD: 0,
  // Central Africa II — full settlement depth (2026-07 world expansion).
  CF: 0, CG: 0, GA: 0, GQ: 0, ST: 0, AO: 0,
  // East Africa I — full settlement depth (2026-07 world expansion).
  ET: 0, TZ: 0, UG: 0, RW: 0, BI: 0,
  // East Africa II — full settlement depth (2026-07 world expansion).
  SO: 0, DJ: 0, ER: 0, MG: 0, KM: 0, MU: 0,
  // Southeast Africa — full settlement depth (2026-07 world expansion).
  MZ: 0, MW: 0, ZM: 0, ZW: 0,
  // Southern Africa — full settlement depth (2026-07 world expansion).
  NA: 0, BW: 0, LS: 0, SZ: 0,
  // Eastern Europe I — full settlement depth (2026-07 world expansion).
  PL: 0, CZ: 0, SK: 0,
  // Eastern Europe II — full settlement depth (2026-07 world expansion).
  HU: 0, RO: 0, BG: 0, MD: 0,
  // Baltics + Belarus — full settlement depth (2026-07 world expansion).
  LT: 0, LV: 0, EE: 0, BY: 0,
  // Balkans — full settlement depth (2026-07 world expansion).
  RS: 0, HR: 0, SI: 0, BA: 0, MK: 0, AL: 0, ME: 0, XK: 0,
  // Arabian Peninsula — full settlement depth (2026-07 world expansion).
  SA: 0, YE: 0, OM: 0, KW: 0, BH: 0,
  // Levant / Iraq / Cyprus — full settlement depth (2026-07 world expansion).
  IQ: 0, JO: 0, SY: 0, PS: 0, CY: 0,
  // Iran + Caucasus — full settlement depth (2026-07 world expansion).
  IR: 0, GE: 0, AM: 0, AZ: 0,
  // Central Asia + Mongolia — full settlement depth (2026-07 world expansion).
  KZ: 0, UZ: 0, KG: 0, TJ: 0, TM: 0, MN: 0,
  // South Asia (ex IN/PK/AF) — full settlement depth (2026-07 world expansion).
  NP: 0, BD: 0, LK: 0, BT: 0, MV: 0,
  // Pakistan + Afghanistan — full settlement depth (2026-07 world expansion).
  PK: 0, AF: 0,
  // Southeast Asia (ex ID) — full settlement depth (2026-07 world expansion).
  MM: 0, TH: 0, KH: 0, LA: 0, VN: 0, MY: 0, SG: 0, BN: 0, TL: 0, PH: 0,
  // East Asia (ex CN) + rest of Europe — full settlement depth (2026-07 world expansion).
  KP: 0, TW: 0, HK: 0, MO: 0, IE: 0, IS: 0,
  // Remaining missing countries — micro / island / territory states whose largest
  // city is < 30k (so the worldwide pass never included them). Full settlement depth.
  AD: 0, AI: 0, AS: 0, AW: 0, AX: 0, BL: 0, BM: 0, BQ: 0, BV: 0, CC: 0, CK: 0, CX: 0,
  DM: 0, FK: 0, FM: 0, FO: 0, GD: 0, GG: 0, GI: 0, GL: 0, GS: 0, HM: 0, IM: 0, IO: 0,
  JE: 0, KN: 0, KY: 0, LC: 0, LI: 0, MF: 0, MH: 0, MS: 0, NF: 0, NR: 0, NU: 0, PF: 0,
  PM: 0, PN: 0, PW: 0, SC: 0, SH: 0, SJ: 0, SM: 0, SX: 0, TC: 0, TF: 0, TK: 0, TO: 0,
  TV: 0, UM: 0, VA: 0, VC: 0, VG: 0, WF: 0, AQ: 0,
};

// Real settlements only — feature_class "P" with a populated-place code. Drops
// historical/abandoned (PPLH/PPLQ/PPLW) and every non-settlement feature class.
const KEEP_FCODE = new Set([
  "PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLA5", "PPLC", "PPLG", "PPLF", "PPLL", "PPLS", "PPLR",
]);
// Same, plus PPLX = a section of a populated place (city district / Stadtteil /
// arrondissement). Used for countries in DEEP_DISTRICTS so their city districts are
// covered too, not just standalone settlements.
const KEEP_FCODE_X = new Set([...KEEP_FCODE, "PPLX"]);
// Countries whose DEEP pass ALSO includes PPLX city districts (Stadtteile).
const DEEP_DISTRICTS = new Set(["BR", "CO", "CL", "MA", "EG", "KE", "NG", "LU", "PT", "US", "CA"]);

const rows = [];
const seenId = new Set();
const dist = { p15: 0, p30: 0, p50: 0, p100: 0, p500: 0 };

// Worldwide pass: cities15000 (every city with population >= MIN_POP).
for (const line of readFileSync(SRC, "utf8").split("\n")) {
  if (!line) continue;
  const f = line.split("\t");
  const id = f[0];
  const name = f[1];
  const lat = Number(f[4]);
  const lon = Number(f[5]);
  const cc = f[8];
  const pop = Number(f[14]);
  if (!name || !cc || !Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(pop)) continue;
  if (pop >= 15000) dist.p15++;
  if (pop >= 30000) dist.p30++;
  if (pop >= 50000) dist.p50++;
  if (pop >= 100000) dist.p100++;
  if (pop >= 500000) dist.p500++;
  if (pop < MIN_POP) continue;
  if (id) {
    if (seenId.has(id)) continue;
    seenId.add(id);
  }
  rows.push([name, cc, Math.round(lat * 100) / 100, Math.round(lon * 100) / 100, pop]);
}

// DEEP per-country passes: every settlement (>= the country's floor) from the
// full per-country dump, deduped by GeoNames id against the worldwide pass.
const deepStats = {};
for (const [cc, floor] of Object.entries(DEEP)) {
  const p = join(__dirname, `${cc}.txt`);
  if (!existsSync(p)) {
    console.warn(`  (skip ${cc} — no dump present at scripts/${cc}.txt)`);
    continue;
  }
  let added = 0;
  const keep = DEEP_DISTRICTS.has(cc) ? KEEP_FCODE_X : KEEP_FCODE;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    if (!line) continue;
    const f = line.split("\t");
    if (f[6] !== "P" || !keep.has(f[7])) continue;
    const id = f[0];
    if (id && seenId.has(id)) continue;
    const name = f[1];
    const lat = Number(f[4]);
    const lon = Number(f[5]);
    const fcc = f[8];
    const pop = Number(f[14]) || 0;
    if (!name || !fcc || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    if (pop < floor) continue;
    if (id) seenId.add(id);
    rows.push([name, fcc, Math.round(lat * 100) / 100, Math.round(lon * 100) / 100, pop]);
    added++;
  }
  deepStats[cc] = added;
}

// Biggest first so the in-view top-N slice always keeps the most prominent cities.
rows.sort((a, b) => b[4] - a[4]);

const deepNote = Object.keys(deepStats).length
  ? ` + full per-country coverage for ${Object.keys(deepStats).join(", ")}`
  : "";

const body = `// AUTO-GENERATED by scripts/gen-world-cities.mjs — do not edit by hand.
// Source: GeoNames cities15000 (CC BY 4.0), filtered to population >= ${MIN_POP}${deepNote}.
export interface City {
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  pop: number;
  /** admin1 region slug (e.g. "hesse") — only populated for the SEO world-places
   *  dataset, to disambiguate same-name cities via a 3-level URL. */
  region?: string;
}

// NOTE: the place DATA no longer lives in this file. The worldwide set is in Postgres
// (the \`places\` table, ~5M rows); the two in-process consumers read compact generated
// subsets instead of a tens-of-MB array:
//   • lib/outlook-cities.ts — top ${OUTLOOK_N}/country, for the /outlook map (country-geo)
//   • lib/nearby-pool.ts     — worldwide pop >= ${NEARBY_MIN_POP}, for the /travel "Nearby" scan
// So world-cities.ts is now just the shared \`City\` type (a few bytes), and SEO/runtime
// reads go to the DB (lib/db/*). ${rows.length.toLocaleString("en")} places were generated into the subsets below.
`;

writeFileSync(OUT, body, "utf8");
const bytes = Buffer.byteLength(body, "utf8");

// --- Compact /outlook subset: top-OUTLOOK_N cities per country -----------------
// `rows` is already population-desc, so the first OUTLOOK_N rows seen per country ARE
// that country's most-populous. The /outlook map (country-geo.ts) imports THIS file
// instead of the full world-cities dataset, so the browser never ships the whole set.
const perCc = new Map();
const outlookRows = [];
for (const r of rows) {
  const n = perCc.get(r[1]) ?? 0;
  if (n >= OUTLOOK_N) continue;
  perCc.set(r[1], n + 1);
  outlookRows.push(r);
}
const outlookBody = `// AUTO-GENERATED by scripts/gen-world-cities.mjs — do not edit by hand.
// Top ${OUTLOOK_N} cities per country (by population) for the /outlook map — a compact,
// CLIENT-SAFE subset (${outlookRows.length.toLocaleString("en")} rows) so the browser never ships the full
// multi-MB world-cities dataset. The map only ever renders a spread of ≤120 per country.
import type { City } from "./world-cities";

const C: [string, string, number, number, number][] = ${JSON.stringify(outlookRows)};

export const OUTLOOK_CITIES: City[] = C.map(([name, countryCode, lat, lon, pop]) => ({
  name,
  countryCode,
  lat,
  lon,
  pop,
}));
`;
writeFileSync(OUT_OUTLOOK, outlookBody, "utf8");
const outlookBytes = Buffer.byteLength(outlookBody, "utf8");

// --- Compact /travel "Nearby" pool: worldwide pop >= NEARBY_MIN_POP --------------
// lib/nearby.ts scans this for the worldwide proximity ("Nearby" tab). It is the SAME
// pop>=30k set nearby used before (so its stress-test ground truth holds), just read
// from a ~1 MB file instead of the full (now DB-resident) world-cities dataset.
const nearbyRows = rows.filter((r) => r[4] >= NEARBY_MIN_POP);
const nearbyBody = `// AUTO-GENERATED by scripts/gen-world-cities.mjs — do not edit by hand.
// Worldwide settlements with population >= ${NEARBY_MIN_POP} (${nearbyRows.length.toLocaleString("en")} rows) — the "Nearby"
// travel pool (lib/nearby.ts). Packed TSV string (one AST node → fast compile).
import type { City } from "./world-cities";

const PACKED = ${JSON.stringify(nearbyRows.map((r) => r.join("\t")).join("\n"))};

export const NEARBY_POOL: City[] = PACKED.split("\\n").map((line) => {
  const t = line.split("\\t");
  return { name: t[0], countryCode: t[1], lat: +t[2], lon: +t[3], pop: +t[4] };
});
`;
writeFileSync(OUT_NEARBY, nearbyBody, "utf8");
const nearbyBytes = Buffer.byteLength(nearbyBody, "utf8");

console.log("distribution:", dist);
if (Object.keys(deepStats).length) console.log("deep per-country adds:", deepStats);
console.log(`processed ${rows.length} places (pop>=${MIN_POP}${deepNote})`);
console.log(`wrote world-cities.ts (City type only) — ${(bytes / 1024).toFixed(1)} KB`);
console.log(`wrote ${outlookRows.length} outlook cities (top ${OUTLOOK_N}/country) — ${(outlookBytes / 1024 / 1024).toFixed(2)} MB`);
console.log(`wrote ${nearbyRows.length} nearby-pool cities (pop>=${NEARBY_MIN_POP}) — ${(nearbyBytes / 1024 / 1024).toFixed(2)} MB`);
