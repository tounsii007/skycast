// Throwaway: export one native-review packet per language for the SEO hub strings
// (hub-i18n.ts BASE.en reference + hub-locales.ts current per lang). Writes pkt-<lang>.json
// into the scratchpad dir given as argv[2]. Reviewer agents read their packet and emit a
// PATCH (hubR-<lang>.json, only changed keys) that merge-hub-locales.mjs layers on top.
import fs from "node:fs";
import path from "node:path";

const outDir = process.argv[2];
if (!outDir) { console.error("Usage: node scripts/extract-hub-packets.mjs <scratchpad-dir>"); process.exit(1); }

function evalObj(text) { return (0, eval)("(" + text + ")"); }

// --- current translations (EXTRA_LOCALES) ---
const loc = fs.readFileSync("src/lib/seo/hub-locales.ts", "utf8");
const locStart = loc.indexOf("= {") + 2;
const locEnd = loc.lastIndexOf("};") + 1;
const EXTRA = evalObj(loc.slice(locStart, locEnd));

// --- EN reference (BASE.en in hub-i18n.ts) ---
const base = fs.readFileSync("src/lib/seo/hub-i18n.ts", "utf8");
const bStart = base.indexOf("= {", base.indexOf("const BASE")) + 2;
const bEnd = base.indexOf("\n};", bStart) + 2;
const BASE = evalObj(base.slice(bStart, bEnd));
const EN = BASE.en;

// --- house-voice reference strings per language (register + tone the app already uses on
// its SEO pages) so the reviewer MATCHES the established voice instead of guessing. ---
const REF_KEYS = ["ctry.intro", "ctry.none", "ctry.search", "about.coverage", "about.updates", "nf.body"];
function evalDict(file, needleForStart) {
  const txt = fs.readFileSync(file, "utf8");
  const s = txt.indexOf("= {", txt.indexOf(needleForStart)) + 2;
  // Balance braces from s to find the object end.
  let depth = 0, i = s;
  for (; i < txt.length; i++) {
    const ch = txt[i];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) { i++; break; } }
    else if (ch === '"' || ch === "'" || ch === "`") { const q = ch; i++; while (i < txt.length && txt[i] !== q) { if (txt[i] === "\\") i++; i++; } }
  }
  return evalObj(txt.slice(s, i));
}
let MAIN = {};
try { MAIN = evalDict("src/lib/i18n-extra.ts", "export const EXTRA"); } catch (e) { console.error("main dict eval failed:", e.message); }
// CJK/vi live in i18n-locales/<lang>.ts (each exports `export const <lang>: ... = {...}`).
function cjkRefs(lang) {
  const f = `src/lib/i18n-locales/${lang}.ts`;
  if (!fs.existsSync(f)) return {};
  try { const d = evalDict(f, `export const ${lang}`); const o = {}; for (const k of REF_KEYS) if (d[k]) o[k] = d[k]; return o; } catch { return {}; }
}

const KEYS = Object.keys(EN);
let n = 0;
for (const [lang, cur] of Object.entries(EXTRA)) {
  const items = KEYS.map((k) => ({ key: k, en: EN[k], current: cur[k] ?? "" }));
  let houseStyle = {};
  if (MAIN[lang]) for (const k of REF_KEYS) if (MAIN[lang][k]) houseStyle[k] = MAIN[lang][k];
  if (!Object.keys(houseStyle).length) houseStyle = cjkRefs(lang);
  fs.writeFileSync(path.join(outDir, `pkt-${lang}.json`), JSON.stringify({ lang, houseStyle, items }, null, 2));
  n++;
}
console.log(`Wrote ${n} packets (${KEYS.length} keys each) to ${outDir}`);
