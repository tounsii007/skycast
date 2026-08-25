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
// The skip indices are the flags' VALUE positions — and only when that flag is actually present.
// `dirFlag + 1` with no --dir is 0, which used to swallow the tag itself (argv[0]) and silently
// turn a per-iteration `check uvpol` into a full-corpus run.
const skip = new Set([dirFlag, langFlag].filter((f) => f >= 0).map((f) => f + 1));
const tag = args.filter((a, i) => !a.startsWith("--") && !skip.has(i))[0];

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
// Mojibake: UTF-8 bytes that were decoded one byte at a time somewhere upstream, so "—" arrives
// as "â€”" and "ã" as "Ã£". Latin-script languages legitimately write Â and Ã, so the character
// class alone would cry wolf — a run only counts when re-encoding it through latin-1 yields valid
// UTF-8 that decodes to something *different*, which is the signature of a double encoding.
const MOJIBAKE = /[Â-ô][-¿]{1,3}/g;
const isMojibake = (run) => {
  const bytes = Uint8Array.from(run, (c) => c.charCodeAt(0));
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes) !== run;
  } catch {
    return false;
  }
};

const NON_LATIN_LANGS = new Set(["ru", "uk", "bg", "ja", "zh", "ko"]);
// The exemption is matched against the LATIN RUN THAT WAS FOUND, not against the text around it.
// Testing the surrounding context is what this check used to do, and it made the rule far weaker
// than it looks: any exempt token within a dozen characters silenced a genuine finding, so a
// Cyrillic sentence reading "нижче 25 °C, — нettайя" passed because of the °C two words earlier.
// A run counts as legitimate only when it is itself part of a name or unit that stays Latin.
const LATIN_TOKENS = ["km/h", "km/t", "km/klst", "km", "mm", "cm", "AQI", "UV", "PM", "CAMS", "Open-Meteo", "Weathervio", "skybrud", "https", "city", "value", "valueKm", "count"];
const latinRunOk = (run) => LATIN_TOKENS.some((t) => t.toLowerCase().includes(run.toLowerCase()));
const SCRIPT_MIX = /[Ѐ-ӿ぀-ヿ一-鿿가-힯][A-Za-z]{2,}|[A-Za-z]{2,}[Ѐ-ӿ぀-ヿ一-鿿가-힯]/g;

// A single character from the wrong *non-Latin* script — a stray 活 dropped into a Russian
// sentence, or a Cyrillic а typed into a Japanese one. SCRIPT_MIX above only sees Latin next to
// non-Latin, so it walks straight past this; nothing else can either, because the entry is the
// right length, is not English, and keeps every token. Korean and Japanese legitimately carry
// Han characters, so the rule is only that Cyrillic and CJK/Hangul never appear in each other.
const CYRILLIC = /[Ѐ-ӿ]/;
const CJK_HANGUL = /[぀-ヿ㐀-鿿가-힯]/;
const FOREIGN_SCRIPT = { ru: CJK_HANGUL, uk: CJK_HANGUL, bg: CJK_HANGUL, ja: CYRILLIC, zh: CYRILLIC, ko: CYRILLIC };

// The same trap in the other direction, and the one that actually caught a draft: a Cyrillic а or
// о typed into a Latin sentence. It renders identically to the Latin letter, so proofreading never
// sees it, and every other rule here is blind — the entry is the right length, is not English, and
// keeps every token. The word simply stops matching itself for search, and the page ships a term
// no reader can find. Latin-script languages carry no Cyrillic or Greek at all, so the rule is
// absolute; the checks above stay scoped to the non-Latin set, which is why this needs its own.
const HOMOGLYPH = /[Ѐ-ӿͰ-Ͽ]/;

// NON_LATIN_LANGS above is the set the mixed-script rules apply to, not the set of non-Latin
// alphabets: Greek, Arabic and Persian are absent from it because those rules do not fit them.
// The homoglyph rule needs the actual alphabet, so it names the Latin-writing languages itself —
// el must be allowed its Greek, or every Greek entry on the site reports as a stray character.
const LATIN_SCRIPT_LANGS = (lang) => !NON_LATIN_LANGS.has(lang) && !["el", "ar", "fa"].includes(lang);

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

// The English reference gets the same encoding check as the translations. It is the string every
// length and unit rule is measured against, so mojibake here silently moves the goalposts for all
// 33 languages — and it is the one file the per-language loop below never opens.
for (const [slug, fields] of Object.entries(source)) {
  for (const [f, v] of Object.entries(fields)) {
    if (typeof v !== "string") continue;
    for (const m of v.matchAll(MOJIBAKE)) {
      if (isMojibake(m[0])) problems.push(`_source-en/${slug}: ${f} has mojibake "${m[0]}"`);
    }
  }
}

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

    for (const f of FIELDS) {
      for (const m of e[f].matchAll(MOJIBAKE)) {
        if (isMojibake(m[0])) bad(slug, `${f} has mojibake "${m[0]}" — the file was written as latin-1`);
      }
    }

    if (LATIN_SCRIPT_LANGS(lang)) {
      for (const f of FIELDS) {
        const stray = e[f].match(HOMOGLYPH);
        if (stray) {
          const i = e[f].indexOf(stray[0]);
          bad(slug, `${f} has a Cyrillic/Greek "${stray[0]}" in Latin text: "…${e[f].slice(Math.max(0, i - 12), i + 13)}…"`);
        }
      }
    }

    if (NON_LATIN_LANGS.has(lang)) {
      for (const f of FIELDS) {
        const stray = e[f].match(FOREIGN_SCRIPT[lang]);
        if (stray) {
          const i = e[f].indexOf(stray[0]);
          bad(slug, `${f} has a stray "${stray[0]}" from another script: "…${e[f].slice(Math.max(0, i - 12), i + 13)}…"`);
        }
        for (const m of e[f].matchAll(SCRIPT_MIX)) {
          const run = m[0].match(/[A-Za-z]+/)[0];
          if (latinRunOk(run)) continue;
          const ctx = e[f].slice(Math.max(0, m.index - 12), m.index + m[0].length + 12);
          bad(slug, `${f} mixes scripts on "${run}": "…${ctx}…"`);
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
