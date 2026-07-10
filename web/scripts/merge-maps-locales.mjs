// Merge per-language maps-<lang>.json files into src/lib/seo/maps-locales.ts.
// Usage: node scripts/merge-maps-locales.mjs <dir-with-maps-json-files>
// Each input file is a flat { key: translation } object with the same keys as the
// EN source in src/lib/seo/maps-i18n.ts. EN + DE stay inline in maps-i18n.ts and
// are NOT included here.
import fs from "node:fs";
import path from "node:path";

const srcDir = process.argv[2];
if (!srcDir) {
  console.error("Usage: node scripts/merge-maps-locales.mjs <dir>");
  process.exit(1);
}

// Canonical key list (from maps-i18n.ts BASE.en) for validation.
const KEYS = [
  "rain.name","rain.title","rain.h1","rain.desc","rain.blurb","rain.f1","rain.f2","rain.f3",
  "wind.name","wind.title","wind.h1","wind.desc","wind.blurb","wind.f1","wind.f2","wind.f3",
  "clouds.name","clouds.title","clouds.h1","clouds.desc","clouds.blurb","clouds.f1","clouds.f2","clouds.f3",
  "temperature.name","temperature.title","temperature.h1","temperature.desc","temperature.blurb","temperature.f1","temperature.f2","temperature.f3",
  "lightning.name","lightning.title","lightning.h1","lightning.desc","lightning.blurb","lightning.f1","lightning.f2","lightning.f3",
  "openLive","otherMaps","home","maps","faqTitle","faqShowsQ","faqLiveQ","faqLiveA",
];

const files = fs.readdirSync(srcDir).filter((f) => /^maps-[a-z]{2}\.json$/.test(f));
const out = {};
let problems = 0;
for (const f of files.sort()) {
  const lang = f.slice(5, 7);
  if (lang === "en" || lang === "de") continue; // inline source
  const obj = JSON.parse(fs.readFileSync(path.join(srcDir, f), "utf8"));
  const missing = KEYS.filter((k) => !(k in obj));
  const extra = Object.keys(obj).filter((k) => !KEYS.includes(k));
  if (missing.length) { console.error(`[${lang}] MISSING ${missing.length}: ${missing.join(", ")}`); problems++; }
  if (extra.length) { console.error(`[${lang}] EXTRA ${extra.length}: ${extra.join(", ")}`); problems++; }
  // keep only canonical keys, in canonical order
  const clean = {};
  for (const k of KEYS) if (k in obj) clean[k] = obj[k];
  out[lang] = clean;
}

const langs = Object.keys(out).sort();
let body = "// Machine-generated native translations for the /maps/<layer> pages (regenerate\n";
body += "// with scripts/merge-maps-locales.mjs). EN + DE live inline in the sibling\n";
body += "// maps-i18n.ts as the hand-authored source. Any language missing here falls\n";
body += "// back to EN via mapsStrings().\n";
body += "export const EXTRA_LOCALES: Record<string, Record<string, string>> = {\n";
for (const lang of langs) {
  body += `  ${JSON.stringify(lang)}: {\n`;
  for (const k of KEYS) body += `    ${JSON.stringify(k)}: ${JSON.stringify(out[lang][k])},\n`;
  body += `  },\n`;
}
body += "};\n";

fs.writeFileSync("src/lib/seo/maps-locales.ts", body);
console.log(`Wrote maps-locales.ts: ${langs.length} languages (${langs.join(", ")})${problems ? ` — ${problems} problem(s)!` : ""}`);
if (problems) process.exit(2);
