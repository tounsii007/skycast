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
// 378 Einträge: alle lateinisch gedruckten Orte **ab 50.000 Einwohnern**. Das ist nicht gerundet,
// sondern die gemessene Grenze: oberhalb davon indexieren die Nebenansichten, unterhalb ist jede
// einzelne `noindex, follow` (live geprüft am 09.10.2026 an Чусовой 50.205 gegen Дивногорск
// 30.018). Aufgeteilt in drei Blöcke:
//
//     Städte ab 100.000        126
//     Städte 50.000–100.000    159
//     Stadtbezirke Moskaus und Sankt Petersburgs   93
//
// Die Bezirke sind drin, obwohl `ru-city-facts` sie bewusst auslässt: sie haben eine eigene
// Sitemap-Seite, sie liegen über 50.000 und sind damit indexierbar, und «погода в Марьино» ist
// eine echte Anfrage. Was sie NICHT bekommen, ist eigene Prosa — ein Bezirk hat Moskaus Wetter,
// und 93-mal derselbe Absatz wäre genau das Türseiten-Muster, gegen das die Schwesterschichten
// geschrieben sind.
//
// Die Trennung Stadt/Bezirk ist nach ENTFERNUNG gezogen (unter 25 km von Rotem Platz bzw.
// Schlossplatz), nicht nach dem Regionsfeld des Gazetteers: das liest „Mar’ino" für einen
// Moskauer Bezirk und „Arkhangel’sk" für eine Stadt 1.000 km weiter nördlich. Achtzehn Städte
// des Moskauer und Leningrader Umlands (Химки, Подольск, Мытищи, Люберцы, Балашиха, Коломна,
// Электросталь, Королёв, Одинцово, Серпухов, Орехово-Зуево, Ногинск, Щёлково, Сергиев Посад,
// Пушкино, Железнодорожный, Зеленоград, Колпино, Обнинск) sind davon ausgenommen und stehen als
// Städte: sie sind eigene Siedlungen mit eigenem Wetter, keine Bezirke.
//
// **OFFEN, und absichtlich nicht hier:** die rund 360 Orte unter 50.000. Ihre Nebenansichten sind
// ausnahmslos noindex, ihre HAUPTSEITE indexiert aber ab 20.000 (`PRIMARY_CITY_MIN_POP`) — der
// lateinische Name steht dort also weiter im Titel und im H1. Das ist der nächste Schritt und
// keine Nacharbeit; er ist nur billiger zu haben, wenn die Prosa der größeren Bänder steht.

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

  // ── Staedte 50.000 bis 100.000 — das Band, dessen Nebenansichten noch indexieren ───────────────
  "Zelenodolsk": { ru: "Зеленодольск" }, // 100k, Татарстан
  "Novoshakhtinsk": { ru: "Новошахтинск" }, // 99k, Ростов
  "Sarapul": { ru: "Сарапул" }, // 99k, Удмуртия
  "Votkinsk": { ru: "Воткинск" }, // 99k, Удмуртия
  "Serov": { ru: "Серов" }, // 98k, Свердловская область
  "Balashov": { ru: "Балашов" }, // 98k, Саратов
  "Zheleznogorsk": { ru: "Железногорск" }, // 98k, Курск
  "Zhukovsky": { ru: "Жуковский" }, // 97k, Москва
  "Ramenskoye": { ru: "Раменское" }, // 96k, Москва
  "Novyy Urengoy": { ru: "Новый Уренгой" }, // 94k, Ямало-Ненецкий
  "Novoural’sk": { ru: "Новоуральск" }, // 94k, Свердловская область
  "Michurinsk": { ru: "Мичуринск" }, // 93k, Тамбов
  "Kineshma": { ru: "Кинешма" }, // 93k, Иваново
  "Bugulma": { ru: "Бугульма" }, // 92k, Татарстан
  "Kuznetsk": { ru: "Кузнецк" }, // 90k, Пенза
  "Kirovo-Chepetsk": { ru: "Кирово-Чепецк" }, // 90k, Киров
  "Berdsk": { ru: "Бердск" }, // 90k, Новосибирск
  "Gatchina": { ru: "Гатчина" }, // 90k, Ленинградская область
  "Sarov": { ru: "Саров" }, // 88k, Нижний Новгород
  "Yeysk": { ru: "Ейск" }, // 88k, Краснодарский край
  "Buzuluk": { ru: "Бузулук" }, // 88k, Оренбург
  "Gubkin": { ru: "Губкин" }, // 87k, Белгород
  "Chaykovskiy": { ru: "Чайковский" }, // 87k, Пермский край
  "Usol’ye-Sibirskoye": { ru: "Усолье-Сибирское" }, // 86k, Иркутск
  "Krasnaya Glinka": { ru: "Красная Глинка" }, // 86k, Оренбург
  "Yegor’yevsk": { ru: "Егорьевск" }, // 85k, Москва
  "Anzhero-Sudzhensk": { ru: "Анжеро-Судженск" }, // 83k, Кузбасс
  "Troitsk": { ru: "Троицк" }, // 82k
  "Azov": { ru: "Азов" }, // 82k, Ростов
  "Kaspiysk": { ru: "Каспийск" }, // 82k, Дагестан
  "Ozersk": { ru: "Озёрск" }, // 81k
  "Yessentuki": { ru: "Ессентуки" }, // 81k, Ставропольский край
  "Klin": { ru: "Клин" }, // 81k, Москва
  "Vorkuta": { ru: "Воркута" }, // 80k, Коми
  "Kropotkin": { ru: "Кропоткин" }, // 80k, Краснодарский край
  "Shadrinsk": { ru: "Шадринск" }, // 79k, Курган
  "Vyborg": { ru: "Выборг" }, // 79k, Ленинградская область
  "Voskresensk": { ru: "Воскресенск" }, // 77k, Москва
  "Mineralnye Vody": { ru: "Минеральные Воды" }, // 76k, Ставропольский край
  "Kamensk-Shakhtinsky": { ru: "Каменск-Шахтинский" }, // 76k, Ростов
  "Belovo": { ru: "Белово" }, // 76k, Кузбасс
  "Chekhov": { ru: "Чехов" }, // 76k, Москва
  "Asbest": { ru: "Асбест" }, // 75k, Свердловская область
  "Birobidzhan": { ru: "Биробиджан" }, // 74k, Еврейская автономная область
  "Minusinsk": { ru: "Минусинск" }, // 73k, Красноярский край
  "Georgiyevsk": { ru: "Георгиевск" }, // 73k, Ставропольский край
  "Yelabuga": { ru: "Елабуга" }, // 73k, Татарстан
  "Naro-Fominsk": { ru: "Наро-Фоминск" }, // 73k, Москва
  "Sunzha": { ru: "Сунжа" }, // 72k, Ингушетия
  "Chernogorsk": { ru: "Черногорск" }, // 72k, Хакасия
  "Zelenogorsk": { ru: "Зеленогорск" }, // 71k, Красноярский край
  "Kopeysk": { ru: "Копейск" }, // 71k
  "Kurortnyy": { ru: "Курортный" }, // 71k, Ленинградская область
  "Vol’sk": { ru: "Вольск" }, // 71k, Саратов
  "Beloretsk": { ru: "Белорецк" }, // 70k, Башкортостан
  "Ishimbay": { ru: "Ишимбай" }, // 70k, Башкортостан
  "Adler": { ru: "Адлер" }, // 70k, Краснодарский край
  "Chapayevsk": { ru: "Чапаевск" }, // 70k, Самара
  "Tuymazy": { ru: "Туймазы" }, // 69k, Башкортостан
  "Lys’va": { ru: "Лысьва" }, // 69k, Пермский край
  "Borisoglebsk": { ru: "Борисоглебск" }, // 69k, Воронеж
  "Sosnovyy Bor": { ru: "Сосновый Бор" }, // 69k, Ленинградская область
  "Budyonnovsk": { ru: "Будённовск" }, // 68k, Ставропольский край
  "Belogorsk": { ru: "Белогорск" }, // 68k, Амурская область
  "Ishim": { ru: "Ишим" }, // 68k, Тюмень
  "Kstovo": { ru: "Кстово" }, // 67k, Нижний Новгород
  "Aleksin": { ru: "Алексин" }, // 67k, Тула
  "Kungur": { ru: "Кунгур" }, // 66k, Пермский край
  "Klintsy": { ru: "Клинцы" }, // 66k, Брянск
  "Neryungri": { ru: "Нерюнгри" }, // 66k, Саха
  "Leninogorsk": { ru: "Лениногорск" }, // 66k, Татарстан
  "Gukovo": { ru: "Гуково" }, // 66k, Ростов
  "Lesosibirsk": { ru: "Лесосибирск" }, // 66k, Красноярский край
  "Polevskoy": { ru: "Полевской" }, // 66k, Свердловская область
  "Meleuz": { ru: "Мелеуз" }, // 65k, Башкортостан
  "Kumertau": { ru: "Кумертау" }, // 65k, Башкортостан
  "Slavyansk-na-Kubani": { ru: "Славянск-на-Кубани" }, // 65k, Краснодарский край
  "Tikhoretsk": { ru: "Тихорецк" }, // 64k, Краснодарский край
  "Rossosh’": { ru: "Россошь" }, // 64k, Воронеж
  "Tuapse": { ru: "Туапсе" }, // 64k, Краснодарский край
  "Aleksandrov": { ru: "Александров" }, // 64k, Владимир
  "Zarechnyy": { ru: "Заречный" }, // 64k, Пенза
  "Pavlovo": { ru: "Павлово" }, // 63k, Нижний Новгород
  "Gorno-Altaysk": { ru: "Горно-Алтайск" }, // 63k, Республика Алтай
  "Novaya Balakhna": { ru: "Новая Балахна" }, // 63k, Нижний Новгород
  "Gus’-Khrustal’nyy": { ru: "Гусь-Хрустальный" }, // 63k, Владимир
  "Buynaksk": { ru: "Буйнакск" }, // 63k, Дагестан
  "Krasnoturinsk": { ru: "Краснотурьинск" }, // 63k, Свердловская область
  "Belebey": { ru: "Белебей" }, // 63k, Башкортостан
  "Rzhev": { ru: "Ржев" }, // 62k, Тверь
  "Chistopol’": { ru: "Чистополь" }, // 62k, Татарстан
  "Tikhvin": { ru: "Тихвин" }, // 62k, Ленинградская область
  "Petrodvorets": { ru: "Петродворец" }, // 62k, Санкт-Петербург
  "Labinsk": { ru: "Лабинск" }, // 62k, Краснодарский край
  "Iskitim": { ru: "Искитим" }, // 62k, Новосибирск
  "Revda": { ru: "Ревда" }, // 62k, Свердловская область
  "Lobnya": { ru: "Лобня" }, // 62k, Москва
  "Vyksa": { ru: "Выкса" }, // 62k, Нижний Новгород
  "Dmitrov": { ru: "Дмитров" }, // 62k, Москва
  "Sibay": { ru: "Сибай" }, // 62k, Башкортостан
  "Apatity": { ru: "Апатиты" }, // 61k
  "Novoaltaysk": { ru: "Новоалтайск" }, // 61k, Алтайский край
  "Svobodnyy": { ru: "Свободный" }, // 61k, Амурская область
  "Sal’sk": { ru: "Сальск" }, // 61k, Ростов
  "Stupino": { ru: "Ступино" }, // 61k, Москва
  "Prokhladnyy": { ru: "Прохладный" }, // 61k, Кабардино-Балкария
  "Shuya": { ru: "Шуя" }, // 61k, Иваново
  "Shchëkino": { ru: "Щёкино" }, // 61k, Тула
  "Bor": { ru: "Бор" }, // 61k, Нижний Новгород
  "Dubna": { ru: "Дубна" }, // 61k, Москва
  "Pavlovskiy Posad": { ru: "Павловский Посад" }, // 60k, Москва
  "Mikhaylovsk": { ru: "Михайловск" }, // 59k, Ставропольский край
  "Kotlas": { ru: "Котлас" }, // 59k
  "Verkhnyaya Pyshma": { ru: "Верхняя Пышма" }, // 59k, Свердловская область
  "Talnakh": { ru: "Талнах" }, // 59k, Красноярский край
  "Mikhaylovka": { ru: "Михайловка" }, // 59k, Волгоград
  "Solnechnogorsk": { ru: "Солнечногорск" }, // 59k, Москва
  "Arsen’yev": { ru: "Арсеньев" }, // 59k
  "Uzlovaya": { ru: "Узловая" }, // 58k, Тула
  "Volzhsk": { ru: "Волжск" }, // 58k, Марий Эл
  "Kogalym": { ru: "Когалым" }, // 58k, Ханты-Мансия
  "Krymsk": { ru: "Крымск" }, // 58k, Краснодарский край
  "Cheremkhovo": { ru: "Черемхово" }, // 57k, Иркутск
  "Zhigulëvsk": { ru: "Жигулёвск" }, // 57k, Самара
  "Roslavl’": { ru: "Рославль" }, // 57k, Смоленск
  "Borovichi": { ru: "Боровичи" }, // 57k, Новгород
  "Kirishi": { ru: "Кириши" }, // 56k, Ленинградская область
  "Ezhva": { ru: "Эжва" }, // 56k, Коми
  "Liski": { ru: "Лиски" }, // 56k, Воронеж
  "Vyaz’ma": { ru: "Вязьма" }, // 56k, Смоленск
  "Nazarovo": { ru: "Назарово" }, // 55k, Красноярский край
  "Klimovsk": { ru: "Климовск" }, // 55k, Москва
  "Lesnoy": { ru: "Лесной" }, // 55k, Свердловская область
  "Berëzovskiy": { ru: "Берёзовский" }, // 55k, Кузбасс
  "Belorechensk": { ru: "Белореченск" }, // 55k, Краснодарский край
  "Krasnokamensk": { ru: "Краснокаменск" }, // 54k, Забайкальский край
  "Timashyovsk": { ru: "Тимашёвск" }, // 54k, Краснодарский край
  "Severomorsk": { ru: "Североморск" }, // 54k
  "Domodedovo": { ru: "Домодедово" }, // 54k, Москва
  "Vyshniy Volochëk": { ru: "Вышний Волочёк" }, // 54k, Тверь
  "Anapa": { ru: "Анапа" }, // 54k, Краснодарский край
  "Buguruslan": { ru: "Бугуруслан" }, // 54k, Оренбург
  "Fryazevo": { ru: "Фрязево" }, // 53k, Москва
  "Yartsevo": { ru: "Ярцево" }, // 53k, Смоленск
  "Krasnokamsk": { ru: "Краснокамск" }, // 53k, Пермский край
  "Fryazino": { ru: "Фрязино" }, // 52k, Москва
  "Zarinsk": { ru: "Заринск" }, // 52k, Алтайский край
  "Nyagan": { ru: "Нягань" }, // 52k, Ханты-Мансия
  "Kimry": { ru: "Кимры" }, // 52k, Тверь
  "Tulun": { ru: "Тулун" }, // 51k, Иркутск
  "Ivanteyevka": { ru: "Ивантеевка" }, // 51k, Москва
  "Gelendzhik": { ru: "Геленджик" }, // 51k, Краснодарский край
  "Lytkarino": { ru: "Лыткарино" }, // 51k, Москва
  "Kingisepp": { ru: "Кингисепп" }, // 51k, Ленинградская область
  "Kizlyar": { ru: "Кизляр" }, // 51k, Дагестан
  "Chusovoy": { ru: "Чусовой" }, // 50k, Пермский край
  "Otradnyy": { ru: "Отрадный" }, // 50k, Самара
  "Snezhinsk": { ru: "Снежинск" }, // 50k
  "Akademgorodok": { ru: "Академгородок" }, // 50k, Новосибирск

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
  "Novogireyevo": { ru: "Новогиреево" }, // 95k
  "Ozerki": { ru: "Озерки" }, // 95k, Санкт-Петербург
  "Vostochnoe Degunino": { ru: "Восточное Дегунино" }, // 95k
  "Krasnogorsk": { ru: "Красногорск" }, // 93k, Москва
  "Pushkin": { ru: "Пушкин" }, // 93k, Санкт-Петербург
  "Lefortovo": { ru: "Лефортово" }, // 91k
  "Yaroslavskiy": { ru: "Ярославский" }, // 91k
  "Biryulëvo Zapadnoye": { ru: "Бирюлёво Западное" }, // 89k, Москва
  "Babushkin": { ru: "Бабушкин" }, // 86k
  "Lianozovo": { ru: "Лианозово" }, // 86k
  "Obruchevo": { ru: "Обручево" }, // 86k
  "Svetlanovskiy": { ru: "Светлановский" }, // 86k, Ленинградская область
  "Komendantsky aerodrom": { ru: "Комендантский аэродром" }, // 84k, Санкт-Петербург
  "Fili": { ru: "Фили" }, // 80k
  "Reutov": { ru: "Реутов" }, // 78k, Москва
  "Alekseyevka": { ru: "Алексеевка" }, // 78k, Москва
  "Nagornyy": { ru: "Нагорный" }, // 76k
  "Peterhof": { ru: "Петергоф" }, // 73k, Санкт-Петербург
  "Dachnoye": { ru: "Дачное" }, // 73k, Санкт-Петербург
  "Finlyandskiy": { ru: "Финляндский" }, // 72k, Ленинградская область
  "Grazhdanka": { ru: "Гражданка" }, // 71k, Санкт-Петербург
  "Dolgoprudnyy": { ru: "Долгопрудный" }, // 68k, Москва
  "Dorogomilovo": { ru: "Дорогомилово" }, // 68k
  "Parnas": { ru: "Парнас" }, // 67k, Ленинградская область
  "Sosnovka": { ru: "Сосновка" }, // 66k, Санкт-Петербург
  "Kotlovka": { ru: "Котловка" }, // 64k
  "Ostankinskiy": { ru: "Останкинский" }, // 60k
  "Sviblovo": { ru: "Свиблово" }, // 60k
  "Sokol": { ru: "Сокол" }, // 57k
  "Sokol’niki": { ru: "Сокольники" }, // 57k
  "Chernaya Rechka": { ru: "Чёрная речка" }, // 56k, Ленинградская область
  "Rybatskoye": { ru: "Рыбацкое" }, // 55k, Ленинградская область
  "Uritsk": { ru: "Урицк" }, // 55k, Санкт-Петербург
  "Pokrovskoye-Streshnëvo": { ru: "Покровское-Стрешнёво" }, // 55k
  "Zamoskvorech’ye": { ru: "Замоскворечье" }, // 55k
  "Kupchino": { ru: "Купчино" }, // 54k, Санкт-Петербург
  "Altuf’yevskiy": { ru: "Алтуфьевский" }, // 54k
  "Levoberezhnyy": { ru: "Левобережный" }, // 52k
  "Vidnoye": { ru: "Видное" }, // 52k, Москва
  "Kozeyevo": { ru: "Козеево" }, // 50k
  "Kozhukhovo": { ru: "Кожухово" }, // 50k
  "Likhobory": { ru: "Лихоборы" }, // 50k
  "Metrogorodok": { ru: "Метрогородок" }, // 50k
  "Nikol’skoye": { ru: "Никольское" }, // 50k
  "Novokuz’minki": { ru: "Новокузьминки" }, // 50k
  "Novovladykino": { ru: "Нововладыкино" }, // 50k
  "Semënovskoye": { ru: "Семёновское" }, // 50k, Москва
  "Untolovo": { ru: "Юнтолово" }, // 50k, Ленинградская область
  "Vagonoremont": { ru: "Вагоноремонт" }, // 50k
};
