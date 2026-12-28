import type { PageLang } from "@/lib/seo/i18n-seo";
import { maybeClampTitle } from "./title-clamp";

/**
 * ── Copy for the /outdoor-weather HUB ──────────────────────────────────────────────────────
 *
 * `/outdoor-weather` answered 404 while its per-city pages were indexed (measured live
 * 25.08.2026). Unlike the airport family those city pages are NOT orphaned — the city weather page
 * links them — so the hub is not fixing a link-graph hole. It is fixing the hole in the structure:
 * a family whose parent path does not resolve has no page saying what the family IS, and the five
 * worldwide activity rankings (/best-weather-for-hiking and its siblings) had no index above them
 * either.
 *
 * TWO keys only. The heading reuses `outdoor.crumb` and every activity label reuses
 * `outdoor.act.*`, both of which already ship in all 34 languages — the hub is a page made almost
 * entirely of strings the codebase already owns.
 */

export const OUTDOOR_HUB_EN: Record<string, string> = {
  hubMetaTitle: "Outdoor Weather — Hiking, Running & Cycling",
  hubMetaDesc:
    "Is it good weather to be outside? Live activity scores for hiking, running, cycling, camping and grilling — worldwide rankings and any city you pick.",
};

export const OUTDOOR_HUB_LOCALES: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    hubMetaTitle: "Outdoor-Wetter – Wandern, Laufen & Radfahren",
    hubMetaDesc:
      "Ist das Wetter gut, um draußen zu sein? Live-Bewertungen für Wandern, Laufen, Radfahren, Camping und Grillen – weltweite Ranglisten und jede Stadt.",
  },
  es: {
    hubMetaTitle: "Tiempo al aire libre — senderismo y ciclismo",
    hubMetaDesc:
      "¿Hace buen tiempo para estar fuera? Puntuaciones en directo para senderismo, correr, ciclismo, acampada y barbacoa: rankings mundiales y tu ciudad.",
  },
  fr: {
    hubMetaTitle: "Météo plein air — randonnée, course et vélo",
    hubMetaDesc:
      "Fait-il bon dehors ? Scores en direct pour la randonnée, la course, le vélo, le camping et le barbecue : classements mondiaux et la ville de votre choix.",
  },
  it: {
    hubMetaTitle: "Meteo outdoor — trekking, corsa e bici",
    hubMetaDesc:
      "Il tempo è buono per stare fuori? Punteggi in tempo reale per trekking, corsa, bici, campeggio e grigliate: classifiche mondiali e la città che scegli.",
  },
  pt: {
    hubMetaTitle: "Tempo ao ar livre — caminhadas e ciclismo",
    hubMetaDesc:
      "Está bom tempo para estar lá fora? Pontuações em direto para caminhadas, corrida, ciclismo, campismo e grelhados: rankings mundiais e a sua cidade.",
  },
  nl: {
    hubMetaTitle: "Buitenweer – wandelen, hardlopen en fietsen",
    hubMetaDesc:
      "Is het goed weer om buiten te zijn? Actuele scores voor wandelen, hardlopen, fietsen, kamperen en barbecueën: wereldwijde ranglijsten en elke stad.",
  },
  pl: {
    hubMetaTitle: "Pogoda na dworze – piesze wędrówki i rower",
    hubMetaDesc:
      "Czy pogoda sprzyja wyjściu na dwór? Oceny na żywo dla wędrówek, biegania, roweru, kempingu i grillowania: rankingi światowe i dowolne miasto.",
  },
  ru: {
    hubMetaTitle: "Погода для отдыха — походы, бег и велосипед",
    hubMetaDesc:
      "Хорошая ли погода, чтобы выйти на улицу? Живые оценки для походов, бега, велосипеда, кемпинга и барбекю: мировые рейтинги и любой город.",
  },
  uk: {
    hubMetaTitle: "Погода надворі — походи, біг і велосипед",
    hubMetaDesc:
      "Чи гарна погода, щоб вийти надвір? Живі оцінки для походів, бігу, велосипеда, кемпінгу та барбекю: світові рейтинги й будь-яке місто.",
  },
  ro: {
    hubMetaTitle: "Vremea în aer liber — drumeții și ciclism",
    hubMetaDesc:
      "Este vreme bună de stat afară? Scoruri în timp real pentru drumeții, alergare, ciclism, camping și grătar: clasamente mondiale și orașul tău.",
  },
  el: {
    hubMetaTitle: "Καιρός για έξω — πεζοπορία, τρέξιμο & ποδήλατο",
    hubMetaDesc:
      "Είναι καλός ο καιρός για έξω; Ζωντανές βαθμολογίες για πεζοπορία, τρέξιμο, ποδήλατο, κάμπινγκ και ψησταριά: παγκόσμιες κατατάξεις και κάθε πόλη.",
  },
  cs: {
    hubMetaTitle: "Počasí pro pobyt venku – turistika, běh a kolo",
    hubMetaDesc:
      "Je počasí dobré na pobyt venku? Aktuální hodnocení pro turistiku, běh, kolo, kempování a grilování: světové žebříčky a libovolné město.",
  },
  sk: {
    hubMetaTitle: "Počasie na von – turistika, beh a bicykel",
    hubMetaDesc:
      "Je počasie dobré na pobyt vonku? Aktuálne hodnotenie pre turistiku, beh, cyklistiku, kempovanie a grilovanie: svetové rebríčky a ľubovoľné mesto.",
  },
  hu: {
    hubMetaTitle: "Szabadtéri időjárás – túra, futás és kerékpár",
    hubMetaDesc:
      "Jó idő van a szabadban? Élő pontszámok túrázáshoz, futáshoz, kerékpározáshoz, kempingezéshez és grillezéshez: világranglisták és pontszámok bármely városra.",
  },
  sv: {
    hubMetaTitle: "Utomhusväder – vandring, löpning och cykling",
    hubMetaDesc:
      "Är vädret bra för att vara ute? Aktuella betyg för vandring, löpning, cykling, camping och grillning: världsrankningar och valfri stad.",
  },
  da: {
    hubMetaTitle: "Udendørsvejr – vandring, løb og cykling",
    hubMetaDesc:
      "Er vejret godt til at være ude? Aktuelle scorer for vandring, løb, cykling, camping og grillning: verdensrangliste og enhver by du vælger.",
  },
  fi: {
    hubMetaTitle: "Ulkoilusää – vaellus, juoksu ja pyöräily",
    hubMetaDesc:
      "Onko sää hyvä ulkoiluun? Reaaliaikaiset pisteet vaellukselle, juoksulle, pyöräilylle, telttailulle ja grillaukselle: maailmanlistat ja mikä tahansa kaupunki.",
  },
  nb: {
    hubMetaTitle: "Utendørsvær – fottur, løping og sykling",
    hubMetaDesc:
      "Er været bra for å være ute? Sanntidspoeng for fottur, løping, sykling, telting og grilling: verdensrangeringer og alle byer.",
  },
  is: {
    hubMetaTitle: "Útivistarveður – göngur, hlaup og hjólreiðar",
    hubMetaDesc:
      "Er veðrið gott til að vera úti? Rauntímaeinkunnir fyrir göngur, hlaup, hjólreiðar, útilegu og grill: heimslistar og hvaða borg sem er.",
  },
  bg: {
    hubMetaTitle: "Времето навън – туризъм, бягане и колоездене",
    hubMetaDesc:
      "Добро ли е времето за навън? Оценки на живо за туризъм, бягане, колоездене, къмпинг и барбекю: световни класации и всеки град.",
  },
  hr: {
    hubMetaTitle: "Vrijeme za van – planinarenje, trčanje i bicikl",
    hubMetaDesc:
      "Je li vrijeme dobro za boravak vani? Ocjene uživo za planinarenje, trčanje, biciklizam, kampiranje i roštilj: svjetske ljestvice i bilo koji grad.",
  },
  sl: {
    hubMetaTitle: "Vreme za zunaj – pohodništvo, tek in kolo",
    hubMetaDesc:
      "Je vreme dobro za zunaj? Ocene v živo za pohodništvo, tek, kolesarjenje, kampiranje in žar: svetovne lestvice in poljubno mesto.",
  },
  lt: {
    hubMetaTitle: "Orai lauke – žygiai, bėgimas ir dviratis",
    hubMetaDesc:
      "Ar orai tinka būti lauke? Realaus laiko įvertinimai žygiams, bėgimui, dviračiui, stovyklavimui ir keptuvei: pasaulio reitingai ir bet kuris miestas.",
  },
  lv: {
    hubMetaTitle: "Laiks ārā – pārgājieni, skriešana un ritenis",
    hubMetaDesc:
      "Vai laiks ir piemērots atrasties ārā? Reāllaika vērtējumi pārgājieniem, skriešanai, riteņbraukšanai, kempingam un grilam: pasaules topi un jebkura pilsēta.",
  },
  et: {
    hubMetaTitle: "Väliilm – matkamine, jooksmine ja rattasõit",
    hubMetaDesc:
      "Kas ilm sobib õues olemiseks? Reaalajas hinnangud matkamisele, jooksmisele, rattasõidule, telkimisele ja grillimisele: maailma edetabelid ja iga linn.",
  },
  ca: {
    hubMetaTitle: "Temps a l'aire lliure — senderisme i ciclisme",
    hubMetaDesc:
      "Fa bon temps per ser a fora? Puntuacions en directe per a senderisme, córrer, ciclisme, acampada i barbacoa: rànquings mundials i la teva ciutat.",
  },
  tr: {
    hubMetaTitle: "Açık hava durumu – yürüyüş, koşu ve bisiklet",
    hubMetaDesc:
      "Dışarıda olmak için hava iyi mi? Yürüyüş, koşu, bisiklet, kamp ve mangal için canlı puanlar: dünya sıralamaları ve seçtiğiniz her şehir.",
  },
  ar: {
    hubMetaTitle: "طقس الأنشطة الخارجية — المشي والجري والدراجة",
    hubMetaDesc:
      "هل الطقس مناسب للخروج؟ تقييمات مباشرة للمشي والجري وركوب الدراجة والتخييم والشواء: تصنيفات عالمية وأي مدينة تختارها.",
  },
  fa: {
    hubMetaTitle: "آب‌وهوای فضای باز — پیاده‌روی، دویدن و دوچرخه",
    hubMetaDesc:
      "هوا برای بیرون بودن مناسب است؟ امتیازهای زنده برای پیاده‌روی، دویدن، دوچرخه‌سواری، کمپینگ و کباب: رتبه‌بندی جهانی و هر شهری که بخواهید.",
  },
  ja: {
    // 「アウトドアの天気」 war 50 Einheiten gegen ein Budget von 49, und das wurde erst sichtbar,
    // als `titleWidth` das 2連ダーシ 「——」 mit seiner wirklichen Breite rechnete (09.10.2026) —
    // vorher las das Modell 48. Gefallen ist das 「の」, nicht eine der drei Aktivitaeten: die
    // Partikel ist Grammatik, die Begriffe sind der Inhalt, und die japanische Wetterbranche
    // bildet solche Rubriken ohnehin als Kompositum (tenki.jp fuehrt 「登山天気」 und
    // 「釣り天気」, nicht 「登山の天気」). Zum Vergleich steht zh eine Zeile weiter mit
    // 「户外天气——…」 genauso ohne Verbindungspartikel. Jetzt 48.
    hubMetaTitle: "アウトドア天気——ハイキング・ランニング・自転車",
    hubMetaDesc:
      "外で過ごすのに良い天気？ハイキング、ランニング、サイクリング、キャンプ、バーベキューの5つのアクティビティを、気温・降水確率・風・雲量などから0〜100点でリアルタイムに評価します。活動ごとの世界ランキングに加え、任意の都市の評価も確認できます。",
  },
  zh: {
    hubMetaTitle: "户外天气——徒步、跑步与骑行",
    hubMetaDesc:
      "适合外出的天气吗？徒步、跑步、骑行、露营和烧烤的实时评分，附全球排行榜，也可查询任意城市。每项活动都给出理想气温区间和最关键的天气条件，排行榜会对雷暴、降雪和降雨天气明显扣分。",
  },
  ko: {
    hubMetaTitle: "야외 활동 날씨 — 등산, 러닝, 자전거",
    hubMetaDesc:
      "밖에 나가기 좋은 날씨일까요? 등산, 러닝, 자전거, 캠핑, 바비큐별로 기온, 비, 바람, 햇볕을 따져 매긴 실시간 점수와 세계 순위를 보고, 원하는 도시의 점수까지 확인하세요.",
  },
  vi: {
    hubMetaTitle: "Thời tiết ngoài trời — đi bộ, chạy và xe đạp",
    hubMetaDesc:
      "Thời tiết có thuận lợi để ra ngoài? Điểm số trực tiếp cho đi bộ đường dài, chạy, xe đạp, cắm trại và nướng BBQ: bảng xếp hạng thế giới và mọi thành phố.",
  },
};

/** Localized hub string; English for any language without authored copy. Clamped like every
 *  other title/description accessor — see title-clamp. */
export function outdoorHubStr(lang: string, key: string): string {
  return maybeClampTitle(key, OUTDOOR_HUB_LOCALES[lang as PageLang]?.[key] ?? OUTDOOR_HUB_EN[key] ?? "");
}

/** Whether `lang` has authored hub copy — gates the hreflang cluster. */
export function hasOutdoorHubLocale(lang: string): boolean {
  return lang in OUTDOOR_HUB_LOCALES;
}
