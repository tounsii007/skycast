// Compact localized UI-label tables for the SEO air-quality (and, later, pollen) pages —
// the handful of NEW short labels the modernized pages added (European AQI, 24-hour trend,
// Pollutants heading, 24 h peak). Kept here as a small self-contained table (the same
// pattern as lib/seo/fact-levels' aqLevelLabel) rather than scattered across the 30+
// per-language blocks of i18n-seo-pages — one place to read, all 34 languages, native.
import type { PageLang } from "./i18n-seo";

export type AqiUiKey = "euAqi" | "next24h" | "pollutants" | "peak";

const AQI_UI: Record<PageLang, Record<AqiUiKey, string>> = {
  en: { euAqi: "European AQI", next24h: "Next 24 hours", pollutants: "Pollutants", peak: "24 h peak" },
  de: { euAqi: "Europäischer AQI", next24h: "Nächste 24 Stunden", pollutants: "Schadstoffe", peak: "24-Std-Spitze" },
  es: { euAqi: "ICA europeo", next24h: "Próximas 24 h", pollutants: "Contaminantes", peak: "Máx. 24 h" },
  fr: { euAqi: "IQA européen", next24h: "Prochaines 24 h", pollutants: "Polluants", peak: "Pic sur 24 h" },
  it: { euAqi: "IQA europeo", next24h: "Prossime 24 h", pollutants: "Inquinanti", peak: "Picco 24 h" },
  pt: { euAqi: "IQA europeu", next24h: "Próximas 24 h", pollutants: "Poluentes", peak: "Pico 24 h" },
  ca: { euAqi: "ICA europeu", next24h: "Pròximes 24 h", pollutants: "Contaminants", peak: "Màx. 24 h" },
  ro: { euAqi: "ICA european", next24h: "Următoarele 24 h", pollutants: "Poluanți", peak: "Vârf 24 h" },
  nl: { euAqi: "Europese LKI", next24h: "Komende 24 uur", pollutants: "Verontreinigende stoffen", peak: "Piek 24 u" },
  sv: { euAqi: "Europeiskt AQI", next24h: "Kommande 24 h", pollutants: "Föroreningar", peak: "Topp 24 h" },
  da: { euAqi: "Europæisk AQI", next24h: "Næste 24 timer", pollutants: "Forurenende stoffer", peak: "Top 24 t" },
  nb: { euAqi: "Europeisk AQI", next24h: "Neste 24 timer", pollutants: "Forurensninger", peak: "Topp 24 t" },
  is: { euAqi: "Evrópsk loftgæðavísitala", next24h: "Næstu 24 klst.", pollutants: "Mengunarefni", peak: "Hámark 24 klst." },
  fi: { euAqi: "Euroopan AQI", next24h: "Seuraavat 24 t", pollutants: "Epäpuhtaudet", peak: "Huippu 24 t" },
  pl: { euAqi: "Europejski AQI", next24h: "Najbliższe 24 h", pollutants: "Zanieczyszczenia", peak: "Szczyt 24 h" },
  ru: { euAqi: "Европейский AQI", next24h: "Ближайшие 24 ч", pollutants: "Загрязнители", peak: "Пик за 24 ч" },
  uk: { euAqi: "Європейський AQI", next24h: "Наступні 24 год", pollutants: "Забруднювачі", peak: "Пік за 24 год" },
  cs: { euAqi: "Evropský AQI", next24h: "Příštích 24 h", pollutants: "Znečišťující látky", peak: "Špička 24 h" },
  sk: { euAqi: "Európsky AQI", next24h: "Najbližších 24 h", pollutants: "Znečisťujúce látky", peak: "Špička 24 h" },
  sl: { euAqi: "Evropski AQI", next24h: "Naslednjih 24 h", pollutants: "Onesnaževala", peak: "Vrh 24 h" },
  hr: { euAqi: "Europski AQI", next24h: "Sljedeća 24 h", pollutants: "Onečišćujuće tvari", peak: "Vrhunac 24 h" },
  bg: { euAqi: "Европейски AQI", next24h: "Следващите 24 ч", pollutants: "Замърсители", peak: "Пик за 24 ч" },
  lv: { euAqi: "Eiropas AQI", next24h: "Nākamās 24 h", pollutants: "Piesārņotāji", peak: "Maksimums 24 h" },
  et: { euAqi: "Euroopa AQI", next24h: "Järgmised 24 h", pollutants: "Saasteained", peak: "Tipp 24 h" },
  lt: { euAqi: "Europos AQI", next24h: "Artimiausios 24 val.", pollutants: "Teršalai", peak: "Pikas 24 val." },
  hu: { euAqi: "Európai AQI", next24h: "Következő 24 óra", pollutants: "Szennyezőanyagok", peak: "24 órás csúcs" },
  el: { euAqi: "Ευρωπαϊκός AQI", next24h: "Επόμενες 24 ώρες", pollutants: "Ρύποι", peak: "Μέγιστο 24 ω" },
  tr: { euAqi: "Avrupa HKİ", next24h: "Sonraki 24 saat", pollutants: "Kirleticiler", peak: "24 s zirve" },
  ar: { euAqi: "مؤشر جودة الهواء الأوروبي", next24h: "الـ 24 ساعة القادمة", pollutants: "الملوثات", peak: "ذروة 24 ساعة" },
  fa: { euAqi: "شاخص کیفیت هوای اروپا", next24h: "۲۴ ساعت آینده", pollutants: "آلاینده‌ها", peak: "اوج ۲۴ ساعت" },
  ja: { euAqi: "欧州AQI", next24h: "今後24時間", pollutants: "汚染物質", peak: "24時間ピーク" },
  zh: { euAqi: "欧洲AQI", next24h: "未来24小时", pollutants: "污染物", peak: "24小时峰值" },
  ko: { euAqi: "유럽 AQI", next24h: "향후 24시간", pollutants: "오염물질", peak: "24시간 최고" },
  vi: { euAqi: "AQI châu Âu", next24h: "24 giờ tới", pollutants: "Chất ô nhiễm", peak: "Đỉnh 24 h" },
};

