import { describe, it, expect } from "vitest";
import { localizedCountry, localizedCity, localizedRegion, placeContext, looksReversedArabic, canonicalEnglishName } from "@/lib/place-i18n";
import { MAJOR_EXONYMS } from "@/lib/place-major-exonyms";
import { MENA_EXONYMS } from "@/lib/place-mena-exonyms";
import { LOCALES } from "@/lib/i18n";

const LANGS = LOCALES.map((l) => l.code);

describe("localizedRegion — admin1 names for ar/fa", () => {
  it("localizes curated non-city regions (Saudi/Iran)", () => {
    expect(localizedRegion("Al-Qassim Region", "ar")).toBe("القصيم");
    expect(localizedRegion("Al-Qassim Region", "fa")).toBe("قصیم");
    expect(localizedRegion("Razavi Khorasan", "fa")).toBe("خراسان رضوی");
    expect(localizedRegion("Eastern Province", "ar")).toBe("المنطقة الشرقية");
  });

  it("reuses the city exonym for a region named after its capital (suffix stripped)", () => {
    // "Riyadh Region" → strip "Region" → "Riyadh" → city exonym.
    expect(localizedRegion("Riyadh Region", "ar")).toBe("الرياض");
    expect(localizedRegion("Cairo Governorate", "ar")).toBe("القاهرة");
    // A bare province spelled exactly like its city.
    expect(localizedRegion("Isfahan", "fa")).toBe("اصفهان");
    expect(localizedRegion("Dubai", "ar")).toBe("دبي");
  });

  it("returns the raw name when nothing matches, and handles empty input", () => {
    // Bewusst ein Name, den es nicht gibt: jede echte Region kann irgendwann in die Tabelle
    // wandern und den Test dann aus dem falschen Grund umkippen — so geschehen mit dem
    // vorherigen Beispiel "Uttar Pradesh" (v1.23.51).
    expect(localizedRegion("Nirgendwoland", "ar")).toBe("Nirgendwoland");
    expect(localizedRegion("", "fa")).toBe("");
    expect(localizedRegion(undefined, "ar")).toBe("");
    // LTR-Sprachen bleiben unberuehrt, solange nichts passt — auch hier ein erfundener Name aus
    // demselben Grund wie oben: "Al-Qassim Region" stand hier bis v1.23.71 und kippte, als die
    // Region einen Eintrag bekam, der den Verwaltungszusatz weglaesst ("Al-Qassim"). Das war kein
    // Fehler, sondern der Zweck des Eintrags — nur taugte das Beispiel dann nicht mehr.
    expect(localizedRegion("Nirgendwoland", "en")).toBe("Nirgendwoland");
    // Und die Gegenprobe zum neuen Eintrag: der Verwaltungszusatz faellt weg, die Region bleibt
    // dieselbe.
    expect(localizedRegion("Al-Qassim Region", "en")).toBe("Al-Qassim");
    expect(localizedRegion("Al-Qassim Region", "fa")).toBe("قصیم");
  });
});

describe("country names localize per language (Intl.DisplayNames)", () => {
  it("Germany (DE) — the values the user called out", () => {
    expect(localizedCountry("DE", "en")).toBe("Germany");
    expect(localizedCountry("DE", "de")).toBe("Deutschland");
    expect(localizedCountry("DE", "fr")).toBe("Allemagne");
    expect(localizedCountry("DE", "it")).toBe("Germania");
    expect(localizedCountry("DE", "es")).toBe("Alemania");
    expect(localizedCountry("DE", "pt")).toBe("Alemanha");
    expect(localizedCountry("DE", "nl")).toBe("Duitsland");
    expect(localizedCountry("DE", "pl")).toBe("Niemcy");
  });

  it("more countries in French", () => {
    expect(localizedCountry("IT", "fr")).toBe("Italie");
    expect(localizedCountry("ES", "fr")).toBe("Espagne");
    expect(localizedCountry("GB", "fr")).toBe("Royaume-Uni");
  });

  it("every supported language yields a non-empty, non-code country name for DE/FR/IT", () => {
    for (const lang of LANGS) {
      for (const cc of ["DE", "FR", "IT"]) {
        const name = localizedCountry(cc, lang);
        expect(name, `${cc} in ${lang}`).toBeTruthy();
        expect(name, `${cc} in ${lang} should not be the raw code`).not.toBe(cc);
      }
    }
  });

  it("falls back gracefully for malformed input", () => {
    expect(localizedCountry("", "fr", "—")).toBe("—");
    expect(localizedCountry(undefined, "fr", "—")).toBe("—");
    expect(localizedCountry("X", "fr", "—")).toBe("—"); // not two letters
    expect(localizedCountry("Germany", "fr", "—")).toBe("—"); // a name, not a code
  });
});

