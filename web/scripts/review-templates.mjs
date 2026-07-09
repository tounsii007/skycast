// QA scan for self-contained translation modules that export a Record<lang, Record<key,
// string>> (activity-locales, variant-locales, seo-locales-extra, …). EN is obj.en. Flags
// per non-Latin language (ja/zh/ko/ar/fa): untranslated (identical to EN with a real word),
// latin-leaks (≥4 Latin letters outside {tokens}/units/proper-nouns), and missing keys.
// Usage: node scripts/review-templates.mjs <file.ts> <EXPORT_NAME>
import { readFileSync } from "node:fs";

const [file, name] = process.argv.slice(2);
const WHITELIST = new Set(["cm", "mm", "km", "UV", "SPF", "LSF", "EAWS", "SPF30", "Open", "Meteo", "ECMWF", "ERA5", "Weathervio", "AQI", "PM", "NO", "SO", "CO", "hPa"]);
const UNIVERSAL = new Set(["Ski", "Base", "Conditions", "Sport", "UV", "Open", "Meteo", "ECMWF", "ERA5", "OK", "AQI"]);
const NONLATIN = new Set(["ja", "zh", "ko", "ar", "fa"]);
const latinRun = /[A-Za-z]{4,}/g;

function translatable(s) {
  return s.replace(/\{\w+\}/g, " ").replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter((w) => w.length >= 3 && !WHITELIST.has(w) && !UNIVERSAL.has(w)).length > 0;
}

const src = readFileSync(file, "utf8");
const decl = src.indexOf(`const ${name}`);
const eq = src.indexOf("=", decl < 0 ? src.indexOf(name) : decl);
let st = src.indexOf("{", eq), d = 0, e = st;
for (let p = st; p < src.length; p++) { if (src[p] === "{") d++; else if (src[p] === "}") { d--; if (d === 0) { e = p; break; } } }
let OBJ;
try { OBJ = eval("(" + src.slice(st, e + 1) + ")"); }
catch (err) { console.error(`Could not eval ${name} in ${file}: ${err.message}`); process.exit(1); }

const en = OBJ.en;
if (!en) { console.error(`No 'en' key in ${name}`); process.exit(1); }
const langs = Object.keys(OBJ).filter((l) => l !== "en");
console.log(`### ${name} (${file}) — ${Object.keys(en).length} keys × ${langs.length} langs`);
let total = 0;
for (const l of langs) {
  const tbl = OBJ[l];
  const untrans = [], leaks = [], missing = [];
  for (const k of Object.keys(en)) {
    const v = tbl[k];
    if (v == null) { missing.push(k); continue; }
    if (typeof v !== "string") continue;
    if (v === en[k] && translatable(en[k])) untrans.push(k);
    if (NONLATIN.has(l)) {
      const runs = (v.replace(/\{\w+\}/g, "").match(latinRun) || []).filter((w) => !WHITELIST.has(w));
      if (runs.length) leaks.push(`${k}=${runs.slice(0, 3).join(",")}`);
    }
  }
  const n = untrans.length + leaks.length + missing.length;
  total += n;
  if (n) {
    const parts = [];
    if (untrans.length) parts.push(`untranslated(${untrans.length}): ${untrans.slice(0, 6).join(",")}`);
    if (leaks.length) parts.push(`latin-leak(${leaks.length}): ${leaks.slice(0, 6).join(" | ")}`);
    if (missing.length) parts.push(`missing(${missing.length}): ${missing.slice(0, 6).join(",")}`);
    console.log(`  ${l}: ${parts.join("  ·  ")}`);
  }
}
console.log(`TOTAL FLAGS: ${total}`);
