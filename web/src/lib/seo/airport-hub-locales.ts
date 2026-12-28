import type { PageLang } from "@/lib/seo/i18n-seo";
import { maybeClampTitle, entityOf } from "./title-clamp";
import { frInterpolate } from "./fr-liaison";

/**
 * ── Copy for the /airport-weather HUB ──────────────────────────────────────────────────────
 *
 * Deliberately a separate module from airport-locales-data.ts, which carries a GENERATED banner
 * (scratchpad/assemble-airport.mjs). Hand-editing a generated file makes the next regeneration
 * silently drop the additions; these two strings are authored, so they live where authored copy
 * belongs and airport-hub-locales.coverage.test.ts guards them on their own terms.
 *
 * TWO keys, not four. The section heading reuses `beach.byCountry` from hub-i18n — which reads
 * literally "By country" / "Nach Land" / "Ανά χώρα" in all 34 languages with nothing beach-specific
 * about it — and the H1 reuses the title. Inventing a 35th translation of a phrase the codebase
 * already owns is how a locale table doubles in size without saying anything new.
 *
 * Aviation acronyms (VFR/MVFR/IFR/LIFR, METAR) are ICAO/international standards and stay verbatim
 * in every language, exactly as in the per-airport table next door.
 *
 * ── Warum `countryMetaDesc` keinen ALLQUANTOR mehr traegt (11.10.2026) ──────────────────────
 *
 * Diese Zeile ist nicht bloss ein `<meta>`-Feld: AirportCountryView reicht sie als `summary` an
 * ViewTitle, sie steht also als sichtbarer Absatz unter der H1 jeder Laenderseite. Bis heute
 * sagte sie in allen 34 Sprachen „an ALLEN Flughaefen" zu — „every airport … for each one",
 * „во всех аэропортах", „所有机场", „tous les aéroports".
 *
 * Seit v1.41.5 zeigt die Seite die vier zugesagten Groessen wirklich (Kachelreihe,
 * `countryTileAirports` + `airportTiles`), aber GEDECKELT auf sechs — jede Kachel ist ein
 * Vorhersageabruf. Der Allquantor war damit weiterhin falsch, und zwar messbar:
 *
 *   Nutzbare Flughaefen je indexierbarem Land (airports.json, 139 Laender, 7.991 Plaetze):
 *   Minimum 3 · Median 20 · p75 46 · p90 95 · Maximum 1.779 (Vereinigte Staaten).
 *   Bei Deckel 6 sind nur 20 der 139 Laender VOLLSTAENDIG abgedeckt (14,4 %).
 *
 * Den Deckel so weit zu heben, dass „alle" stimmt, ist kein Weg: 20 Kacheln deckten die
 * Haelfte der Laender (70/139) und kosteten 20 Abrufe JE Seitenaufbau, 50 Kacheln 76 %
 * (106/139) — und die Vereinigten Staaten, Australien, Kanada und Brasilien blieben in jeder
 * Variante unvollstaendig. Ein Satz, der fuer 119 von 139 Laendern falsch ist, wird nicht durch
 * mehr Abrufe wahr; er wird durch einen kleineren Satz wahr. Ersetzt wurde deshalb nur die
 * NOMINALPHRASE — „alle Flughaefen" → „die wichtigsten/groessten Flughaefen" —, kein Satz neu
 * uebersetzt, und die vollstaendige Liste steht als Plakettenverzeichnis weiterhin darunter.
 *
 * `ja` ist absichtlich UNANGETASTET: es sagt „alle Flughaefen … LISTET sie auf" und schreibt die
 * Messwerte ausdruecklich „auf der Seite jedes Flughafens" (各空港のページでは) zu. Das ist die
 * ORTSANGABE, die hub-promise.guard.test.ts als zweite ehrliche Form fuehrt — nennen und zeigen,
 * oder nennen und sagen, wo es steht. Beide Teile dieser Zusage rendern.
 *
 * Der Waechter dazu: airport-country-promise.guard.test.ts. Er prueft den Quantor in ALLEN
 * 34 Sprachen und ist gegen die hier abgeloeste Fassung gegengeprueft — das Muster muss auf
 * jeder der 33 alten Zeilen rot werden, sonst ist es fuer eine Sprache blind.
 */

