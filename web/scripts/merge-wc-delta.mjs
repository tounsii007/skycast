// Merge per-language delta-chunk translations (<lang>.d1.json / <lang>.d2.json) into the full
// per-language file src/lib/seo/wc-locales/<lang>.json, then delete the temp chunk files.
//
// The delta chunks (_delta-1.json / _delta-2.json) are the NEW whole-country topics that were added
// after the first 34-language pass; each language's chunk outputs are combined with its existing 20
// topics so wc-locales/<lang>.json ends up complete. Existing entries are preserved (delta wins only
// for keys it actually contains — it only contains the new topics, so nothing old is overwritten).
//
// Run from web/:  node scripts/merge-wc-delta.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "src", "lib", "seo", "wc-locales");

const langs = new Set();
for (const f of readdirSync(dir)) {
  const m = f.match(/^([a-z]{2})\.d[12]\.json$/);
  if (m) langs.add(m[1]);
}
if (!langs.size) { console.log("no <lang>.d1/d2.json chunk files found — nothing to merge"); process.exit(0); }

let merged = 0;
for (const lang of [...langs].sort()) {
  const base = existsSync(join(dir, `${lang}.json`)) ? JSON.parse(readFileSync(join(dir, `${lang}.json`), "utf8")) : {};
  let added = 0;
  for (const chunk of ["d1", "d2"]) {
    const p = join(dir, `${lang}.${chunk}.json`);
    if (!existsSync(p)) continue;
    const data = JSON.parse(readFileSync(p, "utf8"));
    for (const [slug, tpl] of Object.entries(data)) { base[slug] = tpl; added++; }
    rmSync(p);
  }
  // Keep keys sorted for stable diffs.
  const sorted = Object.fromEntries(Object.keys(base).sort().map((k) => [k, base[k]]));
  writeFileSync(join(dir, `${lang}.json`), JSON.stringify(sorted, null, 2) + "\n");
  console.log(`${lang}: +${added} topics → ${Object.keys(base).length} total`);
  merged++;
}
console.log(`merged ${merged} language(s)`);
