// One-off: reconstruct the per-language source JSONs under scratch-i18n/cr/ from the currently
// generated src/lib/seo/climate-risk-i18n-locales.ts (the scratch sources were removed after the
// last assemble). This restores the documented pipeline so new keys can be added per language and
// re-assembled. Safe to re-run: it overwrites the scratch JSONs with what CR_L10N already holds.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const localesFile = resolve(here, "../src/lib/seo/climate-risk-i18n-locales.ts");
const outDir = resolve(here, "../scratch-i18n/cr");

const src = readFileSync(localesFile, "utf8");
// Extract the object literal assigned to CR_L10N. The assemble step emits each language value via
// JSON.stringify, so the whole `{ … }` body is valid JSON once the TS wrapper is stripped.
const start = src.indexOf("= {");
const end = src.lastIndexOf("};");
if (start < 0 || end < 0) throw new Error("Could not locate CR_L10N object literal");
const jsonText = src
  .slice(start + 2, end + 1) // include the opening { and closing }
  .replace(/,(\s*)}/g, "$1}"); // strip trailing commas the assemble step leaves before each }
const data = JSON.parse(jsonText);

mkdirSync(outDir, { recursive: true });
let n = 0;
for (const [lang, dict] of Object.entries(data)) {
  writeFileSync(resolve(outDir, `${lang}.json`), JSON.stringify(dict, null, 2) + "\n", "utf8");
  n++;
}
console.log(`Wrote ${n} scratch JSONs to ${outDir}`);