describe("city exonyms localize per language", () => {
  it("Köln → Cologne / Colonia / Keulen, and stays Köln in German", () => {
    expect(localizedCity("Köln", "de")).toBe("Köln");
    expect(localizedCity("Köln", "en")).toBe("Cologne");
    expect(localizedCity("Köln", "fr")).toBe("Cologne");
    expect(localizedCity("Köln", "it")).toBe("Colonia");
    expect(localizedCity("Köln", "es")).toBe("Colonia");
    expect(localizedCity("Köln", "pt")).toBe("Colónia");
    expect(localizedCity("Köln", "nl")).toBe("Keulen");
    expect(localizedCity("Köln", "pl")).toBe("Kolonia");
  });

  it("localizes regardless of the stored spelling (reverse lookup)", () => {
    expect(localizedCity("Cologne", "de")).toBe("Köln");
    expect(localizedCity("Keulen", "fr")).toBe("Cologne");
    expect(localizedCity("Colonia", "de")).toBe("Köln");
  });

  // Marburg USED to be the stand-in for "no exonym" — it is curated now (it is in the travel
  // TOWNS pool, so v1.22.27 gave it one), and so is "Marburg an der Lahn" via the base strip.
  // Kirchhain and Rothenburg ob der Tauber are the replacements: real places, still uncurated.
  it("Kirchhain has no exonym → identical in every language", () => {
    for (const lang of LANGS) {
      expect(localizedCity("Kirchhain", lang), `Kirchhain in ${lang}`).toBe("Kirchhain");
    }
  });

  it("more cities in French / Italian / German", () => {
    expect(localizedCity("München", "fr")).toBe("Munich");
    expect(localizedCity("München", "it")).toBe("Monaco di Baviera");
    expect(localizedCity("Wien", "fr")).toBe("Vienne");
    expect(localizedCity("Roma", "de")).toBe("Rom");
    expect(localizedCity("Milano", "fr")).toBe("Milan");
    expect(localizedCity("Warszawa", "en")).toBe("Warsaw");
  });

  it("every supported language returns a non-empty name for Köln", () => {
    for (const lang of LANGS) {
      expect(localizedCity("Köln", lang), `Köln in ${lang}`).toBeTruthy();
    }
  });

  it("localizes the base exonym but PRESERVES the locative qualifier", () => {
    // The exonym table keys "Frankfurt", so the long form is localized by stripping
    // the qualifier — but the disambiguating qualifier is RE-APPENDED so the two
    // German Frankfurts stay distinct ("Frankfurt am Main" never collapses to a bare
    // "Frankfurt", which would be indistinguishable from "Frankfurt (Oder)").
    expect(localizedCity("Frankfurt am Main", "fr")).toBe("Francfort am Main");
    expect(localizedCity("Frankfurt am Main", "es")).toBe("Fráncfort am Main");
    expect(localizedCity("Frankfurt am Main", "de")).toBe("Frankfurt am Main");
    expect(localizedCity("Frankfurt (Oder)", "de")).toBe("Frankfurt (Oder)");
    expect(localizedCity("Frankfurt (Oder)", "fr")).toBe("Francfort (Oder)");
  });

  it("leaves a full name unchanged when its base has no exonym", () => {
    // Rothenburg ob der Tauber / Rothenburg have no exonym → returned verbatim in every language.
    for (const lang of LANGS) {
      expect(localizedCity("Rothenburg ob der Tauber", lang), `Rothenburg ob der Tauber in ${lang}`).toBe("Rothenburg ob der Tauber");
    }
  });

  it("unknown / empty input is returned unchanged", () => {
    expect(localizedCity("Nowhereville", "fr")).toBe("Nowhereville");
    expect(localizedCity("", "fr")).toBe("");
  });

  it("localizes major cities for ja/zh/ko/vi (CJK + Vietnamese exonyms)", () => {
    expect(localizedCity("Dubai", "ja")).toBe("ドバイ");
    expect(localizedCity("London", "zh")).toBe("伦敦");
    expect(localizedCity("Cairo", "ko")).toBe("카이로");
    expect(localizedCity("Moscow", "vi")).toBe("Moskva");
    expect(localizedCity("Berlin", "ja")).toBe("ベルリン");
    // A non-curated city is returned unchanged in CJK too.
    expect(localizedCity("Kirchhain", "ja")).toBe("Kirchhain");
    // The earlier core langs still work alongside the merged CJK forms.
    expect(localizedCity("Munich", "de")).toBe("München");
    expect(localizedCity("Dubai", "ar")).toBe("دبي");
  });

  it("localizes curated neighbourhoods/districts for ar/fa (incl. diacritics)", () => {
    expect(localizedCity("Downtown Dubai", "ar")).toBe("وسط مدينة دبي");
    expect(localizedCity("Business Bay", "fa")).toBe("خلیج تجاری");
    expect(localizedCity("Jumayrā", "ar")).toBe("جميرا");
    expect(localizedCity("As Saţwah", "ar")).toBe("السطوة");
    expect(localizedCity("Al Bada'a", "fa")).toBe("البدع");
    // LTR locales are unaffected (no entry → unchanged).
    expect(localizedCity("Business Bay", "de")).toBe("Business Bay");
  });
});

