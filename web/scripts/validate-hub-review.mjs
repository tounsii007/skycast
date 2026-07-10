// Throwaway: validate native-review patches (hubR-<lang>.json) before merging.
// Checks: valid JSON object; every key is a known hub key; no empty/whitespace value;
// no Arabic-Indic/Persian digits leaked into ANY value (the app renders interpolated
// numbers in Western digits, so mixed scripts must never appear). argv[2] = scratchpad.
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
const langsArg = process.argv[3]; // optional comma list to restrict
if (!dir) { console.error("Usage: node scripts/validate-hub-review.mjs <scratchpad> [fr,es,...]"); process.exit(1); }

// Known keys = EN reference keys from hub-i18n.ts.
const base = fs.readFileSync("src/lib/seo/hub-i18n.ts", "utf8");
const bStart = base.indexOf("= {", base.indexOf("const BASE")) + 2;
const bEnd = base.indexOf("\n};", bStart) + 2;
const EN = (0, eval)("(" + base.slice(bStart, bEnd) + ")").en;
const KNOWN = new Set(Object.keys(EN));

const EASTERN_DIGITS = /[٠-٩۰-۹]/; // Arabic-Indic + Persian
let files = fs.readdirSync(dir).filter((f) => /^hubR-[a-z]{2}\.json$/.test(f));
if (langsArg) { const set = new Set(langsArg.split(",")); files = files.filter((f) => set.has(f.slice(5, 7))); }

let problems = 0;
for (const f of files.sort()) {
  const lang = f.slice(5, 7);
  let obj;
  try { obj = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); }
  catch (e) { console.error(`[${lang}] INVALID JSON: ${e.message}`); problems++; continue; }
  if (typeof obj !== "object" || Array.isArray(obj)) { console.error(`[${lang}] not an object`); problems++; continue; }
  const changed = Object.keys(obj);
  for (const k of changed) {
    if (!KNOWN.has(k)) { console.error(`[${lang}] unknown key: ${k}`); problems++; }
    const v = obj[k];
    if (typeof v !== "string" || !v.trim()) { console.error(`[${lang}] empty/non-string value: ${k}`); problems++; }
    if ((lang === "ar" || lang === "fa") && EASTERN_DIGITS.test(String(v))) { console.error(`[${lang}] EASTERN DIGITS in ${k}: ${v}`); problems++; }
  }
  console.log(`[${lang}] ${changed.length} keys changed${problems ? "" : ""}`);
}
console.log(problems ? `\n${problems} problem(s)!` : `\nAll patches valid.`);
if (problems) process.exit(2);
