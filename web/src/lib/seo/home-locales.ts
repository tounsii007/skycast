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
    "home.metaTitle": "Wetter heute, 16-Tage-Vorhersage & Regenradar – Weathervio",
    "home.metaDesc": "Aktuelles Wetter, stündliche und 16-Tage-Vorhersage, Regenradar, Wind, Luftqualität, Pollen und UV für über eine Million Orte weltweit.",
    "home.h1": "Weathervio – Live-Wetter, Radar, Luftqualität und Klima weltweit",
    "home.intro": "Schnelle, präzise Wettervorhersagen für über eine Million Orte: aktuelle Bedingungen, stündliche und 16-Tage-Vorhersage, Regenradar, Wind, Luftqualität, Pollen, UV und Klimarekorde – in 34 Sprachen.",
  },
  fr: {
    "home.metaTitle": "Météo aujourd'hui, prévisions 16 jours et radar — Weathervio",
    "home.metaDesc": "Météo actuelle, prévisions horaires et à 16 jours, radar de pluie, vent, qualité de l'air, pollens et UV pour plus d'un million de lieux.",
    "home.h1": "Weathervio — météo en direct, radar, qualité de l'air et climat dans le monde entier",
    "home.intro": "Des prévisions météo rapides et précises pour plus d'un million de lieux\u00a0: conditions actuelles, prévisions horaires et à 16 jours, radar de pluie, vent, qualité de l'air, pollens, UV et records climatiques — en 34 langues.",
  },
  es: {
    "home.metaTitle": "El tiempo hoy, previsión a 16 días y radar — Weathervio",
    "home.metaDesc": "El tiempo actual, previsión por horas y a 16 días, radar de lluvia, viento, calidad del aire, polen y UV para más de un millón de lugares.",
    "home.h1": "Weathervio — el tiempo en directo, radar, calidad del aire y clima en todo el mundo",
    "home.intro": "Previsiones meteorológicas rápidas y precisas para más de un millón de lugares: condiciones actuales, previsión por horas y a 16 días, radar de lluvia, viento, calidad del aire, polen, UV y récords climáticos — en 34 idiomas.",
  },
  it: {
    "home.metaTitle": "Meteo oggi, previsioni a 16 giorni e radar — Weathervio",
    "home.metaDesc": "Meteo attuale, previsioni orarie e a 16 giorni, radar pioggia, vento, qualità dell'aria, pollini e UV per oltre un milione di località.",
    "home.h1": "Weathervio — meteo in diretta, radar, qualità dell'aria e clima in tutto il mondo",
    "home.intro": "Previsioni meteo veloci e precise per oltre un milione di località: condizioni attuali, previsioni orarie e a 16 giorni, radar pioggia, vento, qualità dell'aria, pollini, UV e record climatici — in 34 lingue.",
  },
  pt: {
    "home.metaTitle": "Tempo hoje, previsão a 16 dias e radar — Weathervio",
    "home.metaDesc": "Tempo atual, previsão horária e a 16 dias, radar de chuva, vento, qualidade do ar, pólen e UV para mais de um milhão de lugares.",
    "home.h1": "Weathervio — tempo em direto, radar, qualidade do ar e clima em todo o mundo",
    "home.intro": "Previsões meteorológicas rápidas e precisas para mais de um milhão de lugares: condições atuais, previsão horária e a 16 dias, radar de chuva, vento, qualidade do ar, pólen, UV e recordes climáticos — em 34 idiomas.",
  },
  nl: {
    "home.metaTitle": "Weer vandaag, 14-daagse verwachting & buienradar – Weathervio",
    "home.metaDesc": "Actueel weer, uur- en 14-daagse verwachting, buienradar, wind, luchtkwaliteit, pollen en UV voor meer dan een miljoen plaatsen.",
    "home.h1": "Weathervio – live weer, radar, luchtkwaliteit en klimaat wereldwijd",
    "home.intro": "Snelle en nauwkeurige weersverwachtingen voor meer dan een miljoen plaatsen: actuele omstandigheden, uur- en 14-daagse verwachting die tot 16 dagen doorloopt, buienradar, wind, luchtkwaliteit, pollen, UV en klimaatrecords – in 34 talen.",
  },
  pl: {
    "home.metaTitle": "Pogoda dziś, prognoza na 16 dni i radar – Weathervio",
    "home.metaDesc": "Aktualna pogoda, prognoza godzinowa i 16-dniowa, radar opadów, wiatr, jakość powietrza, pyłki i UV dla ponad miliona miejsc.",
    "home.h1": "Weathervio – pogoda na żywo, radar, jakość powietrza i klimat na całym świecie",
    "home.intro": "Szybkie i dokładne prognozy pogody dla ponad miliona miejsc: warunki bieżące, prognoza godzinowa i 16-dniowa, radar opadów, wiatr, jakość powietrza, pyłki, UV i rekordy klimatyczne – w 34 językach.",
  },
  cs: {
    "home.metaTitle": "Počasí dnes, předpověď na 16 dní a radar – Weathervio",
    "home.metaDesc": "Aktuální počasí, hodinová a 16denní předpověď, srážkový radar, vítr, kvalita ovzduší, pyl a UV pro více než milion míst.",
    "home.h1": "Weathervio – počasí živě, radar, kvalita ovzduší a klima po celém světě",
    "home.intro": "Rychlé a přesné předpovědi počasí pro více než milion míst: aktuální podmínky, hodinová a 16denní předpověď, srážkový radar, vítr, kvalita ovzduší, pyl, UV a klimatické rekordy – ve 34 jazycích.",
  },
  sk: {
    "home.metaTitle": "Počasie dnes, predpoveď na 16 dní a radar – Weathervio",
    "home.metaDesc": "Aktuálne počasie, hodinová a 16-dňová predpoveď, zrážkový radar, vietor, kvalita ovzdušia, peľ a UV pre viac než milión miest.",
    "home.h1": "Weathervio – počasie naživo, radar, kvalita ovzdušia a klíma po celom svete",
    "home.intro": "Rýchle a presné predpovede počasia pre viac než milión miest: aktuálne podmienky, hodinová a 16-dňová predpoveď, zrážkový radar, vietor, kvalita ovzdušia, peľ, UV a klimatické rekordy – v 34 jazykoch.",
  },
  sl: {
    "home.metaTitle": "Vreme danes, 16-dnevna napoved in radar – Weathervio",
    "home.metaDesc": "Trenutno vreme, urna in 16-dnevna napoved, padavinski radar, veter, kakovost zraka, cvetni prah in UV za več kot milijon krajev.",
    "home.h1": "Weathervio – vreme v živo, radar, kakovost zraka in podnebje po vsem svetu",
    "home.intro": "Hitre in natančne vremenske napovedi za več kot milijon krajev: trenutne razmere, urna in 16-dnevna napoved, padavinski radar, veter, kakovost zraka, cvetni prah, UV in podnebni rekordi – v 34 jezikih.",
  },
  ru: {
    "home.metaTitle": "Погода сегодня, прогноз на 16 дней и радар — Weathervio",
    "home.metaDesc": "Текущая погода, почасовой и 16-дневный прогноз, радар осадков, ветер, качество воздуха, пыльца и УФ для более чем миллиона мест.",
    "home.h1": "Weathervio — погода в реальном времени, радар, качество воздуха и климат по всему миру",
    "home.intro": "Быстрые и точные прогнозы погоды для более чем миллиона мест: текущие условия, почасовой и 16-дневный прогноз, радар осадков, ветер, качество воздуха, пыльца, УФ и климатические рекорды — на 34 языках.",
  },
  uk: {
    "home.metaTitle": "Погода сьогодні, прогноз на 16 днів і радар — Weathervio",
    "home.metaDesc": "Поточна погода, погодинний і 16-денний прогноз, радар опадів, вітер, якість повітря, пилок та УФ для понад мільйона місць.",
    "home.h1": "Weathervio — погода наживо, радар, якість повітря та клімат у всьому світі",
    "home.intro": "Швидкі й точні прогнози погоди для понад мільйона місць: поточні умови, погодинний і 16-денний прогноз, радар опадів, вітер, якість повітря, пилок, УФ і кліматичні рекорди — 34 мовами.",
  },
  bg: {
    "home.metaTitle": "Времето днес, 16-дневна прогноза и радар – Weathervio",
    "home.metaDesc": "Текущо време, почасова и 16-дневна прогноза, радар за валежи, вятър, качество на въздуха, полен и UV за над милион места.",
    "home.h1": "Weathervio – времето на живо, радар, качество на въздуха и климат по света",
    "home.intro": "Бързи и точни прогнози за времето за над милион места: текущи условия, почасова и 16-дневна прогноза, радар за валежи, вятър, качество на въздуха, полени, UV и климатични рекорди – на 34 езика.",
  },
  ro: {
    "home.metaTitle": "Vremea azi, prognoză pe 16 zile și radar — Weathervio",
    "home.metaDesc": "Vremea acum, prognoză orară și pe 16 zile, radar de precipitații, vânt, calitatea aerului, polen și UV pentru peste un milion de locuri.",
    "home.h1": "Weathervio — vremea în direct, radar, calitatea aerului și clima în toată lumea",
    "home.intro": "Prognoze meteo rapide și precise pentru peste un milion de locuri: condiții curente, prognoză orară și pe 16 zile, radar de precipitații, vânt, calitatea aerului, polen, UV și recorduri climatice — în 34 de limbi.",
  },
  ca: {
    "home.metaTitle": "El temps avui, previsió a 16 dies i radar — Weathervio",
    "home.metaDesc": "El temps actual, previsió horària i a 16 dies, radar de pluja, vent, qualitat de l'aire, pol·len i UV per a més d'un milió de llocs.",
    "home.h1": "Weathervio — el temps en directe, radar, qualitat de l'aire i clima arreu del món",
    "home.intro": "Previsions meteorològiques ràpides i precises per a més d'un milió de llocs: condicions actuals, previsió horària i a 16 dies, radar de pluja, vent, qualitat de l'aire, pol·len, UV i rècords climàtics — en 34 idiomes.",
  },
  el: {
    "home.metaTitle": "Καιρός σήμερα, πρόγνωση 16 ημερών, ραντάρ — Weathervio",
    "home.metaDesc": "Τρέχων καιρός, ωριαία και 16ήμερη πρόγνωση, ραντάρ βροχής, άνεμος, ποιότητα αέρα, γύρη και UV για πάνω από ένα εκατομμύριο τοποθεσίες.",
    "home.h1": "Weathervio — καιρός σε πραγματικό χρόνο, ραντάρ, ποιότητα αέρα και κλίμα παγκοσμίως",
    "home.intro": "Γρήγορες και ακριβείς προγνώσεις καιρού για πάνω από ένα εκατομμύριο τοποθεσίες: τρέχουσες συνθήκες, ωριαία και 16ήμερη πρόγνωση, ραντάρ βροχής, άνεμος, ποιότητα αέρα, γύρη, UV και κλιματικά ρεκόρ — σε 34 γλώσσες.",
  },
  sv: {
    "home.metaTitle": "Väder idag, 16-dygnsprognos och radar – Weathervio",
    "home.metaDesc": "Aktuellt väder, tim- och 16-dygnsprognos, nederbördsradar, vind, luftkvalitet, pollen och UV för över en miljon platser.",
    "home.h1": "Weathervio – väder i realtid, radar, luftkvalitet och klimat över hela världen",
    "home.intro": "Snabba och exakta väderprognoser för över en miljon platser: aktuella förhållanden, tim- och 16-dygnsprognos, regnradar, vind, luftkvalitet, pollen, UV och klimatrekord – på 34 språk.",
  },
  nb: {
    "home.metaTitle": "Vær i dag, 16-dagersvarsel og radar – Weathervio",
    "home.metaDesc": "Været nå, time- og 16-dagersvarsel, nedbørsradar, vind, luftkvalitet, pollen og UV for over en million steder.",
    "home.h1": "Weathervio – været nå, radar, luftkvalitet og klima over hele verden",
    "home.intro": "Raske og nøyaktige værvarsler for over en million steder: nåværende forhold, time- og 16-dagersvarsel, nedbørsradar, vind, luftkvalitet, pollen, UV og klimarekorder – på 34 språk.",
  },
  da: {
    "home.metaTitle": "Vejr i dag, 16-dages prognose og radar – Weathervio",
    "home.metaDesc": "Aktuelt vejr, time- og 16-dages prognose, nedbørsradar, vind, luftkvalitet, pollen og UV for over en million steder.",
    "home.h1": "Weathervio – vejr live, radar, luftkvalitet og klima i hele verden",
    "home.intro": "Hurtige og præcise vejrudsigter for over en million steder: aktuelle forhold, time- og 16-dages prognose, nedbørsradar, vind, luftkvalitet, pollen, UV og klimarekorder – på 34 sprog.",
  },
  fi: {
    "home.metaTitle": "Sää tänään, 16 vrk:n ennuste ja sadetutka – Weathervio",
    "home.metaDesc": "Sää juuri nyt, tunti- ja 16 vuorokauden ennuste, sadetutka, tuuli, ilmanlaatu, siitepöly ja UV yli miljoonalle paikalle.",
    "home.h1": "Weathervio – sää reaaliajassa, tutka, ilmanlaatu ja ilmasto maailmanlaajuisesti",
    "home.intro": "Nopeat ja tarkat sääennusteet yli miljoonalle paikalle: vallitsevat olot, tunti- ja 16 vuorokauden ennuste, sadetutka, tuuli, ilmanlaatu, siitepöly, UV ja ilmastoennätykset – 34 kielellä.",
  },
  et: {
    "home.metaTitle": "Ilm täna, 16 päeva prognoos ja radar – Weathervio",
    "home.metaDesc": "Praegune ilm, tunni- ja 16 päeva prognoos, sajuradar, tuul, õhukvaliteet, õietolm ja UV enam kui miljonile kohale.",
    "home.h1": "Weathervio – ilm reaalajas, radar, õhukvaliteet ja kliima üle maailma",
    "home.intro": "Kiired ja täpsed ilmaprognoosid enam kui miljonile kohale: praegused olud, tunni- ja 16 päeva prognoos, sajuradar, tuul, õhukvaliteet, õietolm, UV ja kliimarekordid – 34 keeles.",
  },
  is: {
    "home.metaTitle": "Veður í dag, 16 daga spá og ratsjá – Weathervio",
    "home.metaDesc": "Veðrið núna, spá eftir klukkustundum og til 16 daga, úrkomuratsjá, vindur, loftgæði, frjókorn og UV fyrir yfir milljón staði.",
    "home.h1": "Weathervio – veður í rauntíma, ratsjá, loftgæði og loftslag um allan heim",
    "home.intro": "Hraðar og nákvæmar veðurspár fyrir yfir milljón staði: núverandi aðstæður, klukkustunda- og 16 daga spá, úrkomuratsjá, vindur, loftgæði, frjókorn, UV og loftslagsmet – á 34 tungumálum.",
  },
  lv: {
    "home.metaTitle": "Laikapstākļi šodien, 16 dienu prognoze – Weathervio",
    "home.metaDesc": "Pašreizējie laikapstākļi, stundu un 16 dienu prognoze, nokrišņu radars, vējš, gaisa kvalitāte, ziedputekšņi un UV vairāk nekā miljonam vietu.",
    "home.h1": "Weathervio – laikapstākļi tiešraidē, radars, gaisa kvalitāte un klimats visā pasaulē",
    "home.intro": "Ātras un precīzas laika prognozes vairāk nekā miljonam vietu: pašreizējie apstākļi, stundu un 16 dienu prognoze, nokrišņu radars, vējš, gaisa kvalitāte, ziedputekšņi, UV un klimata rekordi – 34 valodās.",
  },
  lt: {
    "home.metaTitle": "Orai šiandien, 16 dienų prognozė, radaras – Weathervio",
    "home.metaDesc": "Orai dabar, valandinė ir 16 dienų prognozė, kritulių radaras, vėjas, oro kokybė, žiedadulkės ir UV daugiau nei milijonui vietų.",
    "home.h1": "Weathervio – orai tiesiogiai, radaras, oro kokybė ir klimatas visame pasaulyje",
    "home.intro": "Greitos ir tikslios orų prognozės daugiau nei milijonui vietų: dabartinės sąlygos, valandinė ir 16 dienų prognozė, kritulių radaras, vėjas, oro kokybė, žiedadulkės, UV ir klimato rekordai – 34 kalbomis.",
  },
  hu: {
    "home.metaTitle": "Időjárás ma, 16 napos előrejelzés, radar – Weathervio",
    "home.metaDesc": "Aktuális időjárás, órás és 16 napos előrejelzés, csapadékradar, szél, levegőminőség, pollen és UV több mint egymillió helyre.",
    "home.h1": "Weathervio – élő időjárás, radar, levegőminőség és klíma világszerte",
    "home.intro": "Gyors, pontos időjárás-előrejelzések több mint egymillió helyre: aktuális viszonyok, órás és 16 napos előrejelzés, csapadékradar, szél, levegőminőség, pollen, UV és klímarekordok – 34 nyelven.",
  },
  tr: {
    "home.metaTitle": "Bugün hava durumu, 16 günlük tahmin, radar – Weathervio",
    "home.metaDesc": "Güncel hava durumu, saatlik ve 16 günlük tahmin, yağış radarı, rüzgâr, hava kalitesi, polen ve UV: bir milyondan fazla yer için.",
    "home.h1": "Weathervio – dünya genelinde canlı hava durumu, radar, hava kalitesi ve iklim",
    "home.intro": "Bir milyondan fazla yer için hızlı ve doğru hava tahminleri: güncel koşullar, saatlik ve 16 günlük tahmin, yağış radarı, rüzgâr, hava kalitesi, polen, UV ve iklim rekorları – 34 dilde.",
  },
  hr: {
    "home.metaTitle": "Vrijeme danas, 16-dnevna prognoza i radar – Weathervio",
    "home.metaDesc": "Trenutačno vrijeme, satna i 16-dnevna prognoza, radar oborina, vjetar, kvaliteta zraka, pelud i UV za više od milijun mjesta.",
    "home.h1": "Weathervio – vrijeme uživo, radar, kvaliteta zraka i klima diljem svijeta",
    "home.intro": "Brze i točne vremenske prognoze za više od milijun mjesta: trenutačni uvjeti, satna i 16-dnevna prognoza, radar oborina, vjetar, kvaliteta zraka, pelud, UV i klimatski rekordi – na 34 jezika.",
  },
  ar: {
    "home.metaTitle": "طقس اليوم وتوقعات 16 يومًا ورادار المطر — Weathervio",
    "home.metaDesc": "الطقس الآن، توقعات بالساعة ولمدة 16 يومًا، رادار المطر، الرياح، جودة الهواء، حبوب اللقاح والأشعة فوق البنفسجية لأكثر من مليون موقع.",
    "home.h1": "Weathervio — طقس مباشر ورادار وجودة هواء ومناخ حول العالم",
    "home.intro": "توقعات طقس سريعة ودقيقة لأكثر من مليون موقع: الأحوال الحالية، توقعات بالساعة ولمدة 16 يومًا، رادار المطر، الرياح، جودة الهواء، حبوب اللقاح، الأشعة فوق البنفسجية والأرقام القياسية المناخية — بـ 34 لغة.",
  },
  fa: {
    "home.metaTitle": "آب‌وهوای امروز، پیش‌بینی 16 روزه و رادار — Weathervio",
    "home.metaDesc": "آب‌وهوای کنونی، پیش‌بینی ساعتی و 16 روزه، رادار باران، باد، کیفیت هوا، گرده و UV برای بیش از یک میلیون مکان.",
    "home.h1": "Weathervio — آب‌وهوای زنده، رادار، کیفیت هوا و اقلیم در سراسر جهان",
    "home.intro": "پیش‌بینی‌های سریع و دقیق آب‌وهوا برای بیش از یک میلیون مکان: شرایط کنونی، پیش‌بینی ساعتی و 16 روزه، رادار باران، باد، کیفیت هوا، گرده، فرابنفش و رکوردهای اقلیمی — به 34 زبان.",
  },
  ja: {
    "home.metaTitle": "今日の天気・16日間予報・雨雲レーダー——Weathervio",
    "home.metaDesc": "世界100万か所以上の天気をお届けします。現在の天気、1時間ごと・16日間予報、雨雲レーダー、天気マップ、気象警報、大気質、花粉、UV、日の出・日の入り、周辺都市の天気、気候記録まで確認できます。",
    "home.h1": "Weathervio：世界中のライブ天気・レーダー・大気質・気候",
    "home.intro": "100万か所以上の天気予報を正確かつ高速に：現在の天気、1時間ごと・16日間予報、雨雲レーダー、風、大気質、花粉、UV、気候記録：34言語対応。",
  },
  zh: {
    "home.metaTitle": "今日天气、16天预报与雷达——Weathervio",
    "home.metaDesc": "实时天气、逐小时与16天预报、降雨雷达与天气地图、恶劣天气预警、空气质量、花粉、紫外线指数和日出日落时间，以及附近城市天气与气候纪录，覆盖全球超过一百万个地点。",
    "home.h1": "Weathervio——全球实时天气、雷达、空气质量与气候",
    "home.intro": "为超过一百万个地点提供快速、精准的天气预报：实时状况、逐小时与16天预报、降雨雷达、风力、空气质量、花粉、紫外线和气候纪录——支持34种语言。",
  },
  ko: {
    "home.metaTitle": "오늘 날씨, 16일 예보, 레이더 — Weathervio",
    "home.metaDesc": "전 세계 100만 곳 이상의 현재 날씨와 시간별·16일 예보, 강수 레이더와 날씨 지도, 기상 특보, 대기질·꽃가루·자외선, 일출·일몰 시각, 주변 도시와 기후 기록까지 한곳에서 제공합니다.",
    "home.h1": "Weathervio: 전 세계 실시간 날씨, 레이더, 대기질 및 기후",
    "home.intro": "100만 곳이 넘는 지역의 빠르고 정확한 날씨 예보: 현재 상황, 시간별 및 16일 예보, 강수 레이더, 바람, 대기질, 꽃가루, 자외선, 기후 기록까지, 34개 언어로 제공합니다.",
  },
  vi: {
    "home.metaTitle": "Thời tiết hôm nay, dự báo 16 ngày & radar — Weathervio",
    "home.metaDesc": "Thời tiết hiện tại, dự báo theo giờ và 16 ngày, radar mưa, gió, chất lượng không khí, phấn hoa và UV cho hơn một triệu địa điểm.",
    "home.h1": "Weathervio — thời tiết trực tiếp, radar, chất lượng không khí và khí hậu toàn cầu",
    "home.intro": "Dự báo thời tiết nhanh, chính xác cho hơn một triệu địa điểm: điều kiện hiện tại, dự báo theo giờ và 16 ngày, radar mưa, gió, chất lượng không khí, phấn hoa, UV và kỷ lục khí hậu — bằng 34 ngôn ngữ.",
  },
};
