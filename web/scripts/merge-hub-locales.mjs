// Merge per-language hub-<lang>.json files into src/lib/seo/hub-locales.ts.
// Usage: node scripts/merge-hub-locales.mjs <dir-with-hub-json-files>
import fs from "node:fs";
import path from "node:path";

const srcDir = process.argv[2];
if (!srcDir) { console.error("Usage: node scripts/merge-hub-locales.mjs <dir>"); process.exit(1); }

const KEYS = [
  "beach.metaTitle", "beach.metaDesc", "beach.h1", "beach.intro", "beach.crumb", "beach.nearby",
  "ski.metaTitle", "ski.metaDesc", "ski.h1", "ski.intro", "ski.crumb", "ski.nearby",
  "bt.metaTitle", "bt.metaDesc", "bt.h1", "bt.intro", "bt.crumb",
  "cmp.metaTitle", "cmp.metaDesc", "cmp.h1", "cmp.intro", "cmp.crumb",
  "cmp.ctaTitle", "cmp.ctaText", "cmp.ctaBtn", "cmp.whatTitle",
  "cmp.dimTemp", "cmp.dimTempD", "cmp.dimPrecip", "cmp.dimPrecipD", "cmp.dimSun", "cmp.dimSunD",
  "cmp.dimHumidity", "cmp.dimHumidityD", "cmp.dimBestTime", "cmp.dimBestTimeD", "cmp.dimMonthly", "cmp.dimMonthlyD",
  "cmp.popularTitle", "cmp.catRivals", "cmp.catHoliday", "cmp.catCapitals",
  "cmp.faqTitle", "cmp.faqQ1", "cmp.faqA1", "cmp.faqQ2", "cmp.faqA2", "cmp.faqQ3", "cmp.faqA3",
  "dir.metaTitle", "dir.metaDesc", "dir.h1", "dir.intro", "dir.crumb", "dir.search",
  "dir.nearby", "dir.recent", "dir.popular", "dir.byCountry", "dir.none", "dir.viewAll",
  "dir.faqTitle", "dir.faqQ1", "dir.faqA1", "dir.faqQ2", "dir.faqA2", "dir.faqQ3", "dir.faqA3",
  "home",
];

// Each language's copy is spread across hub-<lang>.json (beach + home), hub2-<lang>.json
// (ski + best-time), hub3-<lang>.json (compare) and hub4-<lang>.json (cities directory);
// merge all four.
const langs = new Set();
for (const f of fs.readdirSync(srcDir)) {
  const m = /^hub(?:[234]|R)?-([a-z]{2})\.json$/.exec(f);
  if (m && m[1] !== "en" && m[1] !== "de") langs.add(m[1]);
}
const out = {};
let problems = 0;
for (const lang of [...langs].sort()) {
  const merged = {};
  // hubR-<lang>.json is the NATIVE-REVIEW patch layer — read LAST so its corrected values
  // override the original machine translations for any key it contains.
  for (const base of [`hub-${lang}.json`, `hub2-${lang}.json`, `hub3-${lang}.json`, `hub4-${lang}.json`, `hubR-${lang}.json`]) {
    const p = path.join(srcDir, base);
    if (fs.existsSync(p)) Object.assign(merged, JSON.parse(fs.readFileSync(p, "utf8")));
  }
  const missing = KEYS.filter((k) => !(k in merged));
  if (missing.length) { console.error(`[${lang}] MISSING: ${missing.join(", ")}`); problems++; }
  const clean = {};
  for (const k of KEYS) if (k in merged) clean[k] = merged[k];
  out[lang] = clean;
}
const outLangs = Object.keys(out).sort();
let body = "// Machine-generated native translations for the vertical index hubs (regenerate with\n";
body += "// scripts/merge-hub-locales.mjs). EN + DE live inline in hub-i18n.ts.\n";
body += "export const EXTRA_LOCALES: Record<string, Record<string, string>> = {\n";
for (const lang of outLangs) {
  body += `  ${JSON.stringify(lang)}: {\n`;
  for (const k of KEYS) if (out[lang][k] != null) body += `    ${JSON.stringify(k)}: ${JSON.stringify(out[lang][k])},\n`;
  body += `  },\n`;
}
body += "};\n";
fs.writeFileSync("src/lib/seo/hub-locales.ts", body);
console.log(`Wrote hub-locales.ts: ${outLangs.length} languages${problems ? ` — ${problems} problem(s)!` : ""}`);
if (problems) process.exit(2);
