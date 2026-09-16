// The letter bar above a list of localized names — in the reader's own alphabet.
//
// The beach, ski, country and city hubs each carried "ABCDEFGHIJKLMNOPQRSTUVWXYZ" and filed every
// name under `charAt(0)` against it. That is an English index, and it broke wherever the names
// are not written in English letters:
//
//   • ar, fa, ru, uk, bg, el, ja, zh, ko — every country name is non-Latin, so all of them fell
//     into "#", which had no button. /ar/beach-weather showed 26 greyed-out Latin letters and not
//     one that worked (probe of 15.09.2026).
//   • de "Österreich", fr "États-Unis" and the 22 French "Îles …", tr "İtalya", cs "Čína", ro
//     "Țările de Jos", vi "Đức" — a Latin initial the bar did not have, so the country could not
//     be reached from it.
//
// Each language now gets the letters an index in that language uses (CLDR's index characters),
// and a name files under the letter its initial belongs to. A letter the language counts as its
// own keeps a button (sv Ö, cs Č, tr İ, da Ø, ro Ț); one it counts as an accented variant folds to
// its base (de Ö → O, fr É → E, ar أ → ا). The tables were checked against ICU collation for every
// language (primary-distinct letters kept, the rest folded, order as ICU sorts). One deliberate
// exception: Arabic آ files under ا, as Arabic dictionaries do, although ICU ranks it apart.
// Japanese files by kana row (ア カ サ タ ナ …), Korean by initial consonant (ㄱ ㄴ ㄷ …). Chinese
// gets no bar: a hanzi does not carry its pinyin initial, and a bar of 80 characters is no index.
//
// No Intl.Collator at runtime. The bar is server-rendered and hydrated, and collation data is
// not the same in Node and the browser (see region-names.ts) — plain string work is.

const LATIN = "A B C D E F G H I J K L M N O P Q R S T U V W X Y Z";

const ALPHABETS: Record<string, string> = {
  en: LATIN, de: LATIN, fr: LATIN, it: LATIN, pt: LATIN, nl: LATIN, ca: LATIN,
  es: "A B C D E F G H I J K L M N Ñ O P Q R S T U V W X Y Z",
  pl: "A B C Ć D E F G H I J K L Ł M N O Ó P Q R S Ś T U V W X Y Z Ź Ż",
  ro: "A Ă Â B C D E F G H I Î J K L M N O P Q R S Ș T Ț U V W X Y Z",
  sk: "A Ä B C Č D E F G H I J K L M N O Ô P Q R S Š T U V W X Y Z Ž",
  cs: "A B C Č D E F G H I J K L M N O P Q R Ř S Š T U V W X Y Z Ž",
  sv: `${LATIN} Å Ä Ö`,
  fi: `${LATIN} Å Ä Ö`,
  nb: `${LATIN} Æ Ø Å`,
  da: `${LATIN} Æ Ø Å`,
  hr: "A B C Č Ć D Đ E F G H I J K L M N O P Q R S Š T U V W X Y Z Ž",
  sl: "A B C Č Ć D Đ E F G H I J K L M N O P Q R S Š T U V W X Y Z Ž",
  lv: "A Ā B C Č D E Ē F G Ģ H I Y Ī J K Ķ L Ļ M N Ņ O P Q R S Š T U Ū V W X Z Ž",
  lt: "A B C Č D E F G H I J K L M N O P Q R S Š T U V W X Z Ž",
  et: "A B C D E F G H I J K L M N O P Q R S Š Z Ž T U V W Õ Ä Ö Ü X Y",
  is: "A Á B C D Ð E É F G H I Í J K L M N O Ó P Q R S T U Ú V W X Y Ý Z Þ Æ Ö",
  tr: "A B C Ç D E F G H I İ J K L M N O Ö P Q R S Ş T U Ü V W X Y Z",
  hu: "A B C D E F G H I J K L M N O Ö P Q R S T U Ü V W X Y Z",
  vi: "A Ă Â B C D Đ E Ê F G H I J K L M N O Ô Ơ P Q R S T U Ư V W X Y Z",
  ru: "А Б В Г Д Е Ж З И Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ы Э Ю Я",
  uk: "А Б В Г Ґ Д Е Є Ж З И І Ї Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ю Я",
  bg: "А Б В Г Д Е Ж З И Й К Л М Н О П Р С Т У Ф Х Ц Ч Ш Щ Ю Я",
  el: "Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω",
  ar: "ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي",
  fa: "آ ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی",
  ja: "ア カ サ タ ナ ハ マ ヤ ラ ワ",
  ko: "ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ",
};

/** Letters that are the same letter to the language but no diacritic joins them. */
const FOLD: Record<string, Record<string, string>> = {
  lt: { Y: "I" },
  ar: { "ٱ": "ا", "آ": "ا", "ک": "ك", "ی": "ي", "گ": "ك", "پ": "ب", "چ": "ج", "ژ": "ز", "ڤ": "ف" },
  fa: { "ٱ": "ا", "ك": "ک", "ي": "ی", "ى": "ی" },
};

