// Compact localized UI-label tables for the SEO air-quality (and, later, pollen) pages —
// the handful of NEW short labels the modernized pages added (European AQI, 24-hour trend,
// Pollutants heading, 24 h peak). Kept here as a small self-contained table (the same
// pattern as lib/seo/fact-levels' aqLevelLabel) rather than scattered across the 30+
// per-language blocks of i18n-seo-pages. Non-English entries remain unpublished review drafts
// until the human Native-Speaker release gate approves their complete rendered surfaces.
import type { PageLang } from "./i18n-seo";

// `improving`/`worsening`/`steady` + `peakAt` sind der Tendenzbefund ueber der Kachelwand: die
// naechsten Stunden gegen den Jetzt-Wert. Ein Momentanwert allein sagt nicht, ob man das Fenster
// jetzt oeffnen oder bis zum Abend warten soll — genau diese Frage beantwortet die Zeile.
export type AqiUiKey = "euAqi" | "next24h" | "pollutants" | "peak" | "inCountry" | "worldwide" | "improving" | "worsening" | "steady" | "peakAt";

const AQI_UI: Record<PageLang, Record<AqiUiKey, string>> = {
  en: { euAqi: "European AQI", next24h: "Next 24 hours", pollutants: "Pollutants", peak: "24 h peak", inCountry: "Air quality in {country}", worldwide: "Worldwide", improving: "Improving", worsening: "Worsening", steady: "Steady", peakAt: "Peak around {time}" },
  de: { euAqi: "Europäischer AQI", next24h: "Nächste 24 Stunden", pollutants: "Schadstoffe", peak: "24-Std-Spitze", inCountry: "Luftqualität in {country}", worldwide: "Weltweit", improving: "Bessert sich", worsening: "Verschlechtert sich", steady: "Gleichbleibend", peakAt: "Höchstwert gegen {time}" },
  es: { euAqi: "ICA europeo", next24h: "Próximas 24 h", pollutants: "Contaminantes", peak: "Máx. 24 h", inCountry: "Calidad del aire en {country}", worldwide: "En el mundo", improving: "Mejorando", worsening: "Empeorando", steady: "Estable", peakAt: "Máximo hacia las {time}" },
  fr: { euAqi: "IQA européen", next24h: "Prochaines 24 h", pollutants: "Polluants", peak: "Pic sur 24 h", inCountry: "Qualité de l'air en {country}", worldwide: "Dans le monde", improving: "En amélioration", worsening: "En dégradation", steady: "Stable", peakAt: "Pic vers {time}" },
  it: { euAqi: "IQA europeo", next24h: "Prossime 24 h", pollutants: "Inquinanti", peak: "Picco 24 h", inCountry: "Qualità dell'aria in {country}", worldwide: "Nel mondo", improving: "In miglioramento", worsening: "In peggioramento", steady: "Stabile", peakAt: "Picco verso le {time}" },
  pt: { euAqi: "IQA europeu", next24h: "Próximas 24 h", pollutants: "Poluentes", peak: "Pico 24 h", inCountry: "{country}: qualidade do ar", worldwide: "No mundo", improving: "A melhorar", worsening: "A piorar", steady: "Estável", peakAt: "Pico por volta das {time}" },
  ca: { euAqi: "ICA europeu", next24h: "Pròximes 24 h", pollutants: "Contaminants", peak: "Màx. 24 h", inCountry: "Qualitat de l'aire a {country}", worldwide: "Arreu del món", improving: "Millorant", worsening: "Empitjorant", steady: "Estable", peakAt: "Màxim cap a les {time}" },
  ro: { euAqi: "AQI european", next24h: "Următoarele 24 h", pollutants: "Poluanți", peak: "Vârf 24 h", inCountry: "Calitatea aerului în {country}", worldwide: "În lume", improving: "În ameliorare", worsening: "În înrăutățire", steady: "Constant", peakAt: "Vârf în jurul orei {time}" },
  nl: { euAqi: "Europese LKI", next24h: "Komende 24 uur", pollutants: "Verontreinigende stoffen", peak: "Piek 24 u", inCountry: "Luchtkwaliteit in {country}", worldwide: "Wereldwijd", improving: "Verbetert", worsening: "Verslechtert", steady: "Stabiel", peakAt: "Piek rond {time}" },
  sv: { euAqi: "Europeiskt AQI", next24h: "Kommande 24 h", pollutants: "Föroreningar", peak: "Topp 24 h", inCountry: "Luftkvalitet i {country}", worldwide: "Världen över", improving: "Förbättras", worsening: "Försämras", steady: "Stabilt", peakAt: "Topp kring {time}" },
  da: { euAqi: "Europæisk AQI", next24h: "Næste 24 timer", pollutants: "Forurenende stoffer", peak: "Maks. 24 t", inCountry: "Luftkvalitet i {country}", worldwide: "Hele verden", improving: "Forbedres", worsening: "Forværres", steady: "Stabil", peakAt: "Top omkring {time}" },
  nb: { euAqi: "Europeisk AQI", next24h: "Neste 24 timer", pollutants: "Forurensninger", peak: "Topp 24 t", inCountry: "Luftkvalitet i {country}", worldwide: "Hele verden", improving: "Bedres", worsening: "Forverres", steady: "Stabil", peakAt: "Topp rundt {time}" },
  is: { euAqi: "Evrópsk loftgæðavísitala", next24h: "Næstu 24 klst.", pollutants: "Mengunarefni", peak: "Hámark 24 klst.", inCountry: "Loftgæði í {country}", worldwide: "Um allan heim", improving: "Batnar", worsening: "Versnar", steady: "Stöðugt", peakAt: "Hámark um {time}" },
  fi: { euAqi: "Euroopan AQI", next24h: "Seuraavat 24 t", pollutants: "Epäpuhtaudet", peak: "Huippu 24 t", inCountry: "Ilmanlaatu maassa {country}", worldwide: "Maailmanlaajuisesti", improving: "Paranee", worsening: "Heikkenee", steady: "Vakaa", peakAt: "Huippu noin klo {time}" },
  pl: { euAqi: "Europejski AQI", next24h: "Najbliższe 24 h", pollutants: "Zanieczyszczenia", peak: "Szczyt 24 h", inCountry: "Jakość powietrza w {country}", worldwide: "Na świecie", improving: "Poprawia się", worsening: "Pogarsza się", steady: "Bez zmian", peakAt: "Szczyt około {time}" },
  ru: { euAqi: "Европейский AQI", next24h: "Ближайшие 24 ч", pollutants: "Загрязнители", peak: "Пик за 24 ч", inCountry: "Качество воздуха в {country}", worldwide: "По всему миру", improving: "Улучшается", worsening: "Ухудшается", steady: "Без изменений", peakAt: "Пик около {time}" },
  uk: { euAqi: "Європейський AQI", next24h: "Наступні 24 год", pollutants: "Забруднювачі", peak: "Пік за 24 год", inCountry: "Якість повітря: {country}", worldwide: "У всьому світі", improving: "Покращується", worsening: "Погіршується", steady: "Без змін", peakAt: "Пік близько {time}" },
  cs: { euAqi: "Evropský AQI", next24h: "Příštích 24 h", pollutants: "Znečišťující látky", peak: "Špička 24 h", inCountry: "Kvalita ovzduší v zemi {country}", worldwide: "Po celém světě", improving: "Zlepšuje se", worsening: "Zhoršuje se", steady: "Beze změny", peakAt: "Vrchol kolem {time}" },
  sk: { euAqi: "Európsky AQI", next24h: "Najbližších 24 h", pollutants: "Znečisťujúce látky", peak: "Špička 24 h", inCountry: "Kvalita ovzdušia v krajine {country}", worldwide: "Celosvetovo", improving: "Zlepšuje sa", worsening: "Zhoršuje sa", steady: "Bez zmeny", peakAt: "Vrchol okolo {time}" },
  sl: { euAqi: "Evropski AQI", next24h: "Naslednjih 24 h", pollutants: "Onesnaževala", peak: "Vrh 24 h", inCountry: "Kakovost zraka v {country}", worldwide: "Po svetu", improving: "Izboljšuje se", worsening: "Slabša se", steady: "Nespremenjeno", peakAt: "Vrh okoli {time}" },
  hr: { euAqi: "Europski AQI", next24h: "Sljedeća 24 h", pollutants: "Onečišćujuće tvari", peak: "Vrhunac 24 h", inCountry: "Kvaliteta zraka u zemlji {country}", worldwide: "U svijetu", improving: "Poboljšava se", worsening: "Pogoršava se", steady: "Bez promjene", peakAt: "Vrhunac oko {time}" },
  bg: { euAqi: "Европейски AQI", next24h: "Следващите 24 ч", pollutants: "Замърсители", peak: "Пик за 24 ч", inCountry: "Качество на въздуха в {country}", worldwide: "По света", improving: "Подобрява се", worsening: "Влошава се", steady: "Без промяна", peakAt: "Пик около {time}" },
  lv: { euAqi: "Eiropas AQI", next24h: "Nākamās 24 h", pollutants: "Piesārņotāji", peak: "Maksimums 24 h", inCountry: "Gaisa kvalitāte {country}", worldwide: "Visā pasaulē", improving: "Uzlabojas", worsening: "Pasliktinās", steady: "Nemainīgs", peakAt: "Maksimums ap {time}" },
  et: { euAqi: "Euroopa AQI", next24h: "Järgmised 24 h", pollutants: "Saasteained", peak: "Tipp 24 h", inCountry: "Õhukvaliteet riigis {country}", worldwide: "Üle maailma", improving: "Paraneb", worsening: "Halveneb", steady: "Püsiv", peakAt: "Tipp umbes kell {time}" },
  lt: { euAqi: "Europos AQI", next24h: "Artimiausios 24 val.", pollutants: "Teršalai", peak: "Pikas 24 val.", inCountry: "Oro kokybė {country}", worldwide: "Visame pasaulyje", improving: "Gerėja", worsening: "Blogėja", steady: "Nekinta", peakAt: "Pikas apie {time}" },
  hu: { euAqi: "Európai AQI", next24h: "Következő 24 óra", pollutants: "Szennyezőanyagok", peak: "24 órás csúcs", inCountry: "Levegőminőség itt: {country}", worldwide: "Világszerte", improving: "Javul", worsening: "Romlik", steady: "Változatlan", peakAt: "Csúcs {time} körül" },
  el: { euAqi: "Ευρωπαϊκός AQI", next24h: "Επόμενες 24 ώρες", pollutants: "Ρύποι", peak: "Μέγιστο 24 ω", inCountry: "Ποιότητα αέρα: {country}", worldwide: "Παγκοσμίως", improving: "Βελτιώνεται", worsening: "Επιδεινώνεται", steady: "Σταθερή", peakAt: "Κορύφωση γύρω στις {time}" },
  tr: { euAqi: "Avrupa HKİ", next24h: "Sonraki 24 saat", pollutants: "Kirleticiler", peak: "24 s zirve", inCountry: "{country} hava kalitesi", worldwide: "Dünya geneli", improving: "İyileşiyor", worsening: "Kötüleşiyor", steady: "Sabit", peakAt: "Zirve yaklaşık {time}" },
  ar: { euAqi: "مؤشر جودة الهواء الأوروبي", next24h: "الـ 24 ساعة القادمة", pollutants: "الملوثات", peak: "ذروة 24 ساعة", inCountry: "جودة الهواء في {country}", worldwide: "حول العالم", improving: "يتحسن", worsening: "يتدهور", steady: "مستقر", peakAt: "الذروة نحو {time}" },
  fa: { euAqi: "شاخص کیفیت هوای اروپا", next24h: "24 ساعت آینده", pollutants: "آلاینده‌ها", peak: "اوج 24 ساعت", inCountry: "کیفیت هوا در {country}", worldwide: "سراسر جهان", improving: "در حال بهبود", worsening: "در حال بدتر شدن", steady: "پایدار", peakAt: "اوج حدود {time}" },
  ja: { euAqi: "欧州AQI", next24h: "今後24時間", pollutants: "汚染物質", peak: "24時間ピーク", inCountry: "{country}の大気質", worldwide: "世界の都市", improving: "改善傾向", worsening: "悪化傾向", steady: "横ばい", peakAt: "ピークは{time}ごろ" },
  zh: { euAqi: "欧洲AQI", next24h: "未来24小时", pollutants: "污染物", peak: "24小时峰值", inCountry: "{country}空气质量", worldwide: "全球", improving: "正在改善", worsening: "正在恶化", steady: "持平", peakAt: "{time}前后达到峰值" },
  ko: { euAqi: "유럽 AQI", next24h: "향후 24시간", pollutants: "오염물질", peak: "24시간 최고", inCountry: "{country} 대기질", worldwide: "전 세계", improving: "개선 중", worsening: "악화 중", steady: "변화 없음", peakAt: "{time}경 최고" },
  vi: { euAqi: "AQI châu Âu", next24h: "24 giờ tới", pollutants: "Chất ô nhiễm", peak: "Đỉnh 24 h", inCountry: "Chất lượng không khí ở {country}", worldwide: "Toàn thế giới", improving: "Đang cải thiện", worsening: "Đang xấu đi", steady: "Ổn định", peakAt: "Đỉnh khoảng {time}" },
};

