// Mechanical QA over the translated event-copy packets.
//
// 495 translator agents cannot each be re-read by hand, and a second agent pass over all of them
// would cost as much as the first. Most real failures are mechanical and catchable without a
// model: a missing slug, the English text echoed back, Latin script leaking into a non-Latin
// language, ASCII quotes where the language uses its own. This script finds them and prints the
// exact (language, chunk) pairs that need re-running, so the repair loop redoes only those.
//
// Exit code 1 when anything is wrong, so it can gate a loop.
// Usage: node scripts/verify-event-copy.ts [--json]   (run from web/)
import { readdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { EVENTS } from "../src/lib/seo/events.ts";

const SRC = "content/event-source";
const OUT = "content/event-copy";
const LANGS = ["de", "es", "fr", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "sk", "sv", "fi", "nb", "bg", "hr", "lv", "et", "ca", "is", "tr", "ar", "cs", "hu", "da", "sl", "lt", "fa", "ja", "zh", "ko", "vi"];

// Languages whose prose is written in a non-Latin script. A high share of ASCII letters in one of
// these means the source was echoed or half-translated — proper nouns alone never reach 40%.
const NON_LATIN = new Set(["ru", "uk", "bg", "el", "ar", "fa", "ja", "zh", "ko"]);

const chunks = existsSync(SRC)
  ? readdirSync(SRC).filter((f) => /^chunk-\d+\.json$/.test(f)).sort()
  : [];

interface Problem { lang: string; chunk: string; slug: string; field: string; issue: string }
const problems: Problem[] = [];
const needsRerun = new Set<string>();

const latinShare = (s: string) => {
  const letters = [...s].filter((c) => /\p{L}/u.test(c));
  if (!letters.length) return 0;
  return letters.filter((c) => /[A-Za-z]/.test(c)).length / letters.length;
};

for (const chunkFile of chunks) {
  const chunk = chunkFile.replace(/\.json$/, "");
  const source = JSON.parse(readFileSync(`${SRC}/${chunkFile}`, "utf8")) as Record<string, { blurb?: string; context?: string }>;
  for (const lang of LANGS) {
    const path = `${OUT}/${lang}/${chunk}.json`;
    const flag = (slug: string, field: string, issue: string) => {
      problems.push({ lang, chunk, slug, field, issue });
      needsRerun.add(`${lang}/${chunk}`);
    };
    if (!existsSync(path)) {
      flag("*", "*", "packet missing");
      continue;
    }
    let data: Record<string, { blurb?: string; context?: string; name?: string }>;
    try {
      data = JSON.parse(readFileSync(path, "utf8"));
    } catch (e) {
      flag("*", "*", `invalid JSON: ${(e as Error).message}`);
      continue;
    }
    for (const [slug, src] of Object.entries(source)) {
      const got = data[slug];
      if (!got) {
        flag(slug, "*", "slug missing from packet");
        continue;
      }
      for (const field of ["blurb", "context"] as const) {
        const want = src[field];
        if (!want) continue;
        const value = got[field];
        if (!value || !value.trim()) {
          flag(slug, field, "empty or absent");
          continue;
        }
        if (value.trim() === want.trim()) {
          flag(slug, field, "identical to the English source");
          continue;
        }
        if (NON_LATIN.has(lang) && latinShare(value) > 0.4) {
          flag(slug, field, `${Math.round(latinShare(value) * 100)}% Latin letters — untranslated or contaminated`);
          continue;
        }
        // A translation far shorter than the source has usually dropped half the sentence.
        if (value.length < want.length * 0.35) {
          flag(slug, field, `only ${value.length} chars vs ${want.length} in English — truncated`);
          continue;
        }
        if (value.includes('"')) flag(slug, field, "ASCII double quote — use the language's own quotation marks");
        if (/\{\w+\}/.test(value)) flag(slug, field, "stray {placeholder} — event copy has none");
      }
      if (got.name && !EVENTS[slug]) flag(slug, "name", "unknown slug");
    }
    for (const slug of Object.keys(data)) {
      if (!source[slug]) flag(slug, "*", "slug not in this chunk");
    }
  }
}

const report = {
  chunks: chunks.length,
  languages: LANGS.length,
  problems: problems.length,
  rerun: [...needsRerun].sort(),
  sample: problems.slice(0, 40),
};

if (process.argv.includes("--json")) {
  writeFileSync("content/event-copy-report.json", JSON.stringify(report, null, 1) + "\n", "utf8");
}
console.log(`${chunks.length} chunks × ${LANGS.length} languages — ${problems.length} problems in ${needsRerun.size} packets`);
for (const p of problems.slice(0, 25)) console.log(`  ${p.lang}/${p.chunk} ${p.slug}.${p.field}: ${p.issue}`);
if (problems.length > 25) console.log(`  … and ${problems.length - 25} more`);
if (needsRerun.size) console.log(`RERUN: ${[...needsRerun].sort().join(" ")}`);
process.exit(problems.length ? 1 : 0);
