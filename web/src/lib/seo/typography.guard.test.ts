import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

// scripts/lib/wc-typography.mjs writes the house typographic rules down, but the only place
// they were ever ENFORCED was the wc-locales assembler. Everywhere else they drifted, and by
// August 2026 more than half of the German parenthetical dashes were the English em dash.
// Sweeping that once fixes 12'198 places; this gate is what keeps them fixed.
//
// Seven rules, each measured over the whole shipped corpus before it was turned on:
//
//   DASH       18 languages set the parenthetical break with the EN dash " – " (de nl sv da nb
//              is fi hu tr bg cs sk pl sl hr lv lt et); Japanese (2連ダーシ) and Chinese
//              (破折号) use the doubled "——" without spaces; everyone else keeps " — ".
//   QUOTES     Each language its own pair. The table below is the majority form measured in
//              this repo, which matches the national norm in every case.
//   STRAIGHT   … and never the typewriter apostrophe around a nickname. English is the one
//              exception: there the straight pair is the consistent form (39 of them).
//   DEGREE     "24 °C" with a space, never "24°C" — in every language, English included.
//   NBSP       French keeps the protected space before ; : ? ! » and after «.
//   PERCENT    Two groups, and every one of the 34 languages is now in one of them. 28 set a
//              NO-BREAK space ("50 %", ISO 31-0 treats % like any unit); en, ja, ko, zh, ar
//              and fa set none, because a Latin space before the sign is wrong in CJK and
//              reads badly in RTL — and because their own corpus already voted that way
//              (ja/ko/zh 89–91 % tight, ar/fa 65–68 %, English 81 %). Until v1.23.17 only
//              de/fr/tr were gated and the other 30 sat between 9 % and 67 %.
//   UNITS      The metric label a language writes in its PROSE is the one lib/units renders
//              in the chip: ru км/ч, uk км/год, bg км/ч, da/nb km/t, is km/klst, everyone
//              else the SI symbol. Prose and code drifting apart is what this catches.
//   HOMOGLYPH  No Latin letter inside a Cyrillic word. Invisible on screen; it breaks search,
//              sorting and text-to-speech. Thirteen of these were shipped.
//   CONTROL    No C0 control character anywhere — not in shipped prose, and not in a
//              guard's own regex. Two were found: U+0001 had eaten the film title out of
//              the Croatian blurb („Laguna iz filma „““ on the live page,
//              while all 33 other languages carry it), and U+0008 sat where a \b belonged
//              in compare-climate-facts, so that check matched nothing and passed for
//              nine months. This rule reads the TEST files too, because that second kind
//              is the one that never announces itself.
//
// WHAT IS DELIBERATELY EXEMPT — do not "fix" these, they are correct:
//   • English lookup KEYS. In the files that belong wholly to one language
//     (blurb-locales/de.ts, travel-blurbs-data-de.ts …) the key is the English blurb text and
//     keeps the em dash. Only the part after '": "' is a translated value.
//   • Comments. "// GENERATED … — do not edit by hand" is English prose.
//   • Korean corner brackets. wc-locales/ko.json carries 108 「 」 and not one pair of
//     quotation marks, so 「 」 is Korean's house form here and “ ” would be the deviation.
//   • Slovenian and Danish »…«, which is the norm in both languages.
//   • The wc-locales/*.json SOURCES, where the assembler normalises on the way out.

const LIB = resolve(__dirname, "..");
const LANGS = new Set(
  "en de fr es it pt nl pl cs sk sl hr bg ro hu el tr ru uk sv da nb fi is et lv lt ca ar fa ja ko zh vi".split(" "),
);
const EN_DASH = new Set(
  "de nl sv da nb is fi hu tr bg cs sk pl sl hr lv lt et".split(" "),
);
const QUOTE: Record<string, string> = {
  de: "„“", cs: "„“", sk: "„“", et: "„“", hr: "„“", is: "„“", lt: "„“", lv: "„“",
  bg: "„“", da: "„“", sl: "„“", pl: "„”", hu: "„”", ro: "„”",
  tr: "“”", nl: "“”", vi: "“”", zh: "“”", en: "“”",
  // Korean deliberately absent: it runs BOTH forms, and both are right. 낫표 「 」 wraps a
  // title or a name used as a display device (wc-locales writes 「{city}」 108 times, the
  // event copy brackets work titles); 큰따옴표 “ ” quotes a nickname inside a sentence
  // ("Golden Horn", "Queen of the Beaches"). The rule below cannot tell the two apart, so
  // Korean is measured by hand, not gated.
  fr: "«»", ru: "«»", uk: "«»", es: "«»", it: "«»", el: "«»", pt: "«»", nb: "«»",
  ca: "«»", fa: "«»", ar: "«»", sv: "””", fi: "””",
};
const PAIRS = ["„“", "„”", "“”", "«»", "「」"];

function walk(dir: string, out: string[] = [], withTests = false): string[] {
  let entries: string[];
  try { entries = readdirSync(dir); } catch { return out; }
  for (const e of entries) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out, withTests);
    else if (/\.(tsx?|dart|mjs)$/.test(e) && (withTests || !/\.test\./.test(e)) && !/\.g\.dart$/.test(e))
      out.push(p.replace(/\\/g, "/"));
  }
  return out;
}

/** End of a `{…}` block (or, with `[`/`]`, of an array), skipping over strings and comments. */
function blockEnd(src: string, open: number, o = "{", cl = "}"): number {
  let depth = 0, quote: string | null = null, esc = false;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (esc) { esc = false; continue; }
      if (c === "\\") { esc = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
    if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e === -1 ? src.length : e + 1; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === o) depth++;
    else if (c === cl) { depth--; if (!depth) return i + 1; }
  }
  return src.length;
}

/** End of a `[…]` array — FAQ copy is written as `de: [ { q: "…", a: "…" }, … ]`. */
const arrayEnd = (src: string, open: number) => blockEnd(src, open, "[", "]");

function stringEnd(src: string, open: number): number {
  const q = src[open];
  let esc = false;
  for (let i = open + 1; i < src.length; i++) {
    const c = src[i];
    if (esc) { esc = false; continue; }
    if (c === "\\") { esc = true; continue; }
    if (c === q) return i + 1;
  }
  return src.length;
}

/** Every string literal in `text` that is a VALUE, i.e. not followed by a colon.
 *  Scanned, not matched: a regex loses phase on the first apostrophe inside a literal
 *  ("il n'y a donc") and then reports the gap between two strings as if it were one. */
function valueLiterals(text: string): [string, string][] {
  const out: [string, string][] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c !== '"' && c !== "'" && c !== "`") continue;
    const end = stringEnd(text, i);
    const body = text.slice(i + 1, end - 1);
    let j = end;
    while (j < text.length && /\s/.test(text[j])) j++;
    if (text[j] !== ":") out.push([body, c]);
    i = end - 1;
  }
  return out;
}

