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
export type AqiUiKey = "euAqi" | "next24h" | "pollutants" | "peak" | "inCountry" | "worldwide" | "improving" | "worsening" | "steady" | "peakAt" | "guidance" | "groupSensitive" | "groupSport" | "groupVentilation" | "verdictOk" | "verdictLimit" | "verdictAvoid";

const AQI_UI: Record<PageLang, Record<AqiUiKey, string>> = {
  en: { euAqi: "European AQI", next24h: "Next 24 hours", pollutants: "Pollutants", peak: "24 h peak", inCountry: "Air quality in {country}", worldwide: "Worldwide", improving: "Improving", worsening: "Worsening", steady: "Steady", peakAt: "Peak around {time}", guidance: "What this means", groupSensitive: "Sensitive groups", groupSport: "Outdoor sport", groupVentilation: "Airing rooms", verdictOk: "Unrestricted", verdictLimit: "Limit", verdictAvoid: "Avoid" },
  de: { euAqi: "Europäischer AQI", next24h: "Nächste 24 Stunden", pollutants: "Schadstoffe", peak: "24-Std-Spitze", inCountry: "Luftqualität in {country}", worldwide: "Weltweit", improving: "Bessert sich", worsening: "Verschlechtert sich", steady: "Gleichbleibend", peakAt: "Höchstwert gegen {time}", guidance: "Was das heißt", groupSensitive: "Empfindliche Gruppen", groupSport: "Sport im Freien", groupVentilation: "Lüften", verdictOk: "Unbedenklich", verdictLimit: "Einschränken", verdictAvoid: "Vermeiden" },
  es: { euAqi: "ICA europeo", next24h: "Próximas 24 h", pollutants: "Contaminantes", peak: "Máx. 24 h", inCountry: "Calidad del aire en {country}", worldwide: "En el mundo", improving: "Mejorando", worsening: "Empeorando", steady: "Estable", peakAt: "Máximo hacia las {time}", guidance: "Qué significa", groupSensitive: "Grupos sensibles", groupSport: "Deporte al aire libre", groupVentilation: "Ventilar", verdictOk: "Sin restricciones", verdictLimit: "Limitar", verdictAvoid: "Evitar" },
  fr: { euAqi: "IQA européen", next24h: "Prochaines 24 h", pollutants: "Polluants", peak: "Pic sur 24 h", inCountry: "Qualité de l'air en {country}", worldwide: "Dans le monde", improving: "En amélioration", worsening: "En dégradation", steady: "Stable", peakAt: "Pic vers {time}", guidance: "Ce que cela signifie", groupSensitive: "Groupes sensibles", groupSport: "Sport en plein air", groupVentilation: "Aérer", verdictOk: "Sans restriction", verdictLimit: "Limiter", verdictAvoid: "Éviter" },
  it: { euAqi: "IQA europeo", next24h: "Prossime 24 h", pollutants: "Inquinanti", peak: "Picco 24 h", inCountry: "Qualità dell'aria in {country}", worldwide: "Nel mondo", improving: "In miglioramento", worsening: "In peggioramento", steady: "Stabile", peakAt: "Picco verso le {time}", guidance: "Che cosa significa", groupSensitive: "Gruppi sensibili", groupSport: "Sport all'aperto", groupVentilation: "Arieggiare", verdictOk: "Senza limiti", verdictLimit: "Limitare", verdictAvoid: "Evitare" },
  pt: { euAqi: "IQA europeu", next24h: "Próximas 24 h", pollutants: "Poluentes", peak: "Pico 24 h", inCountry: "{country}: qualidade do ar", worldwide: "No mundo", improving: "A melhorar", worsening: "A piorar", steady: "Estável", peakAt: "Pico por volta das {time}", guidance: "O que isto significa", groupSensitive: "Grupos sensíveis", groupSport: "Desporto ao ar livre", groupVentilation: "Arejar", verdictOk: "Sem restrições", verdictLimit: "Limitar", verdictAvoid: "Evitar" },
  ca: { euAqi: "ICA europeu", next24h: "Pròximes 24 h", pollutants: "Contaminants", peak: "Màx. 24 h", inCountry: "Qualitat de l'aire a {country}", worldwide: "Arreu del món", improving: "Millorant", worsening: "Empitjorant", steady: "Estable", peakAt: "Màxim cap a les {time}", guidance: "Què significa", groupSensitive: "Grups sensibles", groupSport: "Esport a l'aire lliure", groupVentilation: "Ventilar", verdictOk: "Sense restriccions", verdictLimit: "Limitar", verdictAvoid: "Evitar" },
  ro: { euAqi: "AQI european", next24h: "Următoarele 24 h", pollutants: "Poluanți", peak: "Vârf 24 h", inCountry: "Calitatea aerului în {country}", worldwide: "În lume", improving: "În ameliorare", worsening: "În înrăutățire", steady: "Constant", peakAt: "Vârf în jurul orei {time}", guidance: "Ce înseamnă", groupSensitive: "Grupuri sensibile", groupSport: "Sport în aer liber", groupVentilation: "Aerisire", verdictOk: "Fără restricții", verdictLimit: "Limitați", verdictAvoid: "Evitați" },
  nl: { euAqi: "Europese LKI", next24h: "Komende 24 uur", pollutants: "Verontreinigende stoffen", peak: "Piek 24 u", inCountry: "Luchtkwaliteit in {country}", worldwide: "Wereldwijd", improving: "Verbetert", worsening: "Verslechtert", steady: "Stabiel", peakAt: "Piek rond {time}", guidance: "Wat dit betekent", groupSensitive: "Gevoelige groepen", groupSport: "Buitensport", groupVentilation: "Luchten", verdictOk: "Zonder beperking", verdictLimit: "Beperken", verdictAvoid: "Vermijden" },
  sv: { euAqi: "Europeiskt AQI", next24h: "Kommande 24 h", pollutants: "Föroreningar", peak: "Topp 24 h", inCountry: "Luftkvalitet i {country}", worldwide: "Världen över", improving: "Förbättras", worsening: "Försämras", steady: "Stabilt", peakAt: "Topp kring {time}", guidance: "Vad det betyder", groupSensitive: "Känsliga grupper", groupSport: "Utomhusidrott", groupVentilation: "Vädra", verdictOk: "Utan begränsning", verdictLimit: "Begränsa", verdictAvoid: "Undvik" },
  da: { euAqi: "Europæisk AQI", next24h: "Næste 24 timer", pollutants: "Forurenende stoffer", peak: "Maks. 24 t", inCountry: "Luftkvalitet i {country}", worldwide: "Hele verden", improving: "Forbedres", worsening: "Forværres", steady: "Stabil", peakAt: "Top omkring {time}", guidance: "Hvad det betyder", groupSensitive: "Følsomme grupper", groupSport: "Udendørs sport", groupVentilation: "Udluftning", verdictOk: "Uden begrænsning", verdictLimit: "Begræns", verdictAvoid: "Undgå" },
  nb: { euAqi: "Europeisk AQI", next24h: "Neste 24 timer", pollutants: "Forurensninger", peak: "Topp 24 t", inCountry: "Luftkvalitet i {country}", worldwide: "Hele verden", improving: "Bedres", worsening: "Forverres", steady: "Stabil", peakAt: "Topp rundt {time}", guidance: "Hva det betyr", groupSensitive: "Sårbare grupper", groupSport: "Utendørs trening", groupVentilation: "Lufting", verdictOk: "Uten begrensning", verdictLimit: "Begrens", verdictAvoid: "Unngå" },
  is: { euAqi: "Evrópsk loftgæðavísitala", next24h: "Næstu 24 klst.", pollutants: "Mengunarefni", peak: "Hámark 24 klst.", inCountry: "Loftgæði í {country}", worldwide: "Um allan heim", improving: "Batnar", worsening: "Versnar", steady: "Stöðugt", peakAt: "Hámark um {time}", guidance: "Hvað þýðir þetta", groupSensitive: "Viðkvæmir hópar", groupSport: "Útivist og íþróttir", groupVentilation: "Loftræsting", verdictOk: "Engar takmarkanir", verdictLimit: "Takmarka", verdictAvoid: "Forðast" },
  fi: { euAqi: "Euroopan AQI", next24h: "Seuraavat 24 t", pollutants: "Epäpuhtaudet", peak: "Huippu 24 t", inCountry: "Ilmanlaatu maassa {country}", worldwide: "Maailmanlaajuisesti", improving: "Paranee", worsening: "Heikkenee", steady: "Vakaa", peakAt: "Huippu noin klo {time}", guidance: "Mitä tämä tarkoittaa", groupSensitive: "Herkät ryhmät", groupSport: "Ulkoliikunta", groupVentilation: "Tuuletus", verdictOk: "Ei rajoituksia", verdictLimit: "Rajoita", verdictAvoid: "Vältä" },
  pl: { euAqi: "Europejski AQI", next24h: "Najbliższe 24 h", pollutants: "Zanieczyszczenia", peak: "Szczyt 24 h", inCountry: "Jakość powietrza w kraju {country}", worldwide: "Na świecie", improving: "Poprawia się", worsening: "Pogarsza się", steady: "Bez zmian", peakAt: "Szczyt około {time}", guidance: "Co to oznacza", groupSensitive: "Grupy wrażliwe", groupSport: "Sport na zewnątrz", groupVentilation: "Wietrzenie", verdictOk: "Bez ograniczeń", verdictLimit: "Ogranicz", verdictAvoid: "Unikaj" },
  ru: { euAqi: "Европейский AQI", next24h: "Ближайшие 24 ч", pollutants: "Загрязнители", peak: "Пик за 24 ч", inCountry: "Качество воздуха: {country}", worldwide: "По всему миру", improving: "Улучшается", worsening: "Ухудшается", steady: "Без изменений", peakAt: "Пик около {time}", guidance: "Что это значит", groupSensitive: "Чувствительные группы", groupSport: "Спорт на улице", groupVentilation: "Проветривание", verdictOk: "Без ограничений", verdictLimit: "Ограничить", verdictAvoid: "Избегать" },
  uk: { euAqi: "Європейський AQI", next24h: "Наступні 24 год", pollutants: "Забруднювачі", peak: "Пік за 24 год", inCountry: "Якість повітря: {country}", worldwide: "У всьому світі", improving: "Покращується", worsening: "Погіршується", steady: "Без змін", peakAt: "Пік близько {time}", guidance: "Що це означає", groupSensitive: "Чутливі групи", groupSport: "Спорт на вулиці", groupVentilation: "Провітрювання", verdictOk: "Без обмежень", verdictLimit: "Обмежити", verdictAvoid: "Уникати" },
  cs: { euAqi: "Evropský AQI", next24h: "Příštích 24 h", pollutants: "Znečišťující látky", peak: "Špička 24 h", inCountry: "Kvalita ovzduší v zemi {country}", worldwide: "Po celém světě", improving: "Zlepšuje se", worsening: "Zhoršuje se", steady: "Beze změny", peakAt: "Vrchol kolem {time}", guidance: "Co to znamená", groupSensitive: "Citlivé skupiny", groupSport: "Sport venku", groupVentilation: "Větrání", verdictOk: "Bez omezení", verdictLimit: "Omezit", verdictAvoid: "Vyhnout se" },
  sk: { euAqi: "Európsky AQI", next24h: "Najbližších 24 h", pollutants: "Znečisťujúce látky", peak: "Špička 24 h", inCountry: "Kvalita ovzdušia v krajine {country}", worldwide: "Celosvetovo", improving: "Zlepšuje sa", worsening: "Zhoršuje sa", steady: "Bez zmeny", peakAt: "Vrchol okolo {time}", guidance: "Čo to znamená", groupSensitive: "Citlivé skupiny", groupSport: "Šport vonku", groupVentilation: "Vetranie", verdictOk: "Bez obmedzení", verdictLimit: "Obmedziť", verdictAvoid: "Vyhnúť sa" },
  sl: { euAqi: "Evropski AQI", next24h: "Naslednjih 24 h", pollutants: "Onesnaževala", peak: "Vrh 24 h", inCountry: "Kakovost zraka v {country}", worldwide: "Po svetu", improving: "Izboljšuje se", worsening: "Slabša se", steady: "Nespremenjeno", peakAt: "Vrh okoli {time}", guidance: "Kaj to pomeni", groupSensitive: "Občutljive skupine", groupSport: "Šport na prostem", groupVentilation: "Prezračevanje", verdictOk: "Brez omejitev", verdictLimit: "Omejite", verdictAvoid: "Izogibajte se" },
  hr: { euAqi: "Europski AQI", next24h: "Sljedeća 24 h", pollutants: "Onečišćujuće tvari", peak: "Vrhunac 24 h", inCountry: "Kvaliteta zraka u zemlji {country}", worldwide: "U svijetu", improving: "Poboljšava se", worsening: "Pogoršava se", steady: "Bez promjene", peakAt: "Vrhunac oko {time}", guidance: "Što to znači", groupSensitive: "Osjetljive skupine", groupSport: "Sport na otvorenom", groupVentilation: "Prozračivanje", verdictOk: "Bez ograničenja", verdictLimit: "Ograničiti", verdictAvoid: "Izbjegavati" },
  bg: { euAqi: "Европейски AQI", next24h: "Следващите 24 ч", pollutants: "Замърсители", peak: "Пик за 24 ч", inCountry: "Качество на въздуха: {country}", worldwide: "По света", improving: "Подобрява се", worsening: "Влошава се", steady: "Без промяна", peakAt: "Пик около {time}", guidance: "Какво означава", groupSensitive: "Чувствителни групи", groupSport: "Спорт на открито", groupVentilation: "Проветряване", verdictOk: "Без ограничения", verdictLimit: "Ограничете", verdictAvoid: "Избягвайте" },
  lv: { euAqi: "Eiropas AQI", next24h: "Nākamās 24 h", pollutants: "Piesārņotāji", peak: "Maksimums 24 h", inCountry: "Gaisa kvalitāte {country}", worldwide: "Visā pasaulē", improving: "Uzlabojas", worsening: "Pasliktinās", steady: "Nemainīgs", peakAt: "Maksimums ap {time}", guidance: "Ko tas nozīmē", groupSensitive: "Jutīgās grupas", groupSport: "Sports ārā", groupVentilation: "Vēdināšana", verdictOk: "Bez ierobežojumiem", verdictLimit: "Ierobežot", verdictAvoid: "Izvairīties" },
  et: { euAqi: "Euroopa AQI", next24h: "Järgmised 24 h", pollutants: "Saasteained", peak: "Tipp 24 h", inCountry: "Õhukvaliteet riigis {country}", worldwide: "Üle maailma", improving: "Paraneb", worsening: "Halveneb", steady: "Püsiv", peakAt: "Tipp umbes kell {time}", guidance: "Mida see tähendab", groupSensitive: "Tundlikud rühmad", groupSport: "Õuesport", groupVentilation: "Tuulutamine", verdictOk: "Piiranguteta", verdictLimit: "Piira", verdictAvoid: "Väldi" },
  lt: { euAqi: "Europos AQI", next24h: "Artimiausios 24 val.", pollutants: "Teršalai", peak: "Pikas 24 val.", inCountry: "Oro kokybė šalyje {country}", worldwide: "Visame pasaulyje", improving: "Gerėja", worsening: "Blogėja", steady: "Nekinta", peakAt: "Pikas apie {time}", guidance: "Ką tai reiškia", groupSensitive: "Jautrios grupės", groupSport: "Sportas lauke", groupVentilation: "Vėdinimas", verdictOk: "Be apribojimų", verdictLimit: "Riboti", verdictAvoid: "Venkite" },
  hu: { euAqi: "Európai AQI", next24h: "Következő 24 óra", pollutants: "Szennyezőanyagok", peak: "24 órás csúcs", inCountry: "Levegőminőség itt: {country}", worldwide: "Világszerte", improving: "Javul", worsening: "Romlik", steady: "Változatlan", peakAt: "Csúcs {time} körül", guidance: "Mit jelent ez", groupSensitive: "Érzékeny csoportok", groupSport: "Szabadtéri sport", groupVentilation: "Szellőztetés", verdictOk: "Korlátozás nélkül", verdictLimit: "Korlátozza", verdictAvoid: "Kerülje" },
  el: { euAqi: "Ευρωπαϊκός AQI", next24h: "Επόμενες 24 ώρες", pollutants: "Ρύποι", peak: "Μέγιστο 24 ω", inCountry: "Ποιότητα αέρα: {country}", worldwide: "Παγκοσμίως", improving: "Βελτιώνεται", worsening: "Επιδεινώνεται", steady: "Σταθερή", peakAt: "Κορύφωση γύρω στις {time}", guidance: "Τι σημαίνει", groupSensitive: "Ευαίσθητες ομάδες", groupSport: "Άθληση σε εξωτερικό χώρο", groupVentilation: "Αερισμός", verdictOk: "Χωρίς περιορισμό", verdictLimit: "Περιορισμός", verdictAvoid: "Αποφυγή" },
  tr: { euAqi: "Avrupa HKİ", next24h: "Sonraki 24 saat", pollutants: "Kirleticiler", peak: "24 sa zirve", inCountry: "{country} hava kalitesi", worldwide: "Dünya geneli", improving: "İyileşiyor", worsening: "Kötüleşiyor", steady: "Sabit", peakAt: "Zirve yaklaşık {time}", guidance: "Bu ne anlama geliyor", groupSensitive: "Hassas gruplar", groupSport: "Açık havada spor", groupVentilation: "Havalandırma", verdictOk: "Kısıtlama yok", verdictLimit: "Sınırlayın", verdictAvoid: "Kaçının" },
  ar: { euAqi: "مؤشر جودة الهواء الأوروبي", next24h: "الـ 24 ساعة القادمة", pollutants: "الملوثات", peak: "ذروة 24 ساعة", inCountry: "جودة الهواء في {country}", worldwide: "حول العالم", improving: "يتحسن", worsening: "يتدهور", steady: "مستقر", peakAt: "الذروة نحو {time}", guidance: "ماذا يعني ذلك", groupSensitive: "الفئات الحساسة", groupSport: "الرياضة في الهواء الطلق", groupVentilation: "التهوية", verdictOk: "دون قيود", verdictLimit: "التقليل", verdictAvoid: "التجنب" },
  fa: { euAqi: "شاخص کیفیت هوای اروپا", next24h: "24 ساعت آینده", pollutants: "آلاینده‌ها", peak: "اوج 24 ساعت", inCountry: "کیفیت هوا در {country}", worldwide: "سراسر جهان", improving: "در حال بهبود", worsening: "در حال بدتر شدن", steady: "پایدار", peakAt: "اوج حدود {time}", guidance: "این یعنی چه", groupSensitive: "گروه‌های حساس", groupSport: "ورزش در فضای باز", groupVentilation: "تهویه", verdictOk: "بدون محدودیت", verdictLimit: "محدود کنید", verdictAvoid: "پرهیز کنید" },
  ja: { euAqi: "欧州AQI", next24h: "今後24時間", pollutants: "汚染物質", peak: "24時間ピーク", inCountry: "{country}の大気質", worldwide: "世界の都市", improving: "改善傾向", worsening: "悪化傾向", steady: "横ばい", peakAt: "ピークは{time}ごろ", guidance: "この値の意味", groupSensitive: "敏感な人", groupSport: "屋外での運動", groupVentilation: "換気", verdictOk: "制限なし", verdictLimit: "控えめに", verdictAvoid: "避ける" },
  zh: { euAqi: "欧洲AQI", next24h: "未来24小时", pollutants: "污染物", peak: "24小时峰值", inCountry: "{country}空气质量", worldwide: "全球", improving: "正在改善", worsening: "正在恶化", steady: "持平", peakAt: "{time}前后达到峰值", guidance: "这意味着什么", groupSensitive: "敏感人群", groupSport: "户外运动", groupVentilation: "通风", verdictOk: "无限制", verdictLimit: "减少", verdictAvoid: "避免" },
  ko: { euAqi: "유럽 AQI", next24h: "향후 24시간", pollutants: "오염물질", peak: "24시간 최고", inCountry: "{country} 대기질", worldwide: "전 세계", improving: "개선 중", worsening: "악화 중", steady: "변화 없음", peakAt: "{time}경 최고", guidance: "무엇을 뜻하나", groupSensitive: "민감군", groupSport: "야외 운동", groupVentilation: "환기", verdictOk: "제한 없음", verdictLimit: "자제", verdictAvoid: "피하기" },
  vi: { euAqi: "AQI châu Âu", next24h: "24 giờ tới", pollutants: "Chất ô nhiễm", peak: "Đỉnh 24 h", inCountry: "Chất lượng không khí ở {country}", worldwide: "Toàn thế giới", improving: "Đang cải thiện", worsening: "Đang xấu đi", steady: "Ổn định", peakAt: "Đỉnh khoảng {time}", guidance: "Điều này nghĩa là gì", groupSensitive: "Nhóm nhạy cảm", groupSport: "Thể thao ngoài trời", groupVentilation: "Thông gió", verdictOk: "Không hạn chế", verdictLimit: "Hạn chế", verdictAvoid: "Tránh" },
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
  pl: { outlook: "Prognoza na 4 dni", inCountry: "Pyłki w kraju {country}", worldwide: "Na świecie" }, ru: { outlook: "Прогноз на 4 дня", inCountry: "Пыльца: {country}", worldwide: "По всему миру" },
  uk: { outlook: "Прогноз на 4 дні", inCountry: "Пилок: {country}", worldwide: "У всьому світі" }, cs: { outlook: "Předpověď na 4 dny", inCountry: "Pyl v zemi {country}", worldwide: "Po celém světě" },
  sk: { outlook: "Predpoveď na 4 dni", inCountry: "Peľ v krajine {country}", worldwide: "Celosvetovo" }, sl: { outlook: "4-dnevna napoved", inCountry: "Cvetni prah v {country}", worldwide: "Po svetu" },
  hr: { outlook: "Prognoza za 4 dana", inCountry: "Pelud u zemlji {country}", worldwide: "U svijetu" }, bg: { outlook: "Прогноза за 4 дни", inCountry: "Полен: {country}", worldwide: "По света" },
  lv: { outlook: "4 dienu prognoze", inCountry: "Ziedputekšņi {country}", worldwide: "Visā pasaulē" }, et: { outlook: "4 päeva prognoos", inCountry: "Õietolm riigis {country}", worldwide: "Üle maailma" },
  lt: { outlook: "4 dienų prognozė", inCountry: "Žiedadulkės šalyje {country}", worldwide: "Visame pasaulyje" }, hu: { outlook: "4 napos előrejelzés", inCountry: "Pollen itt: {country}", worldwide: "Világszerte" },
  el: { outlook: "Πρόγνωση 4 ημερών", inCountry: "Γύρη: {country}", worldwide: "Παγκοσμίως" }, tr: { outlook: "4 günlük tahmin", inCountry: "{country} polen durumu", worldwide: "Dünya geneli" },
  ar: { outlook: "توقعات 4 أيام", inCountry: "حبوب اللقاح في {country}", worldwide: "حول العالم" }, fa: { outlook: "پیش‌بینی 4 روزه", inCountry: "گرده در {country}", worldwide: "سراسر جهان" },
  ja: { outlook: "4日間予報", inCountry: "{country}の花粉", worldwide: "世界の都市" }, zh: { outlook: "未来4天预报", inCountry: "{country}花粉", worldwide: "全球" },
  ko: { outlook: "4일 예보", inCountry: "{country} 꽃가루", worldwide: "전 세계" }, vi: { outlook: "Dự báo 4 ngày", inCountry: "Phấn hoa ở {country}", worldwide: "Toàn thế giới" },
};

