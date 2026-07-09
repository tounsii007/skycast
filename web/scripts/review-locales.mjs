// QA scan for the generated *-locales.ts translations. Flags, per language:
//  - untranslated: value identical to the English source (English left in place)
//  - latin-leaks: runs of ≥4 Latin letters (outside {tokens}/units) in a non-Latin
//    language (ja/zh/ko/ar/fa/…) → likely English that slipped through
//  - missing: EN keys with no translation (falls back to EN at runtime, but flagged)
// Usage: node scripts/review-locales.mjs <i18nFile> <localesFile> [lang,lang,...]
import { readFileSync } from "node:fs";

const [i18nFile, locFile, langsArg] = process.argv.slice(2);
// Units + proper nouns (data sources, orgs) that legitimately stay Latin in every language.
const WHITELIST = new Set(["cm", "mm", "km", "UV", "SPF", "LSF", "EAWS", "SPF30", "Open", "Meteo", "ECMWF", "ERA5", "Weathervio"]);
// Short English words that are the accepted native term (loanwords/cognates) in some langs.
const COGNATE_OK = new Set(["comfort", "uvIndex", "wind", "hourly"]);
// Universal words that are legitimately identical across many languages (proper nouns,
// sport/loanwords) — an unchanged value here is NOT an untranslated defect.
const UNIVERSAL = new Set(["Ski", "Base", "Conditions", "Sport", "UV", "Open", "Meteo", "ECMWF", "ERA5"]);
// Does the EN source contain a real translatable word once {tokens} + universals are removed?
function translatable(s) {
  const words = s.replace(/\{\w+\}/g, " ").replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter((w) => w.length >= 3 && !WHITELIST.has(w) && !UNIVERSAL.has(w));
  return words.length > 0;
}
const LATIN_LANGS = new Set(["fr","es","it","pt","ro","ca","nl","sv","da","nb","is","pl","cs","sk","sl","hr","lt","lv","et","fi","hu","tr","vi","de","en","uk","ru","bg","el"]); // scripts where latin/accented is normal-ish
const NONLATIN = new Set(["ja","zh","ko","ar","fa"]);

function enBlock(file) {
  const i = readFileSync(file, "utf8");
  const s = i.indexOf("en: {");
  let d = 0, st = i.indexOf("{", s), e = st;
  for (let p = st; p < i.length; p++) { if (i[p] === "{") d++; else if (i[p] === "}") { d--; if (d === 0) { e = p; break; } } }
  return eval("(" + i.slice(st, e + 1) + ")");
}
function extra(file) {
  const loc = readFileSync(file, "utf8");
  const m = loc.match(/=\s*(\{[\s\S]*\})\s*;/);
  return eval("(" + m[1] + ")");
}

const en = enBlock(i18nFile);
const EX = extra(locFile);
const langs = langsArg ? langsArg.split(",") : Object.keys(EX);
const latinRun = /[A-Za-z]{4,}/g;

let total = 0;
for (const l of langs) {
  const tbl = EX[l];
  if (!tbl) { console.log(`  ${l}: (absent)`); continue; }
  const untrans = [], leaks = [], missing = [];
  for (const k of Object.keys(en)) {
    const v = tbl[k];
    if (v == null) { missing.push(k); continue; }
    if (v === en[k] && translatable(en[k]) && k !== "crumbHome" && !COGNATE_OK.has(k) && !k.startsWith("season.") && !k.startsWith("band.") && !k.startsWith("tag.") && !k.startsWith("av.label")) untrans.push(k);
    if (NONLATIN.has(l)) {
      const runs = (v.replace(/\{\w+\}/g, "").match(latinRun) || []).filter((w) => !WHITELIST.has(w));
      if (runs.length) leaks.push(`${k}=${runs.join(",")}`);
    }
  }
  const n = untrans.length + leaks.length + missing.length;
  total += n;
  const parts = [];
  if (untrans.length) parts.push(`untranslated(${untrans.length}): ${untrans.slice(0, 8).join(",")}`);
  if (leaks.length) parts.push(`latin-leak(${leaks.length}): ${leaks.slice(0, 8).join(" | ")}`);
  if (missing.length) parts.push(`missing(${missing.length}): ${missing.slice(0, 8).join(",")}`);
  console.log(`  ${l}: ${n === 0 ? "OK" : parts.join("  ·  ")}`);
}
console.log(`TOTAL FLAGS: ${total}`);
