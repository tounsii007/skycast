// AUTO-GENERATES src/lib/seo/world-places.ts + src/lib/seo/world-place-aliases.ts
// from the GeoNames `cities500` dump (every town/village, pop >= 500 or admin
// seat, ~234k) plus `admin1CodesASCII` (region names).
//
// world-places.ts : the place set, now WITH a region slug per place (admin1) so
//                   same-name cities can be disambiguated by a 3-level URL
//                   (/weather/germany/hesse/friedberg vs .../bavaria/friedberg).
// world-place-aliases.ts : Latin-script exonyms / alternate names (Nizza→Nice,
//                   Cologne→Köln, …) for cities >= ALIAS_MIN_POP, so a city is
//                   reachable by its name in any language. Country-scoped; never
//                   shadows a real city; most-populous wins a clash.
//
// Both are packed into ONE TSV string literal each (one cheap string node for
// tsc) and expanded once at module load. SERVER-ONLY.
//
// Refresh the source data first:
//   curl -s -o scripts/cities500.zip https://download.geonames.org/export/dump/cities500.zip
//   cd scripts && unzip -o cities500.zip && cd ..
//   curl -s -o scripts/admin1.txt https://download.geonames.org/export/dump/admin1CodesASCII.txt
//   node --max-old-space-size=8192 scripts/gen-world-places.mjs
// NOTE: the default ~4 GB Node heap OOMs above ~2.7M rows (the rows array + packed
// TSV + gzip buffer peak together) — always run with the bigger heap.
import { readFileSync, writeFileSync, existsSync, createReadStream } from "node:fs";
import { gzipSync } from "node:zlib";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SRC = join(__dirname, "cities500.txt");
const ADMIN1 = join(__dirname, "admin1.txt");
const OUT = join(__dirname, "..", "src", "lib", "seo", "world-places.ts");
const OUT_ALIAS = join(__dirname, "..", "src", "lib", "seo", "world-place-aliases.ts");
const OUT_REGIONS = join(__dirname, "..", "src", "lib", "seo", "world-regions.ts");

const ALIAS_MIN_POP = 50000; // only well-known cities carry exonyms
const ALIAS_CAP = 60; // max alternate slugs per city (big cities list 100+ variants)

// Must match lib/seo/locations.ts slugify EXACTLY.
// Atomic Latin letters (no NFKD decomposition) transliterated the way each language romanises
// them — without this ß/ø/ł/đ/þ/æ fall through to the dash rule and are DELETED from the slug
// ("Gießen" -> "gie-en"). MUST stay identical to web/src/lib/slug.ts (slug-parity.test.ts pins it).
const TRANSLITERATE = [
  [/ß/g, "ss"],
  [/æ/g, "ae"], [/Æ/g, "AE"],
  [/œ/g, "oe"], [/Œ/g, "OE"],
  [/þ/g, "th"], [/Þ/g, "TH"],
  [/ø/g, "o"], [/Ø/g, "O"],
  [/ł/g, "l"], [/Ł/g, "L"],
  [/đ/g, "d"], [/Đ/g, "D"],
  [/ð/g, "d"], [/Ð/g, "D"],
  [/ħ/g, "h"], [/Ħ/g, "H"],
  [/ŧ/g, "t"], [/Ŧ/g, "T"],
  [/ı/g, "i"], [/İ/g, "I"],
  [/ŀ/g, "l"], [/Ŀ/g, "L"],
  [/ĸ/g, "k"],
];

