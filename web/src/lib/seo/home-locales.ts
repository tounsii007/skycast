// Home-page hero strings in every SEO language.
//
// The homepage is the site's most authoritative URL, and its title, description and H1 were
// ENGLISH in all 34 non-English locales — the navigation around them was translated, but the very
// text that appears in a search result was not. A German visitor's result read "Weathervio — Live
// Weather, Radar & 15-Day Forecast Worldwide", so the page competed for no German search terms at
// all, and an English title under hreflang="de" contradicts our own language signal.
//
// Kept in its own module (like SECONDARY_FAQ_LOCALES) rather than spread across the 34 inline
// blocks in i18n-seo-pages: four keys × 33 languages in one place, reviewable side by side.
//
// "Weathervio" is a brand name and stays untranslated everywhere. Where a language has a settled
// term for a concept the app already uses elsewhere (Wettervorhersage, Luftqualität, …) these
// strings use it, so the hero reads the same way as the navigation beneath it.

export const HOME_LOCALES: Record<string, Record<string, string>> = {
  de: {
    "home.metaTitle": "Wetter heute, Vorhersage & Regenradar – Weathervio",
    "home.metaDesc": "Aktuelles Wetter, stündliche Vorhersagen, Regenradar, Luftqualität und Klima für Orte weltweit.",
    "home.h1": "Weathervio – Live-Wetter, Radar, Luftqualität und Klima weltweit",
    "home.intro": "Aktuelles Wetter, stündliche Vorhersagen, Regenradar, Luftqualität und Klima für Orte weltweit.",
  },
  fr: {
    "home.metaTitle": "Météo du jour, prévisions et radar — Weathervio",
    "home.metaDesc": "Météo actuelle, prévisions horaires, radar de pluie, qualité de l'air et climat dans le monde entier.",
    "home.h1": "Weathervio — météo en direct, radar, qualité de l'air et climat dans le monde entier",
    "home.intro": "Météo actuelle, prévisions horaires, radar de pluie, qualité de l'air et climat dans le monde entier.",
  },
  es: {
    "home.metaTitle": "Tiempo de hoy, previsión y radar — Weathervio",
    "home.metaDesc": "Tiempo actual, previsiones por horas, radar de lluvia, calidad del aire y clima en todo el mundo.",
    "home.h1": "Weathervio — el tiempo en directo, radar, calidad del aire y clima en todo el mundo",
    "home.intro": "Tiempo actual, previsiones por horas, radar de lluvia, calidad del aire y clima en todo el mundo.",
  },
  it: {
    "home.metaTitle": "Meteo oggi, previsioni e radar — Weathervio",
    "home.metaDesc": "Meteo attuale, previsioni orarie, radar pioggia, qualità dell'aria e clima nel mondo.",
    "home.h1": "Weathervio — meteo in diretta, radar, qualità dell'aria e clima in tutto il mondo",
    "home.intro": "Meteo attuale, previsioni orarie, radar pioggia, qualità dell'aria e clima nel mondo.",
  },
  pt: {
    "home.metaTitle": "Tempo hoje, previsão e radar — Weathervio",
    "home.metaDesc": "Tempo atual, previsões por hora, radar de chuva, qualidade do ar e clima em todo o mundo.",
    "home.h1": "Weathervio — tempo em direto, radar, qualidade do ar e clima em todo o mundo",
    "home.intro": "Tempo atual, previsões por hora, radar de chuva, qualidade do ar e clima em todo o mundo.",
  },
  nl: {
    "home.metaTitle": "Weer vandaag, verwachting en regenradar – Weathervio",
    "home.metaDesc": "Actueel weer, uurverwachtingen, regenradar, luchtkwaliteit en klimaat voor plaatsen wereldwijd.",
    "home.h1": "Weathervio – live weer, radar, luchtkwaliteit en klimaat wereldwijd",
    "home.intro": "Actueel weer, uurverwachtingen, regenradar, luchtkwaliteit en klimaat voor plaatsen wereldwijd.",
  },
  pl: {
    "home.metaTitle": "Pogoda dziś, prognoza i radar – Weathervio",
    "home.metaDesc": "Aktualna pogoda, prognozy godzinowe, radar opadów, jakość powietrza i klimat na całym świecie.",
    "home.h1": "Weathervio – pogoda na żywo, radar, jakość powietrza i klimat na całym świecie",
    "home.intro": "Aktualna pogoda, prognozy godzinowe, radar opadów, jakość powietrza i klimat na całym świecie.",
  },
  cs: {
    "home.metaTitle": "Počasí dnes, předpověď a radar – Weathervio",
    "home.metaDesc": "Aktuální počasí, hodinové předpovědi, srážkový radar, kvalita ovzduší a klima po celém světě.",
    "home.h1": "Weathervio – počasí živě, radar, kvalita ovzduší a klima po celém světě",
    "home.intro": "Aktuální počasí, hodinové předpovědi, srážkový radar, kvalita ovzduší a klima po celém světě.",
  },
  sk: {
    "home.metaTitle": "Počasie dnes, predpoveď a radar – Weathervio",
    "home.metaDesc": "Aktuálne počasie, hodinové predpovede, zrážkový radar, kvalita ovzdušia a klíma na celom svete.",
    "home.h1": "Weathervio – počasie naživo, radar, kvalita ovzdušia a klíma po celom svete",
    "home.intro": "Aktuálne počasie, hodinové predpovede, zrážkový radar, kvalita ovzdušia a klíma na celom svete.",
  },
  sl: {
    "home.metaTitle": "Vreme danes, napoved in radar – Weathervio",
    "home.metaDesc": "Trenutno vreme, urne napovedi, padavinski radar, kakovost zraka in podnebje po svetu.",
    "home.h1": "Weathervio – vreme v živo, radar, kakovost zraka in podnebje po vsem svetu",
    "home.intro": "Trenutno vreme, urne napovedi, padavinski radar, kakovost zraka in podnebje po svetu.",
  },
  ru: {
    "home.metaTitle": "Погода сегодня, прогноз и радар – Weathervio",
    "home.metaDesc": "Текущая погода, почасовые прогнозы, радар осадков, качество воздуха и климат по всему миру.",
    "home.h1": "Weathervio — погода в реальном времени, радар, качество воздуха и климат по всему миру",
    "home.intro": "Текущая погода, почасовые прогнозы, радар осадков, качество воздуха и климат по всему миру.",
  },
  uk: {
    "home.metaTitle": "Погода сьогодні, прогноз і радар – Weathervio",
    "home.metaDesc": "Поточна погода, погодинні прогнози, радар опадів, якість повітря та клімат у всьому світі.",
    "home.h1": "Weathervio — погода наживо, радар, якість повітря та клімат у всьому світі",
    "home.intro": "Поточна погода, погодинні прогнози, радар опадів, якість повітря та клімат у всьому світі.",
  },
  bg: {
    "home.metaTitle": "Времето днес, прогноза и радар – Weathervio",
    "home.metaDesc": "Текущо време, почасови прогнози, радар за валежи, качество на въздуха и климат по света.",
    "home.h1": "Weathervio – времето на живо, радар, качество на въздуха и климат по света",
    "home.intro": "Текущо време, почасови прогнози, радар за валежи, качество на въздуха и климат по света.",
  },
  ro: {
    "home.metaTitle": "Vremea azi, prognoză și radar — Weathervio",
    "home.metaDesc": "Vremea actuală, prognoze orare, radar de precipitații, calitatea aerului și clima din întreaga lume.",
    "home.h1": "Weathervio — vremea în direct, radar, calitatea aerului și clima în toată lumea",
    "home.intro": "Vremea actuală, prognoze orare, radar de precipitații, calitatea aerului și clima din întreaga lume.",
  },
  ca: {
    "home.metaTitle": "Temps d'avui, previsió i radar — Weathervio",
    "home.metaDesc": "Temps actual, previsions horàries, radar de pluja, qualitat de l'aire i clima arreu del món.",
    "home.h1": "Weathervio — el temps en directe, radar, qualitat de l'aire i clima arreu del món",
    "home.intro": "Temps actual, previsions horàries, radar de pluja, qualitat de l'aire i clima arreu del món.",
  },
  el: {
    "home.metaTitle": "Καιρός σήμερα, πρόγνωση και ραντάρ — Weathervio",
    "home.metaDesc": "Τρέχων καιρός, ωριαίες προγνώσεις, ραντάρ βροχής, ποιότητα αέρα και κλίμα σε όλο τον κόσμο.",
    "home.h1": "Weathervio — καιρός σε πραγματικό χρόνο, ραντάρ, ποιότητα αέρα και κλίμα παγκοσμίως",
    "home.intro": "Τρέχων καιρός, ωριαίες προγνώσεις, ραντάρ βροχής, ποιότητα αέρα και κλίμα σε όλο τον κόσμο.",
  },
  sv: {
    "home.metaTitle": "Väder idag, prognos och radar – Weathervio",
    "home.metaDesc": "Aktuellt väder, timprognoser, regnradar, luftkvalitet och klimat för platser i hela världen.",
    "home.h1": "Weathervio – väder i realtid, radar, luftkvalitet och klimat över hela världen",
    "home.intro": "Aktuellt väder, timprognoser, regnradar, luftkvalitet och klimat för platser i hela världen.",
  },
  nb: {
    "home.metaTitle": "Været i dag, varsel og radar – Weathervio",
    "home.metaDesc": "Aktuelt vær, timevarsler, regnradar, luftkvalitet og klima for steder over hele verden.",
    "home.h1": "Weathervio – været nå, radar, luftkvalitet og klima over hele verden",
    "home.intro": "Aktuelt vær, timevarsler, regnradar, luftkvalitet og klima for steder over hele verden.",
  },
  da: {
    "home.metaTitle": "Vejret i dag, prognose og radar – Weathervio",
    "home.metaDesc": "Aktuelt vejr, timeprognoser, regnradar, luftkvalitet og klima for steder i hele verden.",
    "home.h1": "Weathervio – vejr live, radar, luftkvalitet og klima i hele verden",
    "home.intro": "Aktuelt vejr, timeprognoser, regnradar, luftkvalitet og klima for steder i hele verden.",
  },
  fi: {
    "home.metaTitle": "Sää tänään, ennuste ja sadetutka – Weathervio",
    "home.metaDesc": "Nykyinen sää, tuntiennusteet, sadetutka, ilmanlaatu ja ilmasto eri puolilla maailmaa.",
    "home.h1": "Weathervio – sää reaaliajassa, tutka, ilmanlaatu ja ilmasto maailmanlaajuisesti",
    "home.intro": "Nykyinen sää, tuntiennusteet, sadetutka, ilmanlaatu ja ilmasto eri puolilla maailmaa.",
  },
  et: {
    "home.metaTitle": "Tänane ilm, prognoos ja radar – Weathervio",
    "home.metaDesc": "Praegune ilm, tunniprognoosid, sademeradar, õhukvaliteet ja kliima kogu maailmas.",
    "home.h1": "Weathervio – ilm reaalajas, radar, õhukvaliteet ja kliima üle maailma",
    "home.intro": "Praegune ilm, tunniprognoosid, sademeradar, õhukvaliteet ja kliima kogu maailmas.",
  },
  is: {
    "home.metaTitle": "Veður í dag, spá og ratsjá – Weathervio",
    "home.metaDesc": "Núverandi veður, klukkustundaspár, úrkomuratsjá, loftgæði og loftslag um allan heim.",
    "home.h1": "Weathervio – veður í rauntíma, ratsjá, loftgæði og loftslag um allan heim",
    "home.intro": "Núverandi veður, klukkustundaspár, úrkomuratsjá, loftgæði og loftslag um allan heim.",
  },
  lv: {
    "home.metaTitle": "Laikapstākļi šodien, prognoze un radars – Weathervio",
    "home.metaDesc": "Pašreizējie laikapstākļi, stundu prognozes, nokrišņu radars, gaisa kvalitāte un klimats visā pasaulē.",
    "home.h1": "Weathervio – laikapstākļi tiešraidē, radars, gaisa kvalitāte un klimats visā pasaulē",
    "home.intro": "Pašreizējie laikapstākļi, stundu prognozes, nokrišņu radars, gaisa kvalitāte un klimats visā pasaulē.",
  },
  lt: {
    "home.metaTitle": "Orai šiandien, prognozė ir radaras – Weathervio",
    "home.metaDesc": "Dabartiniai orai, valandinės prognozės, kritulių radaras, oro kokybė ir klimatas visame pasaulyje.",
    "home.h1": "Weathervio – orai tiesiogiai, radaras, oro kokybė ir klimatas visame pasaulyje",
    "home.intro": "Dabartiniai orai, valandinės prognozės, kritulių radaras, oro kokybė ir klimatas visame pasaulyje.",
  },
  hu: {
    "home.metaTitle": "Mai időjárás, előrejelzés és radar – Weathervio",
    "home.metaDesc": "Aktuális időjárás, órás előrejelzések, csapadékradar, levegőminőség és éghajlat világszerte.",
    "home.h1": "Weathervio – élő időjárás, radar, levegőminőség és klíma világszerte",
    "home.intro": "Aktuális időjárás, órás előrejelzések, csapadékradar, levegőminőség és éghajlat világszerte.",
  },
  tr: {
    "home.metaTitle": "Bugünkü hava, tahmin ve radar – Weathervio",
    "home.metaDesc": "Dünya genelinde güncel hava, saatlik tahminler, yağış radarı, hava kalitesi ve iklim.",
    "home.h1": "Weathervio – dünya genelinde canlı hava durumu, radar, hava kalitesi ve iklim",
    "home.intro": "Dünya genelinde güncel hava, saatlik tahminler, yağış radarı, hava kalitesi ve iklim.",
  },
  hr: {
    "home.metaTitle": "Vrijeme danas, prognoza i radar – Weathervio",
    "home.metaDesc": "Trenutačno vrijeme, satne prognoze, oborinski radar, kvaliteta zraka i klima diljem svijeta.",
    "home.h1": "Weathervio – vrijeme uživo, radar, kvaliteta zraka i klima diljem svijeta",
    "home.intro": "Trenutačno vrijeme, satne prognoze, oborinski radar, kvaliteta zraka i klima diljem svijeta.",
  },
  ar: {
    "home.metaTitle": "طقس اليوم والتوقعات ورادار المطر — Weathervio",
    "home.metaDesc": "الطقس الحالي والتوقعات بالساعة ورادار المطر وجودة الهواء والمناخ حول العالم.",
    "home.h1": "Weathervio — طقس مباشر ورادار وجودة هواء ومناخ حول العالم",
    "home.intro": "الطقس الحالي والتوقعات بالساعة ورادار المطر وجودة الهواء والمناخ حول العالم.",
  },
  fa: {
    "home.metaTitle": "آب‌وهوای امروز، پیش‌بینی و رادار — Weathervio",
    "home.metaDesc": "آب‌وهوای فعلی، پیش‌بینی ساعتی، رادار باران، کیفیت هوا و اقلیم در سراسر جهان.",
    "home.h1": "Weathervio — آب‌وهوای زنده، رادار، کیفیت هوا و اقلیم در سراسر جهان",
    "home.intro": "آب‌وهوای فعلی، پیش‌بینی ساعتی، رادار باران، کیفیت هوا و اقلیم در سراسر جهان.",
  },
  ja: {
    "home.metaTitle": "今日の天気・予報・雨雲レーダー：Weathervio",
    "home.metaDesc": "世界各地の現在の天気、時間別予報、雨雲レーダー、大気質、気候を確認できます。",
    "home.h1": "Weathervio：世界中のライブ天気・レーダー・大気質・気候",
    "home.intro": "世界各地の現在の天気、時間別予報、雨雲レーダー、大気質、気候を確認できます。",
  },
  zh: {
    "home.metaTitle": "今日天气、预报与降雨雷达：Weathervio",
    "home.metaDesc": "查看世界各地的实时天气、逐小时预报、降雨雷达、空气质量和气候。",
    "home.h1": "Weathervio——全球实时天气、雷达、空气质量与气候",
    "home.intro": "查看世界各地的实时天气、逐小时预报、降雨雷达、空气质量和气候。",
  },
  ko: {
    "home.metaTitle": "오늘 날씨, 예보 및 강우 레이더 — Weathervio",
    "home.metaDesc": "전 세계 지역의 현재 날씨, 시간별 예보, 강우 레이더, 대기질 및 기후를 확인하세요.",
    "home.h1": "Weathervio: 전 세계 실시간 날씨, 레이더, 대기질 및 기후",
    "home.intro": "전 세계 지역의 현재 날씨, 시간별 예보, 강우 레이더, 대기질 및 기후를 확인하세요.",
  },
  vi: {
    "home.metaTitle": "Thời tiết hôm nay, dự báo và radar — Weathervio",
    "home.metaDesc": "Thời tiết hiện tại, dự báo theo giờ, radar mưa, chất lượng không khí và khí hậu trên toàn thế giới.",
    "home.h1": "Weathervio — thời tiết trực tiếp, radar, chất lượng không khí và khí hậu toàn cầu",
    "home.intro": "Thời tiết hiện tại, dự báo theo giờ, radar mưa, chất lượng không khí và khí hậu trên toàn thế giới.",
  },
};
