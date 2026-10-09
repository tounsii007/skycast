// RUSSISCHE NAMEN FÜR RUSSISCHE ORTE — eine Sprache, ein Land, und der Grund, aus dem die
// russische Kampagne hier anfangen muss und nicht bei der Prosa.
//
// ── DER DEFEKT, AN DEN LEBENDEN SEITEN GEMESSEN ───────────────────────────────────────────────
//
// Am 09.10.2026 wurden alle **813 russischen Slugs der Sitemap** (`/weather/russia/…`) auf der
// Produktion abgefragt und der Name gelesen, den die Seite tatsächlich druckt — aus dem
// `City`-Knoten der JSON-LD, dem `<title>` und dem H1. Ergebnis:
//
//     kyrillischer Ortsname      46
//     LATEINISCHER Ortsname     767
//
// Also druckten 767 von 813 russischen Seiten ihren Gegenstand im falschen Alphabet, mitten in
// ansonsten vollständig russischem Text:
//
//     /ru/weather/russia/revda    <title> „Revda (Свердловская область): погода сегодня"
//     /ru/weather/russia/abakan   H1, Breadcrumb-JSON-LD:            „Abakan"
//     /ru/weather/russia/alatyr   …                                  „Alatyr’"
//
// Die REGION stand dabei schon kyrillisch da, der Ort nicht — ein Satz in zwei Schriften. Wer in
// Russland sucht, tippt «погода в Ревде»; der String «Ревда» stand auf dieser Seite nirgends:
// nicht im Titel, nicht im H1, nicht in den strukturierten Daten, nicht im Breadcrumb. Keine
// bessere russische Prosa darunter heilt eine Seite, deren Gegenstand falsch geschrieben ist —
// darum kommt diese Tabelle VOR `ru-city-facts` und `ru-city-copy`, nicht danach.
//
// Dieselbe Messung, dieselbe Ursache und dieselbe Abhilfe wie bei der griechischen Schicht
// (place-greek-exonyms: 195 von 200 griechischen Orten lateinisch). Der Weltweit-Audit
// `scripts/audit-city-exonyms.mjs` läuft über die 600 größten Orte der Welt und erreicht
// Russlands eigene Mittelstädte nie: Череповец ist die 22. Stadt Russlands und etwa die 1.300.
// der Welt.
//
// ── WARUM EINE EIGENE TABELLE ─────────────────────────────────────────────────────────────────
//
// Gleiche Form und gleicher Einhang wie GREEK_EXONYMS und MENA_EXONYMS, und aus demselben Grund:
// das ist EINE Sprachspalte über eine Ortsliste, die ein Land teilt, keine Weltzeile je Stadt.
// Eingehängt wird FÜLLEND und ZULETZT, damit jede Schreibung, die die kuratierten Tabellen oder
// eine muttersprachliche Abnahme schon gesetzt haben, gewinnt und diese hier nur ein Loch füllen
// kann. Москва, Санкт-Петербург, Казань, Новосибирск und die 42 weiteren, die ihren Namen schon
// tragen, stehen deshalb unten NICHT in der Liste.
//
// Der Werttyp ist `{ ru: string }`, und die Schleife in place-i18n schreibt `ru` und nichts
// sonst. Die anderen 33 Sprachen sehen byteidentische Ausgabe — das ist der Auftrag vom
// 09.10.2026 („nur auf russisch, für russische Orte"), und er wird von einem Typ erzwungen, nicht
// von Sorgfalt.
//
// ── DER SLUG BEWEGT SICH NICHT ────────────────────────────────────────────────────────────────
//
// Die URL bleibt `/ru/weather/russia/revda`. Slugs sind ASCII von Entwurf an (lib/slug), der
// Canonical wird gegen den Live-Store geprüft (city-canonical), und eine kyrillische URL würde
// jeden eingehenden Link für Zeichen opfern, die niemand in eine Adresszeile tippt. Was sich
// ändert, ist der NAME, den die Seite druckt — und das ist das, was ein Suchender abgleicht.
//
// ── WIE DIE SCHLÜSSEL ZUSTANDE KAMEN (nicht getippt, gelesen) ─────────────────────────────────
//
// Der Schlüssel ist die EXAKTE lateinische Schreibung, die der Ortsspeicher ausgibt — die
// GeoNames-Romanisierung mit allem, was sie mitbringt: `Arkhangel’sk` und `Prokop’yevsk` mit
// U+2019, `Orël`, `Artëm`, `Cherëmushki`, `Biryulëvo` mit Trema, und `Vasyl'evsky Ostrov` mit
// dem ASCII-Apostroph, weil der Speicher es dort so hält. 18 der 170 Schlüssel sind nicht
// ASCII-rein. Von Hand getippt wäre mindestens einer davon still danebengegangen (vgl. die
// NBSP-Lehre aus der französischen Charge), deshalb sind sie aus der Sonde generiert und
// `place-russian-exonyms.test.ts` prüft, dass keiner leer, doppelt oder lateinisch geblieben ist.
//
// Der WERT ist der Name, wie Russland ihn heute schreibt, mit ё dort, wo es hingehört (Орёл,
// Королёв, Щёлково, Черёмушки, Киселёвск, Артём, Хорошёво-Мнёвники) — Google normalisiert
// ё/е ohnehin, und Gismeteo schreibt es ebenso.
//
// ── WARUM HIER NICHTS AUF „RU" FESTGENAGELT WIRD ──────────────────────────────────────────────
//
// `CITY_LOOKUP` ist nach NAMEN geschlüsselt, ein Eintrag gilt also für jeden gleichnamigen Ort
// der Welt. Die japanische und die griechische Schicht nageln ihre Namen darum über `EXONYM_CC`
// auf ihr Land fest. HIER WÄRE DAS FALSCH, und zwar aus zwei Gründen:
//
//   1. `ru` führt in lang-country.ts RU, BY, KZ UND KG. Russisch ist in Belarus, Kasachstan und
//      Kirgistan Sprache vor Ort; ein gleichnamiger Ort dort SOLL seinen russischen Namen tragen.
//      Ein Pin auf RU nähme ihn ihm.
//   2. Die russische Form ist bei diesen Namen keine Übersetzung, sondern die kyrillische
//      Schreibung desselben Wortes. Für einen gleichnamigen Ort anderswo ist sie deshalb
//      ebenfalls richtig — anders als bei Σπάρτη für das guyanische Sparta, wo der griechische
//      Name dem fremden Ort einen Namen aufsetzen würde, den er nicht hat.
//
// Gemessen wurde es trotzdem, über `/api/geocode` je Schlüssel: **11 der 170 Namen** tragen
// außerhalb von RU/BY/KZ/KG/UA noch ein zweiter Ort, und die größten davon sind
//
//     Armavir      AM   29.700      Dimitrovgrad   BG   38.015      Pushkino   AZ   18.182
//     Derbent      TR    7.919      Kirov          TJ    7.696      Ivanovo    BG    1.031
//     Tula         IT    1.495 (dazu achtmal MX, einmal AS)         Vladimir   RO      699
//     Penza        ZM/AO     ohne   Kaluga         ID     ohne      Salavat    TR/UZ  ohne
//
// In JEDEM dieser Fälle ist die kyrillische Schreibung die, die eine russische Seite auch für den
// fremden Ort setzen würde — Армавир, Димитровград, Дербент, Пушкино. Also kein Pin.
// **Die geocode-Route drosselt nach drei schnellen Aufrufen und antwortet dann mit HTML statt
// JSON**: der erste Lauf meldete „149 Kollisionen", und 146 davon waren Parse-Fehler, die wie ein
// Befund aussahen. Mit 700 ms Abstand und einem Arbeiter sind es 11.
//
// ── UMFANG ────────────────────────────────────────────────────────────────────────────────────
//
// 170 Einträge: alle lateinisch gedruckten Orte **ab 100.000 Einwohnern** (126 Städte) und die
// **44 Stadtbezirke von Moskau und Sankt Petersburg** derselben Größenordnung. Die Bezirke sind
// drin, obwohl `ru-city-facts` sie bewusst auslässt: sie haben eine eigene Sitemap-Seite, sie
// sind über 50.000 und damit indexierbar, und «погода в Марьино» ist eine echte Anfrage. Was sie
// NICHT bekommen, ist eigene Prosa — ein Bezirk hat Moskaus Wetter, und 44-mal derselbe Absatz
// wäre genau das Türseiten-Muster, gegen das die Schwesterschichten geschrieben sind.
//
// Die Trennung Stadt/Bezirk ist nach ENTFERNUNG gezogen (unter 25 km von Rotem Platz bzw.
// Schlossplatz), nicht nach dem Regionsfeld des Gazetteers: das liest „Mar’ino" für einen
// Moskauer Bezirk und „Arkhangel’sk" für eine Stadt 1.000 km weiter nördlich. Achtzehn Städte
// des Moskauer und Leningrader Umlands (Химки, Подольск, Мытищи, Люберцы, Балашиха, Коломна,
// Электросталь, Королёв, Одинцово, Серпухов, Орехово-Зуево, Ногинск, Щёлково, Сергиев Посад,
// Пушкино, Железнодорожный, Зеленоград, Колпино, Обнинск) sind davon ausgenommen und stehen als
// Städte: sie sind eigene Siedlungen mit eigenem Wetter, keine Bezirke.
//
// **OFFEN, und absichtlich nicht in dieser Charge:** die 189 Orte im Band 50.000–100.000 und die
// 360 darunter. Das Band ab 50.000 ist das, dessen Nebenansichten indexieren (live gemessen,
// siehe ru-city-facts) — es ist der nächste Schritt und keine Nacharbeit.