export type UvUiKey = "now" | "tomorrow" | "burnTime" | "skinType" | "burnNote";

// Die wenigen NEUEN Kurzlabels der modernisierten /uv-index-Ansicht: die Unterscheidung
// "jetzt" gegen "Tageshoechstwert", der Blick auf morgen, und die Sonnenbrandzeit je Hauttyp.
// Dieselbe Bauweise wie AQI_UI darueber — eine kleine, vollstaendige Tabelle statt Streuung
// ueber die 34 Sprachbloecke von i18n-seo-pages.
const UV_UI: Record<PageLang, Record<UvUiKey, string>> = {
  en: { now: "Now", tomorrow: "Tomorrow", burnTime: "Time to sunburn", skinType: "Skin type", burnNote: "Unprotected skin without sunscreen. Snow, sand and water reflect UV and shorten it." },
  de: { now: "Jetzt", tomorrow: "Morgen", burnTime: "Zeit bis Sonnenbrand", skinType: "Hauttyp", burnNote: "Ungeschützte Haut ohne Sonnenschutz. Schnee, Sand und Wasser reflektieren UV und verkürzen die Zeit." },
  es: { now: "Ahora", tomorrow: "Mañana", burnTime: "Tiempo hasta quemadura", skinType: "Fototipo", burnNote: "Piel sin protección ni crema solar. La nieve, la arena y el agua reflejan los UV y acortan el tiempo." },
  fr: { now: "Maintenant", tomorrow: "Demain", burnTime: "Temps avant coup de soleil", skinType: "Phototype", burnNote: "Peau non protégée, sans crème solaire. La neige, le sable et l'eau réfléchissent les UV et raccourcissent ce délai." },
  it: { now: "Ora", tomorrow: "Domani", burnTime: "Tempo fino a scottatura", skinType: "Fototipo", burnNote: "Pelle non protetta, senza crema solare. Neve, sabbia e acqua riflettono i raggi UV e accorciano il tempo." },
  pt: { now: "Agora", tomorrow: "Amanhã", burnTime: "Tempo até queimadura", skinType: "Fototipo", burnNote: "Pele sem proteção nem protetor solar. Neve, areia e água refletem os UV e encurtam o tempo." },
  ca: { now: "Ara", tomorrow: "Demà", burnTime: "Temps fins a cremada", skinType: "Fototipus", burnNote: "Pell sense protecció ni crema solar. La neu, la sorra i l'aigua reflecteixen els UV i escurcen el temps." },
  ro: { now: "Acum", tomorrow: "Mâine", burnTime: "Timp până la arsură", skinType: "Fototip", burnNote: "Piele neprotejată, fără cremă. Zăpada, nisipul și apa reflectă UV și scurtează timpul." },
  nl: { now: "Nu", tomorrow: "Morgen", burnTime: "Tijd tot verbranding", skinType: "Huidtype", burnNote: "Onbeschermde huid zonder zonnebrandcrème. Sneeuw, zand en water weerkaatsen uv en verkorten de tijd." },
  sv: { now: "Nu", tomorrow: "I morgon", burnTime: "Tid till solbränna", skinType: "Hudtyp", burnNote: "Oskyddad hud utan solskydd. Snö, sand och vatten reflekterar UV och förkortar tiden." },
  da: { now: "Nu", tomorrow: "I morgen", burnTime: "Tid til solskoldning", skinType: "Hudtype", burnNote: "Ubeskyttet hud uden solcreme. Sne, sand og vand reflekterer UV og forkorter tiden." },
  nb: { now: "Nå", tomorrow: "I morgen", burnTime: "Tid til solbrenthet", skinType: "Hudtype", burnNote: "Ubeskyttet hud uten solkrem. Snø, sand og vann reflekterer UV og forkorter tiden." },
  is: { now: "Núna", tomorrow: "Á morgun", burnTime: "Tími að sólbruna", skinType: "Húðgerð", burnNote: "Óvarin húð án sólarvarnar. Snjór, sandur og vatn endurkasta UV og stytta tímann." },
  fi: { now: "Nyt", tomorrow: "Huomenna", burnTime: "Aika palamiseen", skinType: "Ihotyyppi", burnNote: "Suojaamaton iho ilman aurinkovoidetta. Lumi, hiekka ja vesi heijastavat UV:ta ja lyhentävät aikaa." },
  pl: { now: "Teraz", tomorrow: "Jutro", burnTime: "Czas do poparzenia", skinType: "Fototyp skóry", burnNote: "Skóra bez ochrony i filtra. Śnieg, piasek i woda odbijają UV i skracają ten czas." },
  ru: { now: "Сейчас", tomorrow: "Завтра", burnTime: "Время до ожога", skinType: "Тип кожи", burnNote: "Незащищённая кожа без солнцезащитного крема. Снег, песок и вода отражают УФ и сокращают это время." },
  uk: { now: "Зараз", tomorrow: "Завтра", burnTime: "Час до опіку", skinType: "Тип шкіри", burnNote: "Незахищена шкіра без сонцезахисного крему. Сніг, пісок і вода відбивають УФ і скорочують цей час." },
  cs: { now: "Nyní", tomorrow: "Zítra", burnTime: "Doba do spálení", skinType: "Fototyp kůže", burnNote: "Nechráněná kůže bez opalovacího krému. Sníh, písek a voda odrážejí UV a čas zkracují." },
  sk: { now: "Teraz", tomorrow: "Zajtra", burnTime: "Čas do spálenia", skinType: "Fototyp pokožky", burnNote: "Nechránená pokožka bez krému. Sneh, piesok a voda odrážajú UV a čas skracujú." },
  sl: { now: "Zdaj", tomorrow: "Jutri", burnTime: "Čas do opeklin", skinType: "Tip kože", burnNote: "Nezaščitena koža brez kreme. Sneg, pesek in voda odbijajo UV in čas skrajšajo." },
  hr: { now: "Sada", tomorrow: "Sutra", burnTime: "Vrijeme do opeklina", skinType: "Tip kože", burnNote: "Nezaštićena koža bez kreme. Snijeg, pijesak i voda odbijaju UV i skraćuju vrijeme." },
  bg: { now: "Сега", tomorrow: "Утре", burnTime: "Време до изгаряне", skinType: "Тип кожа", burnNote: "Незащитена кожа без слънцезащитен крем. Снегът, пясъкът и водата отразяват UV и скъсяват времето." },
  lv: { now: "Tagad", tomorrow: "Rīt", burnTime: "Laiks līdz apdegumam", skinType: "Ādas tips", burnNote: "Neaizsargāta āda bez saules aizsargkrēma. Sniegs, smiltis un ūdens atstaro UV un saīsina laiku." },
  et: { now: "Praegu", tomorrow: "Homme", burnTime: "Aeg põletuseni", skinType: "Nahatüüp", burnNote: "Kaitsmata nahk ilma päikesekreemita. Lumi, liiv ja vesi peegeldavad UV-kiirgust ja lühendavad aega." },
  lt: { now: "Dabar", tomorrow: "Rytoj", burnTime: "Laikas iki nudegimo", skinType: "Odos tipas", burnNote: "Neapsaugota oda be kremo. Sniegas, smėlis ir vanduo atspindi UV ir sutrumpina laiką." },
  hu: { now: "Most", tomorrow: "Holnap", burnTime: "Idő leégésig", skinType: "Bőrtípus", burnNote: "Védtelen bőr naptej nélkül. A hó, a homok és a víz visszaveri az UV-t, és rövidíti az időt." },
  el: { now: "Τώρα", tomorrow: "Αύριο", burnTime: "Χρόνος έως έγκαυμα", skinType: "Τύπος δέρματος", burnNote: "Απροστάτευτο δέρμα χωρίς αντηλιακό. Χιόνι, άμμος και νερό αντανακλούν την UV και μειώνουν τον χρόνο." },
  tr: { now: "Şimdi", tomorrow: "Yarın", burnTime: "Güneş yanığına kalan süre", skinType: "Cilt tipi", burnNote: "Güneş kremi sürülmemiş, korumasız cilt. Kar, kum ve su UV'yi yansıtır ve süreyi kısaltır." },
  ar: { now: "الآن", tomorrow: "غدًا", burnTime: "الوقت حتى حروق الشمس", skinType: "نوع البشرة", burnNote: "بشرة غير محمية بدون واقٍ شمسي. الثلج والرمل والماء تعكس الأشعة وتقصّر هذه المدة." },
  fa: { now: "اکنون", tomorrow: "فردا", burnTime: "زمان تا آفتاب‌سوختگی", skinType: "نوع پوست", burnNote: "پوست محافظت‌نشده بدون ضدآفتاب. برف، شن و آب پرتو فرابنفش را بازتاب می‌دهند و این زمان را کوتاه می‌کنند." },
  ja: { now: "現在", tomorrow: "明日", burnTime: "日焼けまでの時間", skinType: "肌タイプ", burnNote: "日焼け止めなしの無防備な肌の場合。雪・砂・水面の反射では、さらに短くなります。" },
  zh: { now: "当前", tomorrow: "明天", burnTime: "晒伤所需时间", skinType: "皮肤类型", burnNote: "指未涂防晒的裸露皮肤。雪地、沙滩和水面会反射紫外线，时间更短。" },
  ko: { now: "현재", tomorrow: "내일", burnTime: "화상까지 시간", skinType: "피부 타입", burnNote: "자외선 차단제를 바르지 않은 맨살 기준입니다. 눈·모래·물의 반사로 더 짧아집니다." },
  vi: { now: "Hiện tại", tomorrow: "Ngày mai", burnTime: "Thời gian đến khi cháy nắng", skinType: "Loại da", burnNote: "Da không che chắn và không dùng kem chống nắng. Tuyết, cát và nước phản xạ tia UV làm thời gian ngắn hơn." },
};

