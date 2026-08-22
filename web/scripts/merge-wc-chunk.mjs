// Merge one iteration's per-language translation chunk into the full per-language locale file.
//
// A localization iteration produces src/lib/seo/wc-locales/<lang>.<tag>.json holding ONLY that
// iteration's new topics (one file per language, written by that language's native translator).
// This folds each chunk into wc-locales/<lang>.json — additively, keys sorted for stable diffs —
// and deletes the chunk. Existing topics are never touched: a chunk only carries new slugs.
//
// It also folds the iteration's English source (the batch file's `en` copy) into _source-en.json,
// which is the canonical slug list scripts/assemble-wc-locales.mjs iterates.
//
// Run from web/:  node scripts/merge-wc-chunk.mjs <tag> [batch-en.json]
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "src", "lib", "seo", "wc-locales");

const [, , tag, batchPath] = process.argv;
if (!tag) {
  console.error("usage: node scripts/merge-wc-chunk.mjs <tag> [batch-en.json]");
  process.exit(1);
}

const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));

// 1. English source: the batch's `en` copy defines the canonical slug set for the assembler.
if (batchPath) {
  const batch = JSON.parse(readFileSync(batchPath, "utf8"));
  const srcFile = join(dir, "_source-en.json");
  const source = JSON.parse(readFileSync(srcFile, "utf8"));
  let added = 0;
  for (const [slug, t] of Object.entries(batch)) {
    if (!source[slug]) added++;
    source[slug] = t.en;
  }
  writeFileSync(srcFile, JSON.stringify(sorted(source), null, 2) + "\n");
  console.log(`_source-en: +${added} topics → ${Object.keys(source).length} total`);
}

// 2. Per-language chunks.
const chunkRe = new RegExp(`^([a-z]{2})\\.${tag}\\.json$`);
const langs = [];
for (const f of readdirSync(dir)) {
  const m = f.match(chunkRe);
  if (m) langs.push(m[1]);
}
if (!langs.length) {
  console.log(`no <lang>.${tag}.json chunk files found — nothing to merge`);
  process.exit(0);
}

for (const lang of langs.sort()) {
  const file = join(dir, `${lang}.json`);
  const base = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const chunkFile = join(dir, `${lang}.${tag}.json`);
  const chunk = JSON.parse(readFileSync(chunkFile, "utf8"));
  let added = 0;
  for (const [slug, t] of Object.entries(chunk)) {
    base[slug] = t;
    added++;
  }
  rmSync(chunkFile);
  writeFileSync(file, JSON.stringify(sorted(base), null, 2) + "\n");
  console.log(`${lang}: +${added} topics → ${Object.keys(base).length} total`);
}
console.log(`merged ${langs.length} language(s) from chunk "${tag}"`);
