// ORTSFAKTEN FÜR DEN RUSSISCHEN ANSICHTSABSATZ — die Datenhälfte von ru-city-copy.
//
// Russisches Gegenstück zu de-city-facts, gb-city-facts und maghreb-city-facts. Vorher trug KEIN
// russischer Ort auf KEINER Nebenansicht einen ortseigenen Absatz: alles fiel auf
// `city-vertical-context` zurück, und das ist aus dem BREITENGRAD allein gebildet — Красноярск
// und Osaka bekamen denselben Satz mit zwei anderen Zahlen, und keiner enthielt ein Wort, das ein
// russischer Suchender tippt.
//
// ── DREI MESSUNGEN STEHEN VOR DIESER TABELLE ──────────────────────────────────────────────────
//
// **1. DER KASUS IST DAS KEYWORD.** Alle zehn organischen Treffer für «погода ревда» (60.000
// Einwohner) und für «погода москва» schreiben den Ortsnamen im PRÄPOSITIV: „Погода в Ревде",
// „Прогноз погоды в Ревде", „Почасовой прогноз погоды в Ревде". Die gemeinsamen `ru`-Strings
// dieses Hauses umgehen die Deklination mit «в городе {Nominativ}» — „Погода в городе Казань",
// fünfmal auf einer Seite. Das ist Behördenrussisch, und der String, den der Markt tippt, stand
// auf der Seite nirgends. Darum ist `prep` das erste Feld dieser Tabelle und kein Zusatz.
//
// **2. DER HORIZONT IST «10 дней» UND «на месяц», NICHT 14 ODER 16.** Google Trends, `geo=RU`,
// zwölf Monate, eine Reihe: «погода на месяц» 67,0 · «погода на неделю» 63,9 · «погода сегодня»
// 62,0 · «погода на 10 дней» 36,3 · «погода на 14 дней» 9,6. Autocomplete bestätigt es über 20
// Städte: `на 10 дней` 20/20, `на 14 дней` 12/20. Die deutsche Schicht wirbt mit 16 Tagen, die
// britische mit 14 — hier wäre beides die falsche Zahl.
//
// **3. DER INDEXBODEN LIEGT BEI 50.000, UND ACHT ANSICHTEN ERREICHT ER NIE.** Am 09.10.2026 an
// 18 Orten über alle Größenbänder und 22 Ansichten live gelesen (`robots`-Meta mitgelesen, nicht
// geraten — eine 429 der eigenen Drossel liefert ebenfalls noindex):
//
//     Чусовой 50.205 · Академгородок 50.000 · Козеево 50.000   Nebenansichten INDEX
//     Дивногорск 30.018 · Аминьево 30.000 · Чишмы 22.000       jede einzelne NOINDEX
//
// Das ist `SECONDARY_CITY_MIN_POP` = 50.000, das für `ru` greift, weil lang-country.ts RU für
// `ru` führt. Indexierbar sind damit zwölf Ansichten: rain-nowcast, air-quality, uv-index,
// heat-stress, fire-weather, farming-weather, solar-weather, climate, climate-risk,
// best-time-to-visit, flood-risk, river-weather. **Acht sind weltweit noindex** —
// weather-history, long-range-forecast, mountain-weather, air-quality-history,
// forecast-confidence, wind-energy, soaring-weather, outdoor-weather (gegengeprüft an
// /de/long-range-forecast/germany/munich und /weather-history/germany/munich: dieselbe Antwort,
// also kein russischer Defekt). `pollen` indexiert nur für 6 der 18 und hängt an der
// Datenverfügbarkeit, nicht an der Größe.
//
// Daraus folgt die bittere Pointe der Messung: **die Ansicht, die Russlands größtes Keyword
// bedienen würde — «погода в {P} на месяц» — ist genau die, die nicht indexiert.** Absätze für
// die acht Ansichten sind deshalb für LESER geschrieben, nicht für die Suche; die Reihenfolge der
// Arbeit richtet sich nach den zwölf, die indexieren. Vgl.
// [[indexboden-entscheidet-wer-text-bekommt]].
//
// ── WELCHE FELDER GESCHRIEBEN UND WELCHE ABGELEITET SIND ──────────────────────────────────────
//
// ALLE sind geschrieben. Es gibt in dieser Charge kein abgeleitetes Feld, und insbesondere keine
// Monatsangaben: `hottest`/`wettest` aus Stationsnormalen wären für Russland wertvoll (die
// Spannweite ist größer als in jedem anderen bisher bearbeiteten Markt), aber sie brauchen einen
// eigenen Ableitungslauf mit Entfernungsschranken je Feld, und ein geratener Monat liest sich
// genau wie ein gemessener. Das ist der nächste Hebel, nicht diese Charge.
//
// `prep` und `gen` sind LITERALE, obwohl die Deklination weitgehend regelhaft ist. Der Grund
// steht in scratchpad/morph.mjs und in der Messung: vier Klassen brechen jede einfache Regel, und
// alle vier stehen in dieser Charge —
//
//     Ярославль   → в ЯрославлЕ    weiches Zeichen, aber MASKULIN (gegen Пермь → в Перми)
//     Волжский    → в ВолжскОМ     nach ш ist die Endung hart, nicht weich
//     Череповец   → в ЧереповцЕ    flüchtiges е fällt aus
//     Орёл        → в ОрлЕ         flüchtiges ё fällt aus
//
// Dazu die Klassen, die der Markt GEGEN die Grammatik entscheidet und die darum gemessen wurden,
// nicht hergeleitet: `-ово/-ево/-ино` deklinieren in der Suche NICHT (8 von 8 geprüft —
// «погода в Кемерово», «в Иваново», «в Царицыно»), wohl aber das adjektivische `-ое`
// («в Видном»); Plurale schon («в Чебоксарах», «в Мытищах», «в Набережных Челнах»); Сочи und
// Тольятти nie. Der Genitiv Plural ist unregelmäßig (Чебоксар, Челнов, Люберец, Химок) und steht
// nur dort, wo er von Hand geprüft ist.
//
// ── FORMREGELN, AUF DIE SICH DIE VORLAGEN VERLASSEN ───────────────────────────────────────────
//
//   • `setting` ist eine Präpositionalphrase OHNE Ortsnamen, klein beginnend, ohne Schlusspunkt:
//     „на правом берегу Дона, в сорока километрах от Азовского моря". Die Vorlage setzt davor
//     ein Verb („стоит", „лежит", „вытянут") und dahinter den Punkt.
//   • `signature` und `second` sind VOLLSTÄNDIGE SÄTZE ohne Ortsnamen, groß beginnend, ohne
//     Schlusspunkt. Anders als in den Schwesterschichten gibt es hier KEIN Paar aus {sig} und
//     {Sig}: russische Sätze dieser Art beginnen reihenweise mit einem Eigennamen (Жигули, Енисей,
//     Байкал, Ангара, Белое море), und ein Kleinschreib-Slot hätte den zwangsläufig verstümmelt.
//     Die Vorlagen setzen diese beiden Felder deshalb ausschließlich am Satzanfang.
//   • `second` behandelt einen ANDEREN Aspekt als `signature`, damit zwei Ansichten desselben
//     Orts nicht zweimal dasselbe sagen.
//   • Der Ortsname darf in keinem der drei Felder als eigenes Wort stehen — das abgeleitete
//     Adjektiv eines geographischen Objekts darf („Воронежское водохранилище" ist dessen Name).
//   • `region` steht im NOMINATIV, weil die Vorlagen sie in Klammern setzen: so macht es Gismeteo
//     („Погода в Казани … городской округ Казань, Республика Татарстан"), und so macht es der
//     bestehende Titel. Dekliniert wird nur der Ortsname. `regionPrep` gibt es für die Fälle, in
//     denen ein Satz die Region wirklich im Präpositiv braucht.
//   • Moskau und Sankt Petersburg haben KEINE `region` — sie sind Städte föderaler Bedeutung, und
//     „Москва (Москва)" wäre eine Datenbankzeile, kein Satz.
//   • `river` ist das Gewässer im Nominativ, `riverPrep` im Präpositiv. Es ist kein Beiwerk:
//     «температура воды в Волге / в Иртыше / в Дону / в Москве-реке» ist in 10 von 10 geprüften
//     Städten die Form, in der nach Wassertemperatur gesucht wird — der Fluss wird GENANNT. Wo
//     ein Ort kein Gewässer hat (Ставрополь auf seiner Höhe), fehlt das Feld, und die
//     Flussvorlagen überspringen ihn.
//   • `climate` ist der russische Klimaname, wie die russische Klimatologie ihn benutzt
//     (умеренно континентальный, резко континентальный, муссонный, субтропический, морской,
//     полупустынный). Er ist eine Aussage über den Ort und in der Fachliteratur belegt; geraten
//     wird nichts.
//
// ── UMFANG DIESER CHARGE, UND WAS BEWUSST FEHLT ───────────────────────────────────────────────
//
// **63 Städte ab 300.000 Einwohnern.** Kandidatenmenge ist die SITEMAP (813 Slugs unter
// `/weather/russia/`), nicht `world_cities.json`: das ist die indexierbare Fläche UND der
// kanonische Slug, ein Schlüssel kann hier also nicht erfunden sein (vgl.
// [[erfundener-slug-bei-namensgleichheit]]).
//
// NICHT drin, und zwar mit Absicht:
//
//   • **Die 44 Stadtbezirke von Moskau und Sankt Petersburg** (Марьино, Люблино, Строгино,
//     Калининский, Центральный …), obwohl zwei davon über 300.000 liegen und jeder eine eigene
//     indexierbare Seite hat. Ein Bezirk hat Moskaus Wetter; 44-mal derselbe Absatz wäre genau
//     das Türseiten-Muster, gegen das diese Schicht geschrieben ist. Ihren kyrillischen NAMEN
//     bekommen sie trotzdem — place-russian-exonyms führt sie, und „погода в Марьино" ist eine
//     echte Anfrage.
//   • **Die 135 Orte im Band 100.000–300.000 und die 189 im Band 50.000–100.000.** Sie sind der
//     nächste Schritt und keine Nacharbeit; der Indexboden sagt, dass das Band ab 50.000 vollständig
//     lohnt. Ihre kyrillischen Namen stehen für das Band ab 100.000 bereits in
//     place-russian-exonyms.
//   • **Die vier Klima-Unterseiten**, die ausnahmslos noindex sind
//     ([[klima-unterseiten-sind-immer-noindex]]).
//
// ── WER DIESE DATEI BESITZT ───────────────────────────────────────────────────────────────────
//
// DIESE DATEI IST DIE QUELLE. Einträge werden hier geschrieben. Ein Skript darf einen FEHLENDEN
// Schlüssel ergänzen, niemals einen vorhandenen überschreiben — die amerikanische Schicht hat
// gelernt, was ein Reparaturskript anrichtet, das seine Liste bei jedem Lauf neu setzt.
import type { PageLang } from "./i18n-seo";