export type HeatUiKey = "peakToday" | "reliefFrom";

// Die zwei NEUEN Kurzlabels der Hitzestress-Ansicht: wann die Spitze faellt und ab wann es
// nachlaesst. Den Hoechstwert nannte die Seite bisher nur im Einleitungssatz und ohne Uhrzeit,
// die Entspannung gar nicht — obwohl beides in den Stunden steht, die das Diagramm zeichnet.
const HEAT_UI: Record<PageLang, Record<HeatUiKey, string>> = {
  en: { peakToday: "Peak today", reliefFrom: "Eases from {time}" },
  de: { peakToday: "Tagesspitze", reliefFrom: "Entspannung ab {time}" },
  es: { peakToday: "Máximo de hoy", reliefFrom: "Alivio desde las {time}" },
  fr: { peakToday: "Pic du jour", reliefFrom: "Accalmie à partir de {time}" },
  it: { peakToday: "Picco di oggi", reliefFrom: "Sollievo dalle {time}" },
  pt: { peakToday: "Pico de hoje", reliefFrom: "Alívio a partir das {time}" },
  ca: { peakToday: "Màxim d'avui", reliefFrom: "Alleujament des de les {time}" },
  ro: { peakToday: "Vârful zilei", reliefFrom: "Se atenuează de la {time}" },
  nl: { peakToday: "Piek vandaag", reliefFrom: "Verlichting vanaf {time}" },
  sv: { peakToday: "Dagens topp", reliefFrom: "Lättar från {time}" },
  da: { peakToday: "Dagens top", reliefFrom: "Lettelse fra {time}" },
  nb: { peakToday: "Dagens topp", reliefFrom: "Lettelse fra {time}" },
  is: { peakToday: "Hámark dagsins", reliefFrom: "Léttir frá {time}" },
  fi: { peakToday: "Päivän huippu", reliefFrom: "Helpottaa klo {time}" },
  pl: { peakToday: "Szczyt dnia", reliefFrom: "Ulga od {time}" },
  ru: { peakToday: "Пик дня", reliefFrom: "Спад с {time}" },
  uk: { peakToday: "Пік дня", reliefFrom: "Спад із {time}" },
  cs: { peakToday: "Vrchol dne", reliefFrom: "Úleva od {time}" },
  sk: { peakToday: "Vrchol dňa", reliefFrom: "Úľava od {time}" },
  sl: { peakToday: "Vrh dneva", reliefFrom: "Olajšanje od {time}" },
  hr: { peakToday: "Vrhunac dana", reliefFrom: "Olakšanje od {time}" },
  bg: { peakToday: "Пик на деня", reliefFrom: "Облекчение от {time}" },
  lv: { peakToday: "Dienas maksimums", reliefFrom: "Atvieglojums no {time}" },
  et: { peakToday: "Päeva tipp", reliefFrom: "Leevendus alates {time}" },
  lt: { peakToday: "Dienos pikas", reliefFrom: "Palengvėjimas nuo {time}" },
  hu: { peakToday: "A nap csúcsa", reliefFrom: "Enyhülés {time}-tól" },
  el: { peakToday: "Κορύφωση ημέρας", reliefFrom: "Ύφεση από {time}" },
  tr: { peakToday: "Günün zirvesi", reliefFrom: "{time} itibarıyla hafifliyor" },
  ar: { peakToday: "ذروة اليوم", reliefFrom: "انفراج من {time}" },
  fa: { peakToday: "اوج امروز", reliefFrom: "تخفیف از {time}" },
  ja: { peakToday: "本日のピーク", reliefFrom: "{time}から和らぎます" },
  zh: { peakToday: "今日峰值", reliefFrom: "{time}起缓解" },
  ko: { peakToday: "오늘 최고", reliefFrom: "{time}부터 완화" },
  vi: { peakToday: "Đỉnh hôm nay", reliefFrom: "Dịu lại từ {time}" },
};

