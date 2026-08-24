// Quality gate for the whole-country /weather-news translations (src/lib/seo/wc-locales/*.json).
//
// The assembler already enforces token parity. This goes further and catches the failure modes that
// make copy read as machine output rather than as native SEO copy:
//
//   shape        — a missing/empty field, doubled whitespace, or a stray {token} in leadEmpty
//   untranslated — a prose field byte-identical to the English source (a skipped entry)
//   template     — the same prose string reused across topics inside one language (name-swap copy)
//   unit         — the value's unit dropped in translation
//   cjk          — ASCII `, ? ; :` inside Japanese/Chinese text, where full-width is the house form
//                  (also guarded by src/lib/seo/cjk-punctuation.guard.test.ts once assembled)
//   length       — a field far shorter than the English source, i.e. content silently lost
//
// The unit rules are derived from the English source per topic rather than hard-coded, because a
// native translation localizes the unit itself: `km/h` becomes `км/ч`, `km/t`, `km/klst.` or
// `کیلومتر بر ساعت`, and `US AQI` becomes `IQA`/`ICA`. So the check is structural — if the English
// puts a unit straight after `{value}`, the translation must put something there too — plus a
// literal `°` for the temperature metrics, which every language does write as `°C`.
//
// Latin-script languages legitimately share proper nouns with English, so `untranslated` only fires
// on the prose fields (metaDesc / leadCity / leadEmpty), never on title/label/metaTitle.
//
// Run from web/:  node scripts/check-wc-locales.mjs [tag] [--dir <path>]
//   with a tag, only <lang>.<tag>.json chunk files are checked (pre-merge gate for one iteration)
//   with --dir, a staging directory is checked instead of wc-locales — it must hold the batch's
//   _source-en.json plus one <lang>.json per language, which is how an iteration is validated
//   before anything is merged into the shipped locale files
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const dirFlag = args.indexOf("--dir");
const dir = dirFlag >= 0 ? resolve(args[dirFlag + 1]) : join(here, "..", "src", "lib", "seo", "wc-locales");
const langFlag = args.indexOf("--lang");
const onlyLang = langFlag >= 0 ? args[langFlag + 1] : null;
const tag = args.filter((a, i) => !a.startsWith("--") && i !== dirFlag + 1 && i !== langFlag + 1)[0];

const FIELDS = ["title", "label", "metaTitle", "metaDesc", "leadCity", "leadEmpty"];
const PROSE = ["metaDesc", "leadCity", "leadEmpty"];

/** Sentence punctuation across the scripts in play — what sits after `{value}` when no unit does. */
const TERMINATOR = /^[\s ]*[.,;:!?。、，？！؟،]/;
const CJK = /[぀-ヿ一-鿿]/;
const ASCII_IN_CJK = /(?<=[぀-ヿ一-鿿])[,?;:]|[,?;:](?=[぀-ヿ一-鿿])/;
/** CJK and Korean pack far more meaning per character; measured floors are ~0.24 (zh) / 0.36 (ja). */
const DENSE = new Set(["ja", "zh", "ko"]);

// Script mixing. Writing a Cyrillic or CJK sentence on a Latin keyboard makes it very easy to
// leave one word behind in the wrong alphabet — "за една januарска нощ", "从北land内陆". Both
// render, both read as a typo to a native speaker, and nothing else here notices: the string is
// present, the right length, not English, and carries its tokens. Units, brand names, place names
// in Latin script and the {tokens} are legitimate, so the check exempts the ones we actually use
// and flags a Latin run of two or more letters welded to a non-Latin word.
//
// The exemption list is for names and units that STAY Latin in every language — AQI, UV, PM, CAMS
// (the Copernicus model the dust field comes from), the unit abbreviations. It is not a place to
// silence a real finding: if a word belongs in the target script, translate it instead.
const NON_LATIN_LANGS = new Set(["ru", "uk", "bg", "ja", "zh", "ko"]);
const LATIN_OK = /(km\/h|km\/t|km|mm|cm|AQI|UV|PM|CAMS|°C|°|https?|Weathervio|skybrud|Skybrud|\{city\}|\{value\}|\{valueKm\}|\{count\})/;
const SCRIPT_MIX = /[Ѐ-ӿ぀-ヿ一-鿿가-힯][A-Za-z]{2,}|[A-Za-z]{2,}[Ѐ-ӿ぀-ヿ一-鿿가-힯]/g;

