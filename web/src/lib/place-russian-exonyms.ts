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
// **767 Einträge — JEDER lateinisch gedruckte russische Slug der Sitemap.** Der Defekt ist damit
// geschlossen, nicht verkleinert: von den 813 Slugs tragen 46 ihren kyrillischen Namen schon aus
// den kuratierten Tabellen, und die 767 übrigen stehen unten. Aufgeteilt in vier Blöcke, nach dem,
// was die jeweilige Größe an Indexierung trägt:
//
//     Städte ab 100.000                                126
//     Städte 50.000–100.000                            159
//     Orte unter 50.000                                359
//     Stadtbezirke Moskaus und Sankt Petersburgs       123
//
// Warum auch die Orte UNTER 50.000: ihre Nebenansichten sind ausnahmslos `noindex, follow`, ihre
// HAUPTSEITE aber indexiert ab 20.000 (`PRIMARY_CITY_MIN_POP`), und das ist die Seite mit der
// größten Nachfrage. Ein lateinischer Name stand dort im `<title>`, im H1 und im
// Breadcrumb-JSON-LD — also an genau den drei Stellen, die ein Suchender abgleicht. Live geprüft:
// alle 813 `/ru/weather/russia/…` antworten ohne robots-Meta, sind also indexierbar.
//
// Die Bezirke sind drin, obwohl `ru-city-facts` sie bewusst auslässt: sie haben eine eigene
// Sitemap-Seite, und «погода в Марьино» ist eine echte Anfrage. Was sie NICHT bekommen, ist eigene
// Prosa — ein Bezirk hat Moskaus Wetter, und 123-mal derselbe Absatz wäre genau das
// Türseiten-Muster, gegen das die Schwesterschichten geschrieben sind.
//
// Die Trennung Stadt/Bezirk ist nach ENTFERNUNG gezogen (unter 25 km von Rotem Platz bzw.
// Schlossplatz), nicht nach dem Regionsfeld des Gazetteers: das liest „Mar’ino" für einen
// Moskauer Bezirk und „Arkhangel’sk" für eine Stadt 1.000 km weiter nördlich. Achtzehn Städte
// des Moskauer und Leningrader Umlands (Химки, Подольск, Мытищи, Люберцы, Балашиха, Коломна,
// Электросталь, Королёв, Одинцово, Серпухов, Орехово-Зуево, Ногинск, Щёлково, Сергиев Посад,
// Пушкино, Железнодорожный, Зеленоград, Колпино, Обнинск) sind davon ausgenommen und stehen als
// Städte: sie sind eigene Siedlungen mit eigenem Wetter, keine Bezirke.
//
// **NICHT MEHR OFFEN.** Diese Tabelle deckt die lateinisch gedruckte Menge vollständig ab. Was
// bleibt, ist PROSA für die Bänder unter 100.000 (ru-city-facts) — eine andere Datei und eine
// andere Art von Arbeit.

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

  // ── Orte unter 50.000 — nur die Hauptseite indexiert, aber sie ist die wichtigste ──────────────
  "Sayanogorsk": { ru: "Саяногорск" }, // 50k, Хакасия
  "Kanash": { ru: "Канаш" }, // 50k, Чувашия
  "Monchegorsk": { ru: "Мончегорск" }, // 50k
  "Satka": { ru: "Сатка" }, // 49k
  "Ruzayevka": { ru: "Рузаевка" }, // 49k, Мордовия
  "Salekhard": { ru: "Салехард" }, // 49k, Ямало-Ненецкий
  "Verkhnyaya Salda": { ru: "Верхняя Салда" }, // 49k, Свердловская область
  "Osinniki": { ru: "Осинники" }, // 49k, Кузбасс
  "Megion": { ru: "Мегион" }, // 49k, Ханты-Мансия
  "Torzhok": { ru: "Торжок" }, // 49k, Тверь
  "Kuybyshev": { ru: "Куйбышев" }, // 48k, Новосибирск
  "Ust’-Kut": { ru: "Усть-Кут" }, // 48k, Иркутск
  "Kurganinsk": { ru: "Курганинск" }, // 48k, Краснодарский край
  "Raduzhny": { ru: "Радужный" }, // 48k, Ханты-Мансия
  "Mtsensk": { ru: "Мценск" }, // 48k, Орёл
  "Belaya Kalitva": { ru: "Белая Калитва" }, // 48k, Ростов
  "Shelekhov": { ru: "Шелехов" }, // 47k, Иркутск
  "Gryazi": { ru: "Грязи" }, // 47k, Липецк
  "Mozhga": { ru: "Можга" }, // 47k, Удмуртия
  "Beryozovsky": { ru: "Берёзовский" }, // 47k, Свердловская область
  "Amursk": { ru: "Амурск" }, // 47k
  "Livny": { ru: "Ливны" }, // 47k, Орёл
  "Kurchatov": { ru: "Курчатов" }, // 47k, Курск
  "Chebarkul’": { ru: "Чебаркуль" }, // 47k
  "Nadym": { ru: "Надым" }, // 46k, Ямало-Ненецкий
  "Staryy Malgobek": { ru: "Старый Малгобек" }, // 46k, Ингушетия
  "Pechora": { ru: "Печора" }, // 46k, Коми
  "Safonovo": { ru: "Сафоново" }, // 46k, Смоленск
  "Rasskazovo": { ru: "Рассказово" }, // 46k, Тамбов
  "Kol’chugino": { ru: "Кольчугино" }, // 46k, Владимир
  "Volkhov": { ru: "Волхов" }, // 46k, Ленинградская область
  "Yefremov": { ru: "Ефремов" }, // 45k, Тула
  "Kanevskaya": { ru: "Каневская" }, // 45k, Краснодарский край
  "Spassk-Dal’niy": { ru: "Спасск-Дальний" }, // 45k
  "Shebekino": { ru: "Шебекино" }, // 45k, Белгород
  "Chernyakhovsk": { ru: "Черняховск" }, // 45k, Калининград
  "Strezhevoy": { ru: "Стрежевой" }, // 45k, Томск
  "Kamen’-na-Obi": { ru: "Камень-на-Оби" }, // 45k, Алтайский край
  "Akhtubinsk": { ru: "Ахтубинск" }, // 45k, Астрахань
  "Krasnoye Selo": { ru: "Красное Село" }, // 44k, Санкт-Петербург
  "Krasnyy Sulin": { ru: "Красный Сулин" }, // 44k, Ростов
  "Ust’-Labinsk": { ru: "Усть-Лабинск" }, // 44k, Краснодарский край
  "Myski": { ru: "Мыски" }, // 44k, Кузбасс
  "Usinsk": { ru: "Усинск" }, // 44k, Коми
  "Rtishchevo": { ru: "Ртищево" }, // 44k, Саратов
  "Alapayevsk": { ru: "Алапаевск" }, // 44k, Свердловская область
  "Kachkanar": { ru: "Качканар" }, // 44k, Свердловская область
  "Sayansk": { ru: "Саянск" }, // 44k, Иркутск
  "Tutayev": { ru: "Тутаев" }, // 44k, Ярославль
  "Pashkovskiy": { ru: "Пашковский" }, // 44k, Краснодарский край
  "Malgobek": { ru: "Малгобек" }, // 43k, Ингушетия
  "Morshansk": { ru: "Моршанск" }, // 43k, Тамбов
  "Sovetsk": { ru: "Советск" }, // 43k, Калининград
  "Mariinsk": { ru: "Мариинск" }, // 43k, Кузбасс
  "Krasnoufimsk": { ru: "Красноуфимск" }, // 43k, Свердловская область
  "Kronstadt": { ru: "Кронштадт" }, // 43k, Санкт-Петербург
  "Novodvinsk": { ru: "Новодвинск" }, // 43k
  "Zavolzh’ye": { ru: "Заволжье" }, // 43k, Нижний Новгород
  "Sharypovo": { ru: "Шарыпово" }, // 43k, Красноярский край
  "Koryazhma": { ru: "Коряжма" }, // 43k
  "Novozybkov": { ru: "Новозыбков" }, // 43k, Брянск
  "Lomonosov": { ru: "Ломоносов" }, // 43k, Санкт-Петербург
  "Partizansk": { ru: "Партизанск" }, // 42k
  "Konakovo": { ru: "Конаково" }, // 42k, Тверь
  "Alatyr’": { ru: "Алатырь" }, // 42k, Чувашия
  "Izberbash": { ru: "Избербаш" }, // 42k, Дагестан
  "Zainsk": { ru: "Заинск" }, // 42k, Татарстан
  "Lesozavodsk": { ru: "Лесозаводск" }, // 42k
  "Korenovsk": { ru: "Кореновск" }, // 42k, Краснодарский край
  "Irbit": { ru: "Ирбит" }, // 42k, Свердловская область
  "Uryupinsk": { ru: "Урюпинск" }, // 42k, Волгоград
  "Kyshtym": { ru: "Кыштым" }, // 42k
  "Gay": { ru: "Гай" }, // 42k, Оренбург
  "Pyt-Yakh": { ru: "Пыть-Ях" }, // 42k, Ханты-Мансия
  "Urus-Martan": { ru: "Урус-Мартан" }, // 41k, Чечня
  "Lyudinovo": { ru: "Людиново" }, // 41k, Калуга
  "Pugachëv": { ru: "Пугачёв" }, // 41k, Саратов
  "Zelenokumsk": { ru: "Зеленокумск" }, // 41k, Ставропольский край
  "Birsk": { ru: "Бирск" }, // 41k, Башкортостан
  "Frolovo": { ru: "Фролово" }, // 41k, Волгоград
  "Mozdok": { ru: "Моздок" }, // 41k, Северная Осетия — Алания
  "Yelizovo": { ru: "Елизово" }, // 41k
  "Apsheronsk": { ru: "Апшеронск" }, // 40k, Краснодарский край
  "Bol'šoj Kamen'": { ru: "Большой Камень" }, // 40k
  "Mirny": { ru: "Мирный" }, // 40k, Саха
  "Pereslavl’-Zalesskiy": { ru: "Переславль-Залесский" }, // 40k, Ярославль
  "Tosno": { ru: "Тосно" }, // 40k, Ленинградская область
  "Luga": { ru: "Луга" }, // 40k, Ленинградская область
  "Kashira": { ru: "Кашира" }, // 40k, Москва
  "Korkino": { ru: "Коркино" }, // 40k
  "Langepas": { ru: "Лангепас" }, // 40k, Ханты-Мансия
  "Yagry": { ru: "Ягры" }, // 40k
  "Uray": { ru: "Урай" }, // 40k, Ханты-Мансия
  "Alexeyevka": { ru: "Алексеевка" }, // 40k, Белгород
  "Svetlograd": { ru: "Светлоград" }, // 40k, Ставропольский край
  "Vyatskiye Polyany": { ru: "Вятские Поляны" }, // 40k, Киров
  "Tavda": { ru: "Тавда" }, // 39k, Свердловская область
  "Vyazniki": { ru: "Вязники" }, // 39k, Владимир
  "Yuzhnoural’sk": { ru: "Южноуральск" }, // 39k
  "Muravlenko": { ru: "Муравленко" }, // 39k, Ямало-Ненецкий
  "Vichuga": { ru: "Вичуга" }, // 39k, Иваново
  "Izobil’nyy": { ru: "Изобильный" }, // 39k, Ставропольский край
  "Aksay": { ru: "Аксай" }, // 39k, Ростов
  "Nizhneudinsk": { ru: "Нижнеудинск" }, // 39k, Иркутск
  "Leningradskaya": { ru: "Ленинградская" }, // 39k, Краснодарский край
  "Millerovo": { ru: "Миллерово" }, // 39k, Ростов
  "Kandalaksha": { ru: "Кандалакша" }, // 38k
  "Dalnegorsk": { ru: "Дальнегорск" }, // 38k
  "Furmanov": { ru: "Фурманов" }, // 38k, Иваново
  "Lyantor": { ru: "Лянтор" }, // 38k, Ханты-Мансия
  "Uchaly": { ru: "Учалы" }, // 38k, Башкортостан
  "Tayshet": { ru: "Тайшет" }, // 38k, Иркутск
  "Uglich": { ru: "Углич" }, // 38k, Ярославль
  "Kulebaki": { ru: "Кулебаки" }, // 38k, Нижний Новгород
  "Baksan": { ru: "Баксан" }, // 38k, Кабардино-Балкария
  "Rezh": { ru: "Реж" }, // 37k, Свердловская область
  "Novovoronezh": { ru: "Нововоронеж" }, // 37k, Воронеж
  "Tynda": { ru: "Тында" }, // 37k, Амурская область
  "Protvino": { ru: "Протвино" }, // 37k, Москва
  "Sestroretsk": { ru: "Сестрорецк" }, // 37k, Санкт-Петербург
  "Bogorodsk": { ru: "Богородск" }, // 37k, Нижний Новгород
  "Serdobsk": { ru: "Сердобск" }, // 37k, Пенза
  "Temryuk": { ru: "Темрюк" }, // 37k, Краснодарский край
  "Novokubansk": { ru: "Новокубанск" }, // 36k, Краснодарский край
  "Sukhoy Log": { ru: "Сухой Лог" }, // 36k, Свердловская область
  "Slantsy": { ru: "Сланцы" }, // 36k, Ленинградская область
  "Teykovo": { ru: "Тейково" }, // 36k, Иваново
  "Blagodarnyy": { ru: "Благодарный" }, // 36k, Ставропольский край
  "Chernushka": { ru: "Чернушка" }, // 36k, Пермский край
  "Yalutorovsk": { ru: "Ялуторовск" }, // 36k, Тюмень
  "Valuyki": { ru: "Валуйки" }, // 36k, Белгород
  "Beslan": { ru: "Беслан" }, // 36k, Северная Осетия — Алания
  "Kasimov": { ru: "Касимов" }, // 35k, Рязань
  "Shumerlya": { ru: "Шумерля" }, // 35k, Чувашия
  "Korsakov": { ru: "Корсаков" }, // 35k, Сахалин
  "Goryachevodskiy": { ru: "Горячеводский" }, // 35k, Ставропольский край
  "Gul’kevichi": { ru: "Гулькевичи" }, // 35k, Краснодарский край
  "Aznakayevo": { ru: "Азнакаево" }, // 35k, Татарстан
  "Abinsk": { ru: "Абинск" }, // 35k, Краснодарский край
  "Dinskaya": { ru: "Динская" }, // 35k, Краснодарский край
  "Baltiysk": { ru: "Балтийск" }, // 35k, Калининград
  "Karabulak": { ru: "Карабулак" }, // 35k, Ингушетия
  "Trëkhgornyy": { ru: "Трёхгорный" }, // 35k
  "Nurlat": { ru: "Нурлат" }, // 34k, Татарстан
  "Ostrogozhsk": { ru: "Острогожск" }, // 34k, Воронеж
  "Kondopoga": { ru: "Кондопога" }, // 34k, Карелия
  "Kinel’": { ru: "Кинель" }, // 34k, Самара
  "Staraya Russa": { ru: "Старая Русса" }, // 34k, Новгород
  "Slavgorod": { ru: "Славгород" }, // 34k, Алтайский край
  "Kushva": { ru: "Кушва" }, // 34k, Свердловская область
  "Ust’-Dzheguta": { ru: "Усть-Джегута" }, // 34k, Карачаево-Черкесия
  "Artëmovskiy": { ru: "Артёмовский" }, // 34k, Свердловская область
  "Krasnoznamensk": { ru: "Краснознаменск" }, // 34k, Москва
  "Petrovsk": { ru: "Петровск" }, // 34k, Саратов
  "Severoural’sk": { ru: "Североуральск" }, // 34k, Свердловская область
  "Yablonovskiy": { ru: "Яблоновский" }, // 33k, Адыгея
  "Kizilyurt": { ru: "Кизилюрт" }, // 33k, Дагестан
  "Istra": { ru: "Истра" }, // 33k, Москва
  "Nartkala": { ru: "Нарткала" }, // 33k, Кабардино-Балкария
  "Segezha": { ru: "Сегежа" }, // 33k, Карелия
  "Zima": { ru: "Зима" }, // 33k, Иркутск
  "Dobryanka": { ru: "Добрянка" }, // 33k, Пермский край
  "Verkhniy Ufaley": { ru: "Верхний Уфалей" }, // 33k
  "Primorsko-Akhtarsk": { ru: "Приморско-Ахтарск" }, // 33k, Краснодарский край
  "Kotovsk": { ru: "Котовск" }, // 33k, Тамбов
  "Kamenka": { ru: "Каменка" }, // 33k, Пенза
  "Asha": { ru: "Аша" }, // 33k
  "Marks": { ru: "Маркс" }, // 33k, Саратов
  "Gudermes": { ru: "Гудермес" }, // 33k, Чечня
  "Kholmsk": { ru: "Холмск" }, // 33k, Сахалин
  "Maloyaroslavets": { ru: "Малоярославец" }, // 33k, Калуга
  "Velikiy Ustyug": { ru: "Великий Устюг" }, // 33k, Вологда
  "Desnogorsk": { ru: "Десногорск" }, // 32k, Смоленск
  "Lukhovitsy": { ru: "Луховицы" }, // 32k, Москва
  "Udomlya": { ru: "Удомля" }, // 32k, Тверь
  "Slobodskoy": { ru: "Слободской" }, // 32k, Киров
  "Drozhzhino": { ru: "Дрожжино" }, // 32k, Москва
  "Bogdanovich": { ru: "Богданович" }, // 32k, Свердловская область
  "Inta": { ru: "Инта" }, // 32k, Коми
  "Donskoy": { ru: "Донской" }, // 32k, Тула
  "Kimovsk": { ru: "Кимовск" }, // 32k, Тула
  "Znamensk": { ru: "Знаменск" }, // 32k, Астрахань
  "Privolzhskiy": { ru: "Приволжский" }, // 32k, Саратов
  "Gorodets": { ru: "Городец" }, // 32k, Нижний Новгород
  "Nakhabino": { ru: "Нахабино" }, // 32k, Москва
  "Sosnovoborsk": { ru: "Сосновоборск" }, // 32k, Красноярский край
  "Kudymkar": { ru: "Кудымкар" }, // 32k, Пермский край
  "Mozhaysk": { ru: "Можайск" }, // 32k, Москва
  "Barabinsk": { ru: "Барабинск" }, // 32k, Новосибирск
  "Pavlovskaya": { ru: "Павловская" }, // 31k, Краснодарский край
  "Likino-Dulevo": { ru: "Ликино-Дулёво" }, // 31k, Москва
  "Dyurtyuli": { ru: "Дюртюли" }, // 31k, Башкортостан
  "Rostov Veliky": { ru: "Ростов Великий" }, // 31k, Ярославль
  "Yugorsk": { ru: "Югорск" }, // 31k, Ханты-Мансия
  "Sorochinsk": { ru: "Сорочинск" }, // 31k, Оренбург
  "Mednogorsk": { ru: "Медногорск" }, // 31k, Оренбург
  "Topki": { ru: "Топки" }, // 31k, Кузбасс
  "Kirzhach": { ru: "Киржач" }, // 31k, Владимир
  "Starominskaya": { ru: "Староминская" }, // 30k, Краснодарский край
  "Borzya": { ru: "Борзя" }, // 30k, Забайкальский край
  "Bogoroditsk": { ru: "Богородицк" }, // 30k, Тула
  "Balabanovo": { ru: "Балабаново" }, // 30k, Калуга
  "Kostomuksha": { ru: "Костомукша" }, // 30k, Карелия
  "Karpinsk": { ru: "Карпинск" }, // 30k, Свердловская область
  "Shatura": { ru: "Шатура" }, // 30k, Москва
  "Divnogorsk": { ru: "Дивногорск" }, // 30k, Красноярский край
  "Lazarevskoye": { ru: "Лазаревское" }, // 30k, Краснодарский край
  "Petrovskaya": { ru: "Петровская" }, // 30k, Москва
  "Kushchyovskaya": { ru: "Кущёвская" }, // 30k, Краснодарский край
  "Sasovo": { ru: "Сасово" }, // 30k, Рязань
  "Yemanzhelinsk": { ru: "Еманжелинск" }, // 30k
  "Shar’ya": { ru: "Шарья" }, // 30k, Кострома
  "Sovetskaya Gavan’": { ru: "Советская Гавань" }, // 30k
  "Kirovsk": { ru: "Кировск" }, // 30k
  "Sosnogorsk": { ru: "Сосногорск" }, // 29k, Коми
  "Morozovsk": { ru: "Морозовск" }, // 29k, Ростов
  "Zernograd": { ru: "Зерноград" }, // 29k, Ростов
  "Ipatovo": { ru: "Ипатово" }, // 29k, Ставропольский край
  "Unecha": { ru: "Унеча" }, // 29k, Брянск
  "Krasnoarmeyskaya": { ru: "Красноармейская" }, // 29k, Краснодарский край
  "Kokhma": { ru: "Кохма" }, // 29k, Иваново
  "Gagarin": { ru: "Гагарин" }, // 29k, Смоленск
  "Inozemtsevo": { ru: "Иноземцево" }, // 29k, Ставропольский край
  "Uvarovo": { ru: "Уварово" }, // 29k, Тамбов
  "Kuvandyk": { ru: "Кувандык" }, // 29k, Оренбург
  "Gusev": { ru: "Гусев" }, // 29k, Калининград
  "Karasuk": { ru: "Карасук" }, // 29k, Новосибирск
  "Buturlinovka": { ru: "Бутурлиновка" }, // 29k, Воронеж
  "Isakogorka": { ru: "Исакогорка" }, // 29k
  "Kartaly": { ru: "Карталы" }, // 29k
  "Kochubeyevskoye": { ru: "Кочубеевское" }, // 28k, Ставропольский край
  "Zheleznogorsk-Ilimskiy": { ru: "Железногорск-Илимский" }, // 28k, Иркутск
  "Dalnerechensk": { ru: "Дальнереченск" }, // 28k
  "Pokhvistnevo": { ru: "Похвистнево" }, // 28k, Самара
  "Bezhetsk": { ru: "Бежецк" }, // 28k, Тверь
  "Argun": { ru: "Аргун" }, // 28k, Чечня
  "Poykovskiy": { ru: "Пойковский" }, // 28k, Ханты-Мансия
  "Goryachiy Klyuch": { ru: "Горячий Ключ" }, // 28k, Краснодарский край
  "Shcherbinka": { ru: "Щербинка" }, // 28k
  "Polysayevo": { ru: "Полысаево" }, // 28k, Кузбасс
  "Aleysk": { ru: "Алейск" }, // 28k, Алтайский край
  "Aleksandrovskoye": { ru: "Александровское" }, // 28k, Ставропольский край
  "Kamyshlov": { ru: "Камышлов" }, // 28k, Свердловская область
  "Mirnyy": { ru: "Мирный" }, // 28k
  "Yanaul": { ru: "Янаул" }, // 28k, Башкортостан
  "Kolpashevo": { ru: "Колпашево" }, // 28k, Томск
  "Dagestanskiye Ogni": { ru: "Дагестанские Огни" }, // 28k, Дагестан
  "Neftekumsk": { ru: "Нефтекумск" }, // 28k, Ставропольский край
  "Rodniki": { ru: "Родники" }, // 28k, Иваново
  "Novoaleksandrovsk": { ru: "Новоалександровск" }, // 28k, Ставропольский край
  "Kotel’nich": { ru: "Котельнич" }, // 28k, Киров
  "Atkarsk": { ru: "Аткарск" }, // 28k, Саратов
  "Kalach-na-Donu": { ru: "Калач-на-Дону" }, // 28k, Волгоград
  "Sol’-Iletsk": { ru: "Соль-Илецк" }, // 27k, Оренбург
  "Kayyerkan": { ru: "Кайеркан" }, // 27k, Красноярский край
  "Krasnoural’sk": { ru: "Красноуральск" }, // 27k, Свердловская область
  "Nikolayevsk-on-Amure": { ru: "Николаевск-на-Амуре" }, // 27k
  "Asino": { ru: "Асино" }, // 27k, Томск
  "Labytnangi": { ru: "Лабытнанги" }, // 27k, Ямало-Ненецкий
  "Dedovsk": { ru: "Дедовск" }, // 27k, Москва
  "Zarya": { ru: "Заря" }, // 27k, Москва
  "Zeya": { ru: "Зея" }, // 27k, Амурская область
  "Tara": { ru: "Тара" }, // 27k, Омск
  "Kotovo": { ru: "Котово" }, // 27k, Волгоград
  "Gubakha": { ru: "Губаха" }, // 27k, Пермский край
  "Pavlovsk": { ru: "Павловск" }, // 27k, Воронеж
  "Okha": { ru: "Оха" }, // 27k, Сахалин
  "Buy": { ru: "Буй" }, // 26k, Кострома
  "Oktyabr’sk": { ru: "Октябрьск" }, // 26k, Самара
  "Semiluki": { ru: "Семилуки" }, // 26k, Воронеж
  "Kubinka": { ru: "Кубинка" }, // 26k, Москва
  "Kaltan": { ru: "Калтан" }, // 26k, Кузбасс
  "Nev’yansk": { ru: "Невьянск" }, // 26k, Свердловская область
  "Ozëry": { ru: "Озёры" }, // 26k, Москва
  "Krasnoarmeysk": { ru: "Красноармейск" }, // 26k, Саратов
  "Fokino": { ru: "Фокино" }, // 26k
  "Severobaykal’sk": { ru: "Северобайкальск" }, // 26k, Бурятия
  "Zavodoukovsk": { ru: "Заводоуковск" }, // 26k, Тюмень
  "Ekazhevo": { ru: "Экажево" }, // 26k, Ингушетия
  "Kireyevsk": { ru: "Киреевск" }, // 26k, Тула
  "Omutninsk": { ru: "Омутнинск" }, // 25k, Киров
  "Nerekhta": { ru: "Нерехта" }, // 25k, Кострома
  "Nelidovo": { ru: "Нелидово" }, // 25k, Тверь
  "Yushkovo": { ru: "Юшково" }, // 25k, Москва
  "Vilyuchinsk": { ru: "Вилючинск" }, // 25k
  "Mostovskoy": { ru: "Мостовской" }, // 25k, Краснодарский край
  "Tatarsk": { ru: "Татарск" }, // 25k, Новосибирск
  "Bologoye": { ru: "Бологое" }, // 25k, Тверь
  "Ust’-Katav": { ru: "Усть-Катав" }, // 25k
  "Dyat’kovo": { ru: "Дятьково" }, // 25k, Брянск
  "Gur’yevsk": { ru: "Гурьевск" }, // 25k, Кузбасс
  "Shali": { ru: "Шали" }, // 25k, Чечня
  "Volokolamsk": { ru: "Волоколамск" }, // 25k, Москва
  "Zverevo": { ru: "Зверево" }, // 25k, Ростов
  "Zaraysk": { ru: "Зарайск" }, // 25k, Москва
  "Zheleznovodsk": { ru: "Железноводск" }, // 25k, Ставропольский край
  "Ostrov": { ru: "Остров" }, // 25k, Псков
  "Tbilisskaya": { ru: "Тбилисская" }, // 24k, Краснодарский край
  "Aldan": { ru: "Алдан" }, // 24k, Саха
  "Novopavlovsk": { ru: "Новопавловск" }, // 24k, Ставропольский край
  "Skopin": { ru: "Скопин" }, // 24k, Рязань
  "Tayga": { ru: "Тайга" }, // 24k, Кузбасс
  "Nikol’sk": { ru: "Никольск" }, // 24k, Пенза
  "Semënov": { ru: "Семёнов" }, // 24k, Нижний Новгород
  "Ob’": { ru: "Обь" }, // 24k, Новосибирск
  "Gusinoozyorsk": { ru: "Гусиноозёрск" }, // 24k, Бурятия
  "Kalachinsk": { ru: "Калачинск" }, // 24k, Омск
  "Davlekanovo": { ru: "Давлеканово" }, // 24k, Башкортостан
  "Nizhniy Lomov": { ru: "Нижний Ломов" }, // 24k, Пенза
  "Raychikhinsk": { ru: "Райчихинск" }, // 24k, Амурская область
  "Troitskaya": { ru: "Троицкая" }, // 24k, Ингушетия
  "Bezenchuk": { ru: "Безенчук" }, // 24k, Самара
  "Lensk": { ru: "Ленск" }, // 24k, Саха
  "Sovetskiy": { ru: "Советский" }, // 24k, Ханты-Мансия
  "Yershov": { ru: "Ершов" }, // 24k, Саратов
  "Olenegorsk": { ru: "Оленегорск" }, // 24k
  "Bogotol": { ru: "Боготол" }, // 24k, Красноярский край
  "Semikarakorsk": { ru: "Семикаракорск" }, // 24k, Ростов
  "Lyskovo": { ru: "Лысково" }, // 24k, Нижний Новгород
  "L’govskiy": { ru: "Льговский" }, // 24k, Курск
  "Kabanovo": { ru: "Кабаново" }, // 23k, Москва
  "Fedorovskiy": { ru: "Федоровский" }, // 23k, Ханты-Мансия
  "Lermontov": { ru: "Лермонтов" }, // 23k, Ставропольский край
  "Osa": { ru: "Оса" }, // 23k, Пермский край
  "Vel’sk": { ru: "Вельск" }, // 23k
  "Otradnaya": { ru: "Отрадная" }, // 23k, Краснодарский край
  "Bavly": { ru: "Бавлы" }, // 23k, Татарстан
  "Il’skiy": { ru: "Ильский" }, // 23k, Краснодарский край
  "Lebedyan’": { ru: "Лебедянь" }, // 23k, Липецк
  "Mendeleyevsk": { ru: "Менделеевск" }, // 23k, Татарстан
  "Dankov": { ru: "Данков" }, // 23k, Липецк
  "Narian-Mar": { ru: "Нарьян-Мар" }, // 23k, Ненецкий
  "Severskaya": { ru: "Северская" }, // 23k, Краснодарский край
  "Tashtagol": { ru: "Таштагол" }, // 23k, Кузбасс
  "Koz’modem’yansk": { ru: "Козьмодемьянск" }, // 23k, Марий Эл
  "Onega": { ru: "Онега" }, // 23k
  "Kirovgrad": { ru: "Кировград" }, // 23k, Свердловская область
  "Novotitarovskaya": { ru: "Новотитаровская" }, // 23k, Краснодарский край
  "Nizhnyaya Tura": { ru: "Нижняя Тура" }, // 23k, Свердловская область
  "Medvedevo": { ru: "Медведево" }, // 23k, Марий Эл
  "Vikhorevka": { ru: "Вихоревка" }, // 23k, Иркутск
  "Vereshchagino": { ru: "Верещагино" }, // 22k, Пермский край
  "Shakhun’ya": { ru: "Шахунья" }, // 22k, Нижний Новгород
  "Sergach": { ru: "Сергач" }, // 22k, Нижний Новгород
  "Bryukhovetskaya": { ru: "Брюховецкая" }, // 22k, Краснодарский край
  "Nyandoma": { ru: "Няндома" }, // 22k
  "Novaya Usman’": { ru: "Новая Усмань" }, // 22k, Воронеж
  "Lodeynoye Pole": { ru: "Лодейное Поле" }, // 22k, Ленинградская область
  "Svetlyy": { ru: "Светлый" }, // 22k, Калининград
  "Losino-Petrovskiy": { ru: "Лосино-Петровский" }, // 22k, Москва
  "Staraya Kupavna": { ru: "Старая Купавна" }, // 22k, Москва
  "Pikalëvo": { ru: "Пикалёво" }, // 22k, Ленинградская область
  "Ryazhsk": { ru: "Ряжск" }, // 22k, Рязань
  "Igra": { ru: "Игра" }, // 22k, Удмуртия
  "Chishmy": { ru: "Чишмы" }, // 22k, Башкортостан
  "Roshal’": { ru: "Рошаль" }, // 22k, Москва
  "Sysert’": { ru: "Сысерть" }, // 22k, Свердловская область
  "Toguchin": { ru: "Тогучин" }, // 22k, Новосибирск
  "Luchegorsk": { ru: "Лучегорск" }, // 22k

  // ── Stadtbezirke und Ortsteile von Moskau und Sankt Petersburg (eigene Sitemap-Seite) ──────────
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
  "Sosnovaya Polyana": { ru: "Сосновая Поляна" }, // 48k, Санкт-Петербург
  "Vsevolozhsk": { ru: "Всеволожск" }, // 48k, Ленинградская область
  "Dzerzhinsky": { ru: "Дзержинский" }, // 47k, Москва
  "Obukhovo": { ru: "Обухово" }, // 46k, Санкт-Петербург
  "Avtovo": { ru: "Автово" }, // 45k, Санкт-Петербург
  "Sertolovo": { ru: "Сертолово" }, // 44k, Ленинградская область
  "Kolomyagi": { ru: "Коломяги" }, // 40k, Санкт-Петербург
  "Sampsonievskiy": { ru: "Сампсониевский" }, // 39k, Ленинградская область
  "Rostokino": { ru: "Ростокино" }, // 37k
  "Staraya Derevnya": { ru: "Старая Деревня" }, // 35k, Санкт-Петербург
  "Yubileyny": { ru: "Юбилейный" }, // 33k, Москва
  "Amin’yevo": { ru: "Аминьево" }, // 30k
  "Annino": { ru: "Аннино" }, // 30k
  "Davydkovo": { ru: "Давыдково" }, // 30k
  "Kolomenskoye": { ru: "Коломенское" }, // 30k
  "Kudrovo": { ru: "Кудрово" }, // 30k, Ленинградская область
  "Kur’yanovo": { ru: "Курьяново" }, // 30k
  "Kuskovo": { ru: "Кусково" }, // 30k, Москва
  "Leninskiye Gory": { ru: "Ленинские Горы" }, // 30k, Москва
  "Leonovo": { ru: "Леоново" }, // 30k
  "Luzhniki": { ru: "Лужники" }, // 30k
  "Matveyevskoye": { ru: "Матвеевское" }, // 30k
  "Mikhalkovo": { ru: "Михалково" }, // 30k
  "Vorob’yovo": { ru: "Воробьёво" }, // 30k
  "Vostryakovo": { ru: "Востряково" }, // 30k, Москва
  "Zagor’ye": { ru: "Загорье" }, // 30k
  "Kapotnya": { ru: "Капотня" }, // 30k
  "Tomilino": { ru: "Томилино" }, // 28k, Москва
  "Metallostroy": { ru: "Металлострой" }, // 26k, Санкт-Петербург
  "Gorelovo": { ru: "Горелово" }, // 23k, Санкт-Петербург
};
