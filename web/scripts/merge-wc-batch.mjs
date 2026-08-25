// Merge ONE batch of whole-country /weather-news translations into the per-language locale files.
//
// The delta-chunk merger (merge-wc-delta.mjs) is keyed the other way round — one file per language,
// many topics — which suits a campaign that rolls a language at a time. Adding a SINGLE new topic in
// all 34 languages is the mirror image of that: one file, one topic, every language. Writing 34
// tiny <lang>.dN.json files for it is busywork and easy to get half-right, so this reads one batch
// file instead:
//
//   src/lib/seo/wc-locales/_batch.json   =  { "<lang>": { "<slug>": { title, label, metaTitle,
//                                                                     metaDesc, leadCity, leadEmpty } } }
//
// "en" is routed to _source-en.json (the English reference the assembler validates token parity
// against — English itself is authored inline in bundesland-news.ts); every other language is merged
// into its own <lang>.json. Existing entries are preserved; the batch wins only for the slugs it
// actually carries. Keys stay sorted so the diffs stay readable.
//
// Run from web/:  node scripts/merge-wc-batch.mjs [path/to/_batch.json]
import { readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "src", "lib", "seo", "wc-locales");
const batchPath = process.argv[2] ? process.argv[2] : join(dir, "_batch.json");

if (!existsSync(batchPath)) { console.error(`no batch file at ${batchPath}`); process.exit(1); }
const batch = JSON.parse(readFileSync(batchPath, "utf8"));

const FIELDS = ["title", "label", "metaTitle", "metaDesc", "leadCity", "leadEmpty"];
const fileFor = (lang) => join(dir, lang === "en" ? "_source-en.json" : `${lang}.json`);

// Validate the whole batch BEFORE writing anything — a half-merged batch is worse than none.
const problems = [];
const slugsSeen = new Set();
for (const [lang, topics] of Object.entries(batch)) {
  if (!/^[a-z]{2}$/.test(lang)) { problems.push(`bad language key "${lang}"`); continue; }
  for (const [slug, tpl] of Object.entries(topics)) {
    slugsSeen.add(slug);
    for (const f of FIELDS) {
      if (typeof tpl[f] !== "string" || !tpl[f].trim()) problems.push(`${lang}/${slug}: missing or empty ${f}`);
    }
    if (/\{(city|value|valueKm|count)\}/.test(tpl.leadEmpty || "")) problems.push(`${lang}/${slug}: leadEmpty must not carry tokens`);
  }
}
// Token parity against the batch's own English entry (the assembler re-checks against the shipped
// source, but catching it here means the bad file never lands in git).
for (const slug of slugsSeen) {
  const en = batch.en?.[slug];
  if (!en) continue;
  for (const tok of ["{city}", "{value}", "{valueKm}", "{count}"]) {
    if (!en.leadCity.includes(tok)) continue;
    for (const [lang, topics] of Object.entries(batch)) {
      if (topics[slug] && !topics[slug].leadCity.includes(tok)) problems.push(`${lang}/${slug}: leadCity missing ${tok}`);
    }
  }
}
// Every language or none: a topic that reaches only some of the set silently de-indexes the rest of
// its /<lang> twins (see wc-locales.coverage.test.ts).
const langs = Object.keys(batch);
for (const slug of slugsSeen) {
  const missing = langs.filter((l) => !batch[l][slug]);
  if (missing.length) problems.push(`${slug}: absent from [${missing.join(", ")}]`);
}
if (problems.length) {
  console.error(`batch rejected (${problems.length} problem(s)):`);
  for (const p of problems.slice(0, 40)) console.error(`  ${p}`);
  process.exit(1);
}

let merged = 0;
for (const lang of langs.sort()) {
  const path = fileFor(lang);
  const base = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
  let added = 0;
  for (const [slug, tpl] of Object.entries(batch[lang])) {
    base[slug] = Object.fromEntries(FIELDS.map((f) => [f, tpl[f]]));
    added++;
  }
  const sorted = Object.fromEntries(Object.keys(base).sort().map((k) => [k, base[k]]));
  writeFileSync(path, JSON.stringify(sorted, null, 2) + "\n");
  console.log(`${lang}: +${added} → ${Object.keys(base).length} topics`);
  merged++;
}
console.log(`merged ${slugsSeen.size} topic(s) into ${merged} language file(s)`);
rmSync(batchPath);
console.log(`removed ${batchPath}`);
