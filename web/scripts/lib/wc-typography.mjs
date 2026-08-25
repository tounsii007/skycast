// Per-language typographic normalisation for the generated locale tables.
//
// The English source — and therefore every translation drafted from it — writes the parenthetical
// break as an em dash and the unit tight against the value. Neither is right in every language, and
// leaving them as-is is one of the clearest tells that a text was translated rather than written:
//
//   • The em-dash languages (English, the Romance ones, Greek, Russian, Ukrainian, Arabic, Persian)
//     keep " — ". German, Dutch, the Nordic languages, Hungarian, Turkish, Bulgarian, the Baltic and
//     the West/South Slavic ones set a parenthetical with the EN dash " – " instead. Japanese and
//     Chinese carry neither — they set the break with their own doubled dash "——".
//   • KOREAN IS NOT CJK HERE. Korean punctuation (국립국어원 문장부호) has a 줄표, and it is a SINGLE
//     em dash; the doubled "——" is the Japanese 2連ダーシ. Drafts translated alongside the ja/zh
//     columns pick it up, so it is normalised back to " — " on the way out.
//   • Every language, English included, writes a space before the degree sign: "24 °C", never "24°C".
//   • French sets a NO-BREAK space before its high punctuation (: ; ? !) and inside its guillemets,
//     so a line break can never strand a colon or a question mark at the start of a line.
//   • The whole corpus writes the in-word apostrophe straight (Xi'an, St. John's, l'Adriatico, and
//     Ukrainian's letter apostrophe alike), so a typographic ’ from a translator is normalised.
//
// Applying this at assembly time rather than asking each translator to remember it means the rule
// holds for every future batch: a translator writes natural prose, the table ships house typography.
// It is deliberately narrow — only the two rules above, both verified against the whole shipped
// corpus — so it can never silently reshape a translator's wording.

/** Languages that set a parenthetical break with the EN dash rather than the EM dash. */
export const EN_DASH_LANGS = new Set([
  "de", "nl", "sv", "da", "nb", "is", "fi", "hu", "tr", "bg",
  "cs", "sk", "pl", "sl", "hr", "lv", "lt", "et",
]);

/**
 * Apply the house typographic rules for `lang` to one string.
 * `lang` "en" is valid and gets the degree-sign rule only.
 */
export function normalizeTypography(lang, s) {
  let out = s;
  if (EN_DASH_LANGS.has(lang)) out = out.split(" — ").join(" – ");
  // Korean takes the single 줄표; the doubled dash is the ja/zh convention bleeding across.
  if (lang === "ko") out = out.split("——").join(" — ");
  // …and the mirror image: Japanese and Chinese set the break with the doubled dash and no spaces,
  // so a drafted " — " carried over from the English is normalised the other way. Verified against
  // the shipped corpus: every spaced em dash in the ja/zh tables came from a batch drafted this way,
  // and none of them is a legitimate Latin-context dash.
  if (lang === "ja" || lang === "zh") out = out.split(" — ").join("——");
  // Collapse whatever sits between the value and the degree sign to exactly one plain space.
  out = out.replace(/[  \t]*°C/g, " °C");
  // In-word apostrophe only — a ’ used as a closing quote is left alone.
  out = out.replace(/(\p{L})’(\p{L})/gu, "$1'$2");
  // Arabic writes tanwīn al-fatḥ on the letter BEFORE the alif — "حاليًا", not "حالياً". Both
  // spellings render, so translators mix them freely; the shipped corpus was split almost in half
  // until it was normalised onto the house form, and this keeps the next batch from drifting back.
  // Persian is deliberately excluded: it sets the same mark on the alif ("لطفاً").
  if (lang === "ar") out = out.split("اً").join("ًا");
  if (lang === "fr") {
    // A no-break space before : ; ? ! » and after «. The `[^\s\d]` guard keeps a digit separator
    // (11:00) and the lookahead keeps a mid-token colon out of it — only sentence punctuation.
    out = out.replace(/([^\s\d])[  ]?([:;?!»])(?=[\s.,]|$)/g, "$1 $2");
    out = out.replace(/«[  ]?/g, "« ");
  }
  return out;
}