describe("looksReversedArabic — upstream reversed-Arabic geocoding corruption", () => {
  it("flags reversed Arabic (teh-marbuta / alef-maksura followed by a letter)", () => {
    expect(looksReversedArabic("ةيدهملا")).toBe(true); // "المهدية" backwards
    expect(looksReversedArabic("ةنيدملا ةسوس")).toBe(true); // "سوسة المدينة" backwards
  });
  it("does NOT flag correct Arabic (ة/ى only word-final)", () => {
    expect(looksReversedArabic("المهدية")).toBe(false);
    expect(looksReversedArabic("المدينة")).toBe(false);
    expect(looksReversedArabic("معتمدية صفاقس المدينة")).toBe(false);
    expect(looksReversedArabic("ولاية قابس")).toBe(false);
    expect(looksReversedArabic("محافظة عمّان")).toBe(false);
  });
  it("ignores non-Arabic text", () => {
    expect(looksReversedArabic("Landkreis Marburg-Biedenkopf")).toBe(false);
  });
});

describe("MENA exonyms — Arab/Iranian towns localize for ar/fa (travel Nearby)", () => {
  it("resolves the town names that showed as Latin in the /travel view", () => {
    expect(localizedCity("Ksour Essaf", "ar")).toBe("قصور الساف");
    expect(localizedCity("El Kala", "ar")).toBe("القالة");
    expect(localizedCity("Sidon", "ar")).toBe("صيدا");
    expect(localizedCity("Tyre", "ar")).toBe("صور");
    expect(localizedCity("Latakia", "ar")).toBe("اللاذقية");
    expect(localizedCity("Irbid", "ar")).toBe("إربد");
  });

  it("Iranian cities localize for BOTH fa and ar", () => {
    expect(localizedCity("Tabriz", "fa")).toBe("تبریز");
    expect(localizedCity("Tabriz", "ar")).toBe("تبريز");
  });

  it("leaves LTR locales untouched (no entry consulted)", () => {
    expect(localizedCity("Sidon", "de")).toBe("Sidon");
    expect(localizedCity("Ksour Essaf", "en")).toBe("Ksour Essaf");
  });

  it("does NOT clobber a hand-curated exonym (Tunis stays natively reviewed)", () => {
    expect(localizedCity("Tunis", "ar")).toBe("تونس");
  });

  it("resolves Cairo suburbs from the nearby scan (exact + diacritic-variant)", () => {
    // Exact key as generated:
    expect(localizedCity("Shubrā al Khaymah", "ar")).toBe("شبرا الخيمة");
    expect(localizedCity("Awsīm", "ar")).toBe("أوسيم");
    // A DIFFERENT transliteration of the same place (ʾ vs ', Ḥ dot-below vs Ḩ cedilla,
    // no macrons) must still resolve via the diacritic-insensitive fallback:
    expect(localizedCity("Hadaiq al Qubbah", "ar")).toBe("حدائق القبة");
    expect(localizedCity("Shubra al Khaymah", "ar")).toBe("شبرا الخيمة");
    expect(localizedCity("Awsim", "ar")).toBe("أوسيم");
  });

  it("diacritic-insensitive fallback also helps European names (Munchen → München)", () => {
    expect(localizedCity("Munchen", "en")).toBe("Munich");
    expect(localizedCity("Beja", "ar")).toBeTruthy();
  });

  it("no generated entry is reversed or non-Arabic", () => {
    for (const [en, v] of Object.entries(MENA_EXONYMS)) {
      expect(looksReversedArabic(v.ar), `${en} ar reversed`).toBe(false);
      expect(/[؀-ۿ]/.test(v.ar), `${en} ar non-Arabic`).toBe(true);
      if (v.fa) expect(looksReversedArabic(v.fa), `${en} fa reversed`).toBe(false);
    }
  });
});