export interface RuCityFacts {
  /** Die lateinische Schreibung, unter der der Ortsspeicher diesen Ort führt — der Schlüssel,
   *  mit dem `localizedCity` arbeitet. Sie steht hier nicht als Dokumentation, sondern als
   *  PRÜFBARE Verbindung: der Wächter verlangt `localizedCity(latin, "ru", "RU") === nom`.
   *  Fehlt der Eintrag in place-russian-exonyms oder ist er falsch geschrieben, wird der Test rot,
   *  statt dass ein Absatz still „Abakan стоит …" rendert — ein Satz in zwei Schriften. */
  latin: string;
  /** Russischer Nominativ. Die Schicht führt ihn SELBST und verlässt sich nicht nur auf
   *  localizedCity: so ist der Absatz in sich stimmig, und der Wächter kann beides vergleichen. */
  nom: string;
  /** Präpositiv des Ortsnamens: «в {prep}». Die eine Form, die der Markt tippt. */
  prep: string;
  /** Genitiv, für «климат {gen}» und für «вокруг {gen}». Fehlt, wo der Genitiv Plural
   *  unregelmäßig und ungeprüft ist (Чебоксар, Челнов, Люберец, Химок). */
  gen?: string;
  /** Akkusativ, für die Richtungsangabe «ехать в {acc}» — die Form, in der nach einer Reise
   *  gefragt wird. Er ist der einzige Kasus dieser Tabelle, der regelhaft ohne Ausnahme bleibt:
   *  gleich dem Nominativ, außer bei Feminina auf -а/-я (Москва → Москву, Уфа → Уфу). Neun der
   *  63 Einträge weichen überhaupt vom Nominativ ab. Ohne ihn stand im Entwurf „Когда лучше
   *  ехать в Москва" — gefunden beim LESEN des gerenderten Textes, nicht von einem Wächter. */
  acc: string;
  /** Föderationssubjekt im Nominativ, so wie Russland es schreibt. Fehlt bei Moskau und
   *  Sankt Petersburg, weil es dort den Ortsnamen wiederholen würde. */
  region?: string;
  /** Dasselbe im Präpositiv, für die Sätze, die es wirklich brauchen. */
  regionPrep?: string;
  /** Präpositionalphrase, kein Ortsname, klein beginnend, ohne Schlusspunkt. */
  setting: string;
  /** Vollständiger Satz, kein Ortsname, groß beginnend, ohne Schlusspunkt. */
  signature: string;
  /** Ein zweiter Satz über einen ANDEREN Aspekt, damit zwei Ansichten nicht dasselbe sagen. */
  second: string;
  /** Gewässer im Nominativ. Fehlt, wo der Ort keines hat. */
  river?: string;
  /** Dasselbe Gewässer im Präpositiv: «температура воды в {riverPrep}», «погода на {riverPrep}». */
  riverPrep?: string;
  /** Und im Genitiv: «уровень {riverGen}», «в бассейне {riverGen}». Der Fluss dekliniert wie der
   *  Ort, und der Entwurf hatte ihn in drei Vorlagen im Nominativ stehen lassen — „Уровень
   *  Москва-река ниже", „в бассейне Москва-река". Gefunden beim LESEN des Abzugs. */
  riverGen?: string;
  /** Meer oder Meerbusen im Nominativ — ein eigenes Feld und nicht `river`, weil «уровень воды
   *  в Чёрном море» falsch wäre: Pegel, Eisstand und Hochwasser gehören dem FLUSS, Badewasser
   *  und Brise dem MEER. Fünf Einträge tragen es (Владивосток, Махачкала, Сочи, Архангельск,
   *  Санкт-Петербург), Архангельск und Санкт-Петербург zusammen mit einem Fluss. */
  sea?: string;
  /** Dasselbe Meer im Präpositiv. */
  seaPrep?: string;
  /** Setzt die Präposition «в» auf «во». Russisch verlangt das vor einer Konsonantenhäufung am
   *  Wortanfang: во Владивостоке, во Владимире, во Владикавказе — gegen в Волгограде, в Вологде,
   *  в Воронеже, wo nach dem в ein Vokal folgt. Der Entwurf schrieb „Погода в Владивостоке", und
   *  das ist kein Stilfehler, sondern falsches Russisch. Gemessen an der Vervollständigung:
   *  für Владимир und Владикавказ bietet Google ausschließlich «во» an.
   *  Dasselbe Problem wie die französische Elision, dieselbe Lösung wie fr-liaison — die richtige
   *  Form ist eine Eigenschaft des PAARES, und nur der Code, der beide kennt, kann sie setzen. */
  vo?: true;
  /** Der Name ist ein PLURAL und das Verb muss mitgehen: «Набережные Челны стоЯТ», «Чебоксары
   *  стоЯТ». Der Entwurf rendert sonst „Набережные Челны стоит" — ein Numerusfehler, den kein
   *  Platzhalter-Test sieht, weil der Platzhalter korrekt gefüllt ist. */
  pl?: true;
  /** Russischer Klimaname — умеренно континентальный, резко континентальный, муссонный … */
  climate: string;
}

/** Schlüssel ist der kanonische Slug OHNE Länderpräfix — dieselbe Hälfte, die
 *  city-desc-overrides hinter „ru/" führt. */
