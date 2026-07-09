// Generic merge of per-family translation JSONs (written by translation subagents into the
// session scratchpad) into a <name>-locales.ts EXTRA_LOCALES module. Missing keys are left
// out on purpose — the *Strings() accessor falls back to EN at runtime. Usage:
//   node scripts/merge-locales.mjs <scratchpadDir> <filePrefix> <targetRelPath>
// e.g. node scripts/merge-locales.mjs <dir> beach src/lib/seo/beach-locales.ts
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const [dir, prefix, targetRel] = process.argv.slice(2);
if (!dir || !existsSync(dir) || !prefix || !targetRel) {
  console.error("Usage: node scripts/merge-locales.mjs <scratchpadDir> <filePrefix> <targetRelPath>");
  process.exit(1);
}

const re = new RegExp(`^${prefix}-.*\\.json$`);
const files = readdirSync(dir).filter((f) => re.test(f));
if (!files.length) { console.error(`No ${prefix}-*.json in`, dir); process.exit(1); }

const merged = {};
for (const f of files) {
  let obj;
  try { obj = JSON.parse(readFileSync(join(dir, f), "utf8")); }
  catch (e) { console.error(`SKIP ${f}: ${e.message}`); continue; }
  for (const [lang, table] of Object.entries(obj)) {
    if (lang === "en" || lang === "de" || !table || typeof table !== "object") continue;
    merged[lang] = { ...(merged[lang] ?? {}), ...table };
  }
}

const langs = Object.keys(merged).sort();
for (const l of langs) console.log(`  ${l}: ${Object.keys(merged[l]).length} keys`);
console.log(`Merged ${langs.length} languages from ${files.length} file(s).`);

const body = langs.map((l) => {
  const entries = Object.keys(merged[l]).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(merged[l][k])},`).join("\n");
  return `  ${JSON.stringify(l)}: {\n${entries}\n  },`;
}).join("\n");

const out = `// Machine-generated native translations (regenerate with scripts/merge-locales.mjs).
// EN + DE live inline in the sibling *-i18n.ts as the hand-authored source.
export const EXTRA_LOCALES: Record<string, Record<string, string>> = {
${body}
};
`;

const target = join(dirname(fileURLToPath(import.meta.url)), "..", targetRel);
writeFileSync(target, out);
console.log("Wrote", target);