describe("MAJOR exonyms — top cities in the nine non-Latin scripts", () => {
  it("resolves the CJK metros that rendered Latin inside localized copy", () => {
    // The bug this table closes: /zh/pollen/china/chengdu printed "天气预报 › Chengdu › 花粉".
    expect(localizedCity("Chengdu", "zh")).toBe("成都");
    expect(localizedCity("Sapporo", "ja")).toBe("札幌");
    expect(localizedCity("Shenzhen", "zh")).toBe("深圳");
    expect(localizedCity("Busan", "ko")).toBe("부산");
    expect(localizedCity("Yokohama", "ja")).toBe("横浜");
  });

  it("fills the Bulgarian column the base table never had", () => {
    // bg was absent from 596 of the top 600 places — even the capitals.
    expect(localizedCity("Moscow", "bg")).toBe("Москва");
    expect(localizedCity("London", "bg")).toBe("Лондон");
    expect(localizedCity("Beijing", "bg")).toBe("Пекин");
    expect(localizedCity("Budapest", "bg")).toBe("Будапеща");
  });

  it("merges FILL-ONLY — a curated/native spelling always wins", () => {
    expect(localizedCity("Beijing", "zh")).toBe("北京");
    expect(localizedCity("Osaka", "ja")).toBe("大阪");
    expect(localizedCity("Makkah", "ar")).toBe("مكة المكرمة");
    expect(localizedCity("Munich", "de")).toBe("München");
    expect(localizedCity("Rome", "ru")).toBe("Рим");
  });

  it("registers every new spelling as a search alias too (reverse lookup)", () => {
    expect(canonicalEnglishName("成都")).toBe("Chengdu");
    expect(canonicalEnglishName("札幌")).toBe("Sapporo");
    expect(canonicalEnglishName("Шънджън")).toBe("Shenzhen");
  });

  it("no row merged onto a foreign-alias collision (each resolves to its OWN name)", () => {
    for (const row of MAJOR_EXONYMS) {
      for (const [lang, value] of Object.entries(row)) {
        if (lang === "en") continue;
        expect(localizedCity(row.en, lang), `${row.en} [${lang}]`).toBe(value);
      }
    }
  });

  it("has no duplicate English key", () => {
    const keys = MAJOR_EXONYMS.map((r) => r.en.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("leaves an uncurated place untouched", () => {
    expect(localizedCity("Kirchhain", "zh")).toBe("Kirchhain");
  });

  it("covers the curated travel pools (TOWNS / ISLANDS / CITIES)", () => {
    // These render on /travel AND on every weather/pollen/UV page for the same place, which is
    // why they went into the SHARED name-keyed table rather than a per-vertical slug table.
    expect(localizedCity("Marburg", "zh")).toBe("马尔堡");
    expect(localizedCity("Salzburg", "ru")).toBe("Зальцбург");
    expect(localizedCity("Santorini", "ja")).toBe("サントリーニ");
    expect(localizedCity("Phuket", "ko")).toBe("푸껫");
    // The locative tail is part of the KEY here, so the whole name localizes instead of a
    // translated base being left with a German tail hanging off it.
    expect(localizedCity("Limburg an der Lahn", "zh")).toBe("兰河畔林堡");
    expect(localizedCity("Halle (Saale)", "ru")).toBe("Галле (Заале)");
  });
});

describe("placeContext — distinguishing locality, minus upstream corruption", () => {
  it("drops an admin value that only restates the city behind an ENGLISH qualifier", () => {
    // Measured in the live search: "Berlin / City of Berlin, New Hampshire, United States" and
    // "Springfield / Township of Springfield, Missouri, …". The prefix repeats the name and, on a
    // 375px row, pushes the country off the end — the one part that disambiguates the row.
    expect(placeContext({ name: "Berlin", admin1: "New Hampshire", admin2: "City of Berlin", countryCode: "US" })).toBeUndefined();
    expect(placeContext({ name: "Berlin", admin1: "New Jersey", admin2: "Borough of Berlin", countryCode: "US" })).toBeUndefined();
    expect(placeContext({ name: "Springfield", admin1: "Missouri", admin2: "Township of Springfield", countryCode: "US" })).toBeUndefined();
    expect(placeContext({ name: "Oslo", admin1: "Minnesota", admin2: "City of Oslo", countryCode: "US" })).toBeUndefined();
  });

  it("keeps a GENUINE parent that merely carries the same kind of qualifier", () => {
    // "Township of Manheim" is not Marburg — it is real, disambiguating context and must stay.
    expect(placeContext({ name: "Marburg", admin1: "Pennsylvania", admin2: "Township of Manheim", countryCode: "US" })).toBe("Township of Manheim");
    expect(placeContext({ name: "Garching", admin1: "Bayern", admin2: "Landkreis München", countryCode: "DE" })).toBe("Landkreis München");
  });

  it("drops a reversed-Arabic admin value for ANY city, not just name-duplicates", () => {
    // Mahdia (TN): admin2 = "ةيدهملا" (= "المهدية" backwards), no cleaner level → nothing.
    expect(placeContext({ name: "المهدية", admin1: "المهدية", admin2: "ةيدهملا", countryCode: "TN" })).toBeUndefined();
    // A reversed admin that is NOT the city name is still dropped (general fix).
    expect(placeContext({ name: "الخرطوم", admin1: "الخرطوم", admin2: "ةنيدملا ةسوس" })).toBeUndefined();
  });

  it("falls through a reversed level to a CLEANER admin level when one exists", () => {
    // Sousse: admin3 "المدينة" is correct → used; the reversed admin2 is never reached.
    expect(placeContext({ name: "سوسة", admin1: "سوسة", admin3: "المدينة", admin2: "ةنيدملا ةسوس" })).toBe("المدينة");
    // Reversed admin3 skipped, correct admin2 used instead.
    expect(placeContext({ name: "صفاقس", admin1: "صفاقس", admin3: "ةنيدملا", admin2: "معتمدية صفاقس المدينة" })).toBe("معتمدية صفاقس المدينة");
  });

  it("still drops an admin value equal to the city or the state", () => {
    expect(placeContext({ name: "Mahdia", admin1: "Mahdia", admin2: "Mahdia" })).toBeUndefined();
    expect(placeContext({ name: "Enkheim", admin1: "Hesse", admin2: "Hesse" })).toBeUndefined();
  });

  it("returns a genuine distinguishing locality unchanged", () => {
    expect(placeContext({ name: "Enkheim", admin1: "Hesse", admin3: "Frankfurt am Main" })).toBe("Frankfurt am Main");
    expect(placeContext({ name: "Marburg", admin1: "Hessen", admin3: "Landkreis Marburg-Biedenkopf" })).toBe("Landkreis Marburg-Biedenkopf");
  });
});

describe("exonyms belong to a country, not to a spelling", () => {
  // The lookup is built from EVERY spelling of an entry — that is what makes "Köln" find the
  // Cologne row. The same mechanism handed a same-named place elsewhere the wrong exonym, live on
  // the largest page type on the site:
  //
  //   /de/weather/united-states/athens  →  "Wetter in Athen, Vereinigte Staaten"
  //   /de/weather/italy/alessandria     →  "Wetter in Alexandria, Italien"
  //
  // Alessandria is the subtle one: `it: "Alessandria"` is the correct Italian name FOR ALEXANDRIA.
  // Nothing in the table was wrong — it only needed to be asked WHERE.
  it("keeps the exonym at home", () => {
    expect(localizedCity("Athens", "de", "GR")).toBe("Athen");
    expect(localizedCity("Athens", "de", "US")).toBe("Athens");
    expect(localizedCity("Alexandria", "de", "EG")).toBe("Alexandria");
    expect(localizedCity("Alessandria", "de", "IT")).toBe("Alessandria");
    expect(localizedCity("Florence", "de", "IT")).toBe("Florenz");
    expect(localizedCity("Florencia", "de", "CO")).toBe("Florencia");
    expect(localizedCity("Barcelona", "de", "VE")).toBe("Barcelona");
    expect(localizedCity("London", "de", "CA")).toBe("London");
  });

  it("leaves a caller without a country exactly as it was", () => {
    // 147 call sites have no country to pass. They must not change behaviour — the guard is an
    // improvement where the country is known, never a regression where it is not.
    expect(localizedCity("Athens", "de")).toBe("Athen");
    expect(localizedCity("Munich", "it")).toBe("Monaco di Baviera");
  });

  it("does not disturb the 145 names that have only one home", () => {
    expect(localizedCity("Munich", "de", "DE")).toBe("München");
    expect(localizedCity("Vienna", "de", "AT")).toBe("Wien");
    expect(localizedCity("Copenhagen", "de", "DK")).toBe("Kopenhagen");
    expect(localizedCity("Marburg", "de", "DE")).toBe("Marburg");
    // The locative qualifier survives the guard, as it does without one.
    expect(localizedCity("Frankfurt am Main", "fr", "DE")).toBe("Francfort am Main");
  });

  it("does not give Japanese Kochi the Indian city's name", () => {
    // Found by the Japanese second reader of city-portrait batch 23, which writes jp/kochi.
    // place-major-exonyms held { en: "Kochi", zh: "\u79d1\u94a6", ja: "\u30b3\u30fc\u30c1", ru: "\u041a\u043e\u0447\u0438\u043d", ... } — and those
    // are Cochin, Kerala, spelled out. Without a home country the entry applied everywhere, so
    // Japanese Kōchi (高知) rendered as Cochin in nine languages. The failure is invisible on
    // the page: コーチ looks like a plausible Japanese place name.
    // The Indian city keeps its exonyms — the country gate narrows the entry, it does not remove it.
    expect(localizedCity("Kochi", "ru", "IN")).toBe("\u041a\u043e\u0447\u0438\u043d");
    expect(localizedCity("Kochi", "zh", "IN")).toBe("\u79d1\u94a6");
    // And Japan now has its OWN row (CC_EXONYMS, keyed name|CC) rather than falling back to the
    // Latin name, which is where this stood until the forms were sourced per language. Each one is
    // verified at the article text of that Wikipedia, and the two that MATCH Cochin do so because
    // Arabic and Persian really are homographic here — they still have to be listed, or the gate
    // suppresses the row and the page prints Latin again.
    const KOCHI_JP: Record<string, string> = {
      ja: "\u9ad8\u77e5", zh: "\u9ad8\u77e5", ko: "\uace0\uce58", ru: "\u041a\u043e\u0442\u0438",
      uk: "\u041a\u043e\u0442\u0456", bg: "\u041a\u043e\u0447\u0438",
      ar: "\u0643\u0648\u062a\u0634\u064a", fa: "\u06a9\u0648\u0686\u06cc",
    };
    for (const [lang, form] of Object.entries(KOCHI_JP)) {
      expect(localizedCity("Kochi", lang, "JP"), `Kochi/JP in ${lang}`).toBe(form);
    }
    // ja/zh/ko/ru/uk/bg differ from Cochin's form; ar/fa deliberately do not.
    for (const lang of ["ja", "zh", "ko", "ru", "uk", "bg"]) {
      expect(localizedCity("Kochi", lang, "JP"), `Kochi/JP in ${lang} still reads as Cochin`)
        .not.toBe(localizedCity("Kochi", lang, "IN"));
    }
    // Greek is NOT in the row: el.wikipedia has no article for the Japanese city and Cochin holds
    // the only Greek form, so the honest answer is the Latin name, not an invented transcription.
    expect(localizedCity("Kochi", "el", "JP")).toBe("Kochi");
  });

  // The city table was narrowed by EXONYM_CC, but the REGION path walked around it: for a region
  // named after its capital localizedRegion falls back to localizedCity, and it passed no country.
  // So Kōchi PREFECTURE — a real Japanese admin1 — still read as Cochin on the region sub-line,
  // the region hub, the breadcrumb and the picker, in the same nine languages. Measured before the
  // fix: localizedRegion("Kochi", "zh") = 科钦, and "Kōchi" and "Kochi Prefecture" both fell
  // through to it as well, because the probe strips the qualifier and folds diacritics.
  it("does not give a Japanese prefecture the Indian city's name either", () => {
    // Checked against the JAPANESE form rather than "not the Indian one": Arabic and Persian write
    // both cities the same, so "differs from Cochin" is not a property the prefecture can have.
    for (const name of ["Kochi", "K\u014dchi", "Kochi Prefecture"]) {
      for (const lang of ["ja", "zh", "ko", "ru", "uk", "bg", "ar", "fa"]) {
        expect(localizedRegion(name, lang, "JP"), `${name}/JP in ${lang}`)
          .toBe(localizedCity("Kochi", lang, "JP"));
      }
      // And for the six languages that DO differ, the Indian form must not appear.
      for (const lang of ["ja", "zh", "ko", "ru", "uk", "bg"]) {
        expect(localizedRegion(name, lang, "JP"), `${name}/JP in ${lang} reads as Cochin`)
          .not.toBe(localizedCity("Kochi", lang, "IN"));
      }
    }
    // Kerala's region keeps its name, and the regions that are NOT ambiguous keep theirs.
    expect(localizedRegion("Kochi", "ru", "IN")).toBe("\u041a\u043e\u0447\u0438\u043d");
    expect(localizedRegion("Valencia", "de", "ES")).toBe("Valencianische Gemeinschaft");
    expect(localizedRegion("Quebec", "ar", "CA")).toBe("\u0643\u064a\u0628\u064a\u0643");
    // The bare emirate/province fallback still works when it SHOULD — Dubai is bound to AE.
    expect(localizedRegion("Dubai", "ar", "AE")).toBe("\u062f\u0628\u064a");
  });
});
