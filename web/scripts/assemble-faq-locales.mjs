// Builds src/lib/seo/news-faq-locales.ts from src/lib/seo/faq-locales/<lang>.json.
//
// English is authored inline in news-faq.ts (NEWS_FAQ_EN) and is NOT merged here — _source-en.json
// is the reference the gate measures against, generated from that same inline copy.
// A language file may be partial: a metric it does not carry falls back to the localized generic
// FAQ at render time, so shipping one language at a time never leaves a page half-translated.
//
// Run from web/:  node scripts/assemble-faq-locales.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "src", "lib", "seo", "faq-locales");
const outFile = join(here, "..", "src", "lib", "seo", "news-faq-locales.ts");

const source = JSON.parse(readFileSync(join(dir, "_source-en.json"), "utf8"));
const metrics = Object.keys(source);
const FIELDS = ["q1", "a1", "q2", "a2", "q3", "a3"];

const files = readdirSync(dir).filter((f) => /^[a-z]{2}\.json$/.test(f)).sort();
const langs = [];
let entries = 0;

const esc = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

let body = "";
for (const file of files) {
  const lang = file.slice(0, 2);
  const data = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const have = metrics.filter((m) => data[m] && FIELDS.every((f) => typeof data[m][f] === "string" && data[m][f].trim()));
  if (!have.length) continue;
  langs.push(`${lang}: ${have.length}/${metrics.length}`);
  entries += have.length;
  body += `  ${lang}: {\n`;
  for (const m of have) {
    body += `    ${m}: {\n`;
    for (const f of FIELDS) body += `      ${f}: \`${esc(data[m][f])}\`,\n`;
    body += `    },\n`;
  }
  body += `  },\n`;
}

const out = `// GENERATED — do not edit. Source: src/lib/seo/faq-locales/<lang>.json
// Rebuild with:  node scripts/assemble-faq-locales.mjs
//
// Per-metric FAQ translations for the /weather-news ranking pages. English is inline in
// news-faq.ts; a language missing a metric here falls back to the localized generic FAQ.
import type { NewsMetric } from "@/lib/seo/news-metrics";
import type { NewsFaqEntry } from "@/lib/seo/news-faq";

export const NEWS_FAQ_GENERATED: Partial<Record<string, Partial<Record<NewsMetric, NewsFaqEntry>>>> = {
${body}};
`;

writeFileSync(outFile, out);
console.log(`Assembled ${langs.length} language(s), ${entries} metric entries → news-faq-locales.ts`);
for (const l of langs) console.log(`  ${l}`);
