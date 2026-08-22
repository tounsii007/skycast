// Assemble the whole-country /weather-news heat-ranking translations into a single TypeScript module.
//
// Reads every per-language file under src/lib/seo/wc-locales/<lang>.json (each: slug → {title, label,
// metaTitle, metaDesc, leadCity, leadEmpty}) and writes src/lib/seo/bundesland-news-extra-locales.ts
// with WHOLE_COUNTRY_EXTRA shaped slug → lang → template. `_source-en.json` is the English reference
// and is skipped (en is authored inline in bundesland-news.ts).
//
// Run from web/:  node scripts/assemble-wc-locales.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { normalizeTypography } from "./lib/wc-typography.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const localesDir = join(here, "..", "src", "lib", "seo", "wc-locales");
const outFile = join(here, "..", "src", "lib", "seo", "bundesland-news-extra-locales.ts");

const FIELDS = ["title", "label", "metaTitle", "metaDesc", "leadCity", "leadEmpty"];

// English source = the canonical slug set + reference (not merged; en is inline).
const source = JSON.parse(readFileSync(join(localesDir, "_source-en.json"), "utf8"));
const slugs = Object.keys(source);

// Underscore-prefixed files (_source-en.json, _delta-*.json) are references/scratch, not languages.
const langFiles = readdirSync(localesDir).filter((f) => f.endsWith(".json") && !f.startsWith("_"));

// Build slug → lang → template, validating shape + token parity against the source.
const bySlug = {};
for (const slug of slugs) bySlug[slug] = {};
let warnings = 0;

for (const file of langFiles.sort()) {
  const lang = file.replace(/\.json$/, "");
  const data = JSON.parse(readFileSync(join(localesDir, file), "utf8"));
  let missing = 0;
  for (const slug of slugs) {
    const e = data[slug];
    // A language that hasn't been rolled out to every topic yet is EXPECTED during the staged
    // localization campaign — summarise the gap per language instead of warning per topic.
    if (!e) { missing++; continue; }
    for (const f of FIELDS) {
      if (typeof e[f] !== "string" || !e[f].trim()) { console.warn(`WARN ${lang}/${slug}: empty field ${f}`); warnings++; }
    }
    // Token parity: leadCity must carry the tokens the English source uses; leadEmpty must carry none.
    // {valueKm} is the metres-to-kilometres variant the fog rankings use (see fillWcToken).
    for (const tok of ["{city}", "{value}", "{valueKm}", "{count}"]) {
      const srcHas = source[slug].leadCity.includes(tok);
      const dstHas = (e.leadCity || "").includes(tok);
      if (srcHas && !dstHas) { console.warn(`WARN ${lang}/${slug}: leadCity missing ${tok}`); warnings++; }
    }
    if (/\{(city|value|valueKm|count)\}/.test(e.leadEmpty || "")) { console.warn(`WARN ${lang}/${slug}: leadEmpty must not contain tokens`); warnings++; }
    // House typography is applied HERE, not asked of the translators: the JSON keeps the prose as
    // written, the table ships each language's own dash and the space before °C (see lib/).
    const norm = (v) => normalizeTypography(lang, v);
    bySlug[slug][lang] = { title: norm(e.title), label: norm(e.label), metaTitle: norm(e.metaTitle), metaDesc: norm(e.metaDesc), leadCity: norm(e.leadCity), leadEmpty: norm(e.leadEmpty) };
  }
  if (missing) console.log(`  ${lang}: ${slugs.length - missing}/${slugs.length} topics (${missing} pending)`);
}

// A no-break space is invisible in a diff and easy to delete by accident, so it ships as an escape
// rather than as a raw character — the rest of the table is plain UTF-8.
const jsonStr = (s) => JSON.stringify(s).split("\u00a0").join("\\u00a0");
let body = "";
for (const slug of slugs) {
  const langs = Object.keys(bySlug[slug]).sort();
  if (!langs.length) continue;
  body += `  ${jsonStr(slug)}: {\n`;
  for (const lang of langs) {
    const t = bySlug[slug][lang];
    body += `    ${jsonStr(lang)}: { title: ${jsonStr(t.title)}, label: ${jsonStr(t.label)}, metaTitle: ${jsonStr(t.metaTitle)}, metaDesc: ${jsonStr(t.metaDesc)}, leadCity: ${jsonStr(t.leadCity)}, leadEmpty: ${jsonStr(t.leadEmpty)} },\n`;
  }
  body += `  },\n`;
}

const header = `// GENERATED per-language copy for the whole-country /weather-news heat rankings (Tunisia, the Gulf
// states, the wider MENA belt and the hot European countries). Produced by native-translator agents
// from the English source in ./wc-locales/_source-en.json and assembled by
// scripts/assemble-wc-locales.mjs — DO NOT hand-edit this file; edit the per-language JSON under
// ./wc-locales/ and re-run the assembler. The assembler applies each language's house typography
// on the way out (EN vs EM dash, the space before °C — see scripts/lib/wc-typography.mjs), so the
// JSON sources stay as the translators wrote them.
//
// Merged NON-DESTRUCTIVELY into each topic's \`copy\` at load (see bundesland-news.ts): a language a
// topic already authors inline (its primary native tongue) always wins; this fills every remaining
// SEO language so all 34 render a native /<lang> twin + hreflang alternate + sitemap entry.
//
// Leads are token templates: {city} → the leading city, {value} → its rounded value, {valueKm} →
// that value converted from metres to km (the fog rankings, whose metric is visibility in metres but
// whose copy reads in km), {count} → the city count. bundesland-news.ts interpolates them when it
// builds the lead() function.

export interface WholeCountryTpl {
  title: string;
  label: string;
  metaTitle: string;
  metaDesc: string;
  /** Lead shown when a winner exists — carries the {city}/{value}/{count} tokens. */
  leadCity: string;
  /** Lead shown before any city has data — no tokens. */
  leadEmpty: string;
}

/** slug → lang → template. Populated by scripts/assemble-wc-locales.mjs from ./wc-locales/*.json. */
export const WHOLE_COUNTRY_EXTRA: Record<string, Record<string, WholeCountryTpl>> = {\n`;

writeFileSync(outFile, header + body + "};\n");
console.log(`Assembled ${langFiles.length} language(s) × ${slugs.length} topics → bundesland-news-extra-locales.ts (${warnings} warning(s))`);