/** Localized short UI label for the modernized air-quality page (falls back to English). */
export function aqiUi(lang: PageLang, key: AqiUiKey): string {
  return (AQI_UI[lang] ?? AQI_UI.en)[key];
}

export type PollenUiKey = "outlook" | "inCountry" | "worldwide";

// "4-day outlook" heading for the pollen forecast strip — English plus review drafts.
const POLLEN_UI: Record<PageLang, Record<PollenUiKey, string>> = {
  en: { outlook: "4-day outlook", inCountry: "Pollen in {country}", worldwide: "Worldwide" }, de: { outlook: "4-Tage-Ausblick", inCountry: "Pollen in {country}", worldwide: "Weltweit" },
  es: { outlook: "Previsión a 4 días", inCountry: "Polen en {country}", worldwide: "En el mundo" }, fr: { outlook: "Prévisions sur 4 jours", inCountry: "Pollen en {country}", worldwide: "Dans le monde" },
  it: { outlook: "Previsioni a 4 giorni", inCountry: "Pollini in {country}", worldwide: "Nel mondo" }, pt: { outlook: "Previsão a 4 dias", inCountry: "{country}: pólen", worldwide: "No mundo" },
  ca: { outlook: "Previsió a 4 dies", inCountry: "Pol·len a {country}", worldwide: "Arreu del món" }, ro: { outlook: "Prognoză pe 4 zile", inCountry: "Polen în {country}", worldwide: "În lume" },
  nl: { outlook: "Verwachting voor 4 dagen", inCountry: "Pollen in {country}", worldwide: "Wereldwijd" }, sv: { outlook: "4-dygnsprognos", inCountry: "Pollen i {country}", worldwide: "Världen över" },
  da: { outlook: "4-døgnsprognose", inCountry: "Pollen i {country}", worldwide: "Hele verden" }, nb: { outlook: "4-dagersvarsel", inCountry: "Pollen i {country}", worldwide: "Hele verden" },
  is: { outlook: "4 daga spá", inCountry: "Frjókorn í {country}", worldwide: "Um allan heim" }, fi: { outlook: "4 päivän ennuste", inCountry: "Siitepöly maassa {country}", worldwide: "Maailmanlaajuisesti" },
  pl: { outlook: "Prognoza na 4 dni", inCountry: "Pyłki w {country}", worldwide: "Na świecie" }, ru: { outlook: "Прогноз на 4 дня", inCountry: "Пыльца в {country}", worldwide: "По всему миру" },
  uk: { outlook: "Прогноз на 4 дні", inCountry: "Пилок: {country}", worldwide: "У всьому світі" }, cs: { outlook: "Předpověď na 4 dny", inCountry: "Pyl v zemi {country}", worldwide: "Po celém světě" },
  sk: { outlook: "Predpoveď na 4 dni", inCountry: "Peľ v krajine {country}", worldwide: "Celosvetovo" }, sl: { outlook: "4-dnevna napoved", inCountry: "Cvetni prah v {country}", worldwide: "Po svetu" },
  hr: { outlook: "Prognoza za 4 dana", inCountry: "Pelud u zemlji {country}", worldwide: "U svijetu" }, bg: { outlook: "Прогноза за 4 дни", inCountry: "Полен в {country}", worldwide: "По света" },
  lv: { outlook: "4 dienu prognoze", inCountry: "Ziedputekšņi {country}", worldwide: "Visā pasaulē" }, et: { outlook: "4 päeva prognoos", inCountry: "Õietolm riigis {country}", worldwide: "Üle maailma" },
  lt: { outlook: "4 dienų prognozė", inCountry: "Žiedadulkės {country}", worldwide: "Visame pasaulyje" }, hu: { outlook: "4 napos előrejelzés", inCountry: "Pollen itt: {country}", worldwide: "Világszerte" },
  el: { outlook: "Πρόγνωση 4 ημερών", inCountry: "Γύρη: {country}", worldwide: "Παγκοσμίως" }, tr: { outlook: "4 günlük tahmin", inCountry: "{country} polen durumu", worldwide: "Dünya geneli" },
  ar: { outlook: "توقعات 4 أيام", inCountry: "حبوب اللقاح في {country}", worldwide: "حول العالم" }, fa: { outlook: "پیش‌بینی 4 روزه", inCountry: "گرده در {country}", worldwide: "سراسر جهان" },
  ja: { outlook: "4日間予報", inCountry: "{country}の花粉", worldwide: "世界の都市" }, zh: { outlook: "未来4天预报", inCountry: "{country}花粉", worldwide: "全球" },
  ko: { outlook: "4일 예보", inCountry: "{country} 꽃가루", worldwide: "전 세계" }, vi: { outlook: "Dự báo 4 ngày", inCountry: "Phấn hoa ở {country}", worldwide: "Toàn thế giới" },
};

/** Localized short UI label for the modernized pollen page (falls back to English). */
export function pollenUi(lang: PageLang, key: PollenUiKey): string {
  return (POLLEN_UI[lang] ?? POLLEN_UI.en)[key];
}