export const AIRPORT_HUB_EN: Record<string, string> = {
  hubMetaTitle: "Airport Weather — Category, Visibility, Wind",
  hubMetaDesc:
    "Live weather at airports worldwide: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility and wind — browse airports by country.",
  countryMetaTitle: "Airport Weather in {country} — Flight Category",
  countryMetaDesc:
    "Live weather at the main airports in {country}: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility and wind.",
};

export const AIRPORT_HUB_LOCALES: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    hubMetaTitle: "Flughafenwetter – Flugkategorie, Sicht und Wind",
    hubMetaDesc:
      "Aktuelles Wetter an Flughäfen weltweit: Flugkategorie (VFR/MVFR/IFR/LIFR), Wolkenuntergrenze, Sicht und Wind – nach Land sortiert.",
    countryMetaTitle: "Flughafenwetter in {country} – Flugkategorie",
    countryMetaDesc:
      "Aktuelles Wetter an den wichtigsten Flughäfen in {country}: Flugkategorie (VFR/MVFR/IFR/LIFR), Wolkenuntergrenze, Sicht und Wind.",
  },
  es: {
    hubMetaTitle: "Aeropuertos: categoría, visibilidad, viento",
    hubMetaDesc:
      "Tiempo en directo en aeropuertos de todo el mundo: categoría de vuelo (VFR/MVFR/IFR/LIFR), techo, visibilidad y viento, por país.",
    countryMetaTitle: "Aeropuertos de {country} — categoría de vuelo",
    countryMetaDesc:
      "Tiempo en directo en los principales aeropuertos de {country}: categoría de vuelo (VFR/MVFR/IFR/LIFR), techo, visibilidad y viento.",
  },
  fr: {
    hubMetaTitle: "Météo aéroports — catégorie, visibilité, vent",
    hubMetaDesc:
      "Météo en direct dans les aéroports du monde : catégorie de vol (VFR/MVFR/IFR/LIFR), plafond, visibilité et vent, classés par pays.",
    countryMetaTitle: "Météo des aéroports en {country}",
    countryMetaDesc:
      "Météo en direct dans les principaux aéroports de {country} : catégorie de vol (VFR/MVFR/IFR/LIFR), plafond, visibilité et vent.",
  },
  it: {
    hubMetaTitle: "Meteo aeroporti — categoria, visibilità, vento",
    hubMetaDesc:
      "Meteo in tempo reale negli aeroporti del mondo: categoria di volo (VFR/MVFR/IFR/LIFR), base delle nubi, visibilità e vento, per Paese.",
    countryMetaTitle: "{country}: meteo aeroporti — categoria di volo",
    countryMetaDesc:
      "{country}: meteo in tempo reale nei principali aeroporti — categoria di volo (VFR/MVFR/IFR/LIFR), base delle nubi, visibilità e vento.",
  },
  pt: {
    hubMetaTitle: "Aeroportos: categoria, visibilidade, vento",
    hubMetaDesc:
      "Tempo em direto nos aeroportos do mundo: categoria de voo (VFR/MVFR/IFR/LIFR), teto, visibilidade e vento, por país.",
    countryMetaTitle: "{country}: aeroportos — categoria de voo",
    countryMetaDesc:
      "{country}: tempo em direto nos principais aeroportos — categoria de voo (VFR/MVFR/IFR/LIFR), teto, visibilidade e vento.",
  },
  nl: {
    hubMetaTitle: "Luchthavenweer – vluchtcategorie, zicht en wind",
    hubMetaDesc:
      "Actueel weer op luchthavens wereldwijd: vluchtcategorie (VFR/MVFR/IFR/LIFR), wolkenbasis, zicht en wind – blader door luchthavens per land.",
    countryMetaTitle: "Luchthavenweer in {country} – vluchtcategorie",
    countryMetaDesc:
      "Actueel weer op de belangrijkste luchthavens in {country}: vluchtcategorie (VFR/MVFR/IFR/LIFR), wolkenbasis, zicht en wind.",
  },
  pl: {
    hubMetaTitle: "Lotniska – kategoria lotu, widzialność, wiatr",
    hubMetaDesc:
      "Pogoda na żywo na lotniskach świata: kategoria lotu (VFR/MVFR/IFR/LIFR), podstawa chmur, widzialność i wiatr, według kraju.",
    countryMetaTitle: "Lotniska w kraju {country} – kategoria lotu",
    countryMetaDesc:
      "Pogoda na żywo na najważniejszych lotniskach w kraju {country}: kategoria lotu (VFR/MVFR/IFR/LIFR), podstawa chmur, widzialność i wiatr.",
  },
  ru: {
    hubMetaTitle: "Аэропорты — категория полёта, видимость, ветер",
    hubMetaDesc:
      "Погода в аэропортах мира: категория полёта (VFR/MVFR/IFR/LIFR), нижняя граница облаков, видимость и ветер — по странам.",
    countryMetaTitle: "Аэропорты: {country} — категория полёта",
    countryMetaDesc:
      "Погода в крупнейших аэропортах страны {country}: категория полёта (VFR/MVFR/IFR/LIFR), нижняя граница облаков, видимость и ветер.",
  },
  uk: {
    hubMetaTitle: "Аеропорти — категорія польоту, видимість, вітер",
    hubMetaDesc:
      "Погода в аеропортах світу наживо: категорія польоту (VFR/MVFR/IFR/LIFR), нижня межа хмар, видимість і вітер — аеропорти за країнами.",
    countryMetaTitle: "Аеропорти: {country} — категорія польоту",
    countryMetaDesc:
      "Погода в найбільших аеропортах країни {country}: категорія польоту (VFR/MVFR/IFR/LIFR), нижня межа хмар, видимість і вітер.",
  },
  ro: {
    hubMetaTitle: "Aeroporturi: categorie, vizibilitate, vânt",
    hubMetaDesc:
      "Vremea în timp real pe aeroporturile lumii: categoria de zbor (VFR/MVFR/IFR/LIFR), plafonul de nori, vizibilitate și vânt, pe țări.",
    countryMetaTitle: "Aeroporturi în {country} — categoria de zbor",
    countryMetaDesc:
      "Vremea în timp real pe principalele aeroporturi din {country}: categoria de zbor (VFR/MVFR/IFR/LIFR), plafonul de nori, vizibilitate și vânt.",
  },
  el: {
    hubMetaTitle: "Αεροδρόμια — κατηγορία πτήσης, ορατότητα, άνεμος",
    hubMetaDesc:
      "Ζωντανός καιρός σε αεροδρόμια παγκοσμίως: κατηγορία πτήσης (VFR/MVFR/IFR/LIFR), βάση νεφών, ορατότητα και άνεμος — αεροδρόμια ανά χώρα.",
    countryMetaTitle: "Αεροδρόμια: {country} — κατηγορία πτήσης",
    countryMetaDesc:
      "Ζωντανός καιρός στα κύρια αεροδρόμια: {country}. Κατηγορία πτήσης (VFR/MVFR/IFR/LIFR), βάση νεφών, ορατότητα και άνεμος.",
  },
  cs: {
    hubMetaTitle: "Letiště – kategorie letu, dohlednost, vítr",
    hubMetaDesc:
      "Aktuální počasí na letištích po celém světě: kategorie letu (VFR/MVFR/IFR/LIFR), základna oblačnosti, dohlednost a vítr – letiště podle zemí.",
    countryMetaTitle: "Letiště v zemi {country} – kategorie letu",
    countryMetaDesc:
      "Aktuální počasí na hlavních letištích v zemi {country}: kategorie letu (VFR/MVFR/IFR/LIFR), základna oblačnosti, dohlednost a vítr.",
  },
  sk: {
    hubMetaTitle: "Letiská – kategória letu, dohľadnosť, vietor",
    hubMetaDesc:
      "Aktuálne počasie na letiskách po celom svete: kategória letu (VFR/MVFR/IFR/LIFR), základňa oblačnosti, dohľadnosť a vietor – letiská podľa krajín.",
    countryMetaTitle: "Letiská v krajine {country} – kategória letu",
    countryMetaDesc:
      "Aktuálne počasie na hlavných letiskách v krajine {country}: kategória letu (VFR/MVFR/IFR/LIFR), základňa oblačnosti, dohľadnosť a vietor.",
  },
  hu: {
    hubMetaTitle: "Repülőterek – kategória, látótávolság, szél",
    hubMetaDesc:
      "Élő időjárás a világ repülőterein: repülési kategória (VFR/MVFR/IFR/LIFR), felhőalap, látótávolság és szél – repülőterek országonként.",
    countryMetaTitle: "Repülőterek: {country} – repülési kategória",
    countryMetaDesc:
      "Élő időjárás {country} legnagyobb repülőterein: repülési kategória (VFR/MVFR/IFR/LIFR), felhőalap, látótávolság és szél.",
  },
  sv: {
    hubMetaTitle: "Flygplatsväder – flygkategori, sikt och vind",
    hubMetaDesc:
      "Aktuellt väder på flygplatser världen över: flygkategori (VFR/MVFR/IFR/LIFR), molnbas, sikt och vind – bläddra bland flygplatser per land.",
    countryMetaTitle: "Flygplatser i {country} – flygkategori",
    countryMetaDesc:
      "Aktuellt väder på de största flygplatserna i {country}: flygkategori (VFR/MVFR/IFR/LIFR), molnbas, sikt och vind.",
  },
  da: {
    hubMetaTitle: "Lufthavnsvejr – flyvekategori, sigtbarhed og vind",
    hubMetaDesc:
      "Aktuelt vejr i lufthavne verden over: flyvekategori (VFR/MVFR/IFR/LIFR), skybase, sigtbarhed og vind – find lufthavne efter land.",
    countryMetaTitle: "Lufthavne i {country} – flyvekategori",
    countryMetaDesc:
      "Aktuelt vejr i de største lufthavne i {country}: flyvekategori (VFR/MVFR/IFR/LIFR), skybase, sigtbarhed og vind.",
  },
  fi: {
    hubMetaTitle: "Lentoasemien sää – lentoluokka, näkyvyys ja tuuli",
    hubMetaDesc:
      "Reaaliaikainen sää lentoasemilla ympäri maailmaa: lentoluokka (VFR/MVFR/IFR/LIFR), pilvikorkeus, näkyvyys ja tuuli – lentoasemat maittain.",
    countryMetaTitle: "Lentoasemat: {country} – lentoluokka",
    countryMetaDesc:
      "Reaaliaikainen sää maan {country} suurimmilla lentoasemilla: lentoluokka (VFR/MVFR/IFR/LIFR), pilvikorkeus, näkyvyys ja tuuli.",
  },
  nb: {
    hubMetaTitle: "Flyplassvær – flykategori, sikt og vind",
    hubMetaDesc:
      "Sanntidsvær på flyplasser over hele verden: flykategori (VFR/MVFR/IFR/LIFR), skybase, sikt og vind – bla gjennom flyplasser etter land.",
    countryMetaTitle: "Flyplasser i {country} – flykategori",
    countryMetaDesc:
      "Sanntidsvær på de største flyplassene i {country}: flykategori (VFR/MVFR/IFR/LIFR), skybase, sikt og vind.",
  },
  is: {
    hubMetaTitle: "Flugvallaveður – flugflokkur, skyggni og vindur",
    hubMetaDesc:
      "Rauntímaveður á flugvöllum um allan heim: flugflokkur (VFR/MVFR/IFR/LIFR), skýjahæð, skyggni og vindur – flugvellir eftir löndum.",
    countryMetaTitle: "{country}: flugvellir – flugflokkur",
    countryMetaDesc:
      "Rauntímaveður á stærstu flugvöllum í landinu {country}: flugflokkur (VFR/MVFR/IFR/LIFR), skýjahæð, skyggni og vindur.",
  },
  bg: {
    hubMetaTitle: "Летища – категория, видимост, вятър",
    hubMetaDesc:
      "Времето на летищата по света: категория на полета (VFR/MVFR/IFR/LIFR), долна граница на облаците, видимост и вятър – по държави.",
    countryMetaTitle: "Летища: {country} – категория на полета",
    countryMetaDesc:
      "Времето на основните летища в държавата {country}: категория на полета (VFR/MVFR/IFR/LIFR), долна граница на облаците, видимост и вятър.",
  },
  hr: {
    hubMetaTitle: "Zračne luke: kategorija, vidljivost, vjetar",
    hubMetaDesc:
      "Vrijeme uživo u zračnim lukama svijeta: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblaka, vidljivost i vjetar, po državama.",
    countryMetaTitle: "Zračne luke u zemlji {country} – kategorija leta",
    countryMetaDesc:
      "Vrijeme uživo u najvećim zračnim lukama u zemlji {country}: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblaka, vidljivost i vjetar.",
  },
  sl: {
    hubMetaTitle: "Letališča – kategorija, vidljivost, veter",
    hubMetaDesc:
      "Vreme v živo na letališčih po vsem svetu: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblakov, vidljivost in veter – letališča po državah.",
    countryMetaTitle: "Letališča v državi {country} – kategorija leta",
    countryMetaDesc:
      "Vreme v živo na največjih letališčih v državi {country}: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblakov, vidljivost in veter.",
  },
  lt: {
    hubMetaTitle: "Oro uostai – kategorija, matomumas, vėjas",
    hubMetaDesc:
      "Realaus laiko orai pasaulio oro uostuose: skrydžio kategorija (VFR/MVFR/IFR/LIFR), debesų apatinė riba, matomumas ir vėjas, pagal šalis.",
    countryMetaTitle: "Oro uostai: {country} – skrydžio kategorija",
    countryMetaDesc:
      "Realaus laiko orai didžiausiuose oro uostuose šalyje {country}: skrydžio kategorija (VFR/MVFR/IFR/LIFR), debesų pagrindas, matomumas ir vėjas.",
  },
  lv: {
    hubMetaTitle: "Lidostu laiks: kategorija, redzamība un vējš",
    hubMetaDesc:
      "Laikapstākļi pasaules lidostās: lidojuma kategorija (VFR/MVFR/IFR/LIFR), mākoņu robeža, redzamība un vējš – pa valstīm.",
    countryMetaTitle: "Lidostas: {country} – lidojuma kategorija",
    countryMetaDesc:
      "Laikapstākļi lielākajās valsts {country} lidostās: lidojuma kategorija (VFR/MVFR/IFR/LIFR), mākoņu robeža, redzamība un vējš.",
  },
  et: {
    hubMetaTitle: "Lennujaamad – kategooria, nähtavus, tuul",
    hubMetaDesc:
      "Reaalajas ilm maailma lennujaamades: lennukategooria (VFR/MVFR/IFR/LIFR), pilvede alumine piir, nähtavus ja tuul – riikide kaupa.",
    countryMetaTitle: "Lennujaamad: {country} – lennukategooria",
    countryMetaDesc:
      "Reaalajas ilm riigi {country} suurimates lennujaamades: lennukategooria (VFR/MVFR/IFR/LIFR), pilvede alumine piir, nähtavus ja tuul.",
  },
  ca: {
    hubMetaTitle: "Aeroports: categoria, visibilitat, vent",
    hubMetaDesc:
      "Temps en directe als aeroports del món: categoria de vol (VFR/MVFR/IFR/LIFR), sostre, visibilitat i vent, per país.",
    countryMetaTitle: "Aeroports a {country} — categoria de vol",
    countryMetaDesc:
      "Temps en directe als principals aeroports de {country}: categoria de vol (VFR/MVFR/IFR/LIFR), sostre, visibilitat i vent.",
  },
  tr: {
    hubMetaTitle: "Havalimanları – kategori, görüş, rüzgâr",
    hubMetaDesc:
      "Dünya havalimanlarında canlı hava durumu: uçuş kategorisi (VFR/MVFR/IFR/LIFR), bulut tavanı, görüş ve rüzgâr – ülkeye göre.",
    countryMetaTitle: "{country} havalimanı hava durumu",
    countryMetaDesc:
      "{country} genelindeki en büyük havalimanlarında canlı hava durumu: uçuş kategorisi (VFR/MVFR/IFR/LIFR), bulut tavanı, görüş ve rüzgâr.",
  },
  ar: {
    hubMetaTitle: "طقس المطارات — فئة الطيران والرؤية والرياح",
    hubMetaDesc:
      "طقس مباشر في مطارات العالم: فئة الطيران (VFR/MVFR/IFR/LIFR)، وارتفاع قاعدة السحب، ومدى الرؤية، والرياح — تصفّح المطارات حسب الدولة.",
    countryMetaTitle: "مطارات {country} — فئة الطيران",
    countryMetaDesc:
      "طقس مباشر في أكبر مطارات {country}: فئة الطيران (VFR/MVFR/IFR/LIFR)، وارتفاع قاعدة السحب، ومدى الرؤية، والرياح.",
  },
  fa: {
    hubMetaTitle: "آب‌وهوای فرودگاه‌ها — رده پرواز، دید افقی و باد",
    hubMetaDesc:
      "آب‌وهوای زنده در فرودگاه‌های سراسر جهان: رده پرواز (VFR/MVFR/IFR/LIFR)، سقف ابر، دید افقی و باد — فرودگاه‌ها بر اساس کشور.",
    countryMetaTitle: "فرودگاه‌های {country} — رده پرواز",
    countryMetaDesc:
      "آب‌وهوای زنده در فرودگاه‌های اصلی {country}: رده پرواز (VFR/MVFR/IFR/LIFR)، سقف ابر، دید افقی، باد.",
  },
  ja: {
    hubMetaTitle: "空港の天気——飛行カテゴリー・視程・風",
    hubMetaDesc:
      "世界各地の空港のリアルタイム気象：飛行カテゴリー（VFR/MVFR/IFR/LIFR）、雲底高度、視程、風。国別に空港を探せます。",
    countryMetaTitle: "{country}の空港の天気——飛行カテゴリー",
    countryMetaDesc:
      "{country}のすべての空港をIATAコード付きで一覧にしています。各空港のページでは、飛行カテゴリー（VFR/MVFR/IFR/LIFR）、雲底高度、視程、風をリアルタイムで確認でき、日の出・日の入りの時刻も表示します。",
  },
  zh: {
    hubMetaTitle: "机场天气——飞行类别、能见度与风力",
    hubMetaDesc:
      "全球机场实时天气：飞行类别（VFR/MVFR/IFR/LIFR）、云底高度、能见度、风力。收录230多个国家和地区的8000余座机场，可按国家浏览；每座机场页面另有风向罗盘、日出日落时间和附近机场。",
    countryMetaTitle: "{country}机场天气——飞行类别",
    countryMetaDesc:
      "{country}主要机场的实时天气：飞行类别（VFR/MVFR/IFR/LIFR）、云底高度、能见度、风力。",
  },
  ko: {
    hubMetaTitle: "공항 날씨 — 비행 등급, 시정, 바람",
    hubMetaDesc:
      "전 세계 공항의 실시간 날씨: 비행 등급(VFR/MVFR/IFR/LIFR), 운고, 시정, 바람을 확인하고 국가별로 공항을 찾아보세요.",
    countryMetaTitle: "{country} 공항 날씨 — 비행 등급",
    countryMetaDesc:
      "{country}의 주요 공항 실시간 날씨: 비행 등급(VFR/MVFR/IFR/LIFR), 운고, 시정, 바람을 확인하세요.",
  },
  vi: {
    hubMetaTitle: "Thời tiết sân bay — hạng bay, tầm nhìn và gió",
    hubMetaDesc:
      "Thời tiết trực tiếp tại sân bay toàn thế giới: hạng bay (VFR/MVFR/IFR/LIFR), trần mây, tầm nhìn và gió, theo quốc gia.",
    countryMetaTitle: "Sân bay {country} — hạng bay",
    countryMetaDesc:
      "Thời tiết trực tiếp tại các sân bay lớn ở {country}: hạng bay (VFR/MVFR/IFR/LIFR), trần mây, tầm nhìn, gió.",
  },
};

/**
 * Localized hub string with `{placeholder}` interpolation; English for any language without
 * authored copy.
 *
 * Clamping happens AFTER interpolation, like everywhere else: the template fits comfortably and
 * the country name is what pushes it over — "Airport Weather in {country}" is 28 characters until
 * {country} becomes "United Arab Emirates". See title-clamp.
 */
export function airportHubStr(lang: string, key: string, vars?: Record<string, string>): string {
  let out = AIRPORT_HUB_LOCALES[lang as PageLang]?.[key] ?? AIRPORT_HUB_EN[key] ?? "";
  if (vars && lang === "fr") out = frInterpolate(out, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return maybeClampTitle(key, out, entityOf(vars));
}

/** Whether `lang` has authored hub copy — gates the hreflang cluster, exactly as
 *  `hasAirportLocale` does for the per-airport pages. */
export function hasAirportHubLocale(lang: string): boolean {
  return lang in AIRPORT_HUB_LOCALES;
}
