// Append whole-country /weather-news topics to BUNDESLAND_TOPICS from a JSON batch.
//
// The whole-country rankings are added in iteration batches (one continent-sized group at a time).
// Each batch is authored as JSON — slug → {kind, country, countryEn, en:{title,label,metaTitle,
// metaDesc,leadCity,leadEmpty}} — and this script renders it into the TypeScript entries that
// bundesland-news.ts holds, inserting them just before the closing `];` of BUNDESLAND_TOPICS.
//
// It also registers each new ISO-2 country in the three places a whole-country topic needs it:
// the `country` union on BundeslandTopic, WC_CONTINENT (onward-link clustering) and — for European
// countries — EUROPE_HEAT_ROLLUP (so the topic rolls up into the Europe-wide national topic).
//
// The English copy rendered here is the canonical inline `en`; every other language arrives through
// WHOLE_COUNTRY_EXTRA (wc-locales/<lang>.json → scripts/assemble-wc-locales.mjs).
//
// Run from web/:  node scripts/gen-wc-topics.mjs <batch.json> <continent>
//   <continent> is the WC_CONTINENT bucket for the batch: europe | africa | gulf | asia | americas
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const target = join(here, "..", "src", "lib", "seo", "bundesland-news.ts");

const [, , batchPath, continent] = process.argv;
if (!batchPath || !continent) {
  console.error("usage: node scripts/gen-wc-topics.mjs <batch.json> <europe|africa|gulf|asia|americas>");
  process.exit(1);
}

const batch = JSON.parse(readFileSync(batchPath, "utf8"));
const slugs = Object.keys(batch);

/** Template-literal body: escape what would break out of a backtick string. */
const tpl = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
/** Double-quoted string literal (JSON escaping is a strict subset of TS's). */
const str = (s) => JSON.stringify(s);

/** {city}/{value}/{count} → the lead() expression the inline copy uses. */
function leadBody(leadCity) {
  return tpl(leadCity)
    .split("{city}").join("${d.city}")
    .split("{value}").join("${round(d.value!)}")
    .split("{count}").join("${d.count}");
}

const KIND_TITLE = {
  heat: "heat", cold: "cold", storm: "wind", aqi: "air-quality", snow: "fresh-snow", rain: "rain",
  sea: "sea-temperature", pollen: "pollen", uv: "UV", sun: "sunshine", fire: "fire-danger",
  drought: "dry-spell", mugginess: "mugginess", warmNight: "tropical-night", feels: "feels-like",
  windChill: "wind-chill", frost: "frost", fog: "fog", dust: "dust",
};

let entries = "";
for (const slug of slugs) {
  const t = batch[slug];
  const { title, label, metaTitle, metaDesc, leadCity, leadEmpty } = t.en;
  for (const [k, v] of Object.entries({ title, label, metaTitle, metaDesc, leadCity, leadEmpty })) {
    if (typeof v !== "string" || !v.trim()) throw new Error(`${slug}: missing/empty ${k}`);
  }
  for (const tok of ["{city}", "{value}", "{count}"]) {
    if (!leadCity.includes(tok)) throw new Error(`${slug}: leadCity missing ${tok}`);
  }
  if (/\{(city|value|count)\}/.test(leadEmpty)) throw new Error(`${slug}: leadEmpty must not contain tokens`);

  const rule = "═".repeat(Math.max(3, 74 - t.countryEn.length - KIND_TITLE[t.kind].length));
  entries +=
    `  // ══ ${t.countryEn} — whole-country ${KIND_TITLE[t.kind]} ranking (country "${t.country}") ${rule}\n` +
    `  {\n` +
    `    slug: ${str(slug)}, kind: ${str(t.kind)}, country: ${str(t.country)}, wholeCountry: true, regionSlug: ${str(t.regionSlug)}, regionEn: ${str(t.countryEn)}, inSitemap: true,\n` +
    `    copy: {\n` +
    `      en: {\n` +
    `        title: ${str(title)},\n` +
    `        label: ${str(label)},\n` +
    `        metaTitle: ${str(metaTitle)},\n` +
    `        metaDesc: ${str(metaDesc)},\n` +
    `        lead: (d) => d.city\n` +
    `          ? \`${leadBody(leadCity)}\`\n` +
    `          : ${str(leadEmpty)},\n` +
    `      },\n` +
    `    },\n` +
    `  },\n`;
}

let src = readFileSync(target, "utf8");

// 1. Insert the entries before the array's closing bracket.
const close = "\n];\n\n// ── Full-locale merge";
if (!src.includes(close)) throw new Error("could not locate the end of BUNDESLAND_TOPICS");
src = src.replace(close, `\n${entries.trimEnd()}\n];\n\n// ── Full-locale merge`);

// 2. Register new ISO-2 codes on the `country` union (appended as one line per batch). The union is
// located by its shape rather than by a fixed tail line, because every batch adds one.
const newCcs = [...new Set(slugs.map((s) => batch[s].country))].filter((cc) => !new RegExp(`\\| "${cc}"`).test(src));
if (newCcs.length) {
  const union = src.match(/(  country\?:\n(?:    \| "[A-Z]{2}"(?: \| "[A-Z]{2}")*\n)*    \| "[A-Z]{2}"(?: \| "[A-Z]{2}")*);/);
  if (!union) throw new Error("could not locate the country union");
  const line = newCcs.map((cc) => `"${cc}"`).join(" | ");
  src = src.replace(union[0], `${union[1]}\n    | ${line};`);
}

// 3. WC_CONTINENT bucket for the onward-link cluster.
const contAnchor = new RegExp(`^(  [A-Z]{2}: "${continent}",.*)$`, "m");
const contLine = [...new Set(slugs.map((s) => batch[s].country))].map((cc) => `${cc}: "${continent}"`).join(", ");
if (!contAnchor.test(src)) throw new Error(`could not locate a WC_CONTINENT line for "${continent}"`);
src = src.replace(contAnchor, `$1\n  ${contLine},`);

// 4. European countries roll up into the Europe-wide national topic of their metric.
if (continent === "europe") {
  const rollupRe = /const EUROPE_HEAT_ROLLUP = new Set\(\[([^\]]*)\]\);/;
  const m = src.match(rollupRe);
  if (!m) throw new Error("could not locate EUROPE_HEAT_ROLLUP");
  const have = new Set(m[1].match(/"[A-Z]{2}"/g) ?? []);
  const add = [...new Set(slugs.map((s) => `"${batch[s].country}"`))].filter((q) => !have.has(q));
  if (add.length) src = src.replace(rollupRe, `const EUROPE_HEAT_ROLLUP = new Set([${m[1].trimEnd()}, ${add.join(", ")}]);`);
}

writeFileSync(target, src);
console.log(`inserted ${slugs.length} topic(s) (${newCcs.length} new country code(s): ${newCcs.join(", ") || "none"}) → bundesland-news.ts`);