/** Localized short UI label for the modernized air-quality page (falls back to English). */
export function aqiUi(lang: PageLang, key: AqiUiKey): string {
  return (AQI_UI[lang] ?? AQI_UI.en)[key];
}

export type PollenUiKey = "outlook";

// "4-day outlook" heading for the pollen forecast strip — native across all 34 languages.
const POLLEN_UI: Record<PageLang, Record<PollenUiKey, string>> = {
  en: { outlook: "4-day outlook" }, de: { outlook: "4-Tage-Ausblick" },
  es: { outlook: "Previsión a 4 días" }, fr: { outlook: "Prévisions sur 4 jours" },
  it: { outlook: "Previsioni a 4 giorni" }, pt: { outlook: "Previsão de 4 dias" },
  ca: { outlook: "Previsió a 4 dies" }, ro: { outlook: "Prognoză pe 4 zile" },
  nl: { outlook: "Verwachting voor 4 dagen" }, sv: { outlook: "4-dygnsprognos" },
  da: { outlook: "4-døgnsprognose" }, nb: { outlook: "4-dagersvarsel" },
  is: { outlook: "4 daga spá" }, fi: { outlook: "4 päivän ennuste" },
  pl: { outlook: "Prognoza na 4 dni" }, ru: { outlook: "Прогноз на 4 дня" },
  uk: { outlook: "Прогноз на 4 дні" }, cs: { outlook: "Předpověď na 4 dny" },
  sk: { outlook: "Predpoveď na 4 dni" }, sl: { outlook: "4-dnevna napoved" },
  hr: { outlook: "Prognoza za 4 dana" }, bg: { outlook: "Прогноза за 4 дни" },
  lv: { outlook: "4 dienu prognoze" }, et: { outlook: "4 päeva prognoos" },
  lt: { outlook: "4 dienų prognozė" }, hu: { outlook: "4 napos előrejelzés" },
  el: { outlook: "Πρόγνωση 4 ημερών" }, tr: { outlook: "4 günlük tahmin" },
  ar: { outlook: "توقعات 4 أيام" }, fa: { outlook: "پیش‌بینی ۴ روزه" },
  ja: { outlook: "4日間予報" }, zh: { outlook: "未来4天预报" },
  ko: { outlook: "4일 예보" }, vi: { outlook: "Dự báo 4 ngày" },
};

/** Localized short UI label for the modernized pollen page (falls back to English). */
export function pollenUi(lang: PageLang, key: PollenUiKey): string {
  return (POLLEN_UI[lang] ?? POLLEN_UI.en)[key];
}