const SETS = new Map<string, { order: readonly string[]; has: ReadonlySet<string> }>();
function alphabet(lang: string) {
  const key = (lang || "en").split("-")[0];
  if (key === "zh") return null;
  let a = SETS.get(key);
  if (!a) {
    const order = (ALPHABETS[key] ?? LATIN).split(" ");
    a = { order, has: new Set(order) };
    SETS.set(key, a);
  }
  return a;
}

/** The buttons of the bar for `lang`, in alphabet order — null where the language gets no bar (zh). */
export function indexLetters(lang: string): readonly string[] | null {
  return alphabet(lang)?.order ?? null;
}

// Japanese: the kana row, which is how a Japanese index is cut. Voiced and semi-voiced kana
// decompose onto their plain row (ガ → カ, パ → ハ, ヴ → ウ). The few country names that begin
// with a kanji are read by prefix, longest first: 南極 (なんきょく) is ナ, every other 南… (みなみ) マ.
const JA_KANJI: ReadonlyArray<readonly [string, string]> = [
  ["南極", "ナ"], ["南", "マ"], ["中", "タ"], ["北", "カ"], ["東", "ハ"], ["西", "ナ"], ["日", "ナ"],
  ["韓", "カ"], ["台", "タ"], ["英", "ア"], ["米", "ハ"], ["仏", "ハ"], ["赤", "サ"], ["欧", "ア"],
  ["合", "カ"], ["国", "カ"],
];
// Upper bound of each row in the katakana block (U+30A1–U+30F6), small kana and ッ included.
const JA_ROWS: ReadonlyArray<readonly [number, string]> = [
  [0x30aa, "ア"], [0x30b4, "カ"], [0x30be, "サ"], [0x30c9, "タ"], [0x30ce, "ナ"],
  [0x30dd, "ハ"], [0x30e2, "マ"], [0x30e8, "ヤ"], [0x30ed, "ラ"], [0x30f3, "ワ"],
];
function kanaRow(name: string): string | null {
  for (const [prefix, row] of JA_KANJI) if (name.startsWith(prefix)) return row;
  let cp = name.codePointAt(0) ?? 0;
  if (cp >= 0x3041 && cp <= 0x3096) cp += 0x60; // hiragana → katakana
  const base = String.fromCodePoint(cp).normalize("NFD").codePointAt(0) ?? 0;
  if (base < 0x30a1 || base > 0x30f6) return null;
  if (base >= 0x30f4) return base === 0x30f4 ? "ア" : "カ"; // ヴ (undecomposed), ヵ ヶ
  return JA_ROWS.find(([max]) => base <= max)?.[1] ?? null;
}

// Korean: the initial consonant of the first syllable; doubled consonants file under the plain one.
const KO_INITIALS = "ㄱ ㄱ ㄴ ㄷ ㄷ ㄹ ㅁ ㅂ ㅂ ㅅ ㅅ ㅇ ㅈ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ");
function choseong(name: string): string | null {
  const cp = name.codePointAt(0) ?? 0;
  return cp >= 0xac00 && cp <= 0xd7a3 ? KO_INITIALS[Math.floor((cp - 0xac00) / 588)] : null;
}

/** The letter a name files under in `lang`'s bar, or "#" when its initial is in no letter of it. */
export function indexBucket(name: string, lang: string): string {
  const a = alphabet(lang);
  const text = (name || "").trim();
  if (!a || !text) return "#";
  const key = (lang || "en").split("-")[0];
  if (key === "ja") return kanaRow(text) ?? "#";
  if (key === "ko") return choseong(text) ?? "#";
  const first = [...text].find((ch) => /\p{L}/u.test(ch));
  if (!first) return "#";
  const fold = FOLD[key];
  const up = first.toUpperCase();
  const ch = fold?.[up] ?? up;
  if (a.has.has(ch)) return ch;
  // Peel diacritics off one at a time, so the language's own letter is found before the bare base:
  // vi "Ấ" → "Â" (tone dropped, circumflex kept), de "Ö" → "O", ru "Ё" → "Е", el "Ά" → "Α".
  let d = ch.normalize("NFD");
  while (d.length > 1 && /\p{M}$/u.test(d)) {
    d = d.slice(0, -1);
    const c = d.normalize("NFC");
    if (a.has.has(fold?.[c] ?? c)) return fold?.[c] ?? c;
  }
  return "#";
}

/** Buckets in bar order, "#" last — for a bar that shows only the letters present. */
export function sortBuckets(buckets: Iterable<string>, lang: string): string[] {
  const order = indexLetters(lang) ?? [];
  const rank = new Map(order.map((l, i) => [l, i]));
  return [...new Set(buckets)].sort((x, y) => (rank.get(x) ?? order.length) - (rank.get(y) ?? order.length));
}