export const RU_CITY_FACTS: Record<string, RuCityFacts> = {
  "moscow": {
    // Москва · 10 381 222 · город федерального значения
    latin: "Moscow",
    nom: "Москва",
    prep: "Москве",
    gen: "Москвы",
    acc: "Москву",
    setting: "в глубине Восточно-Европейской равнины, на водоразделе Волги и Оки, вдали от любого смягчающего моря",
    signature: "Зима здесь долгая и снежная, а оттепели в декабре и январе случаются каждый год и так же быстро заканчиваются",
    second: "Летом над городом заметен его собственный остров тепла — в центре ночью на несколько градусов теплее, чем за МКАД",
    river: "Москва-река",
    riverPrep: "Москве-реке",
    riverGen: "Москвы-реки",
    climate: "умеренно континентальный",
  },
  "saint-petersburg": {
    // Санкт-Петербург · 5 351 935 · город федерального значения
    latin: "Saint Petersburg",
    nom: "Санкт-Петербург",
    prep: "Санкт-Петербурге",
    gen: "Санкт-Петербурга",
    acc: "Санкт-Петербург",
    setting: "в устье Невы, на берегу Финского залива, где Балтика подходит к самому городу",
    signature: "Море не даёт зиме как следует промёрзнуть и забирает у лета жару, зато оставляет пасмурность: декабрь здесь почти без солнца",
    second: "Западный ветер вместе с низким давлением нагоняет воду в залив, и именно это, а не дождь, поднимает уровень Невы",
    river: "Нева",
    riverPrep: "Неве",
    riverGen: "Невы",
    sea: "Финский залив",
    seaPrep: "Финском заливе",
    climate: "умеренный с чертами морского",
  },
  "novosibirsk": {
    // Новосибирск · 1 612 833 · Новосибирская область
    latin: "Novosibirsk",
    nom: "Новосибирск",
    prep: "Новосибирске",
    gen: "Новосибирска",
    acc: "Новосибирск",
    region: "Новосибирская область",
    regionPrep: "Новосибирской области",
    setting: "на Оби, на краю Западно-Сибирской равнины, где до любого моря больше двух тысяч километров",
    signature: "Зима сухая и морозная, а антициклон может держать её неделями без осадков и без ветра",
    second: "Весна приходит поздно и резко: переход от морозов к плюсовым дневным температурам занимает недели, а не месяцы",
    river: "Обь",
    riverPrep: "Оби",
    riverGen: "Оби",
    climate: "континентальный",
  },
  "yekaterinburg": {
    // Екатеринбург · 1 495 066 · Свердловская область
    latin: "Yekaterinburg",
    nom: "Екатеринбург",
    prep: "Екатеринбурге",
    gen: "Екатеринбурга",
    acc: "Екатеринбург",
    region: "Свердловская область",
    regionPrep: "Свердловской области",
    setting: "на восточном склоне Среднего Урала, у самой границы Европы и Азии",
    signature: "Хребет западнее отбирает у атлантического воздуха влагу, поэтому зимой здесь суше и морознее, чем в Предуралье",
    second: "Перевал через Урал виден и в погоде: воздух, перевалив его, прогревается при спуске, и оттепель приходит с запада раньше",
    river: "Исеть",
    riverPrep: "Исети",
    riverGen: "Исети",
    climate: "континентальный",
  },
  "nizhniy-novgorod": {
    // Нижний Новгород · 1 259 013 · Нижегородская область
    latin: "Nizhniy Novgorod",
    nom: "Нижний Новгород",
    prep: "Нижнем Новгороде",
    gen: "Нижнего Новгорода",
    acc: "Нижний Новгород",
    region: "Нижегородская область",
    regionPrep: "Нижегородской области",
    setting: "там, где Ока впадает в Волгу, на высоком правом берегу и низком левом",
    signature: "Разница высот внутри города доходит до сотни метров, и в Нагорной части заметно ветренее, чем в Заречной",
    second: "Весной сходятся два половодья — окское и волжское, и именно их наложение определяет пик уровня",
    river: "Волга и Ока",
    riverPrep: "Волге и Оке",
    riverGen: "Волги и Оки",
    climate: "умеренно континентальный",
  },
  "kazan": {
    // Казань · 1 243 500 · Татарстан
    latin: "Kazan",
    nom: "Казань",
    prep: "Казани",
    gen: "Казани",
    acc: "Казань",
    region: "Татарстан",
    regionPrep: "Татарстане",
    setting: "там, где Казанка впадает в Волгу, у верхнего края Куйбышевского водохранилища",
    signature: "Водохранилище сдвигает сезоны: осенью оно отдаёт тепло и держит первые морозы, весной тает долго и забирает его обратно",
    second: "Зимой сюда свободно доходит сибирский антициклон, и мороз ниже двадцати пяти держится по нескольку суток",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "умеренно континентальный",
  },
  "chelyabinsk": {
    // Челябинск · 1 202 371 · Челябинская область
    latin: "Chelyabinsk",
    nom: "Челябинск",
    prep: "Челябинске",
    gen: "Челябинска",
    acc: "Челябинск",
    region: "Челябинская область",
    regionPrep: "Челябинской области",
    setting: "на Миассе, у восточного подножия Урала, на переходе от гор к Западно-Сибирской равнине",
    signature: "Зимний антициклон приносит безветрие, а с ним смог: при морозе без ветра выбросы остаются в городе",
    second: "Летом с юга доходит сухой степной воздух, и жара здесь бывает резче, чем западнее хребта",
    river: "Миасс",
    riverPrep: "Миассе",
    riverGen: "Миасса",
    climate: "континентальный",
  },
  "omsk": {
    // Омск · 1 172 070 · Омская область
    latin: "Omsk",
    nom: "Омск",
    prep: "Омске",
    gen: "Омска",
    acc: "Омск",
    region: "Омская область",
    regionPrep: "Омской области",
    setting: "на Иртыше, в южной части Западно-Сибирской равнины, посреди степи без единого укрытия от ветра",
    signature: "Открытая равнина даёт зимой метель при небольшом снеге: ветер переносит старый снег, и видимость падает без снегопада",
    second: "Лето короткое и по-настоящему жаркое, с суховеями и грозами, которые приходят полосами",
    river: "Иртыш",
    riverPrep: "Иртыше",
    riverGen: "Иртыша",
    climate: "континентальный",
  },
  "samara": {
    // Самара · 1 163 399 · Самарская область
    latin: "Samara",
    nom: "Самара",
    prep: "Самаре",
    gen: "Самары",
    acc: "Самару",
    region: "Самарская область",
    regionPrep: "Самарской области",
    setting: "на левом берегу Волги, напротив Жигулёвских гор и у впадения Самары",
    signature: "Жигули стоят поперёк долины, и ветер в Самарской луке разворачивается вдоль неё, усиливаясь в сужении",
    second: "Континентальность видна по амплитуде: разница между январским и июльским средним превышает тридцать градусов",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "умеренно континентальный",
  },
  "rostov-on-don": {
    // Ростов-на-Дону · 1 130 305 · Ростовская область
    latin: "Rostov-on-Don",
    nom: "Ростов-на-Дону",
    prep: "Ростове-на-Дону",
    gen: "Ростова-на-Дону",
    acc: "Ростов-на-Дону",
    region: "Ростовская область",
    regionPrep: "Ростовской области",
    setting: "на правом берегу Дона, в сорока километрах от Азовского моря, на краю донской степи",
    signature: "Восточный ветер приносит сюда и зимний холод, и летнюю сушь, а западный — азовскую влажность и ливни",
    second: "Осенью и весной случается гололёд при переходе через ноль, который для южного города бывает неожиданно затяжным",
    river: "Дон",
    riverPrep: "Дону",
    riverGen: "Дона",
    climate: "умеренно континентальный, близкий к степному",
  },
  "ufa": {
    // Уфа · 1 120 547 · Башкортостан
    latin: "Ufa",
    nom: "Уфа",
    prep: "Уфе",
    gen: "Уфы",
    acc: "Уфу",
    region: "Башкортостан",
    regionPrep: "Башкортостане",
    setting: "на полуострове между Белой и Уфой, в предгорьях Южного Урала",
    signature: "Предгорья задерживают западные циклоны, поэтому осадков здесь заметно больше, чем в степях южнее",
    second: "Зимой в долинах рек застаивается холодный воздух, и утренний мороз в низине сильнее, чем на городских холмах",
    river: "Белая",
    riverPrep: "Белой",
    riverGen: "Белой",
    climate: "континентальный",
  },
  "krasnoyarsk": {
    // Красноярск · 1 090 811 · Красноярский край
    latin: "Krasnoyarsk",
    nom: "Красноярск",
    prep: "Красноярске",
    gen: "Красноярска",
    acc: "Красноярск",
    region: "Красноярский край",
    regionPrep: "Красноярском крае",
    setting: "в котловине на Енисее, там, где река выходит из Саян на Среднесибирское плато",
    signature: "Енисей ниже ГЭС не замерзает, и зимой над незамерзающей водой стоит туман, который держит в городе и влагу, и выбросы",
    second: "Котловина не выпускает воздух: при антициклоне безветрие сохраняется сутками, и это главный механизм режима чёрного неба",
    river: "Енисей",
    riverPrep: "Енисее",
    riverGen: "Енисея",
    climate: "резко континентальный",
  },
  "voronezh": {
    // Воронеж · 1 047 549 · Воронежская область
    latin: "Voronezh",
    nom: "Воронеж",
    prep: "Воронеже",
    gen: "Воронежа",
    acc: "Воронеж",
    region: "Воронежская область",
    regionPrep: "Воронежской области",
    setting: "на берегах Воронежского водохранилища, на границе лесостепи и степи",
    signature: "Лето сухое и жаркое, с нечастыми, но сильными грозами, а засуха приходит с восточным ветром",
    second: "Водохранилище внутри города смягчает ночную температуру летом и даёт туманы поздней осенью",
    river: "Воронеж",
    riverPrep: "Воронеже",
    riverGen: "Воронежа",
    climate: "умеренно континентальный",
  },
  "volgograd": {
    // Волгоград · 1 013 533 · Волгоградская область
    latin: "Volgograd",
    nom: "Волгоград",
    prep: "Волгограде",
    gen: "Волгограда",
    acc: "Волгоград",
    region: "Волгоградская область",
    regionPrep: "Волгоградской области",
    setting: "вдоль правого берега Волги почти на семьдесят километров, на границе степи и полупустыни",
    signature: "Сухость здесь важнее температуры: осадков меньше четырёхсот миллиметров в год, и летом испарение многократно их превышает",
    second: "С востока, из-за Волги, приходит горячий сухой ветер, и в такие дни жара переносится тяжелее, чем показывает термометр",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "засушливый континентальный",
  },
  "perm": {
    // Пермь · 982 419 · Пермский край
    latin: "Perm",
    nom: "Пермь",
    prep: "Перми",
    gen: "Перми",
    acc: "Пермь",
    region: "Пермский край",
    regionPrep: "Пермском крае",
    setting: "на Каме, в Предуралье, у западного подножия Уральских гор",
    signature: "Хребет восточнее задерживает воздух, и осадков здесь больше, чем за Уралом: снежный покров держится около полугода",
    second: "Весной Кама и Камское водохранилище вскрываются поздно, и пик половодья приходится на май",
    river: "Кама",
    riverPrep: "Каме",
    riverGen: "Камы",
    climate: "умеренно континентальный",
  },
  "krasnodar": {
    // Краснодар · 899 541 · Краснодарский край
    latin: "Krasnodar",
    nom: "Краснодар",
    prep: "Краснодаре",
    gen: "Краснодара",
    acc: "Краснодар",
    region: "Краснодарский край",
    regionPrep: "Краснодарском крае",
    setting: "на правом берегу Кубани, на Прикубанской низменности, между Азовским морем и предгорьями Кавказа",
    signature: "Лето долгое и душное: температура выше тридцати держится неделями, а влажность с Азова делает её тяжелее",
    second: "Зима неустойчивая — оттепель и гололёд сменяют друг друга, а снежный покров редко лежит дольше недели",
    river: "Кубань",
    riverPrep: "Кубани",
    riverGen: "Кубани",
    climate: "умеренно континентальный с чертами субтропического",
  },
  "saratov": {
    // Саратов · 844 858 · Саратовская область
    latin: "Saratov",
    nom: "Саратов",
    prep: "Саратове",
    gen: "Саратова",
    acc: "Саратов",
    region: "Саратовская область",
    regionPrep: "Саратовской области",
    setting: "в котловине на правом берегу Волги, окружённой с трёх сторон холмами",
    signature: "Котловина задерживает воздух, и летняя жара в центре держится дольше, чем на окраинах выше по склону",
    second: "Осадков мало, около четырёхсот пятидесяти миллиметров, и большая их часть выпадает не летом, а в холодную половину года",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "засушливый континентальный",
  },
  "tyumen": {
    // Тюмень · 768 358 · Тюменская область
    latin: "Tyumen",
    nom: "Тюмень",
    prep: "Тюмени",
    gen: "Тюмени",
    acc: "Тюмень",
    region: "Тюменская область",
    regionPrep: "Тюменской области",
    setting: "на Туре, в южной части Западно-Сибирской равнины, на краю лесостепи",
    signature: "Зима длинная и морозная, но именно здесь, на юге Сибири, она короче и мягче, чем в северных городах округа",
    second: "Весна приходит с паводком на Туре и Тоболе, а летние грозы идут с юго-запада полосами",
    river: "Тура",
    riverPrep: "Туре",
    riverGen: "Туры",
    climate: "континентальный",
  },
  "tolyatti": {
    // Тольятти · 702 879 · Самарская область
    latin: "Tolyatti",
    nom: "Тольятти",
    prep: "Тольятти",
    gen: "Тольятти",
    acc: "Тольятти",
    region: "Самарская область",
    regionPrep: "Самарской области",
    setting: "на левом берегу Волги у Жигулёвской ГЭС, в самом начале Куйбышевского водохранилища",
    signature: "Водохранилище и Жигули вместе разгоняют ветер: на открытой воде он сильнее, чем в любом городе поблизости",
    second: "Осенью вода отдаёт тепло и держит ночную температуру выше, а поздней весной тает долго и задерживает приход тепла",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "умеренно континентальный",
  },
  "izhevsk": {
    // Ижевск · 648 213 · Удмуртия
    latin: "Izhevsk",
    nom: "Ижевск",
    prep: "Ижевске",
    gen: "Ижевска",
    acc: "Ижевск",
    region: "Удмуртия",
    regionPrep: "Удмуртии",
    setting: "на Иже, в Предуралье, вокруг Ижевского пруда",
    signature: "Зима снежная и затяжная: покров ложится в начале ноября и держится до середины апреля",
    second: "Пруд в черте города даёт летом бризовую прибавку к ветру и поздней осенью — туман над открытой водой",
    river: "Иж",
    riverPrep: "Иже",
    riverGen: "Ижа",
    climate: "умеренно континентальный",
  },
  "barnaul": {
    // Барнаул · 632 372 · Алтайский край
    latin: "Barnaul",
    nom: "Барнаул",
    prep: "Барнауле",
    gen: "Барнаула",
    acc: "Барнаул",
    region: "Алтайский край",
    regionPrep: "Алтайском крае",
    setting: "на левом берегу Оби, у начала Приобского плато, в предгорном поясе Алтая",
    signature: "Зимой здесь сходятся сибирский антициклон и западные циклоны, и переход между ними даёт метели при сильном морозе",
    second: "Весной фён с Алтая прогревает воздух за считаные часы, и снег сходит быстрее, чем на равнине севернее",
    river: "Обь",
    riverPrep: "Оби",
    riverGen: "Оби",
    climate: "континентальный",
  },
  "ulyanovsk": {
    // Ульяновск · 626 540 · Ульяновская область
    latin: "Ulyanovsk",
    nom: "Ульяновск",
    prep: "Ульяновске",
    gen: "Ульяновска",
    acc: "Ульяновск",
    region: "Ульяновская область",
    regionPrep: "Ульяновской области",
    setting: "на обоих берегах Волги, на Приволжской возвышенности и низком левобережье",
    signature: "Правый берег выше левого почти на полтораста метров, и ветер на Венце заметно сильнее, чем в Заволжском районе",
    second: "Куйбышевское водохранилище сдвигает осень: первые морозы приходят позже, а туманы — чаще",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "умеренно континентальный",
  },
  "irkutsk": {
    // Иркутск · 623 869 · Иркутская область
    latin: "Irkutsk",
    nom: "Иркутск",
    prep: "Иркутске",
    gen: "Иркутска",
    acc: "Иркутск",
    region: "Иркутская область",
    regionPrep: "Иркутской области",
    setting: "на Ангаре в шестидесяти километрах от Байкала, в Иркутско-Черемховской равнине",
    signature: "Байкал держит собственный климат и отдаёт его городу: осень здесь теплее, чем положено широте, а весна холоднее",
    second: "Ангара ниже плотины не замерзает, и зимой над ней стоит плотный туман, который сносит в город при тихой погоде",
    river: "Ангара",
    riverPrep: "Ангаре",
    riverGen: "Ангары",
    climate: "резко континентальный",
  },
  "khabarovsk": {
    // Хабаровск · 618 150 · Хабаровский край
    latin: "Khabarovsk",
    nom: "Хабаровск",
    prep: "Хабаровске",
    gen: "Хабаровска",
    acc: "Хабаровск",
    region: "Хабаровский край",
    regionPrep: "Хабаровском крае",
    setting: "на правом берегу Амура, в южной части Дальнего Востока",
    signature: "Климат здесь муссонный: зима сухая и ясная под материковым антициклоном, лето влажное, с ливнями и тайфунными остатками",
    second: "Больше половины годовых осадков приходится на июль и август, и именно тогда Амур поднимается",
    river: "Амур",
    riverPrep: "Амуре",
    riverGen: "Амура",
    climate: "умеренный муссонный",
  },
  "yaroslavl": {
    // Ярославль · 608 722 · Ярославская область
    latin: "Yaroslavl",
    nom: "Ярославль",
    prep: "Ярославле",
    gen: "Ярославля",
    acc: "Ярославль",
    region: "Ярославская область",
    regionPrep: "Ярославской области",
    setting: "на Волге у впадения Которосли, на южном краю Рыбинского водохранилища",
    signature: "Зима мягче, чем в Поволжье восточнее, но пасмурнее: декабрь и январь проходят почти без солнца",
    second: "Весной лёд на Волге выше города держится дольше, и половодье приходит сюда позже, чем на малых реках",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "умеренно континентальный",
  },
  "vladivostok": {
    // Владивосток · 604 901 · Приморский край
    latin: "Vladivostok",
    nom: "Владивосток",
    prep: "Владивостоке",
    gen: "Владивостока",
    acc: "Владивосток",
    region: "Приморский край",
    regionPrep: "Приморском крае",
    setting: "на сопках полуострова Муравьёва-Амурского, между Амурским и Уссурийским заливами",
    signature: "Муссон переворачивает год: зима сухая, ясная и ветреная, а лето сырое, с туманами, которые в июне и июле стоят сутками",
    second: "Море запаздывает за воздухом, поэтому самый тёплый месяц здесь август, а сентябрь остаётся ясным и тёплым",
    sea: "Японское море",
    seaPrep: "Японском море",
    vo: true,
    climate: "умеренный муссонный",
  },
  "makhachkala": {
    // Махачкала · 596 356 · Дагестан
    latin: "Makhachkala",
    nom: "Махачкала",
    prep: "Махачкале",
    gen: "Махачкалы",
    acc: "Махачкалу",
    region: "Дагестан",
    regionPrep: "Дагестане",
    setting: "узкой полосой между Каспийским морем и хребтом Тарки-Тау",
    signature: "Море держит зиму выше нуля и отдаёт тепло до декабря, а лето делает душным при умеренной температуре",
    second: "С северо-запада вдоль берега разгоняется сильный ветер, и именно он, а не осадки, определяет здесь погоду на море",
    sea: "Каспийское море",
    seaPrep: "Каспийском море",
    climate: "полусухой с мягкой зимой",
  },
  "tomsk": {
    // Томск · 574 002 · Томская область
    latin: "Tomsk",
    nom: "Томск",
    prep: "Томске",
    gen: "Томска",
    acc: "Томск",
    region: "Томская область",
    regionPrep: "Томской области",
    setting: "на правом берегу Томи, на краю Западно-Сибирской равнины у начала таёжной зоны",
    signature: "Зима долгая и морозная: средняя январская около минус семнадцати, и снежный покров держится больше пяти месяцев",
    second: "Весной на Томи бывает ледяной затор, и уровень поднимается быстрее, чем от самого таяния",
    river: "Томь",
    riverPrep: "Томи",
    riverGen: "Томи",
    climate: "континентальный",
  },
  "orenburg": {
    // Оренбург · 564 773 · Оренбургская область
    latin: "Orenburg",
    nom: "Оренбург",
    prep: "Оренбурге",
    gen: "Оренбурга",
    acc: "Оренбург",
    region: "Оренбургская область",
    regionPrep: "Оренбургской области",
    setting: "на Урале у впадения Сакмары, в степи на самой границе Европы и Азии",
    signature: "Это один из самых континентальных городов Европы: зимой сюда доходит сибирский мороз, летом — среднеазиатская жара",
    second: "Степь открыта, и ветер здесь почти постоянный: зимой он даёт метель, летом — суховей и пыльную мглу",
    river: "Урал",
    riverPrep: "Урале",
    riverGen: "Урала",
    climate: "резко континентальный",
  },
  "kemerovo": {
    // Кемерово · 558 973 · Кузбасс
    latin: "Kemerovo",
    nom: "Кемерово",
    prep: "Кемерово",
    gen: "Кемерово",
    acc: "Кемерово",
    region: "Кузбасс",
    regionPrep: "Кузбассе",
    setting: "на Томи, в Кузнецкой котловине, между Салаирским кряжем и Кузнецким Алатау",
    signature: "Котловина задерживает воздух, и при зимнем антициклоне безветрие держится сутками вместе с выбросами",
    second: "Снега здесь много, и он ложится рано: устойчивый покров обычно появляется ещё в октябре",
    river: "Томь",
    riverPrep: "Томи",
    riverGen: "Томи",
    climate: "континентальный",
  },
  "novokuznetsk": {
    // Новокузнецк · 539 616 · Кузбасс
    latin: "Novokuznetsk",
    nom: "Новокузнецк",
    prep: "Новокузнецке",
    gen: "Новокузнецка",
    acc: "Новокузнецк",
    region: "Кузбасс",
    regionPrep: "Кузбассе",
    setting: "в южной части Кузнецкой котловины, на Томи, в окружении горных хребтов",
    signature: "Горы с трёх сторон запирают воздух: зимняя инверсия здесь выражена сильнее, чем где-либо в Кузбассе",
    second: "Весной с гор приходит фён, и температура за сутки поднимается на десять градусов и больше",
    river: "Томь",
    riverPrep: "Томи",
    riverGen: "Томи",
    climate: "континентальный",
  },
  "ryazan": {
    // Рязань · 538 962 · Рязанская область
    latin: "Ryazan’",
    nom: "Рязань",
    prep: "Рязани",
    gen: "Рязани",
    acc: "Рязань",
    region: "Рязанская область",
    regionPrep: "Рязанской области",
    setting: "на правом берегу Оки, на границе Мещёрской низменности и Среднерусской возвышенности",
    signature: "Мещёрские болота и леса севернее дают туманы и ночную прохладу, которой нет на открытом юге области",
    second: "Весной Ока разливается широко, и пойма у города уходит под воду почти каждый год",
    river: "Ока",
    riverPrep: "Оке",
    riverGen: "Оки",
    climate: "умеренно континентальный",
  },
  "astrakhan": {
    // Астрахань · 533 925 · Астраханская область
    latin: "Astrakhan",
    nom: "Астрахань",
    prep: "Астрахани",
    gen: "Астрахани",
    acc: "Астрахань",
    region: "Астраханская область",
    regionPrep: "Астраханской области",
    setting: "в дельте Волги, ниже уровня моря, в полупустыне у Каспия",
    signature: "Это один из самых сухих и солнечных крупных городов страны: осадков меньше двухсот миллиметров, а солнце светит больше двух тысяч часов в год",
    second: "Летом жара выше тридцати пяти — обычное дело, но сухость делает её переносимее, чем влажная жара на Кубани",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "полупустынный",
  },
  "penza": {
    // Пенза · 523 553 · Пензенская область
    latin: "Penza",
    nom: "Пенза",
    prep: "Пензе",
    gen: "Пензы",
    acc: "Пензу",
    region: "Пензенская область",
    regionPrep: "Пензенской области",
    setting: "на Суре, на Приволжской возвышенности, в лесостепи",
    signature: "Год делится ровно: умеренно снежная зима и тёплое лето с грозами, а переходные сезоны коротки и неустойчивы",
    second: "Возвышенность добавляет ветра на открытых участках и держит ночную прохладу дольше, чем в долине Суры",
    river: "Сура",
    riverPrep: "Суре",
    riverGen: "Суры",
    climate: "умеренно континентальный",
  },
  "naberezhnyye-chelny": {
    // Набережные Челны · 509 870 · Татарстан
    latin: "Naberezhnyye Chelny",
    nom: "Набережные Челны",
    prep: "Набережных Челнах",
    gen: "Набережных Челнов",
    acc: "Набережные Челны",
    region: "Татарстан",
    regionPrep: "Татарстане",
    setting: "на левом берегу Камы, у Нижнекамского водохранилища",
    signature: "Открытая вода водохранилища разгоняет ветер, и зимой на проспектах, вытянутых к реке, он сильнее, чем в старой части",
    second: "Вода сдвигает сезоны: осень здесь мягче, а весна наступает позже, чем в двадцати километрах от берега",
    river: "Кама",
    riverPrep: "Каме",
    riverGen: "Камы",
    pl: true,
    climate: "умеренно континентальный",
  },
  "lipetsk": {
    // Липецк · 509 735 · Липецкая область
    latin: "Lipetsk",
    nom: "Липецк",
    prep: "Липецке",
    gen: "Липецка",
    acc: "Липецк",
    region: "Липецкая область",
    regionPrep: "Липецкой области",
    setting: "на обоих берегах Воронежа, на Среднерусской возвышенности в лесостепи",
    signature: "Лето сухое и жаркое, а главный его риск не температура, а бездождье: засушливые периоды здесь затягиваются на недели",
    second: "Зимой при тихой антициклонической погоде воздух в долине реки застаивается, и утренний мороз в низине сильнее",
    river: "Воронеж",
    riverPrep: "Воронеже",
    riverGen: "Воронежа",
    climate: "умеренно континентальный",
  },
  "kirov": {
    // Киров · 507 155 · Кировская область
    latin: "Kirov",
    nom: "Киров",
    prep: "Кирове",
    gen: "Кирова",
    acc: "Киров",
    region: "Кировская область",
    regionPrep: "Кировской области",
    setting: "на Вятке, в таёжной зоне северо-востока европейской части России",
    signature: "Зима здесь одна из самых снежных в европейской части: покров переваливает за полметра и держится почти полгода",
    second: "Лето короткое и прохладное, а заморозки возможны и в начале июня, и в конце августа",
    river: "Вятка",
    riverPrep: "Вятке",
    riverGen: "Вятки",
    climate: "умеренно континентальный",
  },
  "cheboksary": {
    // Чебоксары · 492 331 · Чувашия
    latin: "Cheboksary",
    nom: "Чебоксары",
    prep: "Чебоксарах",
    gen: "Чебоксар",
    acc: "Чебоксары",
    region: "Чувашия",
    regionPrep: "Чувашии",
    setting: "на правом берегу Волги, у Чебоксарского водохранилища",
    signature: "Водохранилище смягчает лето и осень, а зимой, после ледостава, этот эффект исчезает почти полностью",
    second: "Правый берег поднят над водой, и ветер вдоль Волги на набережной сильнее, чем в кварталах выше по склону",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    pl: true,
    climate: "умеренно континентальный",
  },
  "tula": {
    // Тула · 482 873 · Тульская область
    latin: "Tula",
    nom: "Тула",
    prep: "Туле",
    gen: "Тулы",
    acc: "Тулу",
    region: "Тульская область",
    regionPrep: "Тульской области",
    setting: "на Упе, на Среднерусской возвышенности южнее Москвы",
    signature: "Погода почти всегда та же, что в Москве, но зима холоднее на градус-два: городского острова тепла такого размера здесь нет",
    second: "Весна и осень проходят через ноль много раз, и гололёд здесь — более частое явление, чем устойчивый мороз",
    river: "Упа",
    riverPrep: "Упе",
    riverGen: "Упы",
    climate: "умеренно континентальный",
  },
  "kaliningrad": {
    // Калининград · 475 056 · Калининградская область
    latin: "Kaliningrad",
    nom: "Калининград",
    prep: "Калининграде",
    gen: "Калининграда",
    acc: "Калининград",
    region: "Калининградская область",
    regionPrep: "Калининградской области",
    setting: "на Преголе, в тридцати километрах от Балтики, на самом западе страны",
    signature: "Климат здесь морской, самый мягкий в России: зима чаще нулевая, чем морозная, а снег ложится и сходит по нескольку раз",
    second: "Осень и начало зимы — время штормов с запада, и именно ветер, а не температура, определяет здесь погоду",
    river: "Преголя",
    riverPrep: "Преголе",
    riverGen: "Преголи",
    climate: "морской",
  },
  "kursk": {
    // Курск · 448 733 · Курская область
    latin: "Kursk",
    nom: "Курск",
    prep: "Курске",
    gen: "Курска",
    acc: "Курск",
    region: "Курская область",
    regionPrep: "Курской области",
    setting: "на Среднерусской возвышенности у впадения Тускари в Сейм, в лесостепи",
    signature: "Лето тёплое и сухое, с грозами, а осадки распределены так, что майская засуха здесь — обычное явление",
    second: "Зима умеренная и неустойчивая: за месяц температура может несколько раз пройти через ноль, и снег сходит не один раз",
    river: "Сейм",
    riverPrep: "Сейме",
    riverGen: "Сейма",
    climate: "умеренно континентальный",
  },
  "stavropol": {
    // Ставрополь · 433 931 · Ставропольский край
    latin: "Stavropol",
    nom: "Ставрополь",
    prep: "Ставрополе",
    gen: "Ставрополя",
    acc: "Ставрополь",
    region: "Ставропольский край",
    regionPrep: "Ставропольском крае",
    setting: "на Ставропольской возвышенности, на высоте около шестисот метров над морем",
    signature: "Высота делает своё: лето здесь прохладнее, чем в степи вокруг, а ветер почти не прекращается",
    second: "Зимой при вторжении холода с севера случается гололёд и налипание мокрого снега — следствие высоты, а не широты",
    climate: "умеренно континентальный",
  },
  "bryansk": {
    // Брянск · 427 236 · Брянская область
    latin: "Bryansk",
    nom: "Брянск",
    prep: "Брянске",
    gen: "Брянска",
    acc: "Брянск",
    region: "Брянская область",
    regionPrep: "Брянской области",
    setting: "на Десне, в полесье на западе европейской части России",
    signature: "Атлантические циклоны доходят сюда почти без ослабления, поэтому зима мягче и пасмурнее, чем восточнее",
    second: "Леса вокруг держат влагу, и туманы здесь обычнее, чем в открытой лесостепи южнее",
    river: "Десна",
    riverPrep: "Десне",
    riverGen: "Десны",
    climate: "умеренно континентальный",
  },
  "tver": {
    // Тверь · 420 065 · Тверская область
    latin: "Tver",
    nom: "Тверь",
    prep: "Твери",
    gen: "Твери",
    acc: "Тверь",
    region: "Тверская область",
    regionPrep: "Тверской области",
    setting: "в верхнем течении Волги, у впадения Тверцы, между Москвой и Санкт-Петербургом",
    signature: "Город стоит на пути балтийских циклонов, и зима здесь пасмурная и снежная, с частыми оттепелями",
    second: "Волга в верхнем течении узкая и замерзает рано, поэтому весеннее половодье проходит быстро и резко",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "умеренно континентальный",
  },
  "magnitogorsk": {
    // Магнитогорск · 413 351 · Челябинская область
    latin: "Magnitogorsk",
    nom: "Магнитогорск",
    prep: "Магнитогорске",
    gen: "Магнитогорска",
    acc: "Магнитогорск",
    region: "Челябинская область",
    regionPrep: "Челябинской области",
    setting: "на обоих берегах Урала у подножия горы Магнитной, на границе Европы и Азии",
    signature: "Степь открыта, и зимой ветер при морозе даёт метель, а летом — пыльную мглу",
    second: "При тихой антициклонической погоде зимой над городом встаёт инверсия, и воздух не обменивается сутками",
    river: "Урал",
    riverPrep: "Урале",
    riverGen: "Урала",
    climate: "резко континентальный",
  },
  "ivanovo": {
    // Иваново · 406 113 · Ивановская область
    latin: "Ivanovo",
    nom: "Иваново",
    prep: "Иваново",
    gen: "Иваново",
    acc: "Иваново",
    region: "Ивановская область",
    regionPrep: "Ивановской области",
    setting: "на Уводи, в центре Волго-Окского междуречья",
    signature: "Зима снежная и пасмурная, а оттепели доходят сюда с запада ослабленными и быстро сменяются морозом",
    second: "Лето умеренно тёплое, и большая часть осадков выпадает именно в тёплую половину года, грозовыми полосами",
    river: "Уводь",
    riverPrep: "Уводи",
    riverGen: "Уводи",
    climate: "умеренно континентальный",
  },
  "nizhny-tagil": {
    // Нижний Тагил · 381 116 · Свердловская область
    latin: "Nizhny Tagil",
    nom: "Нижний Тагил",
    prep: "Нижнем Тагиле",
    gen: "Нижнего Тагила",
    acc: "Нижний Тагил",
    region: "Свердловская область",
    regionPrep: "Свердловской области",
    setting: "в долине Тагила на восточном склоне Среднего Урала, в окружении невысоких хребтов",
    signature: "Долина собирает холодный воздух, и зимой утренний мороз здесь сильнее, чем на окрестных высотах",
    second: "Осадков больше, чем в Зауралье: хребет западнее заставляет атлантический воздух отдавать влагу на подъёме",
    river: "Тагил",
    riverPrep: "Тагиле",
    riverGen: "Тагила",
    climate: "континентальный",
  },
  "ulan-ude": {
    // Улан-Удэ · 360 278 · Бурятия
    latin: "Ulan-Ude",
    nom: "Улан-Удэ",
    prep: "Улан-Удэ",
    gen: "Улан-Удэ",
    acc: "Улан-Удэ",
    region: "Бурятия",
    regionPrep: "Бурятии",
    setting: "в долине Селенги при впадении Уды, в котловине между хребтами Забайкалья",
    signature: "Зима здесь одна из самых солнечных и самых морозных в стране: антициклон стоит месяцами, снега мало, а мороз держится ниже двадцати",
    second: "Лето короткое, и почти все осадки выпадают в июле и августе — до этого стоит сушь",
    river: "Селенга",
    riverPrep: "Селенге",
    riverGen: "Селенги",
    climate: "резко континентальный",
  },
  "vladimir": {
    // Владимир · 357 024 · Владимирская область
    latin: "Vladimir",
    nom: "Владимир",
    prep: "Владимире",
    gen: "Владимира",
    acc: "Владимир",
    region: "Владимирская область",
    regionPrep: "Владимирской области",
    setting: "на высоком левом берегу Клязьмы, на краю Мещёрской низменности",
    signature: "Погода близка к московской, но без её острова тепла: ночью зимой здесь холоднее на два-три градуса",
    second: "Склон к Клязьме крут, и в пойме ночью скапливается холодный воздух, а туман стоит дольше, чем в верхнем городе",
    river: "Клязьма",
    riverPrep: "Клязьме",
    riverGen: "Клязьмы",
    vo: true,
    climate: "умеренно континентальный",
  },
  "arkhangelsk": {
    // Архангельск · 349 742 · Архангельская область
    latin: "Arkhangel’sk",
    nom: "Архангельск",
    prep: "Архангельске",
    gen: "Архангельска",
    acc: "Архангельск",
    region: "Архангельская область",
    regionPrep: "Архангельской области",
    setting: "в устье Северной Двины, в сорока километрах от Белого моря, у самого Полярного круга",
    signature: "Лето короткое и прохладное, зато белые ночи в июне почти не темнеют, а полярная ночь в декабре оставляет меньше четырёх часов света",
    second: "Белое море задерживает весну: лёд в устье стоит до мая, и прогрев идёт медленнее, чем в глубине материка",
    river: "Северная Двина",
    riverPrep: "Северной Двине",
    riverGen: "Северной Двины",
    sea: "Белое море",
    seaPrep: "Белом море",
    climate: "умеренный с чертами субарктического",
  },
  "chita": {
    // Чита · 349 005 · Забайкальский край
    latin: "Chita",
    nom: "Чита",
    prep: "Чите",
    gen: "Читы",
    acc: "Читу",
    region: "Забайкальский край",
    regionPrep: "Забайкальском крае",
    setting: "в котловине при впадении Читы в Ингоду, между хребтами Яблоновым и Черским",
    signature: "Котловина и зимний антициклон вместе дают здесь мороз сильнее, чем в любом городе той же широты: средняя январская около минус двадцати пяти",
    second: "Осадков мало и почти все летом, поэтому снега зимой немного, а воздух сухой даже при сильном морозе",
    river: "Ингода",
    riverPrep: "Ингоде",
    riverGen: "Ингоды",
    climate: "резко континентальный",
  },
  "belgorod": {
    // Белгород · 345 289 · Белгородская область
    latin: "Belgorod",
    nom: "Белгород",
    prep: "Белгороде",
    gen: "Белгорода",
    acc: "Белгород",
    region: "Белгородская область",
    regionPrep: "Белгородской области",
    setting: "на Северском Донце, на меловых склонах южной части Среднерусской возвышенности",
    signature: "Это один из самых солнечных городов Центральной России, и лето здесь суше и жарче, чем севернее",
    second: "Зима короткая и неустойчивая: мороз сменяется оттепелью, а снежный покров нередко сходит в середине сезона",
    river: "Северский Донец",
    riverPrep: "Северском Донце",
    riverGen: "Северского Донца",
    climate: "умеренно континентальный",
  },
  "kaluga": {
    // Калуга · 340 851 · Калужская область
    latin: "Kaluga",
    nom: "Калуга",
    prep: "Калуге",
    gen: "Калуги",
    acc: "Калугу",
    region: "Калужская область",
    regionPrep: "Калужской области",
    setting: "на левом берегу Оки, на Среднерусской возвышенности юго-западнее Москвы",
    signature: "Атлантические циклоны приходят сюда раньше, чем в Москву, поэтому оттепель и снегопад начинаются здесь на несколько часов раньше",
    second: "Весной Ока разливается, и пойменная часть города каждый год оказывается в зоне подтопления",
    river: "Ока",
    riverPrep: "Оке",
    riverGen: "Оки",
    climate: "умеренно континентальный",
  },
  "smolensk": {
    // Смоленск · 330 025 · Смоленская область
    latin: "Smolensk",
    nom: "Смоленск",
    prep: "Смоленске",
    gen: "Смоленска",
    acc: "Смоленск",
    region: "Смоленская область",
    regionPrep: "Смоленской области",
    setting: "на Днепре, на Смоленско-Московской возвышенности у западной границы страны",
    signature: "Влияние Атлантики здесь сильнее, чем где-либо в Центральной России: зима мягкая и пасмурная, с оттепелями почти каждый месяц",
    second: "Возвышенность добавляет осадков — их больше семисот миллиметров в год, больше, чем в Москве",
    river: "Днепр",
    riverPrep: "Днепре",
    riverGen: "Днепра",
    climate: "умеренно континентальный",
  },
  "sochi": {
    // Сочи · 327 608 · Краснодарский край
    latin: "Sochi",
    nom: "Сочи",
    prep: "Сочи",
    gen: "Сочи",
    acc: "Сочи",
    region: "Краснодарский край",
    regionPrep: "Краснодарском крае",
    setting: "узкой полосой между Чёрным морем и Главным Кавказским хребтом",
    signature: "Хребет закрывает город от северного холода, а море греет его зимой: это единственные в России субтропики, где январь остаётся выше плюс пяти",
    second: "Осадков здесь больше полутора тысяч миллиметров в год, и большая их часть приходится на холодный сезон, а не на лето",
    sea: "Чёрное море",
    seaPrep: "Чёрном море",
    climate: "влажный субтропический",
  },
  "volzhsky": {
    // Волжский · 323 293 · Волгоградская область
    latin: "Volzhsky",
    nom: "Волжский",
    prep: "Волжском",
    gen: "Волжского",
    acc: "Волжский",
    region: "Волгоградская область",
    regionPrep: "Волгоградской области",
    setting: "на левом берегу Волги напротив Волгограда, у начала Волго-Ахтубинской поймы",
    signature: "Левобережье открыто степи и полупустыне, и сухой восточный ветер доходит сюда без всякого препятствия",
    second: "Пойма рядом с городом даёт летом ночную прохладу и туман, которых нет на правом берегу",
    river: "Волга",
    riverPrep: "Волге",
    riverGen: "Волги",
    climate: "засушливый континентальный",
  },
  "saransk": {
    // Саранск · 318 841 · Мордовия
    latin: "Saransk",
    nom: "Саранск",
    prep: "Саранске",
    gen: "Саранска",
    acc: "Саранск",
    region: "Мордовия",
    regionPrep: "Мордовии",
    setting: "на Инсаре, на западном склоне Приволжской возвышенности в лесостепи",
    signature: "Зима умеренно морозная и снежная, а лето тёплое с грозами — год здесь проходит без крайностей",
    second: "Весенние заморозки затягиваются до середины мая, и это главный погодный риск для садов вокруг города",
    river: "Инсар",
    riverPrep: "Инсаре",
    riverGen: "Инсара",
    climate: "умеренно континентальный",
  },
  "cherepovets": {
    // Череповец · 315 738 · Вологодская область
    latin: "Cherepovets",
    nom: "Череповец",
    prep: "Череповце",
    gen: "Череповца",
    acc: "Череповец",
    region: "Вологодская область",
    regionPrep: "Вологодской области",
    setting: "при впадении Ягорбы в Шексну, у Рыбинского водохранилища",
    signature: "Водохранилище рядом работает как малое море: осень мягче, весна холоднее, а ветер над открытой водой сильнее",
    second: "Зимой при безветрии в долине встаёт инверсия, и воздух промышленного города не обменивается сутками",
    river: "Шексна",
    riverPrep: "Шексне",
    riverGen: "Шексны",
    climate: "умеренно континентальный",
  },
  "vologda": {
    // Вологда · 312 420 · Вологодская область
    latin: "Vologda",
    nom: "Вологда",
    prep: "Вологде",
    gen: "Вологды",
    acc: "Вологду",
    region: "Вологодская область",
    regionPrep: "Вологодской области",
    setting: "на реке Вологде, в таёжной зоне севера европейской части России",
    signature: "Зима долгая и снежная, с устойчивым покровом от ноября до апреля, а лето короткое и прохладное",
    second: "Белые ночи в июне здесь уже заметны, а в декабре светлого времени остаётся около шести часов",
    river: "Вологда",
    riverPrep: "Вологде",
    riverGen: "Вологды",
    climate: "умеренно континентальный",
  },
  "kurgan": {
    // Курган · 309 285 · Курганская область
    latin: "Kurgan",
    nom: "Курган",
    prep: "Кургане",
    gen: "Кургана",
    acc: "Курган",
    region: "Курганская область",
    regionPrep: "Курганской области",
    setting: "на Тоболе, в южной части Западно-Сибирской равнины, в лесостепи",
    signature: "Равнина открыта с юга и с севера, поэтому здесь сходятся и сибирский мороз, и казахстанская жара",
    second: "Весной Тобол даёт одно из самых больших половодий региона: вода приходит с юга, из казахстанских степей, раньше местного таяния",
    river: "Тобол",
    riverPrep: "Тоболе",
    riverGen: "Тобола",
    climate: "континентальный",
  },
  "vladikavkaz": {
    // Владикавказ · 306 258 · Северная Осетия
    latin: "Vladikavkaz",
    nom: "Владикавказ",
    prep: "Владикавказе",
    gen: "Владикавказа",
    acc: "Владикавказ",
    region: "Северная Осетия",
    regionPrep: "Северной Осетии",
    setting: "на Тереке у самого входа в Дарьяльское ущелье, на высоте около семисот метров",
    signature: "Горы рядом меняют всё: осадков здесь больше девятисот миллиметров — вдвое больше, чем в степи севернее",
    second: "Зимой с гор спускается фён, и температура за несколько часов поднимается на десять градусов и выше",
    river: "Терек",
    riverPrep: "Тереке",
    riverGen: "Терека",
    vo: true,
    climate: "умеренно континентальный горный",
  },
  "orel": {
    // Орёл · 303 696 · Орловская область
    latin: "Orël",
    nom: "Орёл",
    prep: "Орле",
    gen: "Орла",
    acc: "Орёл",
    region: "Орловская область",
    regionPrep: "Орловской области",
    setting: "при впадении Орлика в Оку, на Среднерусской возвышенности",
    signature: "Год здесь проходит мягче, чем восточнее: зима умеренная с оттепелями, лето тёплое без крайней жары",
    second: "Весной малые реки вскрываются быстро, и подъём воды в черте города проходит за несколько суток",
    river: "Ока",
    riverPrep: "Оке",
    riverGen: "Оки",
    climate: "умеренно континентальный",
  },
  "surgut": {
    // Сургут · 300 367 · Ханты-Мансийский автономный округ
    latin: "Surgut",
    nom: "Сургут",
    prep: "Сургуте",
    gen: "Сургута",
    acc: "Сургут",
    region: "Ханты-Мансийский автономный округ",
    regionPrep: "Ханты-Мансийском автономном округе",
    setting: "на правом берегу Оби, в среднетаёжной зоне Западной Сибири",
    signature: "Зима здесь по-настоящему длинная: мороз держится с ноября по март, а средняя январская опускается ниже минус двадцати",
    second: "Лето короткое, но белые ночи в июне не дают стемнеть, зато в декабре светло меньше шести часов",
    river: "Обь",
    riverPrep: "Оби",
    riverGen: "Оби",
    climate: "субарктический континентальный",
  },
};