function slugify(s) {
  let out = s;
  for (const [re, to] of TRANSLITERATE) out = out.replace(re, to);
  return out
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const enRegion = new Intl.DisplayNames(["en"], { type: "region" });
const ccSlugCache = new Map();
function countrySlug(cc) {
  let s = ccSlugCache.get(cc);
  if (s === undefined) {
    let name = cc;
    try {
      name = enRegion.of(cc.toUpperCase()) ?? cc;
    } catch {
      name = cc;
    }
    s = slugify(name);
    ccSlugCache.set(cc, s);
  }
  return s;
}

// admin1 code ("DE.05") -> region slug ("hesse"); + `${countrySlug}/${slug}` ->
// display name ("Hesse") for the region-hub pages.
const regionSlug = new Map();
const regionNames = {};
for (const line of readFileSync(ADMIN1, "utf8").split("\n")) {
  if (!line) continue;
  const f = line.split("\t");
  if (!f[0] || !f[1]) continue;
  const slug = slugify(f[1]);
  regionSlug.set(f[0], slug);
  const key = `${countrySlug(f[0].split(".")[0])}/${slug}`;
  if (!(key in regionNames)) regionNames[key] = f[1];
}

// Priority countries get DEEPER coverage — every settlement (incl. sub-500
// villages) from their full GeoNames dump, not just the worldwide pop>=500 tier.
//   Refresh: curl -s -o scripts/DE.zip https://download.geonames.org/export/dump/DE.zip (etc.) && unzip
const PRIORITY = [
  "DE", "US", "GB", "CA", "FR", "NL", "AT", "CH", "AU", "SE",
  // North/Central America + Caribbean — full settlement depth (2026-07 expansion).
  "MX", "GT", "BZ", "SV", "HN", "NI", "CR", "PA", "CU", "DO", "HT", "JM", "TT", "BS", "BB", "PR",
  // South America — full settlement depth (2026-07 expansion).
  "AR", "BO", "BR", "CL", "CO", "EC", "GY", "PE", "PY", "SR", "UY", "VE", "GF",
  // Africa / MENA / Southern Europe — full settlement depth (2026-07 expansion).
  "ZA", "MA", "TN", "LY", "LB", "LU", "PT", "TR", "ES", "GR", "MT",
  // Eastern Europe — full settlement depth (2026-07 expansion).
  "RU", "UA",
  // North Africa — full settlement depth (2026-07 world expansion).
  "DZ", "EG", "SD", "SS",
  // West Africa I — full settlement depth (2026-07 world expansion).
  "NG", "GH", "CI", "SN", "BJ", "TG",
  // West Africa II — full settlement depth (2026-07 world expansion).
  "ML", "BF", "NE", "GN", "GW", "GM", "SL", "LR", "MR", "CV",
  // Central Africa I — full settlement depth (2026-07 world expansion).
  "CD", "CM", "TD",
  // Central Africa II — full settlement depth (2026-07 world expansion).
  "CF", "CG", "GA", "GQ", "ST", "AO",
  // East Africa I — full settlement depth (2026-07 world expansion).
  "ET", "KE", "TZ", "UG", "RW", "BI",
  // East Africa II — full settlement depth (2026-07 world expansion).
  "SO", "DJ", "ER", "MG", "KM", "MU",
  // Southeast Africa — full settlement depth (2026-07 world expansion).
  "MZ", "MW", "ZM", "ZW",
  // Southern Africa — full settlement depth (2026-07 world expansion).
  "NA", "BW", "LS", "SZ",
  // Eastern Europe I — full settlement depth (2026-07 world expansion).
  "PL", "CZ", "SK",
  // Eastern Europe II — full settlement depth (2026-07 world expansion).
  "HU", "RO", "BG", "MD",
  // Baltics + Belarus — full settlement depth (2026-07 world expansion).
  "LT", "LV", "EE", "BY",
  // Balkans — full settlement depth (2026-07 world expansion).
  "RS", "HR", "SI", "BA", "MK", "AL", "ME", "XK",
  // Arabian Peninsula — full settlement depth (2026-07 world expansion).
  "SA", "YE", "OM", "KW", "BH",
  // Levant / Iraq / Cyprus — full settlement depth (2026-07 world expansion).
  "IQ", "JO", "SY", "PS", "CY",
  // Iran + Caucasus — full settlement depth (2026-07 world expansion).
  "IR", "GE", "AM", "AZ",
  // Central Asia + Mongolia — full settlement depth (2026-07 world expansion).
  "KZ", "UZ", "KG", "TJ", "TM", "MN",
  // South Asia (ex IN/PK/AF) — full settlement depth (2026-07 world expansion).
  "NP", "BD", "LK", "BT", "MV",
  // Pakistan + Afghanistan — full settlement depth (2026-07 world expansion).
  "PK", "AF",
  // Southeast Asia (ex ID) — full settlement depth (2026-07 world expansion).
  "MM", "TH", "KH", "LA", "VN", "MY", "SG", "BN", "TL", "PH",
  // East Asia (ex CN) + rest of Europe — full settlement depth (2026-07 world expansion).
  "KP", "TW", "HK", "MO", "IE", "IS", "FO", "NO", "DK", "FI",
  // Italy — full settlement depth (2026-07 world expansion, gate-tested).
  "IT",
  // NOT here: IN, CN and ID. Their pop>=1 settlements are fully covered by the
  // worldwide pass below; adding their pop=0 tails blows RAM during `next build`
  // on a 16 GB machine (gate-tested 2026-07-03: OOM at 4.03M rows with 7 workers,
  // and repeatably at 3.49M even with 3 workers + 6 GB worker heap; last reliably
  // green gate: 3.26M). Their full tail lands with the SEO->Postgres migration
  // (ADR-0003), which serves 7.5M places today.
];
// Second tier — broad global coverage (Scandinavia, South America, Africa, Asia,
// Russia, Greenland, Oceania, the rest of Europe). Capped per country (top-N by
// population) so the bundled dataset stays deployable; cities500 already covers
// their pop>=500 towns, so the cap mainly trims a mega-country's tiny-hamlet tail.
const PRIORITY2 = [
  "GL", "NZ",
  "JP", "KR",
  "ID",
];
const CAP2 = 18000; // max settlements per second-tier country
// Real settlements (drop historical/abandoned PPLH/PPLQ/PPLW). PPLX (sections of a
// city = districts/Stadtteile) are EXCLUDED from the priority-country deep passes
// (they'd add mostly pop=0 noise there) — EXCEPT for PRIORITY_DISTRICTS countries,
// whose full district tail (incl. pop=0) is wanted. Populated PPLX everywhere else
// come in via the worldwide pop>=1 pass below (Eimsbüttel, Altona, …).
const KEEP_FCODE = new Set(["PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLA5", "PPLC", "PPLG", "PPLF", "PPLL", "PPLS", "PPLR"]);
// The worldwide pass additionally keeps PPLX (populated city districts).
const KEEP_FCODE_WW = new Set([...KEEP_FCODE, "PPLX"]);
// Priority countries whose deep pass ALSO keeps PPLX incl. pop=0 (city districts /
// boroughs / neighbourhoods without a GeoNames population figure). These countries
// are in FULL_INDEX_COUNTRIES, so their pop=0 district tail is indexable and NOT
// bloat — it completes their "Stadtkreise/Stadtteile" coverage.
const PRIORITY_DISTRICTS = new Set(["US", "CA"]);

const rows = [];
const canonical = new Set(); // `${countrySlug}/${citySlug}`
const seenIds = new Set(); // GeoNames ids, to dedupe cities500 vs the country dumps

function addRow(f) {
  const name = f[1];
  const lat = Number(f[4]);
  const lon = Number(f[5]);
  const cc = f[8];
  const pop = Number(f[14]);
  if (!name || !cc || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
  if (f[0]) {
    if (seenIds.has(f[0])) return;
    seenIds.add(f[0]);
  }
  const reg = regionSlug.get(`${cc}.${f[10]}`) ?? "";
  rows.push({ name, cc, lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100, pop: Number.isFinite(pop) ? pop : 0, reg, alt: f[3] || "" });
  canonical.add(`${countrySlug(cc)}/${slugify(name)}`);
}

// Pass 1: worldwide cities500 (pop >= 500 or an admin seat).
for (const line of readFileSync(SRC, "utf8").split("\n")) {
  if (line) addRow(line.split("\t"));
}

// Pass 1b: deeper coverage — ALL settlements for the priority countries, deduped
// against cities500 by GeoNames id.
let deeper = 0;
for (const cc of PRIORITY) {
  let txt;
  try {
    txt = readFileSync(join(__dirname, `${cc}.txt`), "utf8");
  } catch {
    console.warn(`  (skip ${cc} — no dump present)`);
    continue;
  }
  const before = rows.length;
  const keep = PRIORITY_DISTRICTS.has(cc) ? KEEP_FCODE_WW : KEEP_FCODE;
  for (const line of txt.split("\n")) {
    if (!line) continue;
    const f = line.split("\t");
    if (f[6] === "P" && keep.has(f[7])) addRow(f);
  }
  deeper += rows.length - before;
}
console.log(`base cities500 + ${deeper} deeper village rows from ${PRIORITY.length} countries`);

// Pass 1c: second-tier countries — top-CAP2 settlements by population each.
let deeper2 = 0;
for (const cc of PRIORITY2) {
  let txt;
  try {
    txt = readFileSync(join(__dirname, `${cc}.txt`), "utf8");
  } catch {
    console.warn(`  (skip ${cc} — no dump present)`);
    continue;
  }
  const settlements = [];
  for (const line of txt.split("\n")) {
    if (!line) continue;
    const f = line.split("\t");
    if (f[6] === "P" && KEEP_FCODE.has(f[7])) settlements.push(f);
  }
  settlements.sort((a, b) => (Number(b[14]) || 0) - (Number(a[14]) || 0)); // pop desc
  const before = rows.length;
  for (let i = 0; i < Math.min(settlements.length, CAP2); i++) addRow(settlements[i]);
  deeper2 += rows.length - before;
}
console.log(`+ ${deeper2} second-tier rows from ${PRIORITY2.length} countries (cap ${CAP2})`);

// Pass 1d: WORLDWIDE populated coverage — every class-P place with pop >= 1 from the
// full GeoNames `allCountries` dump (deduped by id against everything above), so EVERY
// country gets its pop 1–499 settlements AND its populated city districts (PPLX), not
// just cities500's pop >= 500 tier. pop=0 is skipped (it would be noindex anyway → pure
// bloat). The file is ~1.8 GB — far over Node's max string length — so it MUST be
// streamed line-by-line, not readFileSync'd.
//   Refresh: curl -s -o scripts/allCountries.zip https://download.geonames.org/export/dump/allCountries.zip && (cd scripts && unzip -o allCountries.zip)
const ALL = join(__dirname, "allCountries.txt");
let worldwide = 0;
if (existsSync(ALL)) {
  const before = rows.length;
  const rl = createInterface({ input: createReadStream(ALL, "utf8"), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line) continue;
    const f = line.split("\t");
    if (f[6] !== "P" || !KEEP_FCODE_WW.has(f[7])) continue;
    if ((Number(f[14]) || 0) < 1) continue; // pop>=1 only — pop=0 is noindex, skip the bloat
    addRow(f);
  }
  worldwide = rows.length - before;
  console.log(`+ ${worldwide} worldwide pop>=1 rows (incl. populated PPLX districts) from allCountries`);
} else {
  console.warn("  (skip allCountries — not present; run with the full GeoNames dump for worldwide coverage)");
}

// Biggest first → most-populous wins a name/alias collision + leads the SSG slice.
rows.sort((a, b) => b.pop - a.pop);

// Pass 2: exonym aliases for the prominent cities.
// alias key `${countrySlug}/${aliasSlug}` -> { citySlug, pop }
const aliasMap = new Map();
for (const row of rows) {
  if (row.pop < ALIAS_MIN_POP || !row.alt) continue;
  const cs = countrySlug(row.cc);
  const citySlug = slugify(row.name);
  let added = 0;
  for (const raw of row.alt.split(",")) {
    if (added >= ALIAS_CAP) break;
    const aSlug = slugify(raw);
    if (!aSlug || aSlug.length < 2 || aSlug === citySlug) continue;
    if (!/^[a-z][a-z0-9-]*$/.test(aSlug)) continue; // Latin-script only
    const key = `${cs}/${aSlug}`;
    // Note: an alias MAY share a slug with a (usually tiny) real place — the
    // resolver picks the most-populous of {literal match, exonym target} at
    // runtime, so a famous city's local name (munchen → Munich) still wins.
    const prev = aliasMap.get(key);
    if (prev && prev.pop >= row.pop) continue; // most-populous wins
    aliasMap.set(key, { citySlug, pop: row.pop, cs, aSlug });
    if (!prev) added++;
  }
}

const packed = rows.map((r) => [r.name, r.cc, r.lat, r.lon, r.pop, r.reg].join("\t")).join("\n");
const aliasPacked = [...aliasMap.values()].map((a) => [a.aSlug, a.cs, a.citySlug].join("\t")).join("\n");

// The packed TSV is stored gzip-compressed + base64-wrapped, SPLIT over two data
// files so each stays well below GitHub's 50 MB per-file warning even at world
// scale (the halves are concatenated before decode, so the split point is free).
// Still one cheap string node per file for tsc; inflated once at module load
// (server-only, node:zlib, a few hundred ms).
const packedGzB64 = gzipSync(Buffer.from(packed, "utf8"), { level: 9 }).toString("base64");
const b64Half = Math.ceil(packedGzB64.length / 2);
const dataHeader = (n) => `// AUTO-GENERATED by scripts/gen-world-places.mjs — do not edit by hand.
// Half ${n}/2 of the gzip+base64 world-places payload — see world-places.ts. SERVER-ONLY.
`;
writeFileSync(join(dirname(OUT), "world-places-data-1.ts"), `${dataHeader(1)}export const WORLD_PLACES_GZ_1 = "${packedGzB64.slice(0, b64Half)}";
`, "utf8");
writeFileSync(join(dirname(OUT), "world-places-data-2.ts"), `${dataHeader(2)}export const WORLD_PLACES_GZ_2 = "${packedGzB64.slice(b64Half)}";
`, "utf8");

const body = `// AUTO-GENERATED by scripts/gen-world-places.mjs — do not edit by hand.
// Source: GeoNames cities500 + admin1CodesASCII (CC BY 4.0) — every town/village
// with pop >= 500 or an admin seat, ${rows.length.toLocaleString("en")} places, each with a region (admin1) slug.
//
// SERVER-ONLY: the large SEO place dataset. NEVER import from a "use client" or
// shared module — only lib/seo/locations.ts (server) reads it. The TSV is packed as
// gzip+base64 split over two data files (each one cheap string node for tsc, far
// below GitHub's per-file size warning) and inflated once at module load.
import { gunzipSync } from "node:zlib";
import type { City } from "@/lib/world-cities";
import { WORLD_PLACES_GZ_1 } from "./world-places-data-1";
import { WORLD_PLACES_GZ_2 } from "./world-places-data-2";

const PACKED = gunzipSync(Buffer.from(WORLD_PLACES_GZ_1 + WORLD_PLACES_GZ_2, "base64")).toString("utf8");

export const WORLD_PLACES: City[] = PACKED.split("\\n").map((line) => {
  const t = line.split("\\t");
  return { name: t[0], countryCode: t[1], lat: +t[2], lon: +t[3], pop: +t[4], region: t[5] || undefined };
});
`;

const aliasBody = `// AUTO-GENERATED by scripts/gen-world-places.mjs — do not edit by hand.
// Exonyms / alternate-language names (Nizza→Nice, Cologne→Köln, Niza→Nice, …) for
// cities with pop >= ${ALIAS_MIN_POP}, so a city resolves by its name in any language.
// Each row: aliasSlug, countrySlug, canonicalCitySlug. Country-scoped; never shadows
// a real city. SERVER-ONLY (read only by lib/seo/locations.ts).
const PACKED = ${JSON.stringify(aliasPacked)};

/** [aliasSlug, countrySlug, canonicalCitySlug] */
export const PLACE_ALIASES: Array<[string, string, string]> = PACKED.split("\\n").map((line) => {
  const t = line.split("\\t");
  return [t[0], t[1], t[2]];
});
`;

const regionsBody = `// AUTO-GENERATED by scripts/gen-world-places.mjs — do not edit by hand.
// admin1 region display names for the region-hub pages, keyed by
// \`\${countrySlug}/\${regionSlug}\` (e.g. "germany/hesse" → "Hesse"). SERVER-ONLY.
export const REGION_NAMES: Record<string, string> = ${JSON.stringify(regionNames)};
`;

writeFileSync(OUT, body, "utf8");
writeFileSync(OUT_ALIAS, aliasBody, "utf8");
writeFileSync(OUT_REGIONS, regionsBody, "utf8");
console.log(`wrote ${rows.length} places (${(Buffer.byteLength(body) / 1048576).toFixed(2)} MB) + ${aliasMap.size} aliases + ${Object.keys(regionNames).length} regions`);
