// Merge per-language hub-<lang>.json files into src/lib/seo/hub-locales.ts.
// Usage: node scripts/merge-hub-locales.mjs <dir-with-hub-json-files>
import fs from "node:fs";
import path from "node:path";

const srcDir = process.argv[2];
if (!srcDir) { console.error("Usage: node scripts/merge-hub-locales.mjs <dir>"); process.exit(1); }

const KEYS = [
  "beach.metaTitle", "beach.metaDesc", "beach.h1", "beach.intro", "beach.crumb",
  "ski.metaTitle", "ski.metaDesc", "ski.h1", "ski.intro", "ski.crumb",
  "bt.metaTitle", "bt.metaDesc", "bt.h1", "bt.intro", "bt.crumb",
  "home",
];

// Each language's copy is spread across hub-<lang>.json (beach + home) and
// hub2-<lang>.json (ski + best-time); merge both.
const langs = new Set();
for (const f of fs.readdirSync(srcDir)) {
  const m = /^hub2?-([a-z]{2})\.json$/.exec(f);
  if (m && m[1] !== "en" && m[1] !== "de") langs.add(m[1]);
}
const out = {};
let problems = 0;
for (const lang of [...langs].sort()) {
  const merged = {};
  for (const base of [`hub-${lang}.json`, `hub2-${lang}.json`]) {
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
