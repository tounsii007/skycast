// Assemble native climate-risk translations from scratch-i18n/cr/*.json into the generated
// src/lib/seo/climate-risk-i18n-locales.ts. Run: node scripts/assemble-cr-i18n.mjs
// Key completeness is enforced downstream by tsc (CrStrings) + the coverage vitest test.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, "../scratch-i18n/cr");
const out = resolve(here, "../src/lib/seo/climate-risk-i18n-locales.ts");

const files = readdirSync(srcDir).filter((f) => f.endsWith(".json") && f !== "en.json" && f !== "de.json");
const langs = files.map((f) => f.replace(/\.json$/, "")).sort();

const entries = [];
for (const lang of langs) {
  const raw = readFileSync(resolve(srcDir, `${lang}.json`), "utf8");
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch (e) {
    throw new Error(`Invalid JSON for ${lang}: ${e.message}`);
  }
  entries.push(`  ${JSON.stringify(lang)}: ${JSON.stringify(obj, null, 2).replace(/\n/g, "\n  ")},`);
}

const body = `// GENERATED — do not edit by hand. Native climate-risk translations for every SEO language,
// assembled from scratch-i18n/cr/*.json by scripts/assemble-cr-i18n.mjs. English + German are
// authored inline in climate-risk-i18n.ts; this file carries the rest.
import type { CrStrings } from "@/lib/seo/climate-risk-i18n";

export const CR_L10N: Record<string, CrStrings> = {
${entries.join("\n")}
};
`;

writeFileSync(out, body, "utf8");
console.log(`Assembled ${langs.length} languages: ${langs.join(", ")}`);
