// Merge per-language hub-<lang>.json files into src/lib/seo/hub-locales.ts.
// Usage: node scripts/merge-hub-locales.mjs <dir-with-hub-json-files>
import fs from "node:fs";
import path from "node:path";

const srcDir = process.argv[2];
if (!srcDir) { console.error("Usage: node scripts/merge-hub-locales.mjs <dir>"); process.exit(1); }

const KEYS = ["beach.metaTitle", "beach.metaDesc", "beach.h1", "beach.intro", "beach.crumb", "home"];

const files = fs.readdirSync(srcDir).filter((f) => /^hub-[a-z]{2}\.json$/.test(f));
const out = {};
let problems = 0;
for (const f of files.sort()) {
  const lang = f.slice(4, 6);
  if (lang === "en" || lang === "de") continue;
  const obj = JSON.parse(fs.readFileSync(path.join(srcDir, f), "utf8"));
  const missing = KEYS.filter((k) => !(k in obj));
  if (missing.length) { console.error(`[${lang}] MISSING: ${missing.join(", ")}`); problems++; }
  const clean = {};
  for (const k of KEYS) if (k in obj) clean[k] = obj[k];
  out[lang] = clean;
}
const langs = Object.keys(out).sort();
let body = "// Machine-generated native translations for the vertical index hubs (regenerate with\n";
body += "// scripts/merge-hub-locales.mjs). EN + DE live inline in hub-i18n.ts.\n";
body += "export const EXTRA_LOCALES: Record<string, Record<string, string>> = {\n";
for (const lang of langs) {
  body += `  ${JSON.stringify(lang)}: {\n`;
  for (const k of KEYS) if (out[lang][k] != null) body += `    ${JSON.stringify(k)}: ${JSON.stringify(out[lang][k])},\n`;
  body += `  },\n`;
}
body += "};\n";
fs.writeFileSync("src/lib/seo/hub-locales.ts", body);
console.log(`Wrote hub-locales.ts: ${langs.length} languages${problems ? ` — ${problems} problem(s)!` : ""}`);
if (problems) process.exit(2);
