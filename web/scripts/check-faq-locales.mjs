// Quality gate for the per-metric news FAQ translations (src/lib/seo/faq-locales/*.json).
//
// Same failure modes as the whole-country blurbs, and one more that matters here: this copy makes
// FACTUAL claims — units, sources, thresholds — and a translation that drops the unit or renames
// CAMS is worse than no translation, because a reader has no way to tell.
//
//   shape        — a missing/empty field, doubled whitespace
//   token        — {topic} must survive in every question and stay OUT of every answer
//   untranslated — a prose field byte-identical to the English source (a skipped entry)
//   template     — the same answer reused across metrics inside one language (the exact boilerplate
//                  this whole feature exists to remove — catching it here stops it coming back in
//                  through a lazy translation)
//   claim        — the invariant names and symbols that must survive translation (CAMS, PM10,
//                  US AQI, MET Norway, Open-Meteo, °C, 0–100 …), checked per metric and
//                  derived from the English rather than hard-coded
//   mojibake     — UTF-8 bytes decoded as latin-1 somewhere upstream
//   script       — a stray character from another writing system
//   length       — a field far shorter than the English, i.e. content silently dropped
//
// Run from web/:  node scripts/check-faq-locales.mjs [--lang xx]
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const dir = join(here, "..", "src", "lib", "seo", "faq-locales");
const args = process.argv.slice(2);
const langFlag = args.indexOf("--lang");
const onlyLang = langFlag >= 0 ? args[langFlag + 1] : null;

const QS = ["q1", "q2", "q3"];
const AS = ["a1", "a2", "a3"];
const FIELDS = [...QS, ...AS];

const source = JSON.parse(readFileSync(join(dir, "_source-en.json"), "utf8"));

// Claims that must survive translation, derived from the English text so a metric whose copy
// changes cannot silently lose its gate.
//
// ONLY genuinely invariant tokens belong here: proper nouns (CAMS, MET Norway, Open-Meteo), standard
// scale names (US AQI, PM10, ERA5), the degree sign and numerals.
//
// Unit abbreviations are NOT invariant — a native translation localizes them, so km/h is correctly
// written km/t in Norwegian and km/klst. in Icelandic, and µg/m³ is мкг/м³ in Russian. Listing those
// here would force worse copy to satisfy the check. °C survives because the degree sign itself is
// written the same everywhere, which is also what the whole-country gate relies on.
const CLAIM_TOKENS = ["CAMS", "PM10", "US AQI", "MET Norway", "Open-Meteo", "°C", "0–100", "ERA5"];
const claimsFor = (slug) => {
  const en = FIELDS.map((f) => source[slug][f]).join(" ");
  return CLAIM_TOKENS.filter((t) => en.includes(t));
};

// Agglutinative languages attach case suffixes to proper nouns and may alter the final vowel doing
// it: Hungarian writes "az Open-Meteón keresztül", lengthening the o to ó. That is correct Hungarian
// and the claim is plainly still there, so the comparison strips combining marks from both sides
// before looking for the token. It does not weaken the check — CAMS, PM10 and US AQI carry no
// diacritics, and the degree sign is not a combining mark, so a genuinely dropped claim still fails.
const deaccent = (s) => s.normalize("NFD").replace(/\p{M}+/gu, "");

const MOJIBAKE = /[Â-ô][-¿]{1,3}/g;
const isMojibake = (run) => {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(run, (c) => c.charCodeAt(0))) !== run;
  } catch {
    return false;
  }
};
// A single character from a script the language does not use — a Cyrillic "а" typed into a Catalan
// word, a stray 活 in a Russian sentence. Nothing else catches it: the entry is the right length,
// is not English, keeps every token and reads correctly to a spell-checker that ignores the letter.
// So every language declares what it may NOT contain, rather than only the non-Latin ones.
const CYRILLIC = "Ѐ-ӿ";
const CJK_HANGUL = "぀-ヿ㐀-鿿가-힯";
const GREEK = "Ͱ-Ͽ";
const ARABIC = "؀-ۿ";
const OWN_SCRIPT = { ru: CYRILLIC, uk: CYRILLIC, bg: CYRILLIC, ja: CJK_HANGUL, zh: CJK_HANGUL, ko: CJK_HANGUL, el: GREEK, ar: ARABIC, fa: ARABIC };
const foreignScript = (lang) => {
  // Latin-script languages own none of these blocks; the others own exactly one.
  const own = OWN_SCRIPT[lang];
  const blocks = [CYRILLIC, CJK_HANGUL, GREEK, ARABIC].filter((b) => b !== own);
  return new RegExp(`[${blocks.join("")}]`);
};
const DENSE = new Set(["ja", "zh", "ko"]);

const files = readdirSync(dir)
  .filter((f) => /^[a-z]{2}\.json$/.test(f))
  .filter((f) => !onlyLang || f.slice(0, 2) === onlyLang);
if (!files.length) {
  console.error("no <lang>.json files found in faq-locales");
  process.exit(1);
}

const problems = [];
let checked = 0;

// The English reference gets the encoding check too — it is what every length rule is measured
// against, and the per-language loop never opens it.
for (const [slug, fields] of Object.entries(source)) {
  for (const [f, v] of Object.entries(fields)) {
    for (const m of String(v).matchAll(MOJIBAKE)) {
      if (isMojibake(m[0])) problems.push(`_source-en/${slug}: ${f} has mojibake "${m[0]}"`);
    }
  }
}

for (const file of files.sort()) {
  const lang = file.slice(0, 2);
  const data = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const bad = (slug, msg) => problems.push(`${lang}/${slug}: ${msg}`);
  const seen = new Map();

  for (const slug of Object.keys(source)) {
    if (!data[slug]) {
      bad(slug, "missing");
      continue;
    }
    checked++;
    const e = data[slug];
    const en = source[slug];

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

    for (const q of QS) if (!e[q].includes("{topic}")) bad(slug, `${q} lost {topic}`);
    for (const a of AS) if (e[a].includes("{topic}")) bad(slug, `${a} must not carry {topic}`);

    for (const f of FIELDS) {
      if (e[f] === en[f]) bad(slug, `${f} is byte-identical to English (untranslated)`);
    }
    for (const a of AS) {
      const prev = seen.get(e[a]);
      if (prev) bad(slug, `${a} is identical to ${prev} — that is the boilerplate this replaces`);
      else seen.set(e[a], `${slug}.${a}`);
    }

    const all = deaccent(FIELDS.map((f) => e[f]).join(" "));
    for (const token of claimsFor(slug)) {
      if (!all.includes(deaccent(token))) bad(slug, `dropped the claim "${token}" the English states`);
    }

    for (const f of FIELDS) {
      for (const m of e[f].matchAll(MOJIBAKE)) {
        if (isMojibake(m[0])) bad(slug, `${f} has mojibake "${m[0]}"`);
      }
      const stray = e[f].match(foreignScript(lang));
      if (stray) {
        const i = e[f].indexOf(stray[0]);
        bad(slug, `${f} has a stray "${stray[0]}" from another script: "…${e[f].slice(Math.max(0, i - 14), i + 15)}…"`);
      }
    }

    const floor = DENSE.has(lang) ? 0.2 : 0.6;
    for (const a of AS) {
      if (e[a].length < en[a].length * floor) {
        bad(slug, `${a} is only ${Math.round((e[a].length / en[a].length) * 100)} % of the English length`);
      }
    }
  }
}

for (const p of problems) console.log(`FAIL ${p}`);
console.log(`\nchecked ${checked} metric entries across ${files.length} language file(s) — ${problems.length} problem(s)`);
process.exit(problems.length ? 1 : 0);
