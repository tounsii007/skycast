// Merges the per-family best-time translation JSONs (written by the translation subagents
// into the session scratchpad) into src/lib/seo/best-time-locales.ts. Missing keys are left
// out on purpose — bestTimeStrings() falls back to EN at runtime, so a partly-translated
// language still renders (English for the gaps). Usage:
//   node scripts/merge-bt-locales.mjs <scratchpadDir>
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = process.argv[2];
if (!dir || !existsSync(dir)) { console.error("Pass the scratchpad dir containing bt-*.json"); process.exit(1); }

const files = readdirSync(dir).filter((f) => /^bt-.*\.json$/.test(f));
if (!files.length) { console.error("No bt-*.json files found in", dir); process.exit(1); }

const merged = {};
for (const f of files) {
  let obj;
  try { obj = JSON.parse(readFileSync(join(dir, f), "utf8")); }
  catch (e) { console.error(`SKIP ${f}: invalid JSON — ${e.message}`); continue; }
  for (const [lang, table] of Object.entries(obj)) {
    if (lang === "en" || lang === "de") continue; // EN/DE are the inline source
    if (!table || typeof table !== "object") continue;
    merged[lang] = { ...(merged[lang] ?? {}), ...table };
  }
}

const langs = Object.keys(merged).sort();
for (const l of langs) console.log(`  ${l}: ${Object.keys(merged[l]).length} keys`);
console.log(`Merged ${langs.length} languages from ${files.length} file(s).`);

// Deterministic, stable output (sorted langs + keys) so re-runs diff cleanly.
const body = langs
  .map((l) => {
    const keys = Object.keys(merged[l]).sort();
    const entries = keys.map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(merged[l][k])},`).join("\n");
    return `  ${JSON.stringify(l)}: {\n${entries}\n  },`;
  })
  .join("\n");

const out = `// Machine-generated native translations for the /best-time-to-visit page, one flat
// {key → string} map per SEO language (EN + DE live inline in best-time-i18n.ts as the
// hand-authored source). Regenerate with scripts/merge-bt-locales.mjs from the per-family
// translation JSONs. Any language present here is treated as fully localized
// (hasBestTimeLocale → true) and gets its own /<lang>/best-time-to-visit route + canonical.
export const EXTRA_LOCALES: Record<string, Record<string, string>> = {
${body}
};
`;

const target = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "seo", "best-time-locales.ts");
writeFileSync(target, out);
console.log("Wrote", target);
