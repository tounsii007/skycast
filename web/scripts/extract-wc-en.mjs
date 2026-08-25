// Derive an iteration's English batch source from the inline `en` copy already in
// bundesland-news.ts, rather than retyping it into JSON by hand.
//
// The inline copy is the canonical English — it is what the page renders for en, and what every
// translation is measured against by scripts/check-wc-locales.mjs. Retyping it into a second file
// is how the two drift: a comma changes in one place, the length floor and the untranslated check
// silently move for all 33 languages, and nothing notices. So this reads the TypeScript and emits
// the JSON, turning the template literal back into the {token} form the locale files use:
//
//   ${d.city}            → {city}
//   ${round(d.value!)}   → {value}
//   ${d.count}           → {count}
//
// Run from web/:  node scripts/extract-wc-en.mjs <slug> [<slug> …] > batch-en.json
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const ts = readFileSync(join(here, "..", "src", "lib", "seo", "bundesland-news.ts"), "utf8");

const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error("usage: node scripts/extract-wc-en.mjs <slug> [<slug> …]");
  process.exit(1);
}

/** The `en: { … }` block of one topic, located from its slug and bounded by the next locale key. */
function enBlock(slug) {
  const at = ts.indexOf(`slug: "${slug}"`);
  if (at < 0) throw new Error(`${slug}: not found in bundesland-news.ts`);
  const from = ts.indexOf("en: {", at);
  if (from < 0) throw new Error(`${slug}: no inline en copy`);
  // The block ends at the line that closes it at the same indent as `en: {` opened.
  const end = ts.indexOf("\n      },", from);
  if (end < 0) throw new Error(`${slug}: unterminated en block`);
  return ts.slice(from, end);
}

const plain = (s) => s.replace(/\\`/g, "`").replace(/\\'/g, "'").replace(/\\"/g, '"');
const tokens = (s) =>
  s
    .replace(/\$\{d\.city\}/g, "{city}")
    .replace(/\$\{round\(d\.value!\)\}/g, "{value}")
    .replace(/\$\{d\.count\}/g, "{count}");

function field(block, name) {
  const m = block.match(new RegExp(`\\b${name}:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  if (!m) throw new Error(`missing field ${name}`);
  return plain(m[1]);
}

/** lead: (d) => d.city ? `…` : "…"  →  [leadCity, leadEmpty] */
function leads(block) {
  const m = block.match(/lead:\s*\(d\)\s*=>\s*d\.city\s*\?\s*`((?:[^`\\]|\\.)*)`\s*:\s*"((?:[^"\\]|\\.)*)"/);
  if (!m) throw new Error("lead not in the expected `d.city ? … : …` shape");
  return [tokens(plain(m[1])), plain(m[2])];
}

const out = {};
for (const slug of slugs) {
  const block = enBlock(slug);
  const [leadCity, leadEmpty] = leads(block);
  out[slug] = {
    title: field(block, "title"),
    label: field(block, "label"),
    metaTitle: field(block, "metaTitle"),
    metaDesc: field(block, "metaDesc"),
    leadCity,
    leadEmpty,
  };
}
process.stdout.write(`${JSON.stringify(out, null, 1)}\n`);
