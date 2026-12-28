// RATCHET: the climate-intro closing sentence may not point the reader in a DIRECTION.
//
// The paragraph renders LAST on the city page — CityWeather.tsx places it below the live weather
// and the FAQ on purpose, so a visitor never scrolls past prose to reach the forecast. Every
// closing sentence nevertheless said "the forecast below" (and its 33 translations: "unten",
// "más abajo", "ci-dessous", "qui sotto", 以下, أدناه …), pointing at something that is actually
// ABOVE it. Measured 27.09.2026 on /de/weather/germany/berlin: all 99 localized strings plus all
// 3 English ones carried a direction word — there was no neutral variant to fall back on.
//
// Turning "below" into "above" is NOT the fix and is banned here too: the paragraph carries
// `data-speakable`, and in a spoken answer — or in a search snippet quoted out of context —
// neither direction refers to anything. The sentence must reference THE PAGE, or nothing.
//
// This guard is the ratchet. It reads the SHIPPED strings (the localized table plus the English
// builder's own pool) and fails on any direction or ordering expression. Verified to catch the
// original defect: run against the pre-fix table it reported all 33 languages.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { CLIMATE_INTRO_DATA } from "./city-page-locales-data";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";
import { US_CITY_TEMPLATES } from "./us-city-copy";
import { GB_CITY_TEMPLATES } from "./gb-city-copy";
import { AU_CITY_TEMPLATES } from "./au-city-copy";

/** Direction AND ordering expressions, per language: the word the old copy used, plus its
 *  opposite (so a later "fix" cannot just flip it) and the near neighbours a rewrite might reach
 *  for. Short tokens that live inside unrelated words (ko 위 in 범위 "range", fa زیر in زیرا
 *  "because") are matched with a boundary instead of bare, so the guard stays honest. */
const BANNED: Record<string, string[]> = {
  en: ["below", "above"],
  de: ["unten", "oben", "nachstehend", "untenstehend", "obenstehend", "darunter"],
  // "debajo" is NOT caught by "abajo" — the left boundary sees the "d". It cost the first
  // version of this guard one of its two blind spots (measured: 97 of 99 strings caught).
  es: ["abajo", "arriba", "debajo", "encima", "a continuación"],
  fr: ["ci-dessous", "ci-dessus", "ci-après", "plus bas", "plus haut"],
  it: ["qui sotto", "qui sopra", "di seguito", "sottostante", "soprastante"],
  pt: ["abaixo", "acima", "debaixo"],
  ca: ["de sota", "de dalt", "més avall", "més amunt", "davall", "a continuació"],
  ro: ["mai jos", "mai sus", "în continuare"],
  nl: ["hieronder", "hierboven", "onderstaand", "bovenstaand"],
  sv: ["nedan", "ovan"],
  da: ["nedenfor", "ovenfor", "nedenstående", "ovenstående"],
  nb: ["nedenfor", "ovenfor", "nedenstående", "ovenstående"],
  is: ["hér að neðan", "hér að ofan", "að neðan", "að ofan", "fyrir neðan", "fyrir ofan",
       "eftirfarandi", "neðangreind", "ofangreind"],
  fi: ["alla", "yllä", "alempana", "ylempänä"],
  pl: ["poniżej", "powyżej", "poniższa", "powyższa"],
  ru: ["ниже", "выше"],
  uk: ["нижче", "вище", "далі в тексті"],
  cs: ["níže", "výše"],
  sk: ["nižšie", "vyššie"],
  sl: ["spodaj", "zgoraj", "spodnja", "zgornja"],
  // "u nastavku" is an ORDERING claim ("in what follows"), not a spatial one — wrong for the
  // same reason: nothing follows. "gore"/"prethodno" are the flip side and banned with it.
  hr: ["u nastavku", "ispod", "iznad", "niže", "gore", "prethodno"],
  bg: ["по-долу", "по-горе", "отдолу", "отгоре"],
  lv: ["zemāk", "augstāk", "tālāk", "turpmāk", "apakšā"],
  et: ["alljärgnev", "allolev", "ülalolev", "allpool", "ülalpool"],
  lt: ["žemiau", "aukščiau", "toliau", "apačioje", "viršuje"],
  hu: ["alábbi", "fenti", "lentebb", "feljebb"],
  el: ["παρακάτω", "παραπάνω"],
  tr: ["aşağıda", "yukarıda", "aşağıdaki", "yukarıdaki"],
  ar: ["أدناه", "أعلاه"],
  // Persian: both boundaries are enforced for Arabic script, so "زیر" does NOT fire on
  // "زیرا" ("because") — a bare prefix match would have made that a false positive. That same
  // strictness means "بالا" alone misses "بالای صفحه", hence the explicit entries.
  fa: ["زیر", "بالا", "بالای", "پایین", "زیرین"],
  ja: ["以下", "下の", "上の", "上記", "下記"],
  // 以上 is deliberately absent: it also means "more than" ("16天以上"), so banning it would
  // fire on legitimate copy. The five below are position-only.
  zh: ["下方", "下面", "上方", "上面", "以下", "下列", "如下", "上述", "下述"],
  // Korean: "위" alone is unusable — it sits inside 범위 ("range"). Only the particle-bearing
  // forms are banned.
  ko: ["아래", "위의", "위에"],
  vi: ["bên dưới", "bên trên", "dưới đây"],
};

