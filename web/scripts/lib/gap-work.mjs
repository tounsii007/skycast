// The exact per-language repair list for the two locale gaps, computed from the repository
// rather than typed out — so a language whose entry someone else has already fixed cannot be
// silently overwritten by this batch.
//
//   stale   — the translation is still the old text while the English leadCity was rewritten;
//             check-wc-locales flags it on the length rule.
//   missing — the topic has no entry in that language file at all.
//
// Run from web/:  node scripts/lib/gap-work.mjs        (prints the matrix)
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "..", "src", "lib", "seo", "wc-locales");
const source = JSON.parse(readFileSync(join(dir, "_source-en.json"), "utf8"));

/** Languages the site publishes, in the order the locale files appear. */
export const LANGS = readdirSync(dir)
  .filter((f) => /^[a-z]{2}\.json$/.test(f))
  .map((f) => f.slice(0, 2));

/** Slugs whose translation the gate currently rejects, per language. */
function staleByLang() {
  let out = "";
  try {
    out = execFileSync("node", [join(here, "..", "check-wc-locales.mjs")], { encoding: "utf8" });
  } catch (e) {
    out = e.stdout ?? ""; // non-zero exit is expected while the gap exists
  }
  const by = {};
  for (const line of out.split("\n")) {
    const m = line.match(/^FAIL ([a-z]{2})\/([a-z0-9-]+):/);
    if (m) (by[m[1]] ??= new Set()).add(m[2]);
  }
  return by;
}

/** The locales each topic authors inline in bundesland-news.ts. A topic that ships its own
 *  native-language copy there needs no row in the generated table — bundeslandHasLocale(), and
 *  therefore wc-locales.coverage.test.ts, counts it as covered. Leaving this out makes the matrix
 *  claim gaps that are not gaps: zh looks to be missing storm-china, which authors zh inline. */
function inlineLocales() {
  const ts = readFileSync(join(here, "..", "..", "src", "lib", "seo", "bundesland-news.ts"), "utf8");
  const by = {};
  for (const m of ts.matchAll(/slug: "([a-z0-9-]+)"/g)) {
    const end = ts.indexOf("\n  },", m.index);
    by[m[1]] = new Set([...ts.slice(m.index, end).matchAll(/^      ([a-z]{2}): \{/gm)].map((x) => x[1]));
  }
  return by;
}

/** Slugs the English source defines that a language neither translates nor authors inline. */
function missingByLang() {
  const inline = inlineLocales();
  const by = {};
  for (const lang of LANGS) {
    const data = JSON.parse(readFileSync(join(dir, `${lang}.json`), "utf8"));
    const gaps = Object.keys(source).filter((s) => !data[s] && !inline[s]?.has(lang));
    if (gaps.length) by[lang] = gaps;
  }
  return by;
}

export function workMatrix() {
  const stale = staleByLang();
  const missing = missingByLang();
  const work = {};
  for (const lang of LANGS) {
    const items = [...(stale[lang] ?? []), ...(missing[lang] ?? [])].sort();
    if (items.length) work[lang] = items;
  }
  return work;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const work = workMatrix();
  let total = 0;
  for (const [lang, items] of Object.entries(work)) {
    total += items.length;
    console.log(`${lang}: ${items.join(", ")}`);
  }
  console.log(`\n${Object.keys(work).length} language(s), ${total} entries`);
}
