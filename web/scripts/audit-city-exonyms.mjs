/**
 * Audits which of the TOP cities are missing a curated exonym for the SEO languages
 * that render in a NON-LATIN script — i.e. localizedCity(name, lang) === name, so the
 * breadcrumb JSON-LD, WebPage.name and the visible H1 (all of which route through
 * localizedCity since v1.21.33) fall back to the Latin spelling inside otherwise fully
 * localized copy: /zh/pollen/china/chengdu renders "天气预报 › Chengdu › 花粉".
 *
 * Walk source: lib/outlook-cities.ts — the generated top-200-per-country subset of the
 * place store (38,509 rows, same GeoNames base that fed the Postgres `places` table).
 * The store itself sits behind the Java tier, which does not boot locally, so this
 * offline subset is the reachable proxy; it is population-ranked, which is exactly the
 * ordering the audit needs.
 *
 *   node scripts/audit-city-exonyms.mjs [topN=600]
 *
 * Prints a per-language miss count plus the top misses, and writes the full report to
 * the path given by AUDIT_OUT (TSV: lang, pop, country, name).
 */
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

const LIB = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib");

// The lib is TypeScript with extensionless relative imports (the bundler resolves those);
// node's built-in type stripping does not, so add a resolve hook that retries with ".ts".
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
      const parent = context.parentURL ? fileURLToPath(context.parentURL) : LIB;
      const candidate = path.resolve(path.dirname(parent), `${specifier}.ts`);
      if (existsSync(candidate)) return { url: pathToFileURL(candidate).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
});

const { localizedCity } = await import(pathToFileURL(path.join(LIB, "place-i18n.ts")).href);
const { OUTLOOK_CITIES } = await import(pathToFileURL(path.join(LIB, "outlook-cities.ts")).href);

// Every SEO language whose script is NOT Latin. he/hi/th/sr are NOT in TRANSLATION_LANGS —
// the site publishes no pages in them, so an entry there would never be read.
const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"];

const topN = Number(process.argv[2] || 600);
const cities = [...OUTLOOK_CITIES].sort((a, b) => b.pop - a.pop).slice(0, topN);

const rows = [];
const perLang = new Map(NON_LATIN.map((l) => [l, 0]));
for (const c of cities) {
  for (const lang of NON_LATIN) {
    if (localizedCity(c.name, lang) === c.name) {
      rows.push({ lang, pop: c.pop, cc: c.countryCode, name: c.name });
      perLang.set(lang, perLang.get(lang) + 1);
    }
  }
}

// A city missing in EVERY non-Latin language has no entry at all — the cheapest win,
// since one new row fixes nine languages at once.
const byCity = new Map();
for (const r of rows) byCity.set(r.name, (byCity.get(r.name) || 0) + 1);
const fullyMissing = cities.filter((c) => byCity.get(c.name) === NON_LATIN.length);

console.log(`top ${cities.length} cities (pop ${cities[cities.length - 1].pop.toLocaleString()}+)`);
console.log(`\nmisses per language:`);
for (const lang of NON_LATIN) {
  const n = perLang.get(lang);
  console.log(`  ${lang}  ${String(n).padStart(4)}  (${((n / cities.length) * 100).toFixed(1)}% of top ${cities.length})`);
}
console.log(`\n${fullyMissing.length} cities have NO entry in any non-Latin language — top 60:`);
for (const c of fullyMissing.slice(0, 60)) console.log(`  ${String(c.pop).padStart(9)}  ${c.countryCode}  ${c.name}`);

const out = process.env.AUDIT_OUT;
if (out) {
  writeFileSync(out, rows.map((r) => `${r.lang}\t${r.pop}\t${r.cc}\t${r.name}`).join("\n") + "\n", "utf8");
  console.log(`\nfull report → ${out}`);
}
