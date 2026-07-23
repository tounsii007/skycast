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
    "home.metaTitle": "Weathervio — Live-Wetter, Radar & 15-Tage-Vorhersage weltweit",
    "home.metaDesc": "Schnelles, werbearmes Wetter für über eine Million Orte: aktuelle Bedingungen, stündliche und 15-Tage-Vorhersage, Regenradar, Wind, Luftqualität, Pollen, UV und Klimarekorde — in 34 Sprachen.",
    "home.h1": "Weathervio — Live-Wetter, Radar, Luftqualität und Klima weltweit",
    "home.intro": "Schnelle, werbearme Wettervorhersagen für über eine Million Orte: aktuelle Bedingungen, stündliche und 15-Tage-Vorhersage, Regenradar, Wind, Luftqualität, Pollen, UV und Klimarekorde — in 34 Sprachen.",
  },
  fr: {
    "home.metaTitle": "Weathervio — Météo en direct, radar et prévisions à 15 jours dans le monde",
    "home.metaDesc": "Une météo rapide et peu chargée en publicité pour plus d'un million de lieux : conditions actuelles, prévisions horaires et à 15 jours, radar de pluie, vent, qualité de l'air, pollens, UV et records climatiques — en 34 langues.",
    "home.h1": "Weathervio — météo en direct, radar, qualité de l'air et climat dans le monde entier",
    "home.intro": "Des prévisions météo rapides et peu chargées en publicité pour plus d'un million de lieux : conditions actuelles, prévisions horaires et à 15 jours, radar de pluie, vent, qualité de l'air, pollens, UV et records climatiques — en 34 langues.",
  },
  es: {
    "home.metaTitle": "Weathervio — El tiempo en directo, radar y previsión a 15 días en todo el mundo",
    "home.metaDesc": "El tiempo rápido y con poca publicidad para más de un millón de lugares: condiciones actuales, previsión por horas y a 15 días, radar de lluvia, viento, calidad del aire, polen, UV y récords climáticos — en 34 idiomas.",
    "home.h1": "Weathervio — el tiempo en directo, radar, calidad del aire y clima en todo el mundo",
    "home.intro": "Previsiones meteorológicas rápidas y con poca publicidad para más de un millón de lugares: condiciones actuales, previsión por horas y a 15 días, radar de lluvia, viento, calidad del aire, polen, UV y récords climáticos — en 34 idiomas.",
  },
  it: {
    "home.metaTitle": "Weathervio — Meteo in diretta, radar e previsioni a 15 giorni nel mondo",
    "home.metaDesc": "Meteo veloce e con poca pubblicità per oltre un milione di località: condizioni attuali, previsioni orarie e a 15 giorni, radar pioggia, vento, qualità dell'aria, pollini, UV e record climatici — in 34 lingue.",
    "home.h1": "Weathervio — meteo in diretta, radar, qualità dell'aria e clima in tutto il mondo",
    "home.intro": "Previsioni meteo veloci e con poca pubblicità per oltre un milione di località: condizioni attuali, previsioni orarie e a 15 giorni, radar pioggia, vento, qualità dell'aria, pollini, UV e record climatici — in 34 lingue.",
  },
  pt: {
    "home.metaTitle": "Weathervio — Tempo em direto, radar e previsão a 15 dias em todo o mundo",
    "home.metaDesc": "Tempo rápido e com pouca publicidade para mais de um milhão de lugares: condições atuais, previsão horária e a 15 dias, radar de chuva, vento, qualidade do ar, pólen, UV e recordes climáticos — em 34 idiomas.",
    "home.h1": "Weathervio — tempo em direto, radar, qualidade do ar e clima em todo o mundo",
    "home.intro": "Previsões meteorológicas rápidas e com pouca publicidade para mais de um milhão de lugares: condições atuais, previsão horária e a 15 dias, radar de chuva, vento, qualidade do ar, pólen, UV e recordes climáticos — em 34 idiomas.",
  },
  nl: {
    "home.metaTitle": "Weathervio — Live weer, radar en 15-daagse verwachting wereldwijd",
    "home.metaDesc": "Snel weer met weinig advertenties voor meer dan een miljoen plaatsen: actuele omstandigheden, uur- en 15-daagse verwachting, buienradar, wind, luchtkwaliteit, pollen, UV en klimaatrecords — in 34 talen.",
    "home.h1": "Weathervio — live weer, radar, luchtkwaliteit en klimaat wereldwijd",
    "home.intro": "Snelle weersverwachtingen met weinig advertenties voor meer dan een miljoen plaatsen: actuele omstandigheden, uur- en 15-daagse verwachting, buienradar, wind, luchtkwaliteit, pollen, UV en klimaatrecords — in 34 talen.",
  },
  pl: {
    "home.metaTitle": "Weathervio — Pogoda na żywo, radar i prognoza na 15 dni na całym świecie",
    "home.metaDesc": "Szybka pogoda z niewielką liczbą reklam dla ponad miliona miejsc: warunki bieżące, prognoza godzinowa i 15-dniowa, radar opadów, wiatr, jakość powietrza, pyłki, UV i rekordy klimatyczne — w 34 językach.",
    "home.h1": "Weathervio — pogoda na żywo, radar, jakość powietrza i klimat na całym świecie",
    "home.intro": "Szybkie prognozy pogody z niewielką liczbą reklam dla ponad miliona miejsc: warunki bieżące, prognoza godzinowa i 15-dniowa, radar opadów, wiatr, jakość powietrza, pyłki, UV i rekordy klimatyczne — w 34 językach.",
  },
  cs: {
    "home.metaTitle": "Weathervio — Počasí živě, radar a předpověď na 15 dní po celém světě",
    "home.metaDesc": "Rychlé počasí s minimem reklam pro více než milion míst: aktuální podmínky, hodinová a 15denní předpověď, srážkový radar, vítr, kvalita ovzduší, pyl, UV a klimatické rekordy — ve 34 jazycích.",
    "home.h1": "Weathervio — počasí živě, radar, kvalita ovzduší a klima po celém světě",
    "home.intro": "Rychlé předpovědi počasí s minimem reklam pro více než milion míst: aktuální podmínky, hodinová a 15denní předpověď, srážkový radar, vítr, kvalita ovzduší, pyl, UV a klimatické rekordy — ve 34 jazycích.",
  },
  sk: {
    "home.metaTitle": "Weathervio — Počasie naživo, radar a predpoveď na 15 dní po celom svete",
    "home.metaDesc": "Rýchle počasie s minimom reklám pre viac než milión miest: aktuálne podmienky, hodinová a 15-dňová predpoveď, zrážkový radar, vietor, kvalita ovzdušia, peľ, UV a klimatické rekordy — v 34 jazykoch.",
    "home.h1": "Weathervio — počasie naživo, radar, kvalita ovzdušia a klíma po celom svete",
    "home.intro": "Rýchle predpovede počasia s minimom reklám pre viac než milión miest: aktuálne podmienky, hodinová a 15-dňová predpoveď, zrážkový radar, vietor, kvalita ovzdušia, peľ, UV a klimatické rekordy — v 34 jazykoch.",
  },
  sl: {
    "home.metaTitle": "Weathervio — Vreme v živo, radar in 15-dnevna napoved po vsem svetu",
    "home.metaDesc": "Hitro vreme z malo oglasi za več kot milijon krajev: trenutne razmere, urna in 15-dnevna napoved, padavinski radar, veter, kakovost zraka, cvetni prah, UV in podnebni rekordi — v 34 jezikih.",
    "home.h1": "Weathervio — vreme v živo, radar, kakovost zraka in podnebje po vsem svetu",
    "home.intro": "Hitre vremenske napovedi z malo oglasi za več kot milijon krajev: trenutne razmere, urna in 15-dnevna napoved, padavinski radar, veter, kakovost zraka, cvetni prah, UV in podnebni rekordi — v 34 jezikih.",
  },
  ru: {
    "home.metaTitle": "Weathervio — Погода в реальном времени, радар и прогноз на 15 дней по всему миру",
    "home.metaDesc": "Быстрая погода с минимумом рекламы для более чем миллиона мест: текущие условия, почасовой и 15-дневный прогноз, радар осадков, ветер, качество воздуха, пыльца, УФ и климатические рекорды — на 34 языках.",
    "home.h1": "Weathervio — погода в реальном времени, радар, качество воздуха и климат по всему миру",
    "home.intro": "Быстрые прогнозы погоды с минимумом рекламы для более чем миллиона мест: текущие условия, почасовой и 15-дневный прогноз, радар осадков, ветер, качество воздуха, пыльца, УФ и климатические рекорды — на 34 языках.",
  },
  uk: {
    "home.metaTitle": "Weathervio — Погода наживо, радар і прогноз на 15 днів у всьому світі",
    "home.metaDesc": "Швидка погода з мінімумом реклами для понад мільйона місць: поточні умови, погодинний і 15-денний прогноз, радар опадів, вітер, якість повітря, пилок, УФ і кліматичні рекорди — 34 мовами.",
    "home.h1": "Weathervio — погода наживо, радар, якість повітря та клімат у всьому світі",
    "home.intro": "Швидкі прогнози погоди з мінімумом реклами для понад мільйона місць: поточні умови, погодинний і 15-денний прогноз, радар опадів, вітер, якість повітря, пилок, УФ і кліматичні рекорди — 34 мовами.",
  },
  bg: {
    "home.metaTitle": "Weathervio — Времето на живо, радар и 15-дневна прогноза по света",
    "home.metaDesc": "Бързо време с малко реклами за над милион места: текущи условия, почасова и 15-дневна прогноза, радар за валежи, вятър, качество на въздуха, полени, UV и климатични рекорди — на 34 езика.",
    "home.h1": "Weathervio — времето на живо, радар, качество на въздуха и климат по света",
    "home.intro": "Бързи прогнози за времето с малко реклами за над милион места: текущи условия, почасова и 15-дневна прогноза, радар за валежи, вятър, качество на въздуха, полени, UV и климатични рекорди — на 34 езика.",
  },
  ro: {
    "home.metaTitle": "Weathervio — Vremea în direct, radar și prognoză pe 15 zile în toată lumea",
    "home.metaDesc": "Vreme rapidă și cu puțină publicitate pentru peste un milion de locuri: condiții curente, prognoză orară și pe 15 zile, radar de precipitații, vânt, calitatea aerului, polen, UV și recorduri climatice — în 34 de limbi.",
    "home.h1": "Weathervio — vremea în direct, radar, calitatea aerului și clima în toată lumea",
    "home.intro": "Prognoze meteo rapide și cu puțină publicitate pentru peste un milion de locuri: condiții curente, prognoză orară și pe 15 zile, radar de precipitații, vânt, calitatea aerului, polen, UV și recorduri climatice — în 34 de limbi.",
  },
  ca: {
    "home.metaTitle": "Weathervio — El temps en directe, radar i previsió a 15 dies arreu del món",
    "home.metaDesc": "El temps ràpid i amb poca publicitat per a més d'un milió de llocs: condicions actuals, previsió horària i a 15 dies, radar de pluja, vent, qualitat de l'aire, pol·len, UV i rècords climàtics — en 34 idiomes.",
    "home.h1": "Weathervio — el temps en directe, radar, qualitat de l'aire i clima arreu del món",
    "home.intro": "Previsions meteorològiques ràpides i amb poca publicitat per a més d'un milió de llocs: condicions actuals, previsió horària i a 15 dies, radar de pluja, vent, qualitat de l'aire, pol·len, UV i rècords climàtics — en 34 idiomes.",
  },
  el: {
    "home.metaTitle": "Weathervio — Καιρός σε πραγματικό χρόνο, ραντάρ και πρόγνωση 15 ημερών παγκοσμίως",
    "home.metaDesc": "Γρήγορος καιρός με λίγες διαφημίσεις για πάνω από ένα εκατομμύριο τοποθεσίες: τρέχουσες συνθήκες, ωριαία και 15ήμερη πρόγνωση, ραντάρ βροχής, άνεμος, ποιότητα αέρα, γύρη, UV και κλιματικά ρεκόρ — σε 34 γλώσσες.",
    "home.h1": "Weathervio — καιρός σε πραγματικό χρόνο, ραντάρ, ποιότητα αέρα και κλίμα παγκοσμίως",
    "home.intro": "Γρήγορες προγνώσεις καιρού με λίγες διαφημίσεις για πάνω από ένα εκατομμύριο τοποθεσίες: τρέχουσες συνθήκες, ωριαία και 15ήμερη πρόγνωση, ραντάρ βροχής, άνεμος, ποιότητα αέρα, γύρη, UV και κλιματικά ρεκόρ — σε 34 γλώσσες.",
  },
  sv: {
    "home.metaTitle": "Weathervio — Väder live, radar och 15-dygnsprognos över hela världen",
    "home.metaDesc": "Snabbt väder med få annonser för över en miljon platser: aktuella förhållanden, tim- och 15-dygnsprognos, regnradar, vind, luftkvalitet, pollen, UV och klimatrekord — på 34 språk.",
    "home.h1": "Weathervio — väder live, radar, luftkvalitet och klimat över hela världen",
    "home.intro": "Snabba väderprognoser med få annonser för över en miljon platser: aktuella förhållanden, tim- och 15-dygnsprognos, regnradar, vind, luftkvalitet, pollen, UV och klimatrekord — på 34 språk.",
  },
  nb: {
    "home.metaTitle": "Weathervio — Vær live, radar og 15-dagersvarsel over hele verden",
    "home.metaDesc": "Raskt vær med få annonser for over en million steder: nåværende forhold, time- og 15-dagersvarsel, nedbørsradar, vind, luftkvalitet, pollen, UV og klimarekorder — på 34 språk.",
    "home.h1": "Weathervio — vær live, radar, luftkvalitet og klima over hele verden",
    "home.intro": "Raske værvarsler med få annonser for over en million steder: nåværende forhold, time- og 15-dagersvarsel, nedbørsradar, vind, luftkvalitet, pollen, UV og klimarekorder — på 34 språk.",
  },
  da: {
    "home.metaTitle": "Weathervio — Vejr live, radar og 15-dages prognose i hele verden",
    "home.metaDesc": "Hurtigt vejr med få annoncer for over en million steder: aktuelle forhold, time- og 15-dages prognose, nedbørsradar, vind, luftkvalitet, pollen, UV og klimarekorder — på 34 sprog.",
    "home.h1": "Weathervio — vejr live, radar, luftkvalitet og klima i hele verden",
    "home.intro": "Hurtige vejrudsigter med få annoncer for over en million steder: aktuelle forhold, time- og 15-dages prognose, nedbørsradar, vind, luftkvalitet, pollen, UV og klimarekorder — på 34 sprog.",
  },
  fi: {
    "home.metaTitle": "Weathervio — Sää reaaliajassa, tutka ja 15 vuorokauden ennuste maailmanlaajuisesti",
    "home.metaDesc": "Nopea ja vähämainoksinen sää yli miljoonalle paikalle: vallitsevat olot, tunti- ja 15 vuorokauden ennuste, sadetutka, tuuli, ilmanlaatu, siitepöly, UV ja ilmastoennätykset — 34 kielellä.",
    "home.h1": "Weathervio — sää reaaliajassa, tutka, ilmanlaatu ja ilmasto maailmanlaajuisesti",
    "home.intro": "Nopeat ja vähämainoksiset sääennusteet yli miljoonalle paikalle: vallitsevat olot, tunti- ja 15 vuorokauden ennuste, sadetutka, tuuli, ilmanlaatu, siitepöly, UV ja ilmastoennätykset — 34 kielellä.",
  },
  et: {
    "home.metaTitle": "Weathervio — Ilm reaalajas, radar ja 15 päeva prognoos üle maailma",
    "home.metaDesc": "Kiire ja vähese reklaamiga ilm enam kui miljonile kohale: praegused olud, tunni- ja 15 päeva prognoos, sajuradar, tuul, õhukvaliteet, õietolm, UV ja kliimarekordid — 34 keeles.",
    "home.h1": "Weathervio — ilm reaalajas, radar, õhukvaliteet ja kliima üle maailma",
    "home.intro": "Kiired ja vähese reklaamiga ilmaprognoosid enam kui miljonile kohale: praegused olud, tunni- ja 15 päeva prognoos, sajuradar, tuul, õhukvaliteet, õietolm, UV ja kliimarekordid — 34 keeles.",
  },
  is: {
    "home.metaTitle": "Weathervio — Veður í rauntíma, ratsjá og 15 daga spá um allan heim",
    "home.metaDesc": "Hratt veður með litlum auglýsingum fyrir yfir milljón staði: núverandi aðstæður, klukkustunda- og 15 daga spá, úrkomuratsjá, vindur, loftgæði, frjókorn, UV og loftslagsmet — á 34 tungumálum.",
    "home.h1": "Weathervio — veður í rauntíma, ratsjá, loftgæði og loftslag um allan heim",
    "home.intro": "Hraðar veðurspár með litlum auglýsingum fyrir yfir milljón staði: núverandi aðstæður, klukkustunda- og 15 daga spá, úrkomuratsjá, vindur, loftgæði, frjókorn, UV og loftslagsmet — á 34 tungumálum.",
  },
  lv: {
    "home.metaTitle": "Weathervio — Laikapstākļi tiešraidē, radars un 15 dienu prognoze visā pasaulē",
    "home.metaDesc": "Ātri laikapstākļi ar nedaudz reklāmām vairāk nekā miljonam vietu: pašreizējie apstākļi, stundu un 15 dienu prognoze, nokrišņu radars, vējš, gaisa kvalitāte, ziedputekšņi, UV un klimata rekordi — 34 valodās.",
    "home.h1": "Weathervio — laikapstākļi tiešraidē, radars, gaisa kvalitāte un klimats visā pasaulē",
    "home.intro": "Ātras laika prognozes ar nedaudz reklāmām vairāk nekā miljonam vietu: pašreizējie apstākļi, stundu un 15 dienu prognoze, nokrišņu radars, vējš, gaisa kvalitāte, ziedputekšņi, UV un klimata rekordi — 34 valodās.",
  },
  lt: {
    "home.metaTitle": "Weathervio — Orai tiesiogiai, radaras ir 15 dienų prognozė visame pasaulyje",
    "home.metaDesc": "Greiti orai su nedaug reklamų daugiau nei milijonui vietų: dabartinės sąlygos, valandinė ir 15 dienų prognozė, kritulių radaras, vėjas, oro kokybė, žiedadulkės, UV ir klimato rekordai — 34 kalbomis.",
    "home.h1": "Weathervio — orai tiesiogiai, radaras, oro kokybė ir klimatas visame pasaulyje",
    "home.intro": "Greitos orų prognozės su nedaug reklamų daugiau nei milijonui vietų: dabartinės sąlygos, valandinė ir 15 dienų prognozė, kritulių radaras, vėjas, oro kokybė, žiedadulkės, UV ir klimato rekordai — 34 kalbomis.",
  },
  hu: {
    "home.metaTitle": "Weathervio — Élő időjárás, radar és 15 napos előrejelzés világszerte",
    "home.metaDesc": "Gyors, kevés hirdetést tartalmazó időjárás több mint egymillió helyre: aktuális viszonyok, órás és 15 napos előrejelzés, csapadékradar, szél, levegőminőség, pollen, UV és klímarekordok — 34 nyelven.",
    "home.h1": "Weathervio — élő időjárás, radar, levegőminőség és klíma világszerte",
    "home.intro": "Gyors, kevés hirdetést tartalmazó időjárás-előrejelzések több mint egymillió helyre: aktuális viszonyok, órás és 15 napos előrejelzés, csapadékradar, szél, levegőminőség, pollen, UV és klímarekordok — 34 nyelven.",
  },
  tr: {
    "home.metaTitle": "Weathervio — Canlı hava durumu, radar ve dünya genelinde 15 günlük tahmin",
    "home.metaDesc": "Bir milyondan fazla yer için hızlı ve az reklamlı hava durumu: güncel koşullar, saatlik ve 15 günlük tahmin, yağış radarı, rüzgâr, hava kalitesi, polen, UV ve iklim rekorları — 34 dilde.",
    "home.h1": "Weathervio — dünya genelinde canlı hava durumu, radar, hava kalitesi ve iklim",
    "home.intro": "Bir milyondan fazla yer için hızlı ve az reklamlı hava tahminleri: güncel koşullar, saatlik ve 15 günlük tahmin, yağış radarı, rüzgâr, hava kalitesi, polen, UV ve iklim rekorları — 34 dilde.",
  },
  hr: {
    "home.metaTitle": "Weathervio — Vrijeme uživo, radar i 15-dnevna prognoza diljem svijeta",
    "home.metaDesc": "Brzo vrijeme s malo oglasa za više od milijun mjesta: trenutni uvjeti, satna i 15-dnevna prognoza, radar oborina, vjetar, kvaliteta zraka, pelud, UV i klimatski rekordi — na 34 jezika.",
    "home.h1": "Weathervio — vrijeme uživo, radar, kvaliteta zraka i klima diljem svijeta",
    "home.intro": "Brze vremenske prognoze s malo oglasa za više od milijun mjesta: trenutni uvjeti, satna i 15-dnevna prognoza, radar oborina, vjetar, kvaliteta zraka, pelud, UV i klimatski rekordi — na 34 jezika.",
  },
  ar: {
    "home.metaTitle": "Weathervio — طقس مباشر ورادار وتوقعات 15 يومًا حول العالم",
    "home.metaDesc": "طقس سريع وقليل الإعلانات لأكثر من مليون موقع: الأحوال الحالية، توقعات بالساعة ولمدة 15 يومًا، رادار المطر، الرياح، جودة الهواء، حبوب اللقاح، الأشعة فوق البنفسجية والأرقام القياسية المناخية — بـ 34 لغة.",
    "home.h1": "Weathervio — طقس مباشر ورادار وجودة هواء ومناخ حول العالم",
    "home.intro": "توقعات طقس سريعة وقليلة الإعلانات لأكثر من مليون موقع: الأحوال الحالية، توقعات بالساعة ولمدة 15 يومًا، رادار المطر، الرياح، جودة الهواء، حبوب اللقاح، الأشعة فوق البنفسجية والأرقام القياسية المناخية — بـ 34 لغة.",
  },
  fa: {
    "home.metaTitle": "Weathervio — آب‌وهوای زنده، رادار و پیش‌بینی ۱۵ روزه در سراسر جهان",
    "home.metaDesc": "آب‌وهوای سریع و کم‌تبلیغ برای بیش از یک میلیون مکان: شرایط کنونی، پیش‌بینی ساعتی و ۱۵ روزه، رادار باران، باد، کیفیت هوا، گرده، فرابنفش و رکوردهای اقلیمی — به ۳۴ زبان.",
    "home.h1": "Weathervio — آب‌وهوای زنده، رادار، کیفیت هوا و اقلیم در سراسر جهان",
    "home.intro": "پیش‌بینی‌های سریع و کم‌تبلیغ آب‌وهوا برای بیش از یک میلیون مکان: شرایط کنونی، پیش‌بینی ساعتی و ۱۵ روزه، رادار باران، باد، کیفیت هوا، گرده، فرابنفش و رکوردهای اقلیمی — به ۳۴ زبان.",
  },
  ja: {
    "home.metaTitle": "Weathervio — 世界中のライブ天気・雨雲レーダー・15日間予報",
    "home.metaDesc": "100万か所以上の天気を広告少なく高速に：現在の天気、1時間ごと・15日間予報、雨雲レーダー、風、大気質、花粉、UV、気候記録 — 34言語対応。",
    "home.h1": "Weathervio — 世界中のライブ天気・レーダー・大気質・気候",
    "home.intro": "100万か所以上の天気予報を広告少なく高速に：現在の天気、1時間ごと・15日間予報、雨雲レーダー、風、大気質、花粉、UV、気候記録 — 34言語対応。",
  },
  zh: {
    "home.metaTitle": "Weathervio — 全球实时天气、雷达与15天预报",
    "home.metaDesc": "为超过一百万个地点提供快速、少广告的天气：实时状况、逐小时与15天预报、降雨雷达、风力、空气质量、花粉、紫外线和气候纪录 — 支持34种语言。",
    "home.h1": "Weathervio — 全球实时天气、雷达、空气质量与气候",
    "home.intro": "为超过一百万个地点提供快速、少广告的天气预报：实时状况、逐小时与15天预报、降雨雷达、风力、空气质量、花粉、紫外线和气候纪录 — 支持34种语言。",
  },
  ko: {
    "home.metaTitle": "Weathervio — 전 세계 실시간 날씨, 레이더 및 15일 예보",
    "home.metaDesc": "100만 곳이 넘는 지역의 빠르고 광고가 적은 날씨: 현재 상황, 시간별 및 15일 예보, 강수 레이더, 바람, 대기질, 꽃가루, 자외선, 기후 기록 — 34개 언어 지원.",
    "home.h1": "Weathervio — 전 세계 실시간 날씨, 레이더, 대기질 및 기후",
    "home.intro": "100만 곳이 넘는 지역의 빠르고 광고가 적은 날씨 예보: 현재 상황, 시간별 및 15일 예보, 강수 레이더, 바람, 대기질, 꽃가루, 자외선, 기후 기록 — 34개 언어 지원.",
  },
  vi: {
    "home.metaTitle": "Weathervio — Thời tiết trực tiếp, radar và dự báo 15 ngày trên toàn thế giới",
    "home.metaDesc": "Thời tiết nhanh, ít quảng cáo cho hơn một triệu địa điểm: điều kiện hiện tại, dự báo theo giờ và 15 ngày, radar mưa, gió, chất lượng không khí, phấn hoa, UV và kỷ lục khí hậu — bằng 34 ngôn ngữ.",
    "home.h1": "Weathervio — thời tiết trực tiếp, radar, chất lượng không khí và khí hậu toàn cầu",
    "home.intro": "Dự báo thời tiết nhanh, ít quảng cáo cho hơn một triệu địa điểm: điều kiện hiện tại, dự báo theo giờ và 15 ngày, radar mưa, gió, chất lượng không khí, phấn hoa, UV và kỷ lục khí hậu — bằng 34 ngôn ngữ.",
  },
};