const source = JSON.parse(readFileSync(join(dir, "_source-en.json"), "utf8"));
/** Topics whose English copy puts a unit immediately after the value (heat °C, storm km/h, snow cm…). */
const valueTok = (s) => (s.includes("{valueKm}") ? "{valueKm}" : "{value}");
const hasUnit = (slug) => !TERMINATOR.test(source[slug].leadCity.split(valueTok(source[slug].leadCity))[1] ?? "");

const files = readdirSync(dir)
  .filter((f) => (tag ? new RegExp(`^[a-z]{2}\\.${tag}\\.json$`).test(f) : /^[a-z]{2}\.json$/.test(f)))
  .filter((f) => !onlyLang || f.slice(0, 2) === onlyLang);
if (!files.length) {
  console.error(tag ? `no <lang>.${tag}.json files found` : "no <lang>.json files found");
  process.exit(1);
}

const problems = [];
let checked = 0;

for (const file of files.sort()) {
  const lang = file.slice(0, 2);
  const data = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const seen = new Map(); // prose string → "<slug>.<field>" that first used it
  const bad = (slug, msg) => problems.push(`${lang}/${slug}: ${msg}`);

  for (const [slug, e] of Object.entries(data)) {
    const en = source[slug];
    if (!en) {
      bad(slug, "not in _source-en.json");
      continue;
    }
    checked++;

    let shaped = true;
    for (const f of FIELDS) {
      if (typeof e[f] !== "string" || !e[f].trim()) {
        bad(slug, `${f} missing or empty`);
        shaped = false;
      } else if (/[ \t]{2,}/.test(e[f])) {
        bad(slug, `${f} has doubled whitespace`);
      }
    }
    if (!shaped) continue;

    // Tokens: leadCity keeps every token the source uses; leadEmpty carries none.
    for (const tok of ["{city}", "{value}", "{valueKm}", "{count}"]) {
      if (en.leadCity.includes(tok) && !e.leadCity.includes(tok)) bad(slug, `leadCity lost ${tok}`);
    }
    if (/\{(city|value|valueKm|count)\}/.test(e.leadEmpty)) bad(slug, "leadEmpty must not carry tokens");

    for (const f of PROSE) {
      if (e[f] === en[f]) bad(slug, `${f} is byte-identical to English (untranslated)`);
      const prev = seen.get(e[f]);
      if (prev) bad(slug, `${f} is identical to ${prev} (template copy, not per-country copy)`);
      else seen.set(e[f], `${slug}.${f}`);
    }

    // Units: structural (something follows the value) + the literal degree sign for temperatures.
    if (hasUnit(slug) && TERMINATOR.test(e.leadCity.split(valueTok(en.leadCity))[1] ?? "")) {
      bad(slug, "leadCity dropped the unit after {value}");
    }
    if (/°C/.test(en.leadCity) && !/°/.test(e.leadCity)) bad(slug, "leadCity dropped the degree sign");

    if (lang === "ja" || lang === "zh") {
      for (const f of FIELDS) {
        if (CJK.test(e[f]) && ASCII_IN_CJK.test(e[f])) bad(slug, `${f} uses ASCII punctuation inside CJK — use ，？；：`);
      }
    }

    if (NON_LATIN_LANGS.has(lang)) {
      for (const f of FIELDS) {
        for (const m of e[f].matchAll(SCRIPT_MIX)) {
          const ctx = e[f].slice(Math.max(0, m.index - 12), m.index + m[0].length + 12);
          if (!LATIN_OK.test(ctx)) bad(slug, `${f} mixes scripts: "…${ctx}…"`);
        }
      }
    }

    // Content loss: a translation far under the source length has dropped a clause.
    const floor = DENSE.has(lang) ? 0.2 : 0.6;
    for (const f of PROSE) {
      if (e[f].length < en[f].length * floor) {
        bad(slug, `${f} is only ${Math.round((e[f].length / en[f].length) * 100)} % of the English length`);
      }
    }
  }
}

for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nchecked ${checked} entries across ${files.length} language file(s) — ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
