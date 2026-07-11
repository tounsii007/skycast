// Insert a new key into every language block of the main UI dict, right AFTER an anchor key
// that already exists in every block. Usage:
//   node scripts/inject-i18n-key.mjs <key> <values.json> [anchorKey=act.close]
// values.json = { "<lang>": "<value>", ... } (must cover every lang; en/de may be inline here).
// Touches src/lib/i18n-extra.ts (29 blocks, lang tracked from `"<lang>": {` headers) and
// src/lib/i18n-locales/{ja,zh,ko,vi}.ts (one lang per file). Idempotent: skips a block that
// already has the key.
import fs from "node:fs";

const key = process.argv[2];
const valuesFile = process.argv[3];
const anchor = process.argv[4] || "act.close";
if (!key || !valuesFile) { console.error("Usage: node scripts/inject-i18n-key.mjs <key> <values.json> [anchor]"); process.exit(1); }
const values = JSON.parse(fs.readFileSync(valuesFile, "utf8"));

function esc(s) { return JSON.stringify(s); }

// --- i18n-extra.ts (multi-block) ---
{
  const file = "src/lib/i18n-extra.ts";
  const lines = fs.readFileSync(file, "utf8").split("\n");
  const out = [];
  let curLang = null;
  let blockHasKey = false;
  let added = 0;
  for (const line of lines) {
    const hdr = /^  "([a-z]{2}(?:-[A-Z]{2})?)":\s*\{/.exec(line);
    if (hdr) { curLang = hdr[1]; blockHasKey = false; }
    if (line.includes(`"${key}":`)) blockHasKey = true;
    out.push(line);
    const anchorRe = new RegExp(`^(\\s*)"${anchor}":`);
    const m = anchorRe.exec(line);
    if (m && curLang && !blockHasKey) {
      const val = values[curLang] ?? values.en;
      if (val != null) { out.push(`${m[1]}${esc(key)}: ${esc(val)},`); added++; }
    }
  }
  fs.writeFileSync(file, out.join("\n"));
  console.log(`i18n-extra.ts: inserted ${key} into ${added} blocks`);
}

// --- i18n-locales/{ja,zh,ko,vi}.ts (single lang each) ---
for (const lang of ["ja", "zh", "ko", "vi"]) {
  const file = `src/lib/i18n-locales/${lang}.ts`;
  if (!fs.existsSync(file)) continue;
  const txt = fs.readFileSync(file, "utf8");
  if (txt.includes(`"${key}":`)) { console.log(`${lang}.ts: already has ${key}`); continue; }
  const val = values[lang] ?? values.en;
  const lines = txt.split("\n");
  const out = [];
  let done = false;
  for (const line of lines) {
    out.push(line);
    const m = new RegExp(`^(\\s*)"${anchor}":`).exec(line);
    if (m && !done) { out.push(`${m[1]}${esc(key)}: ${esc(val)},`); done = true; }
  }
  fs.writeFileSync(file, out.join("\n"));
  console.log(`${lang}.ts: ${done ? "inserted" : "ANCHOR NOT FOUND for"} ${key}`);
}