/** In a whole-language file only the value half of `"key": "value"` is that language. */
function valuesOnly(text: string): string {
  return text.split("\n").map((l) => {
    const s = l.trimStart();
    if (s.startsWith("//") || s.startsWith("*") || s.startsWith("/*")) return "";
    const i = l.indexOf('": "');
    return i < 0 ? (s.startsWith('"') ? "" : l) : l.slice(i + 4);
  }).join("\n");
}

/** Comment lines out, and the value half of any `"English key": "value"` row. */
function commentsOut(text: string): string {
  return text.split("\n").map((l) => {
    const s = l.trimStart();
    if (s.startsWith("//") || s.startsWith("*") || s.startsWith("/*")) return "";
    const i = l.indexOf('": "');
    return i < 0 ? l : l.slice(i + 4);
  }).join("\n");
}

/** Every (language, text) segment a file carries — with the English key half stripped.
 *  A `de: { … }` block holds `"Jaws — Maui tow-in": "Jaws – Maui-Tow-in"`: English key,
 *  German value, two different dashes, and only the second one is German. */
function segments(path: string, src: string, strip = true): [string, string][] {
  const whole = path.match(/(?:^|\/|-)([a-z]{2})\.(?:tsx?|dart|mjs)$/);
  const cut = (t: string) => (strip ? valuesOnly(t) : t);
  if (whole && LANGS.has(whole[1])) return [[whole[1], cut(src)]];
  const out: [string, string][] = [];
  const re = /[\n{,]\s*(["']?)([a-z]{2})\1\s*:\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const lang = m[2];
    if (!LANGS.has(lang)) continue;
    const after = re.lastIndex, c = src[after];
    if (c === "{") out.push([lang, cut(src.slice(after, blockEnd(src, after)))]);
    // An array of `{ q: "…", a: "…" }` rows. Its property names are bare identifiers, so
    // there is no English key half to cut — and valuesOnly() would be WRONG here: it drops
    // every line that starts with a quote, which in an array is the wrapped answer text.
    // Only comments go.
    else if (c === "[") out.push([lang, strip ? commentsOut(src.slice(after, arrayEnd(src, after))) : src.slice(after, arrayEnd(src, after))]);
    else if (c === '"' || c === "'" || c === "`") out.push([lang, src.slice(after, stringEnd(src, after))]);
  }
  return out;
}

// Die mobile App faellt unter dieselben Regeln, hat aber keinen eigenen Testlauf dafuer:
// CI fuehrt `flutter analyze` und `flutter test` aus, und keines von beiden sieht
// Typografie. Der Store-Eintrag ist ausgerechnet der Text, den Nutzer VOR der Installation
// lesen — er trug 323 falsche Striche, bis das hier gemessen wurde. Fehlt das Verzeichnis
// (Teil-Checkout), bleibt der Waechter auf der Web-Flaeche.
const MOBILE = resolve(__dirname, "..", "..", "..", "..", "mobile");
const FILES = [
  ...walk(LIB),
  ...walk(join(MOBILE, "lib", "core", "l10n")),
  ...walk(join(MOBILE, "lib", "features", "ai", "domain")),
  ...walk(join(MOBILE, "store")),
];

// Wie FILES, aber MIT den Testdateien: die Steuerzeichen-Regel muss auch die Waechter
// selbst lesen koennen — dort richtet ein Steuerzeichen den stillen Schaden an.
const ALL_FILES = [
  ...walk(LIB, [], true),
  ...walk(join(MOBILE, "lib", "core", "l10n"), [], true),
  ...walk(join(MOBILE, "lib", "features", "ai", "domain"), [], true),
  ...walk(join(MOBILE, "store"), [], true),
];

describe("localisation typography", () => {
  // Ein Waechter, der nichts mehr liest, ist gruen und wertlos. Diese Zeile faellt aus,
  // sobald der Dateilauf ins Leere greift — etwa weil ein Verzeichnis umzieht.
  it("actually reads the corpus it claims to guard", () => {
    expect(FILES.length).toBeGreaterThan(600);   // sind zurzeit 700
    if (existsSync(join(MOBILE, "store"))) {
      expect(FILES.some((f) => f.includes("/mobile/store/"))).toBe(true);
      expect(FILES.some((f) => f.includes("/mobile/lib/core/l10n/"))).toBe(true);
    }
    // Sprachtexte als ARRAY (`de: [ { q, a }, … ]`) blieben bis v1.26.72 ungelesen — die
    // FAQ von pro-faq, climate-risk-hub-l10n und view-seo lief an allen Regeln vorbei.
    let arrays = 0;
    for (const p of FILES)
      arrays += segments(p, readFileSync(p, "utf8"), false).filter(([, t]) => t.startsWith("[")).length;
    expect(arrays).toBeGreaterThan(50);
  });

  it("sets the parenthetical dash the way each language does", () => {
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"))) {
        const CJK_DASH = lang === "ja" || lang === "zh";
        const want = EN_DASH.has(lang) ? " – " : CJK_DASH ? "——" : " — ";
        // The doubled-dash languages have TWO ways to get this wrong, and only the first was
        // ever gated. The second — the doubled dash with a half-width space still clinging to
        // it — is what a draft looks like when " — " was hand-replaced by "——" and the
        // trailing space stayed: 42 Japanese whole-country titles shipped as
        // 「中国の寒波—— リアルタイムランキング」 while 323 siblings under the SAME key had no
        // space. The rule above could not see them, because "—— " does not contain " — ".
        //
        // Chinese sat at 532 clean to 15 and was fixed the same way (v1.28.21: 巴西的霜冻——实时排行).
        // GB/T 15834 sets the 破折号 two ems wide — the width IS the gap — and allows nothing
        // between it and the following text, so the space is a setting error, not a variant.
        // Turning zh on cost 35 further places OUTSIDE wc-locales, which the assembler never
        // sees: the hub titles, the AQI and pollen bands, three city portraits and all 17
        // feature lines of the Chinese store listing.
        //
        // Note WHAT is matched: a dash WITH A SPACE beside it, never a bare U+2014. A tight
        // single dash is the 连接号 (北京—上海, 2026—2027) and must stay single — widening one
        // of those to "——" would be a new error, not a fix.
        //
        // U+2015 HORIZONTAL BAR renders like the em dash but is a different codepoint, so the
        // rule below could not see it: four Japanese news titles shipped as 「露点 ― …」 with
        // half-width spaces, the Latin shape, against 1'243 house-form 「——」. It is listed only
        // for ja — the doubled 「――」 that the beach prose uses is the same glyph pair as 「——」
        // and reads correctly, so only the SPACED single bar counts as the defect. Chinese is
        // left out of it on a count, not on a hunch: U+2015 appears 30 times under lib/seo and
        // mobile/store, and NOT ONCE inside a zh segment.
        const wrong = EN_DASH.has(lang) ? [" — "]
          : lang === "ja" ? [" — ", "—— ", " ——", " ― "]
          : lang === "zh" ? [" — ", "—— ", " ——"] : [];
        for (const w of wrong) {
          const i = text.indexOf(w);
          if (i < 0) continue;
          // Only a value counts — the key half of a whole-language file is English.
          bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")} wants "${want.trim()}": …${text.slice(Math.max(0, i - 34), i + 34).replace(/\s+/g, " ")}…`);
        }
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });

  it("closes a parenthetical break with the dash the language opened it with", () => {
    // Die Regel darueber sucht " — " mit Leerzeichen auf BEIDEN Seiten. Der haeufigste
    // Rest-Befund sieht anders aus: der Einschub wird mit „ – " geoeffnet und mit „ —, "
    // geschlossen — Geviertstrich direkt vor dem Komma, also ohne Leerzeichen danach. Elf
    // Stellen standen so im deutschen Korpus (i18n-extra, view-seo, hub-i18n, drei
    // Stadtportraets …), und keine davon hat die Regel oben je gesehen.
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"))) {
        if (!EN_DASH.has(lang)) continue;
        const m = /\s—[,.;:!?)]/u.exec(text);
        if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")} wants "–": …${text.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, " ")}…`);
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });

  it("uses the quotation marks of the language, not of the source it was drafted from", () => {
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"))) {
        const home = QUOTE[lang];
        if (!home) continue;
        for (const pair of PAIRS) {
          if (pair === home) continue;
          // No space right after the opener or before the closer. Without that the pattern
          // reaches across two neighbouring quotations: the Danish sentence »mushiatsui« er
          // et selvstændigt ord ved siden af »atsui« puts a whole clause between one closing
          // and the next opening mark, and the match would be that clause.
          const NS = "[^ \\t\\n]";
          const m = new RegExp(`${pair[0]}(?:${NS}[^${pair[0]}${pair[1]}]{0,58}${NS}|${NS})${pair[1]}`, "u").exec(text);
          if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")} wants ${home}: ${m[0].slice(0, 44)}`);
        }
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });

  it("never closes a low opening quote with the typewriter mark", () => {
    // The rule above only sees a WRONG PAIR — „…“ against „…”. It is blind to half a pair:
    // „bloedregen\" opens correctly and then closes with the escaped ASCII quote, because the
    // draft was written with straight quotes inside a double-quoted literal and only the
    // opener got converted. Sixteen of these shipped (lv, is, bg, cs, hr, sl, nl, da) until
    // v1.26.78, including „Kölle Alaaf\" in four event-copy files at once.
    // Measured on the RAW segment: the escaped quote is exactly what valuesOnly() would cut at.
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"), false)) {
        // Der ESCAPE `\"` ist nur die eine Haelfte des Befundes. In einem TEMPLATE-Literal
        // (Backtick) steht die Schreibmaschinen-Anfuehrung ROH mitten im Satz, und dieselbe
        // Regel lief daran vorbei: „Blutregen" und „gefuehlt" standen so in
        // news-topics-locales.ts, bis das hier im September 2026 gemessen wurde.
        for (const m of text.matchAll(/„[^“”"\n]{1,60}(?:\\")/gu))
          bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")} wants ${QUOTE[lang] ?? "its own pair"}: ${m[0]}`);
        // …und das GANZ gerade Paar, das gar nicht erst mit „ anfaengt. In event-copy/de.ts
        // standen \"Staedtlein aus Holz und Tuch\" und \"Koelle Alaaf\" so im Fliesstext.
        // Englisch ist ausgenommen: dort ist das gerade Paar die Hausform (39 Stueck).
        if (lang !== "en" && QUOTE[lang])
          for (const m of text.matchAll(/\\"[^"\n]{1,60}\\"/gu))
            bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")} wants ${QUOTE[lang]}: ${m[0].slice(0, 44)}`);
        for (const m of text.matchAll(/„[^“”"\n]{1,60}"/gu))
          bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")} wants ${QUOTE[lang] ?? "its own pair"}: ${m[0]}`);
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("keeps the space in front of the degree sign", () => {
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"))) {
        // U+2103 ℃ is a single codepoint for the whole unit, so it slips past a rule that looks
        // for a digit followed by "°C": four Japanese strings shipped as 「約6.5℃」 against 451
        // house-form 「 °C」. It is a legitimate Japanese unit block (JIS X 0208), so this is a
        // house-form rule, not a correctness one — which is why it is gated for JAPANESE ONLY.
        // Chinese and Korean still carry it (pro-faq.ts), and turning the gate on for them would
        // mean editing two languages that no native reader has looked at. Their turn, their gate.
        const m = (lang === "ja" ? /[0-9}](?:°C|℃)|℃/u : /[0-9}]°C/u).exec(text);
        if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")}: …${text.slice(Math.max(0, m.index - 26), m.index + 12).replace(/\s+/g, " ")}…`);
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });

  it("draws a Japanese number range with the wave dash, not the en dash", () => {
    // Ein Bereich zwischen zwei Zahlen wird im Japanischen mit der Wellenlinie 〜 (U+301C)
    // gezogen: die JMA schreibt ihre Normalperiode 「1991〜2020年」, und der Bestand dieses
    // Hauses schreibt es genauso. Gemessen am 20.09.2026 über alle 33'809 japanischen Werte:
    // Skalen und Messbereiche 66 mit 〜 gegen 15 mit –; und `i18n-locales/ja.ts` trug
    // 「1991〜2020年平年比」 wörtlich neben dem 「1991–2020年比」 aus
    // `climate-change-locales/ja.ts`. Die – Formen standen in zh.ts, ko.ts, de.ts und fr.ts auf
    // DENSELBEN Zeilennummern — Vorlagenrest, keine Wahl. Zwei japanische Gegenleser haben die
    // 35 vorgeschlagenen Werte unabhängig geprüft und 35 getragen.
    //
    // NUR ja, wie die ℃-Regel darüber. Chinesisch (波浪号 ～, U+FF5E) und Koreanisch führen
    // dieselbe Konvention, aber kein Muttersprachler hat sie hier gelesen — ihre Reihe, ihr Tor.
    //
    // Der Strich mit ZWEI ENDEN, nie ein Gedankenstrich: links eine Ziffer oder ein
    // Platzhalter-Ende, rechts eine Ziffer oder ein Platzhalter-Anfang. Deshalb ist
    // 「p10–p90」 automatisch ausgenommen (rechts steht ein Buchstabe) — beide Leser halten das
    // Quantil-Etikett für richtig, es ist ein Paar von NAMEN, kein Zahlenbereich.
    //
    // Und die Stelle, die der CODE baut, sieht diese Regel NICHT: 34 Stellen in 22 Dateien
    // setzten den Strich beim Rendern zusammen. Dafür gibt es `numRange`/`wideRange` in
    // lib/i18n-punctuation.ts; der Wächter dazu steht in i18n-punctuation.test.ts.
    const RANGE = /(?<=[0-9])[  ]?–[  ]?(?=[0-9{])|(?<=\})[  ]?–[  ]?(?=[{0-9])|(?<=月)–(?=[0-9])/u;
    // Ausgenommen: ein rein LATEINISCHES Quellen-Token. 「（ERA5 1991–2020）」 nennt den Namen
    // eines Datensatzes so, wie ECMWF ihn schreibt; beide Leser haben diesen einen Wert
    // ausdrücklich verworfen. Der Strich gehört dort zum Token, nicht zum japanischen Satz.
    const LATIN_SOURCE = /ERA5 1991–2020/u;
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"), false)) {
        if (lang !== "ja") continue;
        for (const [body] of valueLiterals(text)) {
          const probe = body.replace(LATIN_SOURCE, "");
          const m = RANGE.exec(probe);
          if (m) bad.push(`[ja] ${p.split("/").slice(-2).join("/")} wants 〜: …${probe.slice(Math.max(0, m.index - 24), m.index + 22)}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("never writes a temperature without the degree sign at all", () => {
    // The rule above catches "24°C" — the missing SPACE. It does not catch "40 C", the missing
    // SIGN, because that is not a temperature expression as far as it is concerned. One of the
    // hand-written airport paragraphs shipped exactly that, and it would have travelled into 34
    // languages untouched: translators are told to carry numbers and units over unchanged.
    //
    // Deliberately narrow. Only "<number> C" and "<number> F" directly before a word boundary,
    // which in this corpus is always a temperature. "5 CET", "2 Cs" and "40 Celsius" do not
    // match, and neither does a runway like "13/31 C".
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"))) {
        const m = /\d\s(?:C|F)(?![\p{L}\p{N}°])/u.exec(text);
        if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")}: …${text.slice(Math.max(0, m.index - 30), m.index + 14).replace(/\s+/g, " ")}…`);
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });

  it("keeps the French protected space in front of ; : ? ! » and after «", () => {
    // French sets a non-breaking space before the two-part punctuation marks and inside
    // guillemets. The copilot tables have carried it at 100 % all along; the rest of the
    // surface was at 88 % (721 : 99) until this was swept.
    //
    // FALLE: some sources write the space as the ESCAPE "\u00a0". Read raw, the character
    // in front of the semicolon is then the digit 0 — the rule would fire and insert a
    // SECOND space. The escapes are resolved before measuring.
    // Measured on the string LITERALS, not on the raw segment: `{ clear: "dégagé" }` puts a
    // structural colon right after the key, and a text-level rule would flag every one.
    const OFFENDING = /[^\s\u00a0\u202f][ ]?[;?!»]|[^\s\u00a0\u202f][ ]?:(?![\d/])|«[ ][^\s\u00a0\u202f]/u;
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8").split("\\u00a0").join("\u00a0").split("\\u202f").join("\u202f");
      // RAW segment: valuesOnly() cuts each line at '": "' and leaves the quotes
      // unbalanced, which throws the literal scanner out of phase. valueLiterals()
      // does the key/value split itself.
      for (const [lang, text] of segments(p, src, false)) {
        if (lang !== "fr") continue;
        for (const [body] of valueLiterals(text)) {
          const m = OFFENDING.exec(body);
          if (m) bad.push(`[fr] ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 40), m.index + 18).replace(/\s+/g, " ")}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("writes the French protected space as U+00A0, not the narrow U+202F", () => {
    // The rule above accepts either no-break space, because both protect the colon from a
    // line break and both were already in the corpus. That tolerance is what let a second
    // convention grow: the city-profile campaign drafted batches 01–18 with the NARROW
    // no-break space U+202F while the other 160 French tables used U+00A0 — 2'775 against
    // 417, and nothing on screen tells the two apart.
    //
    // U+00A0 is the house form for the same reason it is everywhere else: scripts/lib/
    // wc-typography.mjs inserts it, so every wc-locales batch that ships from now on
    // carries it, and a hand-written table that carries the other one can only drift.
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8").split("\\u202f").join("\u202f");
      for (const [lang, text] of segments(p, src, false)) {
        if (lang !== "fr") continue;
        for (const [body] of valueLiterals(text)) {
          const i = body.indexOf("\u202f");
          if (i >= 0) bad.push(`[fr] ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, i - 40), i + 18).replace(/\s+/g, " ")}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("writes the in-word apostrophe straight, in every language that has one", () => {
    // "l'été" and "l’été" render almost identically and sort differently, and the same city
    // profile page carried both: batches 01–15 of the city-profile campaign were drafted with
    // the typographic ’ (3'348 of them) while the rest of the French surface — and batches 17
    // and 18 of the SAME campaign — used the straight one (13'607).
    //
    // Straight is the house form, and not by a vote: scripts/lib/wc-typography.mjs already
    // normalises ’ → ' between two letters for every language on the way out of the assembler,
    // so the only tables that could hold a curly one are those the assembler never touches.
    //
    // In-word only. A ’ used as a closing quotation mark has a space or a punctuation mark on
    // one side of it, and French quotes with « » anyway — that is the rule two above.
    //
    // WIDENED 29.09: the French sweep fixed only French. Measured across the 22 city-profile
    // batches, the same defect sat untouched in four more languages — and in the same batches
    // 01–15 this comment already names:
    //     fr     0 curly / 5,582 straight   (swept)
    //     tr 1,439 / 589 · it 1,800 / 1,494 · ca 2,381 / 2,955 · nl 14 / 3
    // 5,634 in-word curly apostrophes, and Catalan was mixed WITHIN batches — batch-01 curly,
    // batch-02 straight. Exactly the state described above, "the same city profile page carried
    // both", just in another language. Swept and gated here.
    //
    // The entry point was a report from the Turkish translator of batch 24, who reached the
    // right conclusion from the wrong rule: he cited the TURKISH test below, and that one
    // deliberately accepts both forms (its regex is ['’]) because it measures presence, not
    // shape. The argument that carries is the one in this comment — the assembler normalises
    // ’ → ' for every language, so a curly one only survives where the assembler never looks.
    const CURLY_LANGS = new Set(["fr", "it", "ca", "tr", "nl"]);
    // PROSE ONLY, and this one nearly went wrong. Widening the rule immediately reached into
    // place-region-exonyms.ts, where the curly apostrophe is PART OF THE NAME and not an
    // elision: Ma’rib and Ma’an carry the hamza, Ta’ Xbiex and Ta’ Kerċem are Maltese (that
    // file says so itself — "Der gehoert zum Namen und bleibt in lateinischer Schrift"),
    // Homyel’ Voblasc’ carries the Belarusian soft sign, and Сакар’я is ordinary Ukrainian
    // orthography. A blanket sweep would have corrupted every one of them.
    //
    // The Turkish test below describes this exact failure — "the guard nearly caused the damage
    // it exists to prevent" — and it is worth repeating: an apostrophe inside a NAME is data,
    // an apostrophe inside a SENTENCE is typography. Only the second one has a house form.
    // Where the rule deliberately STOPS, and it is not laziness — outside the city-profile
    // batches the locale files mix two classes in one file, and only one of them has a house
    // form:
    //   • place-region-exonyms.ts — Ma’rib, Ma’an (hamza), Ta’ Xbiex and Ta’ Kerċem (Maltese,
    //     and that file says so itself), Homyel’ Voblasc’ (Belarusian soft sign), Сакар’я
    //     (ordinary Ukrainian). Every one of those is DATA. A blanket sweep corrupts them.
    //   • mountains-l10n.ts — 48 curly apostrophes, the first of which is "Τα’ Ντμέιρεκ", the
    //     Greek transliteration of Maltese Ta' Dmejrek. Beside it sit real Turkish case endings
    //     in prose (Ruanda’nın). One file, both classes.
    //   • nowcast-site-facts-locales.ts — two genuine Dutch elisions (zo’n), same defect as the
    //     batches, but not worth a per-field exception on its own.
    //
    // An apostrophe inside a NAME is data; an apostrophe inside a SENTENCE is typography. Only
    // the second has a house form. Separating them needs a per-field rule per file, and until
    // somebody writes it this guard covers the surface where the distinction is unambiguous.
    // The Turkish test below records the same near-miss: "the guard nearly caused the damage it
    // exists to prevent".
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"), false)) {
        if (!CURLY_LANGS.has(lang)) continue;
        // fr keeps the repo-wide reach it already had and passed. The four languages added on
        // 29.09 are gated to the city-profile batches, which is exactly where the 5,634 places
        // were measured and swept — see the note above for why the rule stops there.
        if (lang !== "fr" && !/city-desc-overrides/.test(p)) continue;
        for (const [body] of valueLiterals(text)) {
          const m = /\p{L}\u2019\p{L}/u.exec(body);
          if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 40), m.index + 18).replace(/\s+/g, " ")}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("sets a bracket in Japanese and Chinese prose full-width", () => {
    // Japanese and Chinese set a parenthetical with the FULL-WIDTH bracket （）; the half-width
    // pair leaves a visible gap in a run of CJK glyphs, which are all one em wide.
    //
    // The rule comes from the corpus, not from me — the same way the Turkish apostrophe was
    // settled. Measured before the sweep: 514 full-width against 7 half-width, 98.5 % in ja and
    // 98.8 % in zh. Seven strays against five hundred is not a second convention.
    //
    // Only a bracket that DIRECTLY follows a CJK glyph. After Latin text the half-width pair is
    // correct and common in these same strings — "PM2.5 (µg/m³)" must not be touched.
    const AFTER_CJK = /[぀-ヿ一-鿿]\(/u;
    const bad: string[] = [];
    for (const p of FILES) {
      for (const [lang, text] of segments(p, readFileSync(p, "utf8"), false)) {
        if (lang !== "ja" && lang !== "zh") continue;
        for (const [body] of valueLiterals(text)) {
          const m = AFTER_CJK.exec(body);
          if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 24), m.index + 22)}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("does not quote a nickname with the straight typewriter apostrophe", () => {
    // The English source writes nicknames in straight single quotes ('Venice of Languedoc')
    // and that is its consistent form — 39 of them, no typographic pair anywhere. German and
    // French converted every one when translating (44:0 and 39:0); Swedish, Danish, Dutch and
    // Turkish converted only some, so the same table carried both forms side by side.
    // English is exempt; everyone else uses their own pair.
    // The in-word apostrophe ("Phuket'te", "l'air") is not touched: the opener has to follow
    // a space or the start, the closer to sit before a space or a punctuation mark.
    const OPEN_CLOSE = /(^|[\s(«»„“”—–-])'([^']{2,70})'(?=[\s.,;:!?)»«„“”—–]|$)/u;
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src, false)) {
        if (lang === "en" || !QUOTE[lang]) continue;
        for (const [body, delim] of valueLiterals(text)) {
          // In a single-quoted Dart or JS literal the apostrophe is the delimiter, not text.
          if (delim !== '"') continue;
          const m = OPEN_CLOSE.exec(body);
          if (m) bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")}: ${m[0].trim().slice(0, 50)}`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("writes the percent sign the way the language does", () => {
    // Every language is gated now, in one of two groups. Until v1.23.17 only de/fr/tr were,
    // because only they had a house form; the other 30 sat between 9 % and 67 % spaced,
    // which is not a convention but the absence of one. That sweep picked a side for each.
    //
    // TIGHT is not an oversight. A Latin space before the sign is simply wrong inside CJK
    // text, and awkward in RTL — and these six had already voted: ja/ko/zh ran 89–91 %
    // tight, ar/fa 65–68 %, English 81 %. They were unified toward their OWN majority.
    //
    // The spaced group takes the NO-BREAK space specifically, so "45" and "%" can never
    // land on two lines. A plain space is therefore also a failure here, not just a miss.
    const TIGHT = new Set(["en", "ja", "ko", "zh", "ar", "fa"]);
    const NBSP = String.fromCharCode(0x00a0);
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8").split("\\u00a0").join(NBSP).split("\\u202f").join("\u202f");
      for (const [lang, text] of segments(p, src, false)) {
        if (!LANGS.has(lang)) continue;
        const tight = TIGHT.has(lang);
        for (const [body] of valueLiterals(text)) {
          // A measurement is a digit or a placeholder close, then optional spacing, then %.
          const m = new RegExp(`[\\d}]([ ${NBSP}\u202f]*)[%\u066a]`, "u").exec(body);
          if (!m) continue;
          const gap = m[1];
          const ok = tight ? gap === "" : gap === NBSP;
          if (ok) continue;
          const what = tight ? "should be tight" : gap === "" ? "missing the no-break space" : "wrong spacing";
          bad.push(`[${lang}] ${what} — ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 34), m.index + 10).replace(/\s+/g, " ")}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("renders the metric unit the way the language writes it in prose", () => {
    // The break this catches is not inside one string, it is BETWEEN the chip and the
    // sentence under it: a Russian summary read "15 км/ч" while the tile above said
    // "15 km/h", because lib/units emitted the SI symbol for all 34 languages.
    //
    // The table is the same one lib/units carries, and it is read off the corpus rather
    // than a dictionary — a language only appears once its own prose votes for it.
    const NATIVE: Record<string, string[]> = {
      ru: ["км/ч"], uk: ["км/год"], bg: ["км/ч"], da: ["km/t"], nb: ["km/t"], is: ["km/klst"],
    };
    // What each of those must NOT contain any more: the symbol it was unified away from.
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src, false)) {
        const want = NATIVE[lang];
        if (!want) continue;
        for (const [body] of valueLiterals(text)) {
          // "km/h" only counts as a defect when it stands as a UNIT, i.e. right after a
          // number or a placeholder close — never inside a URL or an English key fragment.
          const m = /[\d}][ \u00a0]?(km\/h)(?![\p{L}\p{N}/])/u.exec(body);
          if (!m) continue;
          bad.push(`[${lang}] writes ${want[0]} in prose but km/h here — ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 30), m.index + 14).replace(/\s+/g, " ")}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
    // Eigene Frist, siehe die Begruendung an der tuerkischen Apostroph-Regel weiter unten:
    // auch diese laeuft ueber JEDE Datei und fiel unter Last aus Zeitgruenden aus.
  }, 300_000);

  it("dasselbe fuer Laenge, Entfernung, Niederschlag und Schnee", () => {
    // Der Test darueber prueft NUR "km/h". Genau deshalb konnten 54 bulgarische Token
    // jahrelang gruen bleiben, obwohl lib/units fuer bg "м", "км", "мм" und "см" fuehrt
    // und der Kommentar dort verlangt: "fix the prose outliers in the same pass".
    // Gefunden wurde es erst, als die PROSA gegen sich selbst gezaehlt wurde — derselbe
    // Satz stand dreimal lateinisch und dreimal kyrillisch.
    //
    // Nur die drei kyrillischen stehen hier, und zwar mit Zahlen: nach dem Durchgang vom
    // 27.09.2026 schreibt ru 44:0, uk 44:0 und bg 24:0 seine Laenge in eigener Schrift.
    // NICHT dabei:
    //   fa — steht in units.ts mit `length: "متر"` (Korpus 26:18), hat aber noch 18
    //        lateinische Meter in den Windenergie-Texten. Das braucht einen persischen
    //        Leser, keinen Test, der ihn vorwegnimmt.
    //   el, zh, ja, ar — stimmen 2:42, 11:23, 0:7 und 12:17 fuer das SI-Zeichen. Ihre
    //        lateinische Schreibung ist ein Befund, kein Versaeumnis.
    const NATIVE: Record<string, Record<string, string>> = {
      ru: { "m/s": "м/с", km: "км", mm: "мм", cm: "см", m: "м" },
      uk: { "m/s": "м/с", km: "км", mm: "мм", cm: "см", m: "м" },
      bg: { "m/s": "м/с", km: "км", mm: "мм", cm: "см", m: "м" },
    };
    // Laengste Form zuerst, sonst frisst "m" das "m/s". Die Nachschau haelt zusammen-
    // gesetzte Formen heraus (m³/s, µg/m³, hPa, W/m²) — fuer die gibt es im bulgarischen
    // Fachweb keine etablierte kyrillische Schreibung, und das ist eine eigene Frage.
    const UNIT = /[\d}][  ]?(m\/s|km|mm|cm|m)(?![\p{L}\p{N}/²³°])/u;
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src, false)) {
        const want = NATIVE[lang];
        if (!want) continue;
        for (const [body] of valueLiterals(text)) {
          const m = UNIT.exec(body);
          if (!m) continue;
          const soll = want[m[1]];
          if (!soll) continue;
          bad.push(
            `[${lang}] schreibt ${soll} in der Prosa, hier aber ${m[1]} — ${p.split("/").slice(-2).join("/")}: …${body
              .slice(Math.max(0, m.index - 30), m.index + 14)
              .replace(/\s+/g, " ")}…`,
          );
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });

  it("has no Latin letter hiding inside a Cyrillic word", () => {
    const bad: string[] = [];
    for (const p of FILES) {
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src)) {
        for (const m of text.matchAll(/[\p{L}\p{M}]{2,}/gu)) {
          const w = m[0];
          if (!/[Ѐ-ӿ]/u.test(w) || !/[A-Za-zÀ-ÿ]/u.test(w)) continue;
          // "\nСпасибо" — the escape's own "n" glued to the word that follows it.
          if (/^n[Ѐ-ӿ]/.test(w) && text[m.index - 1] === "\\") continue;
          bad.push(`[${lang}] ${p.split("/").slice(-2).join("/")}: ${w}`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
    // Eigene Frist: Diese Regel laeuft mit einem Zeichen-Regex ueber JEDE Datei und ist die
    // teuerste im Waechter — auf einem unbelasteten Rechner 5 s, neben anderen Testdateien
    // ueber 20 s. Mit der Standardfrist faellt sie dann aus Zeitgruenden und nicht wegen
    // eines Befundes, was schlimmer ist als eine langsame Regel.
  }, 120_000);
  it("keeps the Turkish apostrophe between a proper noun and its case ending", () => {
    // Turkish writes "Avrupa'nın", "ABD'de", "La Paz'ın" — but NOT before a derivational
    // suffix ("Faslı" = Moroccan, correctly bare). No word list can decide that, and two
    // earlier attempts proved it: a bare suffix list flagged 10'935 places because ordinary
    // Turkish words end the same way, and "does this word appear with an apostrophe
    // anywhere" fell for substrings (Blanc/Blanca, Lima/Limanı) and for derivations.
    //
    // What the corpus CAN settle is self-consistency: the SAME word with the SAME ending,
    // written both ways. That is an inconsistency by construction, not a judgement call —
    // 174 such pairs existed before the v1.23.21 sweep.
    const T = "A-Za-zÇĞİIÖŞÜçğıöşüÂÎÛâîû";
    const SUF = "(?:n?[dt][ae]ki|n?[dt][ae]n|n?[dt][ae]|[yn]?[ıiuü]n[ae]?|[yn][ae]|[yn][ıiuü])";
    // These five carry BOTH senses for real, and the difference is semantic — it hangs on
    // the naming word in front. Neither form is a defect; do not "unify" them.
    //   "Kayalık Dağlar'da" (the Rockies) vs "dağlarda rüzgâr" (in the mountains)
    //   "Dünya'nın Güneş'e en yakın" (the planet) vs "dünyanın herhangi bir noktası"
    //   "Orta Doğu'nun" (the Middle East) vs "Doğunun canavarı" (the east)
    //   "Büyük Ada'nın" (the Big Island) vs "adanın en sevilen plajı" (the island)
    //   "Sarı Deniz" (the Yellow Sea) vs "denizin sıcağı" (the sea)
    //
    // The MONTH names belong here for a different reason, and it is a rule rather than a
    // judgement: TDK attaches the suffix WITHOUT an apostrophe unless the month carries a
    // specific date. "28 Aralık'tan" (from 28 December) takes one; "Aralıktan nisana" (from
    // December to April) does not. Both forms sit in this corpus, both correct.
    //
    // Worth writing down because the guard nearly caused the damage it exists to prevent: it
    // flagged the pair, and the obvious move — make the new text match the old — would have
    // introduced five errors into text that was right. The guard reports an INCONSISTENCY; it
    // does not know which side is wrong, and the answer here was the older one.
    const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
      "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
    // `Orman` and `Güney` joined the list on 02.10., when 136 apostrophes were set in the Turkish
    // mountain blurbs and the new apostrophe forms paired with bare forms that had been sitting
    // there unseen — the same threshold effect, running the other way. Both are everyday nouns:
    //   • `Ormanın koruduğu bu yöre` (batch-09) and `Ormanın Karayipler ile buluştuğu yer`
    //     (travel-blurbs-data-tr) are "the forest's", while `Orman'ın` is right for Kara Orman.
    //   • `Güneyin Matterhorn'u` (mountains-l10n) is "the Matterhorn OF THE SOUTH" — `güney` is a
    //     common noun exactly as `doğu` already in this list is.
    const DUAL_SENSE = new Set(["Ada", "Dağlar", "Deniz", "Doğu", "Dünya", "Orman", "Güney", ...MONTHS]);
    // Accidental look-alikes: the bare genitive -ın/-in/-un/-ün collides with everyday
    // Turkish words. "Baskın" is "raid/dominant", NOT "Bask" + "ın".
    // `Ayın` is "of the MONTH" (`ay` + genitive, hub-faq-locales: "Ayın ortalama yağış toplamı"),
    // not "of the Moon" — `Ay'ın` with the apostrophe is the celestial body. Same accidental
    // look-alike as `Karın`/`Yakın` below, and it only surfaced once `Ay'ın` existed to pair with.
    const HOMONYM = new Set(["Baskın", "Karın", "Yakın", "Sakın", "Takın", "Bakın", "Çıkın", "Satın", "Ayın"]);

    const withA = new Map<string, number>(), without = new Map<string, number>();
    const rw = new RegExp(`(?<![${T}])([A-ZÇĞİÖŞÜ][${T}]*)['’](${SUF})(?![${T}])`, "gu");
    const rn = new RegExp(`(?<![${T}])([A-ZÇĞİÖŞÜ][${T}]*?)(${SUF})(?![${T}])`, "gu");
    for (const p of FILES) {
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src)) {
        if (lang !== "tr") continue;
        let m: RegExpExecArray | null;
        while ((m = rw.exec(text))) { const k = `${m[1]}|${m[2]}`; withA.set(k, (withA.get(k) ?? 0) + 1); }
        while ((m = rn.exec(text))) {
          // A capital at the start of a sentence says nothing about whether the word is a
          // proper noun: "Vadinin biçimi…" (the valley's shape) is correct Turkish and must
          // not be read as a missing apostrophe on a name. Only mid-sentence capitals count.
          if (/(?:^|[.!?:][»”“'")\]]?\s*|[«„“”'"(\[]\s*)$/u.test(text.slice(0, m.index))) continue;
          // Keyed on the WHOLE WORD, not on stem|suffix, and that is the whole point: the two
          // regexes do not split at the same place, so a stem|suffix key could never pair them.
          // `rw` splits at the APOSTROPHE and yields ("Dağları", "na"); `rn` is non-greedy and
          // pulls the possessive -ı into the ending, yielding ("Dağlar", "ına"). Two keys that
          // never meet — so every inconsistency on a proper noun ending in -ları/-leri was
          // systematically invisible, and making `rn` greedy does not help either (it would read
          // "Havzasının" as ("Havzasın", "ın") while `rw` says ("Havzası", "nın")).
          // Measured when this was found: the phrase is app-wide 320x WITH the apostrophe and
          // exactly 1x without, and the guard was green. `Dağlar` additionally sits in
          // DUAL_SENSE, which hid the gap a second time.
          without.set(m[0], (without.get(m[0]) ?? 0) + 1);
        }
      }
    }
    const bad: string[] = [];
    for (const [k, n] of withA) {
      const [w, s] = k.split("|");
      // The apostrophe-less counterpart is looked up as the FULL WORD (see the comment at the
      // `without` map): `w + s` is split-independent and pairs the two regexes correctly.
      const plain = w + s;
      if (DUAL_SENSE.has(w) || HOMONYM.has(plain) || !without.has(plain)) continue;
      bad.push(`[tr] ${w}'${s} (${n}x) and ${plain} (${without.get(plain)}x) both occur — one of them is wrong`);
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
    // Eigene Frist, aus demselben Grund wie bei der teuren Regel weiter oben: diese hier
    // laeuft ZWEI Regexe ueber jedes tuerkische Segment JEDER Datei und ist die zweitteuerste
    // im Waechter. Am 09.10.2026 fiel sie mit der Standardfrist von 20 s aus; mit 300 s lief
    // dieselbe Datei in rund 140 s GRUEN durch — also eine Zeit- und keine Befundfrage.
    //
    // WORAN DIE ZEIT LAG, ehrlich gesagt: NICHT eindeutig am tuerkischen Ortslayer desselben
    // Tages (tr-city-facts, tr-city-copy, tr-ek, rund 1.400 Zeilen tuerkische Prosa dazu).
    // Auf dem Rechner liefen zur Messung DREI weitere Sitzungen mit eigenen vitest-Laeufen
    // und Next-Dev-Servern, und unter dieser Last fielen zehn Regeln dieser Datei aus — auch
    // solche, die mit Tuerkisch nichts zu tun haben. Der Zuwachs ist also hoechstens ein
    // Teil der Ursache; die Frist steht gegen BEIDE.
  }, 300_000);
  it("writes English in the one variant the corpus actually uses — British", () => {
    // The app ships ONE English. There is no en-GB and no en-US table: hreflang names only
    // "en" plus x-default, and en-US/en-GB appear solely as BCP-47 tags handed to Intl.
    // So the question was never which of two variants wins, but whether the one is
    // consistent — and measured on UNIQUE strings it was already British by a wide margin:
    //
    //   place blurbs 84:10 · SEO views 25:0 · news 16:0 · FAQ 1:0 · UI 3:13 · total 139:33
    //
    // Every SEO-visible surface read 100 % British; the American minority sat in a handful
    // of UI labels and one batch of blurb titles. v1.23.22 unified those 20 places.
    //
    // Counting on unique strings matters: a blurb title is the lookup KEY in all 33 language
    // files, so a raw occurrence count reports every phrase 33 times and turns twenty places
    // into a seven-hundred-place campaign that isn't there.
    const BRITISH: Record<string, string> = {
      color: "colour", colors: "colours", colored: "coloured", colorful: "colourful",
      harbor: "harbour", harbors: "harbours",
      neighbor: "neighbour", neighbors: "neighbours", neighboring: "neighbouring",
      behavior: "behaviour", favor: "favour", favors: "favours", favored: "favoured",
      favorite: "favourite", favorites: "favourites",
      vapor: "vapour", odor: "odour", splendor: "splendour",
      center: "centre", centers: "centres", centered: "centred",
      theater: "theatre", fiber: "fibre", liter: "litre", liters: "litres",
      organize: "organise", organized: "organised", organizing: "organising",
      realize: "realise", realized: "realised", recognize: "recognise", recognized: "recognised",
      analyze: "analyse", analyzed: "analysed", analyzing: "analysing",
      specialized: "specialised", summarize: "summarise", optimized: "optimised",
      traveled: "travelled", traveling: "travelling", traveler: "traveller", travelers: "travellers",
      canceled: "cancelled", modeling: "modelling", modeled: "modelled",
      labeled: "labelled", labeling: "labelling", fueled: "fuelled", marvelous: "marvellous",
      defense: "defence", offense: "offence", catalog: "catalogue",
      gray: "grey", aluminum: "aluminium", sulfur: "sulphur", cozy: "cosy", smolder: "smoulder",
      airplane: "aeroplane", counterclockwise: "anticlockwise",
    };
    // Deliberately absent — in a weather app these are their OWN word, not a dialect signal:
    //   fall (temperatures fall) · while · among · toward · line (snow line) · lift (updraft)
    //   flat (flat sea) · story · practice · license · draft · program · mold · tire · curb
    //   highway · sidewalk · gasoline (both variants use them)
    const words = Object.keys(BRITISH);
    const RE = new RegExp(`(?<![A-Za-z-])(${words.join("|")})(?![A-Za-z-])`, "g");

    const bad: string[] = [];
    const seen = new Set<string>();
    for (const p of FILES) {
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src, false)) {
        if (lang !== "en") continue;
        for (const [body] of valueLiterals(text)) {
          // A dotted identifier is a lookup KEY (nav.favorites, sec.centers, center.compare)
          // and never reaches a reader. Renaming one breaks every language at once.
          if (/^[a-z][a-zA-Z0-9]*\.[a-zA-Z0-9.]+$/.test(body)) continue;
          if (seen.has(body)) continue;
          let m: RegExpExecArray | null;
          RE.lastIndex = 0;
          while ((m = RE.exec(body))) {
            // Only lower case. Every capitalised hit in this corpus is a proper name
            // ("Pearl Harbor", "Rockefeller Center") or a Title-Case heading, and both are
            // correct as written — unifying them would corrupt place names.
            if (m[1][0] !== m[1][0].toLowerCase()) continue;
            seen.add(body);
            bad.push(`[en] ${m[1]} → ${BRITISH[m[1]]} — ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 30), m.index + 24).replace(/\s+/g, " ")}…`);
            break;
          }
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });
  it("keeps the Japanese place descriptions in one register", () => {
    // Japanese runs two registers, and BOTH are correct — the question is only whether one
    // surface holds one of them. 敬体 (です/ます) addresses the reader; 常体 (だ/である) is
    // the encyclopedic voice. The place-description tables are the encyclopedic surface,
    // and three of the four already agreed before v1.23.27:
    //
    //   mountain 125 sentences 100 % 常体 · ski 15 · surf 20 · beach 1213 at 44 % 敬体
    //
    // The beach table was the outlier and was converted; all four now read 100 % 常体.
    // News, FAQ and UI are NOT gated here — they address the reader and are 敬体 by design.
    //
    // Only SENTENCE-FINAL forms count. "自転車ですぐの距離" is 自転車で + すぐ, not です, and a
    // rule without the punctuation anchor reports it as a violation.
    const SURFACES = /(?:beach|mountain|ski|surf)-desc-overrides\.ts$/;
    const POLITE_FINAL = /(?:です|ます|ました|ません|ましょう|でしょう)[。！？]/u;
    const bad: string[] = [];
    for (const p of FILES) {
      if (!SURFACES.test(p)) continue;
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src, false)) {
        if (lang !== "ja") continue;
        for (const [body] of valueLiterals(text)) {
          const m = POLITE_FINAL.exec(body);
          if (!m) continue;
          bad.push(`[ja] 敬体 in an 常体 surface — ${p.split("/").slice(-2).join("/")}: …${body.slice(Math.max(0, m.index - 34), m.index + 10)}…`);
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });
  it("keeps the Korean descriptions in one register", () => {
    // Korean runs three registers and all three are correct language; the question is only
    // whether one surface holds one of them. 합니다체 (…습니다) and 해요체 (…요) address the
    // reader; 한다체 (…다) is the encyclopedic voice. The description surfaces are the
    // encyclopedic ones, and before v1.23.29 they disagreed with themselves:
    //
    //   mountain 125 sentences 100 % 한다체 · ski 12 · surf 20   — already consistent
    //   beach 1213 at 44 % 합니다체                                — split
    //   event-copy field c: 한다체 301 · 해요체 263 · 합니다체 155  — three voices, one genre
    //
    // The beach split sat on exactly the same 537 entries as the Japanese one did, with zero
    // mismatches across 1213 blurbs — one shared batch carried into both languages.
    //
    // News, FAQ and UI are NOT gated: they address the reader and are 합니다체 by design
    // (wc-locales 1682:98, faq 140:0). Nor is the polite imperative 세요 a register signal —
    // 확인하세요 is how every call to action is written.
    const SURFACES = /(?:(?:beach|mountain|ski|surf)-desc-overrides\.ts|event-copy\/ko\.ts)$/;
    const bad: string[] = [];
    for (const p of FILES) {
      if (!SURFACES.test(p)) continue;
      const src = readFileSync(p, "utf8");
      for (const [lang, text] of segments(p, src, false)) {
        if (lang !== "ko") continue;
        for (const [body] of valueLiterals(text)) {
          for (const raw of body.split(/(?<=[.!?])/)) {
            const t = raw.trim().replace(/[.!?"'“”’)\]]+$/u, "");
            if (!t || !/[가-힣]/.test(t)) continue;
            if (/(?:세요|십시오)$/.test(t)) continue;         // höflicher Imperativ
            const polite = /니다$/.test(t) ? "합니다체" : /요$/.test(t) ? "해요체" : null;
            if (!polite) continue;
            bad.push(`[ko] ${polite} in a 한다체 surface — ${p.split("/").slice(-2).join("/")}: …${t.slice(-34)}`);
            break;
          }
        }
      }
    }
    expect([...new Set(bad)].slice(0, 12).join("\n")).toBe("");
  });
  it("carries no control character, in prose or in a guard's own regex", () => {
    // A control character is invisible in every editor and in every diff. What it does
    // depends on where it lands, and the two halves fail in opposite ways: in prose it is
    // LOUD (the Croatian page read „Laguna iz filma „““), in a regex it is SILENT — a
    // literal backspace matches nothing, so the check it belonged to passed on everything.
    // Both got there the same way: a shell heredoc halving the backslashes of a fixer
    // script. That is why this reads ALL_FILES, tests included.
    const ALLOWED = new Set([0x0a, 0x0d, 0x09]);
    const bad: string[] = [];
    for (const p of ALL_FILES) {
      // A file listed by the walk can be gone by the time it is read — a parallel process
      // writing a scratch file into the tree and removing it again is enough, and it happened
      // twice during this rule's first week. A vanished file is simply not part of the corpus;
      // crashing on it would turn a race into a red build and teach people to ignore the guard.
      let src: string;
      try { src = readFileSync(p, "utf8"); } catch { continue; }
      for (let i = 0; i < src.length; i++) {
        const c = src.charCodeAt(i);
        if (c >= 0x20 || ALLOWED.has(c)) continue;
        const line = src.slice(0, i).split("\n").length;
        const where = p.split("/").slice(-2).join("/");
        bad.push(`U+${c.toString(16).toUpperCase().padStart(4, "0")} at ${where}:${line}`);
      }
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });
});