/** Russische Schreibung je exakter Speicher-Schreibung. Nur `ru`: der Typ lässt nichts anderes
 *  zu, und die Einhang-Schleife in place-i18n schreibt auch nur dieses Feld. */
export const RUSSIAN_EXONYMS: Record<string, { ru: string }> = {
  // ── Staedte ab 100.000, nach Einwohnerzahl ─────────────────────────────────────────────────────
  "Astrakhan": { ru: "Астрахань" }, // 534k, Астрахань
  "Penza": { ru: "Пенза" }, // 524k, Пенза
  "Naberezhnyye Chelny": { ru: "Набережные Челны" }, // 510k, Татарстан
  "Lipetsk": { ru: "Липецк" }, // 510k, Липецк
  "Kirov": { ru: "Киров" }, // 507k, Киров
  "Cheboksary": { ru: "Чебоксары" }, // 492k, Чувашия
  "Tula": { ru: "Тула" }, // 483k, Тула
  "Kursk": { ru: "Курск" }, // 449k, Курск
  "Stavropol": { ru: "Ставрополь" }, // 434k, Ставропольский край
  "Bryansk": { ru: "Брянск" }, // 427k, Брянск
  "Tver": { ru: "Тверь" }, // 420k, Тверь
  "Ivanovo": { ru: "Иваново" }, // 406k, Иваново
  "Ulan-Ude": { ru: "Улан-Удэ" }, // 360k, Бурятия
  "Vladimir": { ru: "Владимир" }, // 357k, Владимир
  "Arkhangel’sk": { ru: "Архангельск" }, // 350k
  "Belgorod": { ru: "Белгород" }, // 345k, Белгород
  "Kaluga": { ru: "Калуга" }, // 341k, Калуга
  "Smolensk": { ru: "Смоленск" }, // 330k, Смоленск
  "Volzhsky": { ru: "Волжский" }, // 323k, Волгоград
  "Cherepovets": { ru: "Череповец" }, // 316k, Вологда
  "Vologda": { ru: "Вологда" }, // 312k, Вологда
  "Kurgan": { ru: "Курган" }, // 309k, Курган
  "Vladikavkaz": { ru: "Владикавказ" }, // 306k, Северная Осетия — Алания
  "Orël": { ru: "Орёл" }, // 304k, Орёл
  "Grozny": { ru: "Грозный" }, // 297k, Чечня
  "Tambov": { ru: "Тамбов" }, // 294k, Тамбов
  "Petrozavodsk": { ru: "Петрозаводск" }, // 279k, Карелия
  "Taganrog": { ru: "Таганрог" }, // 279k, Ростов
  "Kostroma": { ru: "Кострома" }, // 277k, Кострома
  "Komsomolsk-on-Amur": { ru: "Комсомольск-на-Амуре" }, // 276k
  "Yoshkar-Ola": { ru: "Йошкар-Ола" }, // 268k, Марий Эл
  "Sterlitamak": { ru: "Стерлитамак" }, // 267k, Башкортостан
  "Orsk": { ru: "Орск" }, // 247k, Оренбург
  "Syktyvkar": { ru: "Сыктывкар" }, // 245k, Коми
  "Nizhnevartovsk": { ru: "Нижневартовск" }, // 245k, Ханты-Мансия
  "Angarsk": { ru: "Ангарск" }, // 243k, Иркутск
  "Novorossiysk": { ru: "Новороссийск" }, // 242k, Краснодарский край
  "Khimki": { ru: "Химки" }, // 240k, Москва
  "Nalchik": { ru: "Нальчик" }, // 239k, Кабардино-Балкария
  "Nizhnekamsk": { ru: "Нижнекамск" }, // 234k, Татарстан
  "Dzerzhinsk": { ru: "Дзержинск" }, // 233k, Нижний Новгород
  "Staryy Oskol": { ru: "Старый Оскол" }, // 227k, Белгород
  "Blagoveshchensk": { ru: "Благовещенск" }, // 225k, Амурская область
  "Velikiy Novgorod": { ru: "Великий Новгород" }, // 223k, Новгород
  "Shakhty": { ru: "Шахты" }, // 221k, Ростов
  "Prokop’yevsk": { ru: "Прокопьевск" }, // 219k, Кузбасс
  "Rybinsk": { ru: "Рыбинск" }, // 217k, Ярославль
  "Zelenograd": { ru: "Зеленоград" }, // 216k
  "Biysk": { ru: "Бийск" }, // 215k, Алтайский край
  "Pskov": { ru: "Псков" }, // 211k, Псков
  "Balakovo": { ru: "Балаково" }, // 200k, Саратов
  "Armavir": { ru: "Армавир" }, // 200k, Краснодарский край
  "Yuzhno-Sakhalinsk": { ru: "Южно-Сахалинск" }, // 199k, Сахалин
  "Engels": { ru: "Энгельс" }, // 196k, Саратов
  "Severodvinsk": { ru: "Северодвинск" }, // 194k
  "Zlatoust": { ru: "Златоуст" }, // 191k
  "Syzran": { ru: "Сызрань" }, // 189k, Самара
  "Abakan": { ru: "Абакан" }, // 184k, Хакасия
  "Kamensk-Ural’skiy": { ru: "Каменск-Уральский" }, // 183k, Свердловская область
  "Petropavlovsk-Kamchatsky": { ru: "Петропавловск-Камчатский" }, // 181k
  "Podolsk": { ru: "Подольск" }, // 179k, Москва
  "Berezniki": { ru: "Березники" }, // 168k, Пермский край
  "Volgodonsk": { ru: "Волгодонск" }, // 168k, Ростов
  "Miass": { ru: "Миасс" }, // 168k
  "Novocherkassk": { ru: "Новочеркасск" }, // 167k, Ростов
  "Nazran": { ru: "Назрань" }, // 164k, Ингушетия
  "Rubtsovsk": { ru: "Рубцовск" }, // 161k, Алтайский край
  "Mytishchi": { ru: "Мытищи" }, // 161k, Москва
  "Salavat": { ru: "Салават" }, // 160k, Башкортостан
  "Ussuriysk": { ru: "Уссурийск" }, // 157k
  "Lyubertsy": { ru: "Люберцы" }, // 155k, Москва
  "Kovrov": { ru: "Ковров" }, // 154k, Владимир
  "Balashikha": { ru: "Балашиха" }, // 150k, Москва
  "Kolomna": { ru: "Коломна" }, // 148k, Москва
  "Nakhodka": { ru: "Находка" }, // 147k
  "Elektrostal’": { ru: "Электросталь" }, // 144k, Москва
  "Pyatigorsk": { ru: "Пятигорск" }, // 143k, Ставропольский край
  "Maykop": { ru: "Майкоп" }, // 142k, Адыгея
  "Zheleznodorozhnyy": { ru: "Железнодорожный" }, // 142k, Москва
  "Al’met’yevsk": { ru: "Альметьевск" }, // 140k, Татарстан
  "Korolev": { ru: "Королёв" }, // 140k, Москва
  "Kolpino": { ru: "Колпино" }, // 139k, Санкт-Петербург
  "Odintsovo": { ru: "Одинцово" }, // 137k, Москва
  "Nevinnomyssk": { ru: "Невинномысск" }, // 134k, Ставропольский край
  "Pervouralsk": { ru: "Первоуральск" }, // 134k, Свердловская область
  "Kislovodsk": { ru: "Кисловодск" }, // 133k, Ставропольский край
  "Dimitrovgrad": { ru: "Димитровград" }, // 132k
  "Novomoskovsk": { ru: "Новомосковск" }, // 131k, Тула
  "Kamyshin": { ru: "Камышин" }, // 129k, Волгоград
  "Novocheboksarsk": { ru: "Новочебоксарск" }, // 128k, Чувашия
  "Serpukhov": { ru: "Серпухов" }, // 128k, Москва
  "Murom": { ru: "Муром" }, // 127k, Владимир
  "Khasavyurt": { ru: "Хасавюрт" }, // 127k, Дагестан
  "Neftekamsk": { ru: "Нефтекамск" }, // 127k, Башкортостан
  "Cherkessk": { ru: "Черкесск" }, // 122k, Карачаево-Черкесия
  "Orekhovo-Zuyevo": { ru: "Орехово-Зуево" }, // 120k, Москва
  "Achinsk": { ru: "Ачинск" }, // 118k, Красноярский край
  "Kyzyl": { ru: "Кызыл" }, // 117k, Тыва
  "Noginsk": { ru: "Ногинск" }, // 116k, Москва
  "Yelets": { ru: "Елец" }, // 116k, Липецк
  "Tobolsk": { ru: "Тобольск" }, // 114k, Тюмень
  "Shchyolkovo": { ru: "Щёлково" }, // 113k, Москва
  "Nefteyugansk": { ru: "Нефтеюганск" }, // 113k, Ханты-Мансия
  "Novokuybyshevsk": { ru: "Новокуйбышевск" }, // 112k, Самара
  "Noyabrsk": { ru: "Ноябрьск" }, // 110k, Ямало-Ненецкий
  "Bataysk": { ru: "Батайск" }, // 110k, Ростов
  "Seversk": { ru: "Северск" }, // 110k, Томск
  "Arzamas": { ru: "Арзамас" }, // 109k, Нижний Новгород
  "Sergiyev Posad": { ru: "Сергиев Посад" }, // 109k, Москва
  "Leninsk-Kuznetsky": { ru: "Ленинск-Кузнецкий" }, // 109k, Кузбасс
  "Oktyabrsky": { ru: "Октябрьский" }, // 108k, Башкортостан
  "Obninsk": { ru: "Обнинск" }, // 107k, Калуга
  "Elista": { ru: "Элиста" }, // 107k, Калмыкия
  "Novotroitsk": { ru: "Новотроицк" }, // 106k, Оренбург
  "Derbent": { ru: "Дербент" }, // 106k, Дагестан
  "Kiselëvsk": { ru: "Киселёвск" }, // 104k, Кузбасс
  "Velikiye Luki": { ru: "Великие Луки" }, // 103k, Псков
  "Pushkino": { ru: "Пушкино" }, // 103k, Москва
  "Artëm": { ru: "Артём" }, // 102k
  "Ukhta": { ru: "Ухта" }, // 102k, Коми
  "Kansk": { ru: "Канск" }, // 102k, Красноярский край
  "Khanty-Mansiysk": { ru: "Ханты-Мансийск" }, // 101k, Ханты-Мансия
  "Mezhdurechensk": { ru: "Междуреченск" }, // 101k, Кузбасс
  "Solikamsk": { ru: "Соликамск" }, // 101k, Пермский край
  "Glazov": { ru: "Глазов" }, // 101k, Удмуртия
  "Ust’-Ilimsk": { ru: "Усть-Илимск" }, // 100k, Иркутск

  // ── Stadtbezirke von Moskau und Sankt Petersburg (eigene Sitemap-Seite, eigene Nachfrage) ──────
  "Kalininskiy": { ru: "Калининский" }, // 505k, Санкт-Петербург
  "Krasnogvargeisky": { ru: "Красногвардейский" }, // 337k, Санкт-Петербург
  "Mar’ino": { ru: "Марьино" }, // 243k
  "Vykhino-Zhulebino": { ru: "Выхино-Жулебино" }, // 216k
  "Centralniy": { ru: "Центральный" }, // 215k, Санкт-Петербург
  "Vasyl'evsky Ostrov": { ru: "Васильевский остров" }, // 203k, Санкт-Петербург
  "Severnyy": { ru: "Северный" }, // 200k
  "Yasenevo": { ru: "Ясенево" }, // 180k
  "Lyublino": { ru: "Люблино" }, // 172k
  "Bibirevo": { ru: "Бибирево" }, // 159k
  "Khoroshëvo-Mnevniki": { ru: "Хорошёво-Мнёвники" }, // 159k
  "Gol’yanovo": { ru: "Гольяново" }, // 158k
  "Admiralteisky": { ru: "Адмиралтейский" }, // 158k, Санкт-Петербург
  "Strogino": { ru: "Строгино" }, // 152k
  "Zhulebino": { ru: "Жулебино" }, // 150k
  "Kuntsevo": { ru: "Кунцево" }, // 147k
  "Biryulëvo": { ru: "Бирюлёво" }, // 144k
  "Orekhovo-Borisovo": { ru: "Орехово-Борисово" }, // 144k
  "Kuz’minki": { ru: "Кузьминки" }, // 143k
  "Novyye Kuz’minki": { ru: "Новые Кузьминки" }, // 143k
  "Chertanovo Yuzhnoye": { ru: "Чертаново Южное" }, // 142k
  "Petrogradka": { ru: "Петроградка" }, // 130k, Санкт-Петербург
  "Ramenki": { ru: "Раменки" }, // 130k
  "Zyablikovo": { ru: "Зябликово" }, // 129k
  "Ivanovskoye": { ru: "Ивановское" }, // 128k
  "Orekhovo-Borisovo Severnoye": { ru: "Орехово-Борисово Северное" }, // 128k
  "Tyoply Stan": { ru: "Тёплый Стан" }, // 125k
  "Tsaritsyno": { ru: "Царицыно" }, // 123k
  "Presnenskiy": { ru: "Пресненский" }, // 122k
  "Veshnyaki": { ru: "Вешняки" }, // 122k
  "Zyuzino": { ru: "Зюзино" }, // 121k
  "Solntsevo": { ru: "Солнцево" }, // 120k
  "Taganskiy": { ru: "Таганский" }, // 116k
  "Novo-Peredelkino": { ru: "Ново-Переделкино" }, // 116k
  "Ochakovo-Matveyevskoye": { ru: "Очаково-Матвеевское" }, // 114k
  "Cherëmushki": { ru: "Черёмушки" }, // 107k
  "Izmaylovo": { ru: "Измайлово" }, // 104k
  "Akademicheskoe": { ru: "Академическое" }, // 103k, Ленинградская область
  "Bogorodskoye": { ru: "Богородское" }, // 103k
  "Brateyevo": { ru: "Братеево" }, // 102k
  "Shchukino": { ru: "Щукино" }, // 102k
  "Novyye Cherëmushki": { ru: "Новые Черёмушки" }, // 101k
  "Ryazanskiy": { ru: "Рязанский" }, // 101k
  "Tekstil’shchiki": { ru: "Текстильщики" }, // 100k
};