/** A hit only counts when the expression is not glued inside a longer word — but "not glued" is
 *  asymmetric, and getting that wrong is what let two strings through the first version:
 *
 *    LEFT  boundary is always required. Without it "abajo" fires inside Spanish "debajo", and
 *          Korean "위의" fires inside 범위의 ("of the range") and 단위의 ("of the unit") — the
 *          native reviewer caught exactly that, because Hangul was missing from this test in
 *          the first draft even though the comment claimed otherwise.
 *    RIGHT boundary is required only for ARABIC script. Latin/Cyrillic/Greek/Hangul inflect or
 *          agglutinate by suffix, so Dutch "onderstaand" must also catch "onderstaande" and
 *          Russian "ниже" must catch "нижеследующий". Arabic keeps both boundaries so Persian
 *          "زیر" ("below") does NOT fire on "زیرا" ("because").
 *    CJK (Han, Kana) has no word spacing at all, so those needles are plain substrings. Note
 *          the consequence: Japanese 以上の ("more than") would hit the 上の needle. No shipped
 *          string contains it; a future rewrite that needs it must narrow the needle instead.
 *
 *  Measured against the 99 pre-fix strings: 99/99 caught. The first version caught 97. */
function hits(text: string, needle: string): boolean {
  const t = text.toLowerCase();
  const n = needle.toLowerCase();
  const isLetter = (c: string) => /[\p{L}]/u.test(c);
  const arabic = /\p{Script=Arabic}/u.test(n);
  const letterish =
    /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Arabic}\p{Script=Hangul}]/u.test(n);
  let from = 0;
  for (;;) {
    const i = t.indexOf(n, from);
    if (i === -1) return false;
    from = i + 1;
    if (letterish) {
      if (isLetter(t[i - 1] ?? " ")) continue;
      if (arabic && isLetter(t[i + n.length] ?? " ")) continue;
    }
    return true;
  }
}