/** Das Tor dieser Schicht, und der einzige Ort, an dem es formuliert ist: russische Sprache UND
 *  russischer Ort UND kein maskierter Zwilling UND ein Eintrag in der Tabelle. Fehlt eines davon,
 *  antwortet `ruCityCopy` mit `undefined` und der Aufrufer rendert wie zuvor — das Risiko dieser
 *  Schicht ist damit nach oben begrenzt: schlimmstenfalls FEHLT ein Absatz, nie erscheint ein
 *  falscher. Der Zwillingsflag muss mitgeprüft werden, weil ein maskierter Ort denselben Slug
 *  trägt und der Eintrag dann einen ANDEREN Ort beschreiben würde
 *  ([[slug-gehoert-einem-anderen-ort]]). */
export function ruCityFacts(
  lang: PageLang | string,
  place: { countryCode?: string; slug?: string; shadowed?: boolean },
): RuCityFacts | undefined {
  if (lang !== "ru") return undefined;
  if ((place.countryCode ?? "").toUpperCase() !== "RU") return undefined;
  if (place.shadowed) return undefined;
  const slug = place.slug;
  if (!slug) return undefined;
  return RU_CITY_FACTS[slug];
}

/** Die Zahl, die der Indexboden setzt (robots.ts: `SECONDARY_CITY_MIN_POP`), hier benannt, damit
 *  der Wächter sie nicht erneut herleiten muss: eine Zeile über 50.000 trägt Prosa auf den
 *  Nebenansichten, was der Gazetteer sonst über sie sagt. Live gemessen am 09.10.2026 an
 *  Чусовой (50.205, Index) gegen Дивногорск (30.018, noindex). */
export const RU_SECONDARY_FLOOR = 50_000;
