import type { PageLang } from "@/lib/seo/i18n-seo";
import { maybeClampTitle, entityOf } from "./title-clamp";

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
 */

export const AIRPORT_HUB_EN: Record<string, string> = {
  hubMetaTitle: "Airport Weather — Flight Category & METAR",
  hubMetaDesc:
    "Live weather at airports worldwide: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility, wind and the latest METAR — browse airports by country.",
  countryMetaTitle: "Airport Weather in {country} — Flight Category",
  countryMetaDesc:
    "Live weather at every airport in {country}: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility, wind and the latest METAR for each one.",
};

export const AIRPORT_HUB_LOCALES: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    hubMetaTitle: "Flughafenwetter – Flugkategorie & METAR",
    hubMetaDesc:
      "Aktuelles Wetter an Flughäfen weltweit: Flugkategorie (VFR/MVFR/IFR/LIFR), Wolkenuntergrenze, Sicht, Wind und das jüngste METAR – nach Land sortiert.",
    countryMetaTitle: "Flughafenwetter in {country} – Flugkategorie",
    countryMetaDesc:
      "Aktuelles Wetter an allen Flughäfen in {country}: Flugkategorie (VFR/MVFR/IFR/LIFR), Wolkenuntergrenze, Sicht, Wind und das jüngste METAR.",
  },
  es: {
    hubMetaTitle: "Tiempo en aeropuertos: categoría y METAR",
    hubMetaDesc:
      "Tiempo en directo en aeropuertos de todo el mundo: categoría de vuelo (VFR/MVFR/IFR/LIFR), techo, visibilidad, viento y el último METAR, por país.",
    countryMetaTitle: "Aeropuertos de {country} — categoría de vuelo",
    countryMetaDesc:
      "Tiempo en directo en todos los aeropuertos de {country}: categoría de vuelo (VFR/MVFR/IFR/LIFR), techo, visibilidad, viento y el último METAR.",
  },
  fr: {
    hubMetaTitle : "Météo des aéroports — catégorie de vol et METAR",
    hubMetaDesc :
      "Météo en direct dans les aéroports du monde : catégorie de vol (VFR/MVFR/IFR/LIFR), plafond, visibilité, vent et dernier METAR, classés par pays.",
    countryMetaTitle : "Météo des aéroports en {country}",
    countryMetaDesc :
      "Météo en direct dans tous les aéroports de {country} : catégorie de vol (VFR/MVFR/IFR/LIFR), plafond, visibilité, vent et dernier METAR.",
  },
  it: {
    hubMetaTitle: "Meteo aeroporti — categoria di volo e METAR",
    hubMetaDesc:
      "Meteo in tempo reale negli aeroporti del mondo: categoria di volo (VFR/MVFR/IFR/LIFR), base delle nubi, visibilità, vento e ultimo METAR, per Paese.",
    countryMetaTitle: "Meteo aeroporti in {country} — categoria di volo",
    countryMetaDesc:
      "Meteo in tempo reale in tutti gli aeroporti di {country}: categoria di volo (VFR/MVFR/IFR/LIFR), base delle nubi, visibilità, vento e ultimo METAR.",
  },
  pt: {
    hubMetaTitle: "Tempo nos aeroportos: categoria e METAR",
    hubMetaDesc:
      "Tempo em direto nos aeroportos do mundo: categoria de voo (VFR/MVFR/IFR/LIFR), tecto, visibilidade, vento e o METAR mais recente, por país.",
    countryMetaTitle: "{country}: aeroportos — categoria de voo",
    countryMetaDesc:
      "{country}: tempo em direto em todos os aeroportos — categoria de voo (VFR/MVFR/IFR/LIFR), teto, visibilidade, vento e o METAR mais recente.",
  },
  nl: {
    hubMetaTitle: "Luchthavenweer – vluchtcategorie en METAR",
    hubMetaDesc:
      "Actueel weer op luchthavens wereldwijd: vluchtcategorie (VFR/MVFR/IFR/LIFR), wolkenbasis, zicht, wind en de laatste METAR – blader door luchthavens per land.",
    countryMetaTitle: "Luchthavenweer in {country} – vluchtcategorie",
    countryMetaDesc:
      "Actueel weer op alle luchthavens in {country}: vluchtcategorie (VFR/MVFR/IFR/LIFR), wolkenbasis, zicht, wind en de laatste METAR.",
  },
  pl: {
    hubMetaTitle: "Pogoda na lotniskach – kategoria lotu i METAR",
    hubMetaDesc:
      "Pogoda na żywo na lotniskach świata: kategoria lotu (VFR/MVFR/IFR/LIFR), podstawa chmur, widzialność, wiatr i najnowszy METAR, według kraju.",
    countryMetaTitle: "Lotniska w kraju {country} – kategoria lotu",
    countryMetaDesc:
      "Pogoda na żywo na wszystkich lotniskach w kraju {country}: kategoria lotu (VFR/MVFR/IFR/LIFR), podstawa chmur, widzialność, wiatr i najnowszy METAR.",
  },
  ru: {
    hubMetaTitle: "Погода в аэропортах — категория полёта и METAR",
    hubMetaDesc:
      "Погода в аэропортах мира: категория полёта (VFR/MVFR/IFR/LIFR), нижняя граница облаков, видимость, ветер и свежий METAR — по странам.",
    countryMetaTitle: "Аэропорты: {country} — категория полёта",
    countryMetaDesc:
      "Погода во всех аэропортах страны {country}: категория полёта (VFR/MVFR/IFR/LIFR), нижняя граница облаков, видимость, ветер и свежий METAR.",
  },
  uk: {
    hubMetaTitle: "Погода в аеропортах — категорія польоту та METAR",
    hubMetaDesc:
      "Погода в аеропортах світу наживо: категорія польоту (VFR/MVFR/IFR/LIFR), нижня межа хмар, видимість, вітер і найсвіжіший METAR — аеропорти за країнами.",
    countryMetaTitle: "Аеропорти: {country} — категорія польоту",
    countryMetaDesc:
      "Погода в усіх аеропортах країни {country}: категорія польоту (VFR/MVFR/IFR/LIFR), нижня межа хмар, видимість, вітер і найсвіжіший METAR.",
  },
  ro: {
    hubMetaTitle: "Vremea pe aeroporturi: categorie și METAR",
    hubMetaDesc:
      "Vremea în timp real pe aeroporturile lumii: categoria de zbor (VFR/MVFR/IFR/LIFR), plafonul de nori, vizibilitate, vânt și METAR, pe țări.",
    countryMetaTitle: "Aeroporturi în {country} — categoria de zbor",
    countryMetaDesc:
      "Vremea în timp real pe toate aeroporturile din {country}: categoria de zbor (VFR/MVFR/IFR/LIFR), plafonul de nori, vizibilitate, vânt și METAR.",
  },
  el: {
    hubMetaTitle: "Καιρός αεροδρομίων — κατηγορία πτήσης & METAR",
    hubMetaDesc:
      "Ζωντανός καιρός σε αεροδρόμια παγκοσμίως: κατηγορία πτήσης (VFR/MVFR/IFR/LIFR), βάση νεφών, ορατότητα, άνεμος και το τελευταίο METAR — αεροδρόμια ανά χώρα.",
    countryMetaTitle: "Αεροδρόμια: {country} — κατηγορία πτήσης",
    countryMetaDesc:
      "Ζωντανός καιρός σε όλα τα αεροδρόμια: {country}. Κατηγορία πτήσης (VFR/MVFR/IFR/LIFR), βάση νεφών, ορατότητα, άνεμος και METAR.",
  },
  cs: {
    hubMetaTitle: "Počasí na letištích – kategorie letu a METAR",
    hubMetaDesc:
      "Živé počasí na letištích po celém světě: kategorie letu (VFR/MVFR/IFR/LIFR), základna oblačnosti, dohlednost, vítr a nejnovější METAR – letiště podle zemí.",
    countryMetaTitle: "Letiště v zemi {country} – kategorie letu",
    countryMetaDesc:
      "Živé počasí na všech letištích v zemi {country}: kategorie letu (VFR/MVFR/IFR/LIFR), základna oblačnosti, dohlednost, vítr a nejnovější METAR.",
  },
  sk: {
    hubMetaTitle: "Počasie na letiskách – kategória letu a METAR",
    hubMetaDesc:
      "Živé počasie na letiskách po celom svete: kategória letu (VFR/MVFR/IFR/LIFR), základňa oblačnosti, dohľadnosť, vietor a najnovší METAR – letiská podľa krajín.",
    countryMetaTitle: "Letiská v krajine {country} – kategória letu",
    countryMetaDesc:
      "Živé počasie na všetkých letiskách v krajine {country}: kategória letu (VFR/MVFR/IFR/LIFR), základňa oblačnosti, dohľadnosť, vietor a METAR.",
  },
  hu: {
    hubMetaTitle: "Repülőtéri időjárás – repülési kategória és METAR",
    hubMetaDesc:
      "Élő időjárás a világ repülőterein: repülési kategória (VFR/MVFR/IFR/LIFR), felhőalap, látástávolság, szél és a legfrissebb METAR – repülőterek országonként.",
    countryMetaTitle: "Repülőterek: {country} – repülési kategória",
    countryMetaDesc:
      "Élő időjárás {country} összes repülőterén: repülési kategória (VFR/MVFR/IFR/LIFR), felhőalap, látástávolság, szél és a legfrissebb METAR.",
  },
  sv: {
    hubMetaTitle: "Flygplatsväder – flygkategori och METAR",
    hubMetaDesc:
      "Aktuellt väder på flygplatser världen över: flygkategori (VFR/MVFR/IFR/LIFR), molnbas, sikt, vind och den senaste METAR – bläddra bland flygplatser per land.",
    countryMetaTitle: "Flygplatser i {country} – flygkategori",
    countryMetaDesc:
      "Aktuellt väder på alla flygplatser i {country}: flygkategori (VFR/MVFR/IFR/LIFR), molnbas, sikt, vind och den senaste METAR.",
  },
  da: {
    hubMetaTitle: "Lufthavnsvejr – flyvekategori og METAR",
    hubMetaDesc:
      "Aktuelt vejr i lufthavne verden over: flyvekategori (VFR/MVFR/IFR/LIFR), skybase, sigtbarhed, vind og den seneste METAR – find lufthavne efter land.",
    countryMetaTitle: "Lufthavne i {country} – flyvekategori",
    countryMetaDesc:
      "Aktuelt vejr i alle lufthavne i {country}: flyvekategori (VFR/MVFR/IFR/LIFR), skybase, sigtbarhed, vind og den seneste METAR.",
  },
  fi: {
    hubMetaTitle: "Lentoasemien sää – lentoluokka ja METAR",
    hubMetaDesc:
      "Reaaliaikainen sää lentoasemilla ympäri maailmaa: lentoluokka (VFR/MVFR/IFR/LIFR), pilvenkorkeus, näkyvyys, tuuli ja tuorein METAR – lentoasemat maittain.",
    countryMetaTitle: "Lentoasemat: {country} – lentoluokka",
    countryMetaDesc:
      "Reaaliaikainen sää kaikilla maan {country} lentoasemilla: lentoluokka (VFR/MVFR/IFR/LIFR), pilvenkorkeus, näkyvyys, tuuli ja tuorein METAR.",
  },
  nb: {
    hubMetaTitle: "Flyplassvær – flykategori og METAR",
    hubMetaDesc:
      "Sanntidsvær på flyplasser over hele verden: flykategori (VFR/MVFR/IFR/LIFR), skybase, sikt, vind og siste METAR – bla gjennom flyplasser etter land.",
    countryMetaTitle: "Flyplasser i {country} – flykategori",
    countryMetaDesc:
      "Sanntidsvær på alle flyplasser i {country}: flykategori (VFR/MVFR/IFR/LIFR), skybase, sikt, vind og siste METAR.",
  },
  is: {
    hubMetaTitle: "Flugvallaveður – flugflokkur og METAR",
    hubMetaDesc:
      "Rauntímaveður á flugvöllum um allan heim: flugflokkur (VFR/MVFR/IFR/LIFR), skýjahæð, skyggni, vindur og nýjasta METAR – flugvellir eftir löndum.",
    countryMetaTitle: "{country}: flugvellir – flugflokkur",
    countryMetaDesc:
      "Rauntímaveður á öllum flugvöllum í landinu {country}: flugflokkur (VFR/MVFR/IFR/LIFR), skýjahæð, skyggni, vindur og nýjasta METAR.",
  },
  bg: {
    hubMetaTitle: "Времето на летищата – категория на полета и METAR",
    hubMetaDesc:
      "Времето на летищата по света: категория на полета (VFR/MVFR/IFR/LIFR), долна граница на облаците, видимост, вятър и METAR – по държави.",
    countryMetaTitle: "Летища: {country} – категория на полета",
    countryMetaDesc:
      "Времето на всички летища в държавата {country}: категория на полета (VFR/MVFR/IFR/LIFR), долна граница на облаците, видимост, вятър и METAR.",
  },
  hr: {
    hubMetaTitle: "Vrijeme na aerodromima: kategorija i METAR",
    hubMetaDesc:
      "Vrijeme uživo na aerodromima svijeta: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblaka, vidljivost, vjetar i najnoviji METAR, po državama.",
    countryMetaTitle: "Aerodromi u zemlji {country} – kategorija leta",
    countryMetaDesc:
      "Vrijeme uživo na svim aerodromima u zemlji {country}: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblaka, vidljivost, vjetar i najnoviji METAR.",
  },
  sl: {
    hubMetaTitle: "Vreme na letališčih – kategorija leta in METAR",
    hubMetaDesc:
      "Vreme v živo na letališčih po vsem svetu: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblakov, vidljivost, veter in najnovejši METAR – letališča po državah.",
    countryMetaTitle: "Letališča v državi {country} – kategorija leta",
    countryMetaDesc:
      "Vreme v živo na vseh letališčih v državi {country}: kategorija leta (VFR/MVFR/IFR/LIFR), baza oblakov, vidljivost, veter in najnovejši METAR.",
  },
  lt: {
    hubMetaTitle: "Oro uostų orai – skrydžio kategorija ir METAR",
    hubMetaDesc:
      "Realaus laiko orai pasaulio oro uostuose: skrydžio kategorija (VFR/MVFR/IFR/LIFR), debesų pagrindas, matomumas, vėjas ir METAR, pagal šalis.",
    countryMetaTitle: "Oro uostai: {country} – skrydžio kategorija",
    countryMetaDesc:
      "Realaus laiko orai visuose šalies {country} oro uostuose: skrydžio kategorija (VFR/MVFR/IFR/LIFR), debesų pagrindas, matomumas, vėjas ir METAR.",
  },
  lv: {
    hubMetaTitle: "Lidostu laiks: kategorija un METAR",
    hubMetaDesc:
      "Laikapstākļi pasaules lidostās: lidojuma kategorija (VFR/MVFR/IFR/LIFR), mākoņu robeža, redzamība, vējš un jaunākais METAR – pa valstīm.",
    countryMetaTitle: "Lidostas: {country} – lidojuma kategorija",
    countryMetaDesc:
      "Laikapstākļi visās valsts {country} lidostās: lidojuma kategorija (VFR/MVFR/IFR/LIFR), mākoņu robeža, redzamība, vējš un jaunākais METAR.",
  },
  et: {
    hubMetaTitle: "Lennujaamade ilm – lennukategooria ja METAR",
    hubMetaDesc:
      "Reaalajas ilm maailma lennujaamades: lennukategooria (VFR/MVFR/IFR/LIFR), pilvede alumine piir, nähtavus, tuul ja METAR – riikide kaupa.",
    countryMetaTitle: "Lennujaamad: {country} – lennukategooria",
    countryMetaDesc:
      "Reaalajas ilm kõigis riigi {country} lennujaamades: lennukategooria (VFR/MVFR/IFR/LIFR), pilvede alumine piir, nähtavus, tuul ja METAR.",
  },
  ca: {
    hubMetaTitle: "Temps als aeroports: categoria i METAR",
    hubMetaDesc:
      "Temps en directe als aeroports del món: categoria de vol (VFR/MVFR/IFR/LIFR), sostre, visibilitat, vent i l'últim METAR, per país.",
    countryMetaTitle: "Aeroports a {country} — categoria de vol",
    countryMetaDesc:
      "Temps en directe a tots els aeroports de {country}: categoria de vol (VFR/MVFR/IFR/LIFR), sostre, visibilitat, vent i l'últim METAR.",
  },
  tr: {
    hubMetaTitle: "Havalimanı havası – uçuş kategorisi ve METAR",
    hubMetaDesc:
      "Dünya havalimanlarında canlı hava durumu: uçuş kategorisi (VFR/MVFR/IFR/LIFR), bulut tabanı, görüş, rüzgâr ve son METAR – ülkeye göre.",
    countryMetaTitle: "{country} havalimanı hava durumu",
    countryMetaDesc:
      "{country} genelindeki tüm havalimanlarında canlı hava durumu: uçuş kategorisi (VFR/MVFR/IFR/LIFR), bulut tabanı, görüş, rüzgâr ve son METAR.",
  },
  ar: {
    hubMetaTitle: "طقس المطارات — فئة الطيران وتقرير METAR",
    hubMetaDesc:
      "طقس مباشر في مطارات العالم: فئة الطيران (VFR/MVFR/IFR/LIFR)، وارتفاع قاعدة السحب، ومدى الرؤية، والرياح، وأحدث تقرير METAR — تصفّح المطارات حسب الدولة.",
    countryMetaTitle: "مطارات {country} — فئة الطيران",
    countryMetaDesc:
      "طقس مباشر في جميع مطارات {country}: فئة الطيران (VFR/MVFR/IFR/LIFR)، وارتفاع قاعدة السحب، ومدى الرؤية، والرياح، وأحدث METAR.",
  },
  fa: {
    hubMetaTitle: "آب‌وهوای فرودگاه‌ها — رده پرواز و METAR",
    hubMetaDesc:
      "آب‌وهوای زنده در فرودگاه‌های سراسر جهان: رده پرواز (VFR/MVFR/IFR/LIFR)، ارتفاع پایه ابر، دید افقی، باد و تازه‌ترین METAR — فرودگاه‌ها بر اساس کشور.",
    countryMetaTitle: "فرودگاه‌های {country} — رده پرواز",
    countryMetaDesc:
      "آب‌وهوای زنده در همه فرودگاه‌های {country}: رده پرواز (VFR/MVFR/IFR/LIFR)، ارتفاع پایه ابر، دید افقی، باد و METAR.",
  },
  ja: {
    hubMetaTitle: "空港の天気——飛行カテゴリーとMETAR",
    hubMetaDesc:
      "世界各地の空港のリアルタイム気象：飛行カテゴリー（VFR/MVFR/IFR/LIFR）、雲底高度、視程、風、最新のMETAR。国別に空港を探せます。",
    countryMetaTitle: "{country}の空港の天気——飛行カテゴリー",
    countryMetaDesc:
      "{country}のすべての空港をIATAコード付きで一覧にしています。各空港のページでは、飛行カテゴリー（VFR/MVFR/IFR/LIFR）、雲底高度、視程、風、最新のMETARをリアルタイムで確認でき、日の出・日の入りの時刻も表示します。",
  },
  zh: {
    hubMetaTitle: "机场天气 — 飞行类别与METAR",
    hubMetaDesc:
      "全球机场实时天气：飞行类别（VFR/MVFR/IFR/LIFR）、云底高度、能见度、风力以及最新METAR报文。收录230多个国家和地区的8000余座机场，可按国家浏览；每座机场页面另有风向罗盘、日出日落时间和附近机场。",
    countryMetaTitle: "{country}机场天气 — 飞行类别",
    countryMetaDesc:
      "{country}所有机场的实时天气：飞行类别（VFR/MVFR/IFR/LIFR）、云底高度、能见度、风力以及最新的METAR报文。",
  },
  ko: {
    hubMetaTitle: "공항 날씨 — 비행 등급과 METAR",
    hubMetaDesc:
      "전 세계 공항의 실시간 날씨: 비행 등급(VFR/MVFR/IFR/LIFR), 운고, 시정, 바람, 최신 METAR를 확인하고 국가별로 공항을 찾아보세요.",
    countryMetaTitle: "{country} 공항 날씨 — 비행 등급",
    countryMetaDesc:
      "{country}의 모든 공항 실시간 날씨: 비행 등급(VFR/MVFR/IFR/LIFR), 운고, 시정, 바람, 최신 METAR를 확인하세요.",
  },
  vi: {
    hubMetaTitle: "Thời tiết sân bay — hạng bay và METAR",
    hubMetaDesc:
      "Thời tiết trực tiếp tại sân bay toàn thế giới: hạng bay (VFR/MVFR/IFR/LIFR), trần mây, tầm nhìn, gió và METAR mới nhất, theo quốc gia.",
    countryMetaTitle: "Sân bay {country} — hạng bay",
    countryMetaDesc:
      "Thời tiết trực tiếp tại mọi sân bay ở {country}: hạng bay (VFR/MVFR/IFR/LIFR), trần mây, tầm nhìn, gió và bản tin METAR mới nhất.",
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
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return maybeClampTitle(key, out, entityOf(vars));
}

/** Whether `lang` has authored hub copy — gates the hreflang cluster, exactly as
 *  `hasAirportLocale` does for the per-airport pages. */
export function hasAirportHubLocale(lang: string): boolean {
  return lang in AIRPORT_HUB_LOCALES;
}