describe("climate-intro closing sentence — no direction words", () => {
  it("every localized closing variant references the page, not a direction", () => {
    const offenders: Record<string, string[]> = {};
    for (const lang of TRANSLATION_LANGS as readonly PageLang[]) {
      const d = CLIMATE_INTRO_DATA[lang];
      if (!d) continue;
      const banned = BANNED[lang];
      expect(banned, `no banned-word list for ${lang}`).toBeDefined();
      const variants = [d.closing, ...(d.closingAlt ?? [])];
      const bad: string[] = [];
      variants.forEach((s, i) => {
        for (const w of banned) {
          if (hits(s, w)) bad.push(`variant ${i}: "${w}"`);
        }
      });
      if (bad.length) offenders[lang] = bad;
    }
    expect(offenders, "closing sentences still pointing somewhere").toEqual({});
  });

  it("the English builder's closing pool is direction-free too", () => {
    // Read the source: the pool is an inline array, so there is nothing to import.
    const src = readFileSync(new URL("./city-climate-intro.ts", import.meta.url), "utf8");
    const pool = /const closing = \[([\s\S]*?)\]\[hash/.exec(src);
    expect(pool, "closing pool not found — did the builder change shape?").not.toBeNull();
    const bad: string[] = [];
    for (const w of BANNED.en) {
      if (hits(pool![1], w)) bad.push(w);
    }
    expect(bad, "English closing sentences still pointing somewhere").toEqual([]);
  });

  it("holds for the three English city corpora on the MAIN page too", () => {
    // DIE LUECKE DIESER RATSCHE, und sie hat eine ausgelieferte Verletzung gekostet.
    //
    // Der Waechter las bis zum 11.10.2026 nur CLIMATE_INTRO_DATA und den englischen
    // Klima-Intro-Bauer. us-, gb- und au-city-copy lagen ausserhalb — und als v1.41.11 bis
    // v1.41.13 die Ansicht `weather` in alle drei nachtrugen, trugen sie „The hourly forecast
    // BELOW" und „Read the hours and days BELOW" auf 1.944 + 476 + 71 Hauptseiten. Jeder
    // Waechter dieses Hauses war dabei gruen, dieser eingeschlossen, weil er die Dateien
    // nicht kannte.
    //
    // Die Begruendung ist dieselbe wie oben und gilt hier doppelt: der Absatz traegt
    // `data-speakable`, in einer gesprochenen Antwort zeigt „below" auf nichts — UND auf der
    // Hauptseite steht `HourlyForecast` seit §24/§26 DIREKT UNTER DEM HERO, das Portraet
    // darunter. Die stuendliche Vorhersage ist also OBERHALB des Absatzes: „below" war dort
    // nicht bloss unbrauchbar, sondern falsch.
    //
    // DER GELTUNGSBEREICH IST DIE ANSICHT `weather`, und das ist gemessen, nicht gespart.
    // Ein erster Entwurf las ALLE Vorlagen der drei Korpora und meldete zehn Treffer.
    // Sortiert sind es zwei verschiedene Sachen:
    //
    //   SECHS sind echte TOPOGRAFIE und richtig — „On the slopes above", „Conditions above
    //   {name}", „the air above {place}" (Berg, Segelflug), „the sun's angle above" (Solar),
    //   „leaving the forecast for {place} below" (Aufstieg). Dort bezeichnet das Wort eine
    //   HOEHE, keine Stelle auf der Seite; ein Verbot haette sie verschlechtert.
    //
    //   VIER sind Seitenrichtungen auf NEBENansichten (us[15], us[25], gb[15], gb[21] —
    //   climate, history, longrange: „the table below"). Dieselbe Fehlerklasse, aber ob sie
    //   dort falsch sind, haengt daran, wo `ViewProse` den Absatz im jeweiligen Bauteil
    //   setzt — zwanzig Ansichten mal drei Korpora, und das ist nicht gemessen. Offener
    //   Punkt in auswertung/seo-recovery-richtungswoerter-2026-10-11.md.
    //
    // UND DIE PRUEFUNG GILT DEN VORLAGEN, NICHT DER AUSGABE. In 472 US-, 146 GB- und 18
    // AU-GEZEICHNETEN Absaetzen steht „above"/„below" aus den FAKTENKLAUSELN („the ridge
    // above the town"). Wer die Ratsche auf die Ausgabe ansetzt, schreibt 636 korrekte
    // geografische Saetze kaputt.
    const corpora: Array<[string, readonly string[]]> = [
      ["us-city-copy", US_CITY_TEMPLATES.weather],
      ["gb-city-copy", GB_CITY_TEMPLATES.weather],
      ["au-city-copy", AU_CITY_TEMPLATES.weather],
    ];
    const offenders: string[] = [];
    for (const [name, templates] of corpora) {
      // Drei Fassungen je Korpus — faellt eine weg, soll der Waechter das sagen und nicht
      // still gruen werden, weil er nichts mehr zu lesen hat.
      expect(templates.length, `${name}: keine drei weather-Vorlagen gelesen`).toBe(3);
      templates.forEach((t, i) => {
        for (const w of BANNED.en) {
          if (hits(t, w)) offenders.push(`${name}.weather[${i}]: "${w}" — ${t.slice(0, 60)}`);
        }
      });
    }
    expect(offenders.slice(0, 10).join("\n"), "Vorlagen, die irgendwohin zeigen").toBe("");
  });

  it("covers every shipped language (no silent gap in the banned-word table)", () => {
    const missing = (TRANSLATION_LANGS as readonly string[]).filter((l) => !BANNED[l]);
    expect(missing, "languages with no direction-word list").toEqual([]);
  });
});