export type SoarUiKey = "cin" | "bestWindow";

// Die zwei NEUEN Kurzlabels der Segelflug-Ansicht. "Deckel" ist die Sperrschicht (CIN): sie
// entscheidet, ob Thermik ueberhaupt ausloest, lag im Datensatz und stand nirgends. "Bestes
// Fenster" beschriftet die Spanne, die bisher nur im Fliesstext genannt war.
const SOAR_UI: Record<PageLang, Record<SoarUiKey, string>> = {
  en: { cin: "Cap (CIN)", bestWindow: "Best window" },
  de: { cin: "Deckel (CIN)", bestWindow: "Bestes Fenster" },
  es: { cin: "Tapa (CIN)", bestWindow: "Mejor ventana" },
  fr: { cin: "Couvercle (CIN)", bestWindow: "Meilleure fenêtre" },
  it: { cin: "Tappo (CIN)", bestWindow: "Finestra migliore" },
  pt: { cin: "Tampa (CIN)", bestWindow: "Melhor janela" },
  ca: { cin: "Tapa (CIN)", bestWindow: "Millor finestra" },
  ro: { cin: "Capac (CIN)", bestWindow: "Cea mai bună fereastră" },
  nl: { cin: "Deksel (CIN)", bestWindow: "Beste venster" },
  sv: { cin: "Lock (CIN)", bestWindow: "Bästa fönstret" },
  da: { cin: "Låg (CIN)", bestWindow: "Bedste vindue" },
  nb: { cin: "Lokk (CIN)", bestWindow: "Beste vindu" },
  is: { cin: "Lok (CIN)", bestWindow: "Besti glugginn" },
  fi: { cin: "Kansi (CIN)", bestWindow: "Paras ikkuna" },
  pl: { cin: "Pokrywa (CIN)", bestWindow: "Najlepsze okno" },
  ru: { cin: "Задерживающий слой (CIN)", bestWindow: "Лучшее окно" },
  uk: { cin: "Затримувальний шар (CIN)", bestWindow: "Найкраще вікно" },
  cs: { cin: "Poklička (CIN)", bestWindow: "Nejlepší okno" },
  sk: { cin: "Pokrievka (CIN)", bestWindow: "Najlepšie okno" },
  sl: { cin: "Pokrov (CIN)", bestWindow: "Najboljše okno" },
  hr: { cin: "Poklopac (CIN)", bestWindow: "Najbolji prozor" },
  bg: { cin: "Задържащ слой (CIN)", bestWindow: "Най-добър прозорец" },
  lv: { cin: "Vāks (CIN)", bestWindow: "Labākais logs" },
  et: { cin: "Kaas (CIN)", bestWindow: "Parim aken" },
  lt: { cin: "Dangtis (CIN)", bestWindow: "Geriausias langas" },
  hu: { cin: "Fedő (CIN)", bestWindow: "Legjobb ablak" },
  el: { cin: "Καπάκι (CIN)", bestWindow: "Καλύτερο παράθυρο" },
  tr: { cin: "Kapak (CIN)", bestWindow: "En iyi pencere" },
  ar: { cin: "طبقة كابحة (CIN)", bestWindow: "أفضل نافذة" },
  fa: { cin: "لایه بازدارنده (CIN)", bestWindow: "بهترین بازه" },
  ja: { cin: "抑制層 (CIN)", bestWindow: "ベストの時間帯" },
  zh: { cin: "抑制层 (CIN)", bestWindow: "最佳时段" },
  ko: { cin: "억제층 (CIN)", bestWindow: "최적 시간대" },
  vi: { cin: "Lớp ức chế (CIN)", bestWindow: "Khung giờ tốt nhất" },
};

/** Localized short UI label for the modernized soaring page (falls back to English). */
export function soarUi(lang: PageLang, key: SoarUiKey): string {
  return (SOAR_UI[lang] ?? SOAR_UI.en)[key];
}

/** Localized short UI label for the modernized heat-stress page (falls back to English). */
export function heatUi(lang: PageLang, key: HeatUiKey): string {
  return (HEAT_UI[lang] ?? HEAT_UI.en)[key];
}

/** Localized short UI label for the modernized UV page (falls back to English). */
export function uvUi(lang: PageLang, key: UvUiKey): string {
  return (UV_UI[lang] ?? UV_UI.en)[key];
}

/** Localized short UI label for the modernized pollen page (falls back to English). */
export function pollenUi(lang: PageLang, key: PollenUiKey): string {
  return (POLLEN_UI[lang] ?? POLLEN_UI.en)[key];
}
