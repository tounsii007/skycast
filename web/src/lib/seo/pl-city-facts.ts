// ── POLSKIE MIEJSCOWOŚCI, WYŁĄCZNIE DLA JĘZYKA POLSKIEGO ───────────────────────────────────
//
// Stałe fakty o miejscu – województwo, typ krajobrazu, własne położenie, woda tam, gdzie ona
// jest, oraz FORMY ODMIENIONE nazwy. Tabela zasila WYŁĄCZNIE język `pl` i WYŁĄCZNIE Polskę
// (patrz PL_CC). Żaden inny język i żaden inny kraj jej nie czyta, i nic się tu nie tłumaczy:
// to jest dokładnie zlecenie z 09.10.2026 – poprawić polskie strony polskich miejscowości, bez
// pozostałych trzydziestu trzech języków i bez polskich stron miejscowości zagranicznych.
// Zmiana wspólnych szablonów (i18n-seo, city-vertical-context) zrobiłaby właśnie to drugie.
//
// Siostrzane warstwy: nl-city-facts, de-city-facts, fr-city-facts. Ten sam wzorzec domu,
// świadomie – z jednym dodatkiem, którego żadna z nich nie potrzebowała, i to on jest sednem
// tego pliku. Patrz niżej.
//
// ── POLSKI MA SIEDEM PRZYPADKÓW, A SZABLON ICH NIE ZNA ─────────────────────────────────────
//
// To nie jest uwaga stylistyczna, to BŁĄD GRAMATYCZNY, który 09.10.2026 stoi na produkcji w
// H1 każdej polskiej strony miejscowości. Zmierzone na żywo:
//
//     <h1>Pogoda w Zakopane, Polska</h1>          powinno być: w Zakopanem
//     <h1>Pogoda w Kluczbork, Polska</h1>         powinno być: w Kluczborku
//     <h1>Pogoda w Koło, Polska</h1>              powinno być: w Kole
//     <h1>Pogoda w Kościan, Polska</h1>           powinno być: w Kościanie
//     <meta ...>Pogoda na żywo dla Radom, Polska  powinno być: dla Radomia
//
// Wspólny szablon `pl` w i18n-seo radzi sobie z tym obejściem „w mieście {c}” – miejscownik
// bierze słowo „miasto”, a nazwa zostaje w mianowniku. Gramatycznie to przechodzi i jest to
// rozwiązanie uczciwe dla szablonu, który musi obsłużyć 1,15 mln miejscowości na świecie. Ale
// ma dwie wady, i druga jest cięższa od pierwszej:
//
//   1. CZYTA SIĘ JAK MASZYNA. Polak nie mówi „pogoda w mieście Radom”, mówi „pogoda w
//      Radomiu”. Dwaj z dziesięciu liderów polskiej SERP-y odmieniają („Pogoda w Radomiu” –
//      InfoMeteo, „Prognoza pogody w Radomiu” – Meteoprog); żaden nie pisze „w mieście”.
//   2. TWIERDZI, ŻE MIEJSCE JEST MIASTEM. W korpusie 249 polskich adresów z sitemapy są
//      gminy (gmina-police, gmina-gryfino, gmina-nowogard), są DZIELNICE (Mokotów, Wrzeszcz,
//      Fordon, Psie Pole) i są miejscowości poniżej dwóch tysięcy mieszkańców. „W mieście
//      Mokotów” jest nieprawdą dwa razy. To ta sama pułapka, którą kampania amerykańska
//      zmierzyła na 1 944 miejscach („The city lies...” nad wsiami) i holenderska na 230.
//
// Dlatego ta tabela nosi pole `wLoc` – CAŁĄ grupę przyimkową, nie nazwę do złożenia. Powód
// jest zmierzony i pochodzi z kampanii francuskiej: tam szablon składał „à ” + nazwę i
// wyprodukował „à Le Kram” zamiast „au Kram”. Po polsku ryzyko jest WIĘKSZE, bo zmienia się
// nie tylko końcówka, ale i sam przyimek:
//
//     w Radomiu · w Łodzi · w Katowicach · w Zakopanem · w Śródmieściu
//     we Wrocławiu · we Włocławku          <- „we” przed zbitką spółgłoskową
//     na Mokotowie · na Woli · na Bielanach · na Ochocie · na Pradze-Południe
//     na Psim Polu · we Wrzeszczu · w Fordonie
//
// Żadna reguła nie wyprowadzi „na Woli” z „Wola”, a „w Zakopanem” z „Zakopane”. Piszemy to
// ręcznie, raz, i wtedy jest dobrze – zamiast osiemnaście razy prawie dobrze.
//
// ── CZEGO SZUKA POLSKIE WYSZUKIWANIE, ZMIERZONE 09.10.2026 ─────────────────────────────────
//
// Trzy narzędzia: autouzupełnianie Google (`www.google.com/complete/search`, hl=pl, gl=pl) dla
// WSZYSTKICH 249 polskich adresów z sitemapy – wróciły 249 list, nie próbka; Trendy Google PL
// za dwanaście miesięcy, zawsze PIĘĆ HASEŁ W JEDNEJ SERII (dwie liczby z dwóch serii nie mówią
// o sobie nic); oraz dziesięć pierwszych tytułów polskiej SERP-y.
//
//   JUTRO            178 z 249 list, mediana pozycji 3. W Trendach `pogoda jutro` 62,0 przy
//                    `pogoda dzisiaj` 4,8 i `pogoda dziś` 3,1 – W TEJ SAMEJ SERII. To
//                    największe słowo oczekiwania w tym języku, z dużym marginesem.
//   DŁUGOTERMINOWA   166 z 249, MEDIANA POZYCJI 2 – najwyżej plasowany modyfikator w całym
//                    korpusie. Trendy: 54,6. Trzy z dziesięciu tytułów SERP-y go noszą, w tym
//                    wynik numer jeden („Pogoda długoterminowa Radom na 16, 25 i 45 dni”).
//   GODZINOWA        159 z 249, mediana 6. Prawdziwe pytanie, nie kalka.
//   16 DNI           64 z 249 – i to jest USTALENIE ODWROTNE do holenderskiego. Tam „14 dagen”
//                    stało na pozycji pierwszej w 186 z 199 list i „16” było niemiecką kalką.
//                    W Polsce jest dokładnie na odwrót, i mówią to cztery niezależne pomiary:
//                      • w jednej serii Trendów `pogoda 16 dni` 4,5 przy `pogoda 14 dni` 1,1
//                      • zapytane wprost („pogoda {miasto} 1”) – `16 dni` mediana pozycji 1,
//                        `14 dni` mediana 2
//                      • w jednej przestrzeni prefiksu („pogoda {miasto} na ”) – `16 dni`
//                        16 z 22 na medianie 4, `14 dni` 14 z 22 na medianie 7
//                      • w SERP-ie: dwa tytuły z „16 dni”, ZERO z „14”
//                    Nasz wspólny szablon mówi „16-dniowa” i to jest DOBRE SŁOWO. Problem jest
//                    inny, patrz pl-city-copy: do SERP-y nie dociera nigdy.
//   RADAR            110 z 249. Trendy, jedna seria: `radar burz` 12,2 · `radar opadów` 10,2 ·
//                    `burze` 4,2 · `mapa opadów` 0,9 · `ostrzeżenia pogodowe` 0,0. A zapytane
//                    wprost, „radar burz {miasto}” uzupełnia się na `burzowy` w 16 z 22 list,
//                    MEDIANA POZYCJI 1 – polska forma to `radar burzowy`, nie „radar burz”.
//   MARKI            interia 156 · meteo 56 · accuweather 38 · onet 16 · icm 14 · tvn meteo 14 ·
//                    yr 6 · imgw 5 · wp 3. Rynek markowy, jak brytyjski.
//
// ── CZTERY SŁOWA, KTÓRE ZNACZĄ COŚ INNEGO, NIŻ SIĘ WYDAJE ──────────────────────────────────
//
//   klimat <miasto>  TO JEST KLIMATYZACJA. Zapytane dla 22 miast: 6 list pustych, a resztę
//                    wypełniają `klimatyzacja`, `klimatyzacje`, `auto`, `serwis`, `firma`,
//                    `sklep`, `restauracja`, `eko`. Dokładnie ta sama pułapka, co holenderskie
//                    „klimaat <stad>” (tam: polityka). W Trendach `klimat` 2,8 przy
//                    `temperatura` 41,2 – w jednej serii. Szablony klimatyczne mówią więc
//                    „miesiąc po miesiącu” i „średnie temperatury”, nie „klimat”.
//   fotowoltaika     TO JEST HANDEL. 22 listy, 2 puste, a treść to `dofinansowanie`, `sklep`,
//     <miasto>       `praca`, `firmy`, `hurtownia`, `cena`, `opinie` – instalatorzy, nie
//                    pogoda. Ta sama lekcja, co „hooikoorts <stad>” po holendersku (lekarze).
//                    Strona PV nie może więc prowadzić tym słowem.
//   pyłki <miasto>   63 Z 85 LIST PUSTYCH, a „alergia pyłkowa <miasto>” – 85 z 85 pustych. To
//                    jest uczciwe ustalenie NEGATYWNE: pyłek z nazwą miejscowości prawie nie
//                    ma popytu. Co go ma, to CZASOWNIK: polska SERP-a i „ludzie pytają także”
//                    mówią „co teraz pyli”, „co dziś pyli w Krakowie”, „pylenie <miasto>
//                    dzisiaj”, „stężenie pyłków”. Nasz opis wymienia natomiast OLIWKĘ, która w
//                    Polsce nie rośnie – to ta sama „ambrosia” co po holendersku.
//   średnia          15 Z 22 LIST PUSTYCH. Jako fraza z nazwą miejscowości to hasło nie nosi;
//     temperatura    `temperatura gleby <miasto>` nosi (5 z 22 pustych, `prognoza` na medianie
//     <miasto>       3), i dlatego tytuł rolniczy prowadzi właśnie nią.
//
// TYPOGRAFIA: polski używa tu półpauzy ze spacjami ( – ), nigdy pauzy, i prostego apostrofu.
// Cudzysłowy w komentarzach są polskie („ ”). Strażnik lib/seo/typography.guard NIE rozpoznaje
// tego pliku jako polskiego – jego wykrywanie języka idzie po bloku `pl: {` albo po nazwie
// pliku kończącej się na `pl.ts`, a to nie jest ani jedno, ani drugie. Dokładnie ta pułapka, co
// w kampanii francuskiej i holenderskiej; typografia musi tu zgadzać się z ręki, a
// pl-city-copy.guard.test.ts jej pilnuje.
import { slugify } from "@/lib/slug";

/** Kod kraju, za który stoi tu „Polska” – i jest on dokładnie jeden.
 *
 *  Po polsku nie ma tu pułapki, którą miał holenderski: `lang-country.ts` liczy pod `pl`
 *  TYLKO ["PL"], bo polski nie jest językiem urzędowym żadnego drugiego kraju. Mimo to zbiór
 *  zostaje i brama go czyta – gdyby kiedyś ktoś dopisał tam drugi kod, ta warstwa nie wyleje
 *  się po cichu na obce województwa i obcą służbę meteorologiczną. Strażnik testuje przypadki
 *  NEGATYWNE (CZ, SK, UA, LT, BY, DE), nie pozytywne. */
export const PL_CC: ReadonlySet<string> = new Set(["PL"]);

/** Typ krajobrazu, który w Polsce decyduje o pogodzie miejsca. TYP, nie temperatura: jest
 *  prawdziwy przy każdym przejściu robota i się nie starzeje.
 *
 *  DLACZEGO OSIEM, A NIE JEDEN. Holandia ma jeden klimat i siedem krajobrazów; Polska leży na
 *  granicy wpływu morskiego i kontynentalnego, i to przejście jest jej głównym faktem
 *  pogodowym – od zachodu, gdzie zima jest atlantycka, do Suwalszczyzny, gdzie jest
 *  kontynentalna. Pole, które tego nie rozróżnia, nie rozróżnia niczego, a pole, które nie
 *  rozróżnia niczego, wyprodukowało we warstwie francuskiej 841 akapitów identycznych co do
 *  słowa. */
export type Strefa =
  | "baltyk"      // wybrzeże Bałtyku i jego bezpośrednie zaplecze
  | "pojezierze"  // młoda morena jeziorna – Pomorze, Warmia, Mazury, Wielkopolskie jeziora
  | "nizina"      // niziny środkowe – Mazowsze, Wielkopolska, Kujawy, dolina Odry
  | "wyzyna"      // wyżyny południowe – Małopolska, Lubelska, Świętokrzyska, Jura
  | "slask"       // Górnośląski okręg przemysłowy: własny reżim powietrza i miejskiego ciepła
  | "sudety"      // Sudety i ich pogórze
  | "karpaty"     // Karpaty, Beskidy, Tatry i pogórze karpackie
  | "wschod";     // kontynentalny wschód – Podlasie, Suwalszczyzna, wschodnie Mazowsze

export interface PlMiejsceFakty {
  /** Województwo, tak jak je pisze polska SERP-a – małą literą, bez słowa „województwo”.
   *
   *  STOI W PROZIE, NIGDY W TYTULE, i to jest pomiar, nie niechlujstwo. Z dziesięciu
   *  pierwszych tytułów na „pogoda radom” województwo nosi JEDEN (MSN: „Prognoza pogody:
   *  Radom, Woj Mazowieckie”); dziewięć go nie nosi. W autouzupełnianiu nazwy województw
   *  pojawiają się za to realnie – `dolnośląskie` 8, `lubelskie` 8, `mazowieckie` 7,
   *  `śląskie` 5, `podkarpackie` 5, `wielkopolskie` 5, razem około 45 wystąpień na medianie
   *  pozycji 5 – więc czytelnik ma z tego pożytek i warstwa to nosi. Ale nie w tytule, gdzie
   *  budżet wynosi 49 jednostek i każda z nich jest policzona. */
  woj: string;
  /** PEŁNA grupa przyimkowa miejscownika: „w Radomiu”, „we Wrocławiu”, „na Mokotowie”,
   *  „w Zakopanem”. Z przyimkiem, bo przyimek też się zmienia – patrz nagłówek pliku.
   *  Gotowa do wstawienia w zdanie; szablon nigdy jej nie składa. */
  wLoc: string;
  /** Dopełniacz nazwy, bez przyimka: „Radomia”, „Wrocławia”, „Łodzi”, „Katowic”, „Woli”.
   *  Dla zwrotów „prognoza dla {gen}”, „miesiąc po miesiącu dla {gen}”. */
  gen: string;
  /** Poprawna polska nazwa, TYLKO tam, gdzie baza miejscowości ma inną.
   *
   *  Baza idzie z GeoNames i dla Polski jest w większości już polska (Kraków, Łódź, Gdańsk),
   *  ale nie wszędzie: „Bielsko-Biala” bez ogonka, „Białołeka” bez ę, „Jastrzębie Zdrój” bez
   *  łącznika. („Warsaw” łapie już place-i18n i daje „Warszawa”.) Trzymamy poprawkę TUTAJ, a
   *  nie w place-name-fixes: ten plik obsługuje wszystkie trzydzieści cztery języki, a to
   *  zlecenie dotyczy polskiego. Brama i tak czyta tylko polskie strony. */
  nazwa?: string;
  /** RODZAJ MIEJSCA, i stoi tu, bo szablon go nie widzi.
   *
   *  Nieobecny = miejscowość samodzielna, i wtedy szablon nie nazywa jej wcale – ani „miasto”,
   *  ani „wieś”. Obecny mówi, czym jest: `dzielnica` (Mokotów, Wrzeszcz, Fordon, Psie Pole) i
   *  `gmina` (gmina-police, gmina-gryfino). Piętnaście z osiemdziesięciu czterech miejsc tej
   *  pierwszej partii to DZIELNICE, więc nie jest to przypadek skrajny, lecz jedno na sześć. */
  rodzaj?: "dzielnica" | "gmina";
  /** Miejscowość nadrzędna dzielnicy, w dopełniaczu: „Warszawy”, „Gdańska”, „Wrocławia”.
   *  Obowiązkowa, gdy `rodzaj` to „dzielnica” – strażnik tego pilnuje. Bez niej akapit o
   *  Mokotowie nie mówi, gdzie Mokotów leży, a to jest jedyna rzecz, którą czytelnik dzielnicy
   *  naprawdę chce wiedzieć. */
  wMiescie?: string;
  strefa: Strefa;
  /** GRUPA PRZYIMKOWA, która lokuje miejsce, gotowa do postawienia po przecinku: „nad Wisłą, u
   *  wylotu doliny”. Nigdy zdanie, nigdy forma osobowa – wstawia się ją w zdania, których
   *  podmiot stoi gdzie indziej.
   *
   *  OBOWIĄZKOWA W KAŻDYM SZABLONIE, i to wymóg konstrukcyjny, nie upodobanie. We warstwie
   *  francuskiej pierwsza wersja dała 841 akapitów identycznych co do słowa na 3 003, bo
   *  trzydzieści trzy gminy dzieliły departament, region i typ klimatu. W Polsce ryzyko jest
   *  takie samo: piętnaście miast Górnego Śląska dzieli województwo ORAZ strefę, a trzynaście
   *  dzielnic Warszawy dzieli jeszcze miasto nadrzędne. Własne położenie jest jedyną rzeczą,
   *  która je rozdziela. */
  polozenie: string;
  /** Woda, PRZY KTÓREJ miejsce leży, w mianowniku: „Wisła”, „Odra”, „Brda”, „Bałtyk”.
   *  Nieobecna tam, gdzie jej nie ma – reguła poprawia, nie wymyśla.
   *
   *  Powód, by ją mieć, jest zmierzony: „stan wody <miasto>” ma 12 z 22 list pustych, ale tam,
   *  gdzie nosi, NAZYWA RZEKĘ – „stan wody Wisły”, „stan wody w Brdzie”. Tak samo
   *  „temperatura wody <miasto>” (13 z 22 pustych, a treść to Brda w Bydgoszczy i Dojlidy w
   *  Białymstoku). Wypełniane ręcznie i nigdy nie wyprowadzane z `polozenie`: regex na „Wisła”
   *  złapie Stalową Wolę, która nad Wisłą nie leży, a „kanał” złapie Kanał Gliwicki. */
  woda?: string;
  /** Dopełniacz nazwy wody, do zwrotów „stan wody {wodaGen}”: „Wisły”, „Odry”, „Brdy”. */
  wodaGen?: string;
  /** JEDNA cecha pogodowa, która należy do TEGO miejsca i do żadnego innego. Pełne zdanie
   *  główne, z wielkiej litery i BEZ kropki – ten sam kontrakt, co STREFA_MECHANIKA, żeby
   *  mogła stać wszędzie tam, gdzie tamta.
   *
   *  PO CO TO POLE ISTNIEJE, i jest to pomiar, nie gust. Pierwsza wersja warstwy holenderskiej
   *  miała tylko `streek` jako mechanikę, a sonda po wszystkich parach miast zmierzyła
   *  pokrycie w sześciowyrazowych ciągach: szczyt 54,8 %, mediana 16,1 %. Kampania niemiecka
   *  trzyma granicę 33 %. Przyczyna jest strukturalna i po polsku ostrzejsza: piętnaście miast
   *  w strefie `slask` ciągnęłoby jedno zdanie co do słowa. Inne SFORMUŁOWANIE tej samej myśli
   *  nic tu nie daje – inne WEJŚCIE na miasto daje. */
  wlasne: string;
  /** DRUGA własna cecha, z INNYM WEJŚCIEM niż pierwsza.
   *
   *  Po co dwie, a nie jedna: z `wlasne` na połowie widoków i zdaniem strefowym na drugiej
   *  połowie szczyt sondy bliźniaczej został w warstwie holenderskiej na 41,6 % – zdanie
   *  strefowe jest co do słowa jednakowe w obrębie krajobrazu, a połowa dwudziestu pięciu
   *  widoków to po prostu za dużo, żeby dzielić. Z dwoma własnymi zdaniami każdy widok nosi
   *  coś, co obowiązuje tylko tutaj, a to, co dwa miasta jeszcze dzielą, to sam szkielet.
   *
   *  INNE WEJŚCIE, nie inne sformułowanie: gdzie `wlasne` mówi o wiatrze, `wlasne2` mówi o
   *  wodzie, glebie, mgle, inwersji albo mrozie. To reguła, której kampania niemiecka
   *  nauczyła się na 603 miejscowościach, kiedy cztery miasta nad Emsą trafiły w jedną partię.
   *
   *  Ten sam kontrakt, co `wlasne`: pełne zdanie główne, wielka litera, bez kropki. */
  wlasne2: string;
}

/** Klucze `pl/<slug>` małymi literami, tak jak w city-desc-overrides: slug, który slugify()
 *  robi z nazwy w bazie miejscowości.
 *
 *  UWAGA NA ANGIELSKIE NAZWY W BAZIE. Warszawa stoi tam jako „Warsaw”, więc klucz brzmi
 *  `pl/warsaw`, a nie `pl/warszawa`. To dokładnie ta pułapka, która kampanię francuską
 *  kosztowała cztery klucze (Dunkirk za Duinkerken, Évry za Évry-Courcouronnes) i która
 *  wychodzi na jaw tylko wtedy, gdy przyłożyć tabelę do PRAWDZIWYCH slugów z sitemapy. Cała
 *  ta tabela jest zbudowana z 249 slugów, które sitemapa produkcyjna oddała 09.10.2026 –
 *  patrz pl-sitemap-slugs.ts. `localizedCity()` zwraca na stronie poprawnie „Warszawa”; to
 *  tylko KLUCZ jest angielski. */
export const PL_MIASTA: Readonly<Record<string, PlMiejsceFakty>> = {
  // ── MAZOWSZE: WARSZAWA I DWANAŚCIE JEJ DZIELNIC ──────────────────────────────────────────
  //
  // Trzynaście adresów w jednym mieście, jedno województwo, jedna strefa i jedna rzeka. To
  // najtrudniejsza partia całej tabeli i jednocześnie ta, która rozstrzyga, czy warstwa jest
  // coś warta: jeśli `polozenie` nie rozdzieli Ursynowa od Mokotowa, to nie rozdzieli niczego.
  // Rozdziela je geografia Warszawy, która jest realna – lewy brzeg stoi na skarpie i na
  // wysoczyźnie, prawy leży na niskiej terasie, a trzy kliny zieleni (bielański, kabacki,
  // wawerski) wchodzą w miasto z trzech różnych stron.
  "pl/warsaw": { woj: "mazowieckie", wLoc: "w Warszawie", gen: "Warszawy", strefa: "nizina",
    polozenie: "nad Wisłą, na granicy między wysoczyzną lewego brzegu i niską terasą prawego",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Wyspa ciepła ma tu kilka stopni różnicy między Śródmieściem i obrzeżem, a największa jest nie w dzień, lecz nad ranem",
    wlasne2: "Skarpa wiślana dzieli miasto na dwa poziomy i przy wschodnim napływie prawy brzeg wychładza się szybciej niż lewy" },
  "pl/srodmiescie": { woj: "mazowieckie", wLoc: "w Śródmieściu", gen: "Śródmieścia",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na skarpie wiślanej, w najgęściej zabudowanej części lewego brzegu", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Z całej Warszawy tutaj noc jest najcieplejsza: kamień i asfalt oddają do rana to, co nabrały w dzień",
    wlasne2: "Wysoka zabudowa kanalizuje wiatr w ulicach, więc przy jednym kierunku napływu stoi tu zacisze, a przy innym przewiewa mocniej niż na otwartym polu" },
  "pl/mokotow": { woj: "mazowieckie", wLoc: "na Mokotowie", gen: "Mokotowa",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na wysoczyźnie nad doliną Wisły, z Polem Mokotowskim i Łazienkami jako przewietrznikiem",
    wlasne: "Pole Mokotowskie zachowuje się jak wiejska łąka w środku miasta i w pogodną noc wychładza się o kilka stopni mocniej niż ulice obok",
    wlasne2: "Krawędź wysoczyzny podnosi tu dolną granicę wiatru, więc poranna mgła z doliny Wisły rzadko wchodzi aż tutaj" },
  "pl/ochota": { woj: "mazowieckie", wLoc: "na Ochocie", gen: "Ochoty",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na płaskiej części wysoczyzny, bez rzeki i bez dużego klina zieleni",
    wlasne: "Bez wody i bez lasu w pobliżu dzielnica nie ma czym łagodzić upału, więc popołudnie wypada tu cieplejsze niż nad Wisłą",
    wlasne2: "Zachodni napływ przychodzi tutaj nad otwartym polem i dociera jako pierwszy w mieście, zanim rozbije go zabudowa centrum" },
  "pl/wola": { woj: "mazowieckie", wLoc: "na Woli", gen: "Woli",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na zachód od centrum, w pasie dawnego przemysłu zabudowanym dziś najwyższymi biurowcami miasta",
    wlasne: "Nowa pierzeja wysokich budynków tworzy przy zachodnim wiatrze przyziemne zawirowania, których starsza niska zabudowa nie znała",
    wlasne2: "Rozległe powierzchnie dachów i placów nagrzewają się szybko, a schładzają dopiero po zmierzchu, więc wieczór trzyma tu ciepło dłużej niż poranek chłód" },
  "pl/bemowo": { woj: "mazowieckie", wLoc: "na Bemowie", gen: "Bemowa",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "w północno-zachodnim narożniku miasta, przy Lasku Bemowskim i otwartym korytarzu od strony Puszczy Kampinoskiej",
    wlasne: "Korytarz od Kampinosu wprowadza tu nocą chłodniejsze i wilgotniejsze powietrze niż to, które zostaje nad centrum",
    wlasne2: "Dzielnica leży po zawietrznej strony lasu, więc zimą wiatr dochodzi tu osłabiony, a śnieg utrzymuje się dłużej niż na otwartych osiedlach" },
  "pl/bielany": { woj: "mazowieckie", wLoc: "na Bielanach", gen: "Bielan",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "nad Wisłą w północnej części lewego brzegu, między rzeką i Lasem Bielańskim na skarpie", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Rzeka i stary las po dwóch stronach osiedli ścinają dobową amplitudę, więc dzień jest tu chłodniejszy, a noc cieplejsza niż w centrum",
    wlasne2: "Las na skarpie zatrzymuje część napływu z zachodu, a nad samą wodą wiatr przyspiesza – dwie różne pogody w granicach jednej dzielnicy" },
  "pl/bialoleka": { woj: "mazowieckie", wLoc: "na Białołęce", gen: "Białołęki", nazwa: "Białołęka",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na prawym brzegu Wisły, na niskiej terasie w najbardziej otwartej części miasta", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Z całej Warszawy to tutaj jest najmniej osłony od wschodu, więc kontynentalny mróz dochodzi tu pierwszy i najpełniej",
    wlasne2: "Niska terasa nad rzeką trzyma wodę blisko gruntu i w pogodną jesienną noc mgła zbiera się tu wtedy, gdy na wysoczyźnie jest czysto" },
  "pl/targowek": { woj: "mazowieckie", wLoc: "na Targówku", gen: "Targówka",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na prawym brzegu, na płaskiej terasie bez rzeki i bez wzniesienia, w zwartej zabudowie osiedlowej",
    wlasne: "Płaski i zabudowany teren bez zieleni wysokiej daje tu najmniejsze w mieście wyrównanie między dniem i nocą",
    wlasne2: "Przy wschodnim napływie dzielnica dostaje powietrze, które nie przeszło jeszcze nad doliną Wisły, więc bywa suchsze niż po drugiej stronie rzeki" },
  "pl/praga-polnoc": { woj: "mazowieckie", wLoc: "na Pradze-Północ", gen: "Pragi-Północ", nazwa: "Praga-Północ",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na prawym brzegu Wisły wprost naprzeciw Śródmieścia, na niskiej terasie u samej wody", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Dzielnica leży poniżej lewobrzeżnej skarpy i przy niewielkim wiatrze zostaje w cieniu aerodynamicznym centrum",
    wlasne2: "Bliskość rzeki i niskie położenie sprawiają, że wiosenna i jesienna mgła trzyma się tu dłużej niż na lewym brzegu" },
  "pl/praga-poludnie": { woj: "mazowieckie", wLoc: "na Pradze-Południe", gen: "Pragi-Południe", nazwa: "Praga-Południe",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na prawym brzegu, w zakolu Wisły, z Parkiem Skaryszewskim i Jeziorkiem Kamionkowskim w środku zabudowy", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Park Skaryszewski z jeziorkiem działa jak własny zbiornik chłodu i w upalne popołudnie różnica wobec sąsiednich ulic jest wyraźna",
    wlasne2: "Zakole rzeki otwiera dzielnicę na napływ z południa, który dochodzi tu bez przeszkody przez dolinę" },
  "pl/ursynow": { woj: "mazowieckie", wLoc: "na Ursynowie", gen: "Ursynowa",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na najwyższej części wysoczyzny warszawskiej, u progu Lasu Kabackiego",
    wlasne: "Od południa osiedla graniczą z otwartym polem, a nie z miastem, więc wieczorny spadek temperatury zaczyna się tu wcześniej niż w centrum",
    wlasne2: "Las Kabacki po południowej stronie osiedli wysyła nocą chłodne powietrze w dół ku zabudowie, co w pogodne noce obniża tu minimum" },
  "pl/wawer": { woj: "mazowieckie", wLoc: "w Wawrze", gen: "Wawra",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "w południowo-wschodnim narożniku miasta, w pasie mazowieckiego boru sosnowego i rzadkiej zabudowy",
    wlasne: "Sosnowy bór i luźna zabudowa wyprowadzają tę dzielnicę z miejskiej wyspy ciepła: nocne minimum bywa tu niższe niż na obrzeżu wsi za granicą miasta",
    wlasne2: "Piaszczysty grunt pod borem nagrzewa się i wychładza szybko, więc wiosenny przymrozek przy gruncie zdarza się tu wtedy, gdy w centrum go już nie ma" },

  // ── GÓRNY ŚLĄSK: PIĘTNAŚCIE MIAST, JEDNO WOJEWÓDZTWO, JEDNA STREFA ───────────────────────
  //
  // Druga trudna partia i druga próba tej samej reguły. Te miasta stykają się granicami, więc
  // `woj` i `strefa` nie rozdzielają ich w ogóle, a zdanie strefowe – gdyby stało samo –
  // dałoby piętnaście akapitów identycznych co do słowa. Rozdziela je hydrografia, której w
  // powszechnym obrazie Śląska nie ma, a która jest zupełnie realna: Kłodnica płynie na
  // zachód do Odry, Przemsza na wschód do Wisły, i dział wodny Polski przechodzi przez środek
  // konurbacji. Do tego dochodzą lasy (Murcki, Paprocany, Szczakowa) i zbiorniki (Pogoria,
  // Rybnicki), które są własnością jednego miasta i żadnego innego.
  "pl/katowice": { woj: "śląskie", wLoc: "w Katowicach", gen: "Katowic", strefa: "slask",
    polozenie: "na dziale wodnym między dorzeczem Odry i Wisły, z lasami murckowskimi na południowym skraju miasta",
    wlasne: "Przez miasto przechodzi główny dział wodny kraju, więc ta sama ulewa spływa z dwóch dzielnic do dwóch różnych mórz",
    wlasne2: "Lasy na południu działają jak zaplecze chłodu i w upalne popołudnie różnica między Murckami i centrum bywa wyraźna" },
  "pl/sosnowiec": { woj: "śląskie", wLoc: "w Sosnowcu", gen: "Sosnowca", strefa: "slask",
    polozenie: "u zbiegu Czarnej i Białej Przemszy, w najniżej położonej części konurbacji", woda: "Przemsza", wodaGen: "Przemszy",
    wlasne: "Zbieg dwóch rzek w obniżeniu terenu zbiera tu nocą chłodne powietrze z całej okolicy i wtedy miasto bywa chłodniejsze od Katowic",
    wlasne2: "Niskie położenie oznacza też, że przy bezwietrznej inwersji powietrze stoi tu dłużej niż na wyżej leżących dzielnicach sąsiadów" },
  "pl/gliwice": { woj: "śląskie", wLoc: "w Gliwicach", gen: "Gliwic", strefa: "slask",
    polozenie: "w dolinie Kłodnicy, przy końcu Kanału Gliwickiego, u wrót niziny opolskiej", woda: "Kłodnica", wodaGen: "Kłodnicy",
    wlasne: "Miasto stoi otworem na zachód, w stronę doliny Odry, i łagodniejsza zima dociera tu wcześniej niż do wschodniej części konurbacji",
    wlasne2: "Kanał i dolina rzeki prowadzą wilgotne powietrze przez środek miasta, co jesienią wydłuża tu poranną mgłę" },
  "pl/zabrze": { woj: "śląskie", wLoc: "w Zabrzu", gen: "Zabrza", strefa: "slask",
    polozenie: "u źródeł Kłodnicy, w płaskiej i najgęściej zabudowanej części zachodniej konurbacji",
    wlasne: "Z całego pasa zachodniego to tutaj udział powierzchni szczelnych jest największy, więc po ulewie woda nie ma gdzie wsiąknąć",
    wlasne2: "Płaski teren bez doliny i bez lasu nie daje nocą żadnego spływu chłodu, więc miasto trzyma ciepło dłużej niż Gliwice kilka kilometrów dalej" },
  "pl/bytom": { woj: "śląskie", wLoc: "w Bytomiu", gen: "Bytomia", strefa: "slask",
    polozenie: "na Wyżynie Bytomskiej, w najwyżej położonej części zachodniej konurbacji, nad nieckami osiadania",
    wlasne: "Miasto leży wyżej od sąsiadów i zimą śnieg utrzymuje się tu o kilka dni dłużej niż w dolinie Kłodnicy",
    wlasne2: "Niecki po dawnym górnictwie zbierają wodę opadową i po długim deszczu podtopienia zdarzają się tu w miejscach, które na mapie wysokości wyglądają bezpiecznie" },
  "pl/chorzow": { woj: "śląskie", wLoc: "w Chorzowie", gen: "Chorzowa", strefa: "slask",
    polozenie: "w środku konurbacji, z Parkiem Śląskim jako największym zwartym terenem zieleni w całym okręgu",
    wlasne: "Park Śląski jest tu własnym zbiornikiem chłodu: w upalny dzień trzyma temperaturę niższą niż zabudowa po obu jego stronach",
    wlasne2: "Poza parkiem miasto jest zabudowane prawie szczelnie, więc różnica między dwiema stronami jednej dzielnicy bywa większa niż między dwoma miastami" },
  "pl/tychy": { woj: "śląskie", wLoc: "w Tychach", gen: "Tychów", strefa: "slask",
    polozenie: "na południowym skraju konurbacji, u progu równiny pszczyńskiej, przy jeziorze Paprocany i borze sosnowym",
    wlasne: "Miasto leży już za pasem przemysłowym, więc zimowe stężenia pyłu są tu zwykle niższe niż w środku okręgu",
    wlasne2: "Jezioro Paprocany i bór po jego stronie łagodzą nocne minimum, podczas gdy otwarta równina na południu je pogłębia" },
  "pl/ruda-slaska": { woj: "śląskie", wLoc: "w Rudzie Śląskiej", gen: "Rudy Śląskiej", strefa: "slask",
    polozenie: "w dolinie Kłodnicy, w pasie dawnych wsi zrośniętych w jedno miasto wzdłuż rzeki", woda: "Kłodnica", wodaGen: "Kłodnicy",
    wlasne: "Miasto jest rozciągnięte wzdłuż doliny na kilkanaście kilometrów, więc przymrozek przy gruncie łapie najpierw dzielnice nad samą rzeką",
    wlasne2: "Między dawnymi wsiami zostały klinowe pasy zieleni i one nocą wyprowadzają chłodne powietrze z doliny w górę zbocza" },
  "pl/siemianowice-slaskie": { woj: "śląskie", wLoc: "w Siemianowicach Śląskich", gen: "Siemianowic Śląskich", strefa: "slask",
    polozenie: "nad Brynicą, na płaskiej północnej krawędzi konurbacji", woda: "Brynica", wodaGen: "Brynicy",
    wlasne: "Od północy nie ma tu już zabudowy przemysłowej, więc napływ z tego kierunku przewietrza miasto szybciej niż jego południowych sąsiadów",
    wlasne2: "Dolina Brynicy jest wąska i zbiera wilgoć, co jesienią daje poranną mgłę tylko w tym jednym pasie miasta" },
  "pl/myslowice": { woj: "śląskie", wLoc: "w Mysłowicach", gen: "Mysłowic", strefa: "slask",
    polozenie: "u zbiegu Przemszy i Białej Przemszy, w historycznym narożniku trzech granic", woda: "Przemsza", wodaGen: "Przemszy",
    wlasne: "Dwie rzeki schodzą się tu w obniżeniu, które zbiera chłodne powietrze z dolin po obu stronach",
    wlasne2: "Na wschód od miasta leżą piaski i bory, więc dobowa amplituda jest po tej stronie wyraźnie większa niż po stronie zabudowanej" },
  "pl/jaworzno": { woj: "śląskie", wLoc: "w Jaworznie", gen: "Jaworzna", strefa: "slask",
    polozenie: "nad Przemszą, w mieście o największym udziale lasu w całej konurbacji, przy piaskach szczakowskich", woda: "Przemsza", wodaGen: "Przemszy",
    wlasne: "Z całego okręgu to miasto ma najwięcej lasu w granicach i dlatego najłagodniejszy przebieg upału",
    wlasne2: "Piaszczyste podłoże po wschodniej stronie wysycha szybko, więc po suchym tygodniu ryzyko pożaru lasu rośnie tu wcześniej niż u sąsiadów" },
  "pl/dabrowa-gornicza": { woj: "śląskie", wLoc: "w Dąbrowie Górniczej", gen: "Dąbrowy Górniczej", strefa: "slask",
    polozenie: "nad Czarną Przemszą, między zbiornikami Pogoria i piaskami na skraju Pustyni Błędowskiej", woda: "Czarna Przemsza", wodaGen: "Czarnej Przemszy",
    wlasne: "Łańcuch zbiorników Pogoria daje miastu własny lokalny wpływ wody, którego żaden inny ośrodek konurbacji nie ma",
    wlasne2: "Od północy miasto sąsiaduje z największym polskim obszarem piasków wydmowych, a te nagrzewają się w lecie szybciej niż jakakolwiek gleba w okolicy" },
  "pl/rybnik": { woj: "śląskie", wLoc: "w Rybniku", gen: "Rybnika", strefa: "slask",
    polozenie: "na Płaskowyżu Rybnickim, nad Nacyną, przy zbiorniku chłodzącym elektrowni", woda: "Zbiornik Rybnicki", wodaGen: "Zbiornika Rybnickiego",
    wlasne: "Zbiornik nie zamarza w typową zimę, bo pracuje jako chłodnia elektrowni, i nad samą wodą mgła tworzy się wtedy, gdy w mieście jej nie ma",
    wlasne2: "Płaskowyż leży wyżej od doliny Odry na zachodzie, więc pierwsze przymrozki przychodzą tu o kilka dni wcześniej" },
  "pl/zory": { woj: "śląskie", wLoc: "w Żorach", gen: "Żor", strefa: "slask",
    polozenie: "na południowej krawędzi Płaskowyżu Rybnickiego, nad Rudą, w otwartym pasie rolniczym",
    wlasne: "Miasto stoi na krawędzi płaskowyżu i od południa nie ma osłony, więc wiatr jest tu mocniejszy niż w zagłębionym Rybniku",
    wlasne2: "Pole wokół miasta szybciej traci ciepło niż zabudowa, co w pogodne noce daje wyraźną różnicę między centrum i obrzeżem" },
  "pl/jastrzebie-zdroj": { woj: "śląskie", wLoc: "w Jastrzębiu-Zdroju", gen: "Jastrzębia-Zdroju", nazwa: "Jastrzębie-Zdrój", strefa: "slask",
    polozenie: "na Wysoczyźnie Jastrzębskiej, na południowym końcu konurbacji, blisko granicy z Czechami",
    wlasne: "To najdalej na południe wysunięte miasto okręgu i wpływ karpacki jest tu już odczuwalny: napływ z południa przynosi ocieplenie, którego środek konurbacji nie dostaje",
    wlasne2: "Miasto leży na wzniesieniu bez większej rzeki, więc nie ma dołu, w którym mógłby się zbierać chłód – dobowa amplituda jest tu mniejsza niż w dolinie Przemszy" },

  // ── WYBRZEŻE I JEGO ZAPLECZE ─────────────────────────────────────────────────────────────
  //
  // Osiem adresów, a różnica między nimi jest większa, niż sugeruje słowo „nadmorskie”:
  // Gdynia ma morenę schodzącą do samej wody, Słupsk i Koszalin leżą kilkanaście kilometrów w
  // głębi, a Szczecin sześćdziesiąt. Wiatr, bryza i opóźnienie wiosny maleją z tą odległością,
  // i to jest treść pola `polozenie` w tej partii.
  "pl/gdansk": { woj: "pomorskie", wLoc: "w Gdańsku", gen: "Gdańska", strefa: "baltyk",
    polozenie: "u ujścia Wisły, pod krawędzią wysoczyzny gdańskiej, nad Zatoką Gdańską", woda: "Zatoka Gdańska", wodaGen: "Zatoki Gdańskiej",
    wlasne: "Miasto ma dwa poziomy – dolny przy wodzie i górny na wysoczyźnie – a różnica temperatury między nimi bywa zimą kilkustopniowa",
    wlasne2: "Zatoka jest osłonięta Półwyspem Helskim, więc fala rośnie tu wolniej niż na otwartym morzu, ale wiatr z północy wpycha wodę w zatokę" },
  "pl/wrzeszcz": { woj: "pomorskie", wLoc: "we Wrzeszczu", gen: "Wrzeszcza", nazwa: "Wrzeszcz",
    rodzaj: "dzielnica", wMiescie: "Gdańska", strefa: "baltyk",
    polozenie: "w dolinie Strzyży, w pasie między krawędzią wysoczyzny i nizinną częścią miasta",
    wlasne: "Dolina Strzyży prowadzi powietrze z wysoczyzny w dół ku wodzie i w pogodną noc chłód spływa tą rynną do dzielnicy",
    wlasne2: "Po ulewie to właśnie ta dolina zbiera wodę z całego zbocza nad sobą, więc podtopienia zdarzają się tu przy opadzie, który wyżej nie robi nic" },
  "pl/gdynia": { woj: "pomorskie", wLoc: "w Gdyni", gen: "Gdyni", strefa: "baltyk",
    polozenie: "nad Zatoką Gdańską, tam gdzie morena schodzi klifem i wzgórzami wprost do wody", woda: "Zatoka Gdańska", wodaGen: "Zatoki Gdańskiej",
    wlasne: "Wzgórza podchodzą tu do samego brzegu, więc między portem i górnymi dzielnicami jest kilkaset metrów drogi i wyraźna różnica wiatru",
    wlasne2: "Stok otwarty na wschód łapie pełną siłę napływu z morza, a to jest kierunek, z którego przychodzą tu najcięższe sztormy" },
  "pl/elblag": { woj: "warmińsko-mazurskie", wLoc: "w Elblągu", gen: "Elbląga", strefa: "baltyk",
    polozenie: "na skraju Wysoczyzny Elbląskiej, nad rzeką Elbląg, u progu Żuław leżących poniżej poziomu morza", woda: "rzeka Elbląg", wodaGen: "rzeki Elbląg",
    wlasne: "Miasto stoi na granicy dwóch zupełnie różnych wysokości: wysoczyzna nad nim i depresja Żuław pod nim różnią się przebiegiem przymrozków",
    wlasne2: "Przy silnym napływie z północy woda z Zalewu Wiślanego jest wpychana w rzekę i poziom podnosi się bez żadnego deszczu" },
  "pl/slupsk": { woj: "pomorskie", wLoc: "w Słupsku", gen: "Słupska", strefa: "baltyk",
    polozenie: "nad Słupią, kilkanaście kilometrów od brzegu, na równinie nadmorskiej", woda: "Słupia", wodaGen: "Słupi",
    wlasne: "Odległość od brzegu wystarcza, by bryza traciła tu siłę, ale nie wystarcza, by zniknął morski przebieg zimy",
    wlasne2: "Dolina Słupi jest płaska i szeroka, więc po roztopach woda rozlewa się tu w poprzek, zamiast przybierać szybko w pionie" },
  "pl/koszalin": { woj: "zachodniopomorskie", wLoc: "w Koszalinie", gen: "Koszalina", strefa: "baltyk",
    polozenie: "u stóp Góry Chełmskiej, między jeziorem Jamno i brzegiem morza",
    wlasne: "Góra Chełmska stoi między miastem i morzem jako jedyna przeszkoda na tym odcinku wybrzeża i po jej zawietrznej wiatr jest wyraźnie słabszy",
    wlasne2: "Jezioro Jamno oddziela się od morza tylko wąską mierzeją, więc sztorm z północy potrafi wepchnąć do niego słoną wodę" },
  "pl/szczecin": { woj: "zachodniopomorskie", wLoc: "w Szczecinie", gen: "Szczecina", strefa: "baltyk",
    polozenie: "nad dolną Odrą i jeziorem Dąbie, około sześćdziesięciu kilometrów od otwartego morza", woda: "Odra", wodaGen: "Odry",
    wlasne: "Miasto jest morskie przez rzekę, nie przez brzeg: sztorm na Bałtyku podnosi tu poziom Odry, choć morza nie widać",
    wlasne2: "Jezioro Dąbie i rozlewiska dolnej Odry utrzymują wysoką wilgotność, co jesienią daje tu mgłę częściej niż na wybrzeżu" },
  "pl/prawobrzeze": { woj: "zachodniopomorskie", wLoc: "na Prawobrzeżu", gen: "Prawobrzeża", nazwa: "Prawobrzeże",
    rodzaj: "dzielnica", wMiescie: "Szczecina", strefa: "baltyk",
    polozenie: "na prawym brzegu Odry, między rzeką i jeziorem Dąbie, po wschodniej stronie miasta", woda: "jezioro Dąbie", wodaGen: "jeziora Dąbie",
    wlasne: "Dzielnica leży między dwiema dużymi wodami i to one, nie zabudowa, decydują tu o nocnym minimum",
    wlasne2: "Od wschodu nie ma już osłony miasta, więc kontynentalny napływ dochodzi na prawy brzeg wcześniej i pełniej niż na lewy" },
  "pl/stargard": { woj: "zachodniopomorskie", wLoc: "w Stargardzie", gen: "Stargardu", strefa: "baltyk",
    polozenie: "nad Iną, na Równinie Stargardzkiej, w pasie między doliną Odry i pojezierzem", woda: "Ina", wodaGen: "Iny",
    wlasne: "Miasto leży już za strefą bryzy, ale wciąż w zasięgu łagodnej zimy spod Odry, i to połączenie jest tu charakterystyczne",
    wlasne2: "Otwarta równina bez osłony daje silny wiatr przy każdym napływie z zachodu, a Ina reaguje na opad z opóźnieniem jednego dnia" },

  // ── POJEZIERZA ───────────────────────────────────────────────────────────────────────────
  "pl/olsztyn": { woj: "warmińsko-mazurskie", wLoc: "w Olsztynie", gen: "Olsztyna", strefa: "pojezierze",
    polozenie: "nad Łyną, na morenie warmińskiej, z kilkunastoma jeziorami i lasem miejskim w granicach", woda: "Łyna", wodaGen: "Łyny",
    wlasne: "Jeziora leżą tu w samym mieście, więc nocne minimum różni się o kilka stopni między brzegiem wody i osiedlem na wzniesieniu",
    wlasne2: "Las miejski zajmuje znaczną część powierzchni i w upalne popołudnie trzyma miasto chłodniejszym niż otwarta morena wokół" },
  "pl/pila": { woj: "wielkopolskie", wLoc: "w Pile", gen: "Piły", strefa: "pojezierze",
    polozenie: "nad Gwdą, w pasie borów nadnoteckich, w dolinie wśród sandru", woda: "Gwda", wodaGen: "Gwdy",
    wlasne: "Miasto siedzi w dolinie wyciętej w piaskach, a taka rynna zbiera nocą chłód z całego sandru nad nią",
    wlasne2: "Sandrowe podłoże przepuszcza wodę natychmiast, więc po tygodniu bez opadu bór wokół miasta wysycha szybciej niż gliniaste pola Wielkopolski" },
  "pl/gniezno": { woj: "wielkopolskie", wLoc: "w Gnieźnie", gen: "Gniezna", strefa: "pojezierze",
    polozenie: "na Pojezierzu Gnieźnieńskim, między jeziorami Jelonek i Winiary, na morenowych wzgórzach",
    wlasne: "Wzgórza morenowe wokół miasta dają tu po pogodnej nocy wyraźny spływ chłodu do zagłębień między nimi",
    wlasne2: "Jeziora w mieście opóźniają wiosnę o kilka dni wobec otwartych pól kilka kilometrów dalej na południe" },

  // ── NIZINY I KOTLINY ─────────────────────────────────────────────────────────────────────
  "pl/poznan": { woj: "wielkopolskie", wLoc: "w Poznaniu", gen: "Poznania", strefa: "nizina",
    polozenie: "nad Wartą, w przełomie rzeki przez pas moren, z klinami zieleni wchodzącymi do centrum", woda: "Warta", wodaGen: "Warty",
    wlasne: "Cztery kliny zieleni doprowadzają tu chłodne powietrze do środka miasta i dlatego wyspa ciepła jest słabsza, niż wynikałoby z wielkości Poznania",
    wlasne2: "Wielkopolska jest najsuchszą częścią kraju, więc po dwóch tygodniach bez opadu susza glebowa pojawia się tu przed resztą Polski" },
  "pl/kalisz": { woj: "wielkopolskie", wLoc: "w Kaliszu", gen: "Kalisza", strefa: "nizina",
    polozenie: "nad Prosną, w szerokiej dolinie wśród równiny rolniczej", woda: "Prosna", wodaGen: "Prosny",
    wlasne: "Szeroka dolina Prosny działa jak zbiornik chłodu i wiosenny przymrozek łapie najpierw ogrody nad samą wodą",
    wlasne2: "Poza doliną nie ma tu żadnej osłony, więc burza rozwijająca się nad równiną dociera nad miasto bez zapowiedzi" },
  "pl/ostrow-wielkopolski": { woj: "wielkopolskie", wLoc: "w Ostrowie Wielkopolskim", gen: "Ostrowa Wielkopolskiego", strefa: "nizina",
    polozenie: "nad Ołobokiem, na płaskiej Wysoczyźnie Kaliskiej, w pasie pól bez większej rzeki",
    wlasne: "Bez dużej wody i bez wzniesienia miasto nie ma czym łagodzić ani upału, ani mrozu – oba wypadają tu pełniej niż w dolinie Prosny",
    wlasne2: "Gliniaste podłoże trzyma wodę po ulewie na powierzchni, więc kałuże schodzą tu wolniej niż na piaskach kilkanaście kilometrów dalej" },
  "pl/leszno": { woj: "wielkopolskie", wLoc: "w Lesznie", gen: "Leszna", strefa: "nizina",
    polozenie: "na Równinie Leszczyńskiej, w otwartym pasie rolniczym między rynnami jeziornymi",
    wlasne: "To jedna z najbardziej otwartych i najsłabiej zadrzewionych okolic w kraju, co daje tu wyjątkowo silny wiatr przyziemny",
    wlasne2: "Niska suma opadów i lekka gleba sprawiają, że okolica wchodzi w niedobór wody wcześniej niż większość Polski" },
  "pl/konin": { woj: "wielkopolskie", wLoc: "w Koninie", gen: "Konina", strefa: "nizina",
    polozenie: "nad Wartą, między jeziorami Pątnów i Gosławice wykorzystywanymi do chłodzenia elektrowni", woda: "Warta", wodaGen: "Warty",
    wlasne: "Jeziora pracują jako chłodnia elektrowni i nie zamarzają w typową zimę, co nad samą wodą daje mgłę i szadź przy pogodzie bezchmurnej",
    wlasne2: "Odkrywki węgla brunatnego wokół miasta obniżyły poziom wód gruntowych, więc po suchym lecie gleba traci tu wilgoć szybciej niż gdzie indziej nad Wartą" },
  "pl/bydgoszcz": { woj: "kujawsko-pomorskie", wLoc: "w Bydgoszczy", gen: "Bydgoszczy", strefa: "nizina",
    polozenie: "u zbiegu Brdy i Wisły, w Pradolinie Toruńsko-Eberswaldzkiej, na końcu Kanału Bydgoskiego", woda: "Brda", wodaGen: "Brdy",
    wlasne: "Pradolina biegnie tu z zachodu na wschód jak rynna i prowadzi wiatr wzdłuż miasta, zamiast przez nie",
    wlasne2: "Brda wpada do Wisły w granicach miasta, więc wezbranie na dużej rzece potrafi zatrzymać odpływ z małej i podnieść jej poziom bez deszczu nad Bydgoszczą" },
  "pl/fordon": { woj: "kujawsko-pomorskie", wLoc: "w Fordonie", gen: "Fordonu", nazwa: "Fordon",
    rodzaj: "dzielnica", wMiescie: "Bydgoszczy", strefa: "nizina",
    polozenie: "nad Wisłą, pod krawędzią wysoczyzny, na wschodnim skraju miasta", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Dzielnica leży pod skarpą nad samą Wisłą i rzeka wyraźnie łagodzi tu nocne minimum wobec górnych osiedli",
    wlasne2: "Skarpa osłania zabudowę od zachodu, więc wiatr z tego kierunku dochodzi tu słabszy niż do śródmieścia Bydgoszczy" },
  "pl/torun": { woj: "kujawsko-pomorskie", wLoc: "w Toruniu", gen: "Torunia", strefa: "nizina",
    polozenie: "nad Wisłą, w Kotlinie Toruńskiej, pośród wydm i borów sosnowych na piaskach", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Piaski Kotliny Toruńskiej nagrzewają się latem mocniej niż jakakolwiek gleba w okolicy i upał jest tu ostrzejszy niż na Kujawach obok",
    wlasne2: "Te same piaski nocą oddają ciepło błyskawicznie, więc dobowa amplituda jest w Toruniu jedną z największych w nizinnej Polsce" },
  "pl/grudziadz": { woj: "kujawsko-pomorskie", wLoc: "w Grudziądzu", gen: "Grudziądza", strefa: "nizina",
    polozenie: "nad Wisłą, na wysokiej skarpie nad Basenem Grudziądzkim", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Miasto stoi na krawędzi doliny i różnica wysokości między starówką i brzegiem rzeki przekłada się na różnicę w sile wiatru",
    wlasne2: "Basen pod skarpą zbiera nocą chłodne powietrze, więc mgła leży tam wtedy, gdy na górze jest widoczność bez ograniczeń" },
  "pl/inowroclaw": { woj: "kujawsko-pomorskie", wLoc: "w Inowrocławiu", gen: "Inowrocławia", strefa: "nizina",
    polozenie: "na Kujawach, na żyznych czarnych ziemiach, nad wysadem soli",
    wlasne: "Kujawskie czarne ziemie trzymają wodę lepiej niż piaski sąsiedniej Kotliny Toruńskiej, co łagodzi tu skutki suchego lata",
    wlasne2: "Okolica jest płaska i bezleśna, więc zimą zawieje tworzą się tu przy wiatrze, który kilka kilometrów dalej w borze nie robi nic" },
  "pl/wloclawek": { woj: "kujawsko-pomorskie", wLoc: "we Włocławku", gen: "Włocławka", strefa: "nizina",
    polozenie: "nad Wisłą, u dolnego końca Zbiornika Włocławskiego, w dolinie między wysoczyznami", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Zbiornik powyżej miasta jest największym akwenem na Wiśle i nad jego wodą mgła tworzy się wtedy, gdy nad doliną jest czyste niebo",
    wlasne2: "Dolina jest tu wąska, więc wiatr z zachodu jest w niej prowadzony i przyspiesza, zamiast rozchodzić się na boki" },
  "pl/plock": { woj: "mazowieckie", wLoc: "w Płocku", gen: "Płocka", strefa: "nizina",
    polozenie: "na wysokiej skarpie nad Wisłą, u górnego końca Zbiornika Włocławskiego", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Skarpa płocka wznosi się nad rzeką na kilkadziesiąt metrów i to ona, nie odległość od wody, decyduje o pogodzie w poszczególnych dzielnicach",
    wlasne2: "W miejscu, gdzie rzeka wchodzi w zbiornik, zimą tworzy się zator lodowy – i to jest tutejsze ryzyko wezbrania, nie opad" },
  "pl/wroclaw": { woj: "dolnośląskie", wLoc: "we Wrocławiu", gen: "Wrocławia", strefa: "nizina",
    polozenie: "nad Odrą, w miejscu gdzie przyjmuje ona cztery dopływy, w najniżej położonej części Niziny Śląskiej", woda: "Odra", wodaGen: "Odry",
    wlasne: "Pięć rzek schodzi się w granicach miasta, więc wezbranie zależy tu nie od jednego opadu, lecz od tego, czy dopływy przyjdą razem czy po kolei",
    wlasne2: "Nizina Śląska jest najcieplejszą częścią kraju i wiosna zaczyna się tu zwykle o tydzień do dwóch przed resztą Polski" },
  "pl/psie-pole": { woj: "dolnośląskie", wLoc: "na Psim Polu", gen: "Psiego Pola", nazwa: "Psie Pole",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "w północno-wschodniej części miasta, w dolinie Widawy, na skraju zwartej zabudowy",
    wlasne: "Dolina Widawy wyprowadza tę część miasta z wrocławskiej wyspy ciepła: w pogodną noc jest tu chłodniej niż w centrum",
    wlasne2: "Łąki w dolinie zatrzymują wodę po ulewie i działają jak naturalny zbiornik, czego zabudowane dzielnice po drugiej stronie Odry nie mają" },
  "pl/opole": { woj: "opolskie", wLoc: "w Opolu", gen: "Opola", strefa: "nizina",
    polozenie: "nad Odrą, w środku Niziny Śląskiej, w najcieplejszym pasie kraju", woda: "Odra", wodaGen: "Odry",
    wlasne: "To jedno z najcieplejszych miast w Polsce: okres wegetacyjny jest tu dłuższy niż gdziekolwiek poza doliną dolnej Odry",
    wlasne2: "Dolina Odry jest tu szeroka i płaska, więc wezbranie rozlewa się wszerz i narasta wolno, zamiast przybierać gwałtownie" },
  "pl/kedzierzyn-kozle": { woj: "opolskie", wLoc: "w Kędzierzynie-Koźlu", gen: "Kędzierzyna-Koźla", strefa: "nizina",
    polozenie: "u zbiegu Odry i Kanału Gliwickiego, w dolinie na pograniczu niziny i Górnego Śląska", woda: "Odra", wodaGen: "Odry",
    wlasne: "Miasto leży na styku doliny Odry i pasa przemysłowego, więc przy wiatrze z południowego wschodu dostaje powietrze z konurbacji, a przy zachodnim czyste z niziny",
    wlasne2: "Kanał i rzeka obok siebie trzymają w dolinie wilgoć, co jesienią wydłuża tu poranną mgłę o godzinę do dwóch wobec okolicznych wsi" },
  "pl/legnica": { woj: "dolnośląskie", wLoc: "w Legnicy", gen: "Legnicy", strefa: "nizina",
    polozenie: "nad Kaczawą, na Nizinie Śląsko-Łużyckiej, w zasięgu cienia opadowego Sudetów", woda: "Kaczawa", wodaGen: "Kaczawy",
    wlasne: "Miasto leży w cieniu opadowym Sudetów i dostaje wyraźnie mniej deszczu niż pogórze czterdzieści kilometrów na południe",
    wlasne2: "Kaczawa spływa z gór, więc gwałtowny opad w Sudetach podnosi tu poziom w ciągu kilku godzin, choć nad samym miastem może być sucho" },
  "pl/lubin": { woj: "dolnośląskie", wLoc: "w Lubinie", gen: "Lubina", strefa: "nizina",
    polozenie: "na Wzgórzach Dalkowskich nad niziną, w zagłębiu miedziowym, bez większej rzeki",
    wlasne: "Miasto stoi na wzniesieniu bez doliny, więc nie ma tu rynny, w której zbierałby się nocny chłód – przymrozki są słabsze niż nad Odrą",
    wlasne2: "Osiadanie terenu po eksploatacji złoża zmieniło lokalny spływ wody, więc po ulewie zalega ona w miejscach, których mapa wysokości nie wskazuje" },
  "pl/glogow": { woj: "dolnośląskie", wLoc: "w Głogowie", gen: "Głogowa", strefa: "nizina",
    polozenie: "nad Odrą, w szerokiej dolinie na pograniczu Dolnego Śląska i Lubuskiego", woda: "Odra", wodaGen: "Odry",
    wlasne: "Miasto leży nisko w dolinie i wezbranie Odry przychodzi tu z opóźnieniem kilku dni wobec Wrocławia – czas, który widać na wodowskazie",
    wlasne2: "Szeroka dolina trzyma wilgoć, a otwarte pola nad nią nie dają osłony, więc mgła i silny wiatr trafiają się tu w jednym tygodniu" },
  "pl/zielona-gora": { woj: "lubuskie", wLoc: "w Zielonej Górze", gen: "Zielonej Góry", strefa: "nizina",
    polozenie: "na Wale Zielonogórskim, na morenowym grzbiecie nad doliną Odry, w pasie winnic",
    wlasne: "Stoki wału są tu na tyle ciepłe i słoneczne, że od wieków rodzi na nich winorośl – to najdłuższy okres bez przymrozku w tej części kraju",
    wlasne2: "Grzbiet leży kilkadziesiąt metrów nad doliną, więc nocny chłód spływa z miasta w dół, a nie zbiera się w nim" },
  "pl/gorzow-wielkopolski": { woj: "lubuskie", wLoc: "w Gorzowie Wielkopolskim", gen: "Gorzowa Wielkopolskiego", strefa: "nizina",
    polozenie: "nad Wartą, u progu Puszczy Gorzowskiej, w dolinie przed ujściem rzeki do Odry", woda: "Warta", wodaGen: "Warty",
    wlasne: "Miasto leży blisko ujścia Warty do Odry i wezbranie na jednej rzece potrafi tu zatrzymać odpływ z drugiej",
    wlasne2: "Puszcza na północ od miasta osłabia napływ z tego kierunku, więc najsilniejszy wiatr przychodzi tu doliną, z zachodu" },
  "pl/radom": { woj: "mazowieckie", wLoc: "w Radomiu", gen: "Radomia", strefa: "nizina",
    polozenie: "na Równinie Radomskiej, nad Mleczną, między nizinnym Mazowszem i wyżyną kielecką", woda: "Mleczna", wodaGen: "Mlecznej",
    wlasne: "Miasto stoi na progu między niziną i wyżyną, więc ten sam front daje tu opad, który na Mazowszu już osłabł, a nad Kielcami jeszcze nie",
    wlasne2: "Mleczna jest małą rzeką o szybkiej reakcji: po gwałtownej ulewie przybiera w ciągu godzin, a nie dni" },
  "pl/piotrkow-trybunalski": { woj: "łódzkie", wLoc: "w Piotrkowie Trybunalskim", gen: "Piotrkowa Trybunalskiego", strefa: "nizina",
    polozenie: "na Równinie Piotrkowskiej, w pasie sandrowym między Wyżyną Łódzką i doliną Pilicy",
    wlasne: "Sandrowe piaski wokół miasta przepuszczają wodę natychmiast, więc po tygodniu suszy okoliczny bór wysycha przed polami na glinie",
    wlasne2: "Miasto leży w obniżeniu między dwiema wyżynami i w pogodną noc chłód spływa do niego z obu stron" },
  "pl/tomaszow-mazowiecki": { woj: "łódzkie", wLoc: "w Tomaszowie Mazowieckim", gen: "Tomaszowa Mazowieckiego", strefa: "nizina",
    polozenie: "nad Pilicą, poniżej Zbiornika Sulejowskiego, w dolinie wśród borów spalskich", woda: "Pilica", wodaGen: "Pilicy",
    wlasne: "Zbiornik Sulejowski powyżej miasta wyrównuje przepływ Pilicy, więc rzeka reaguje tu na opad wolniej niż przed jego powstaniem",
    wlasne2: "Dolina w borze zbiera nocą chłód z obu stron i przymrozek przy gruncie wypada tu wcześniej niż w otwartym krajobrazie łódzkim" },
  "pl/siedlce": { woj: "mazowieckie", wLoc: "w Siedlcach", gen: "Siedlec", strefa: "wschod",
    polozenie: "nad Muchawką, na Wysoczyźnie Siedleckiej, w pasie wschodniego Mazowsza", woda: "Muchawka", wodaGen: "Muchawki",
    wlasne: "Miasto leży już we wschodniej części Mazowsza i kontynentalny charakter zimy jest tu wyraźniejszy niż w Warszawie osiemdziesiąt kilometrów dalej",
    wlasne2: "Wysoczyzna jest falista i bezleśna, więc zawieje tworzą się tu przy wiatrze, który w borze na południu nie robi nic" },

  // ── WYŻYNY POŁUDNIOWE ────────────────────────────────────────────────────────────────────
  "pl/krakow": { woj: "małopolskie", wLoc: "w Krakowie", gen: "Krakowa", strefa: "wyzyna",
    polozenie: "w dolinie Wisły, w obniżeniu między Jurą na północy i pogórzem karpackim na południu", woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Miasto leży w zamkniętej z trzech stron bramie doliny i to ona, nie wielkość Krakowa, decyduje o tym, jak długo stoi tu zimą powietrze",
    wlasne2: "Zbocza Jury i pogórza wymuszają bardzo małą prędkość wiatru w dnie doliny: dni bezwietrznych jest tu w roku więcej niż w jakimkolwiek innym dużym polskim mieście" },
  "pl/czestochowa": { woj: "śląskie", wLoc: "w Częstochowie", gen: "Częstochowy", strefa: "wyzyna",
    polozenie: "nad Wartą, na Wyżynie Krakowsko-Częstochowskiej, w przełomie rzeki przez pas wapiennych wzgórz", woda: "Warta", wodaGen: "Warty",
    wlasne: "Wapienne podłoże Jury pochłania opad i oddaje go źródłami, więc Warta reaguje tu na deszcz łagodniej, niż wskazywałaby jego suma",
    wlasne2: "Pas wzgórz biegnie z północo-zachodu na południo-wschód i prowadzi wzdłuż siebie wiatr, który na równinie obok idzie innym kierunkiem" },
  "pl/kielce": { woj: "świętokrzyskie", wLoc: "w Kielcach", gen: "Kielc", strefa: "wyzyna",
    polozenie: "nad Silnicą, w dolinie zamkniętej pasmami Gór Świętokrzyskich z obu stron", woda: "Silnica", wodaGen: "Silnicy",
    wlasne: "Pasma po obu stronach doliny zamykają miasto jak korytarz i nocny chłód zbiera się w nim mocniej niż na otaczających je grzbietach",
    wlasne2: "Te same pasma wymuszają wznoszenie napływu z zachodu, więc opad jest tu wyższy niż na wyżynie po stronie wschodniej" },
  "pl/lublin": { woj: "lubelskie", wLoc: "w Lublinie", gen: "Lublina", strefa: "wyzyna",
    polozenie: "nad Bystrzycą, na Wyżynie Lubelskiej, w sieci lessowych wąwozów i suchych dolin", woda: "Bystrzyca", wodaGen: "Bystrzycy",
    wlasne: "Lessowe wąwozy przecinają miasto i działają jak rynny: po gwałtownej ulewie prowadzą wodę z pól wprost w zabudowę",
    wlasne2: "Less trzyma wodę lepiej niż piasek, ale po wyschnięciu twardnieje, więc pierwszy deszcz po suszy spływa po powierzchni, zamiast wsiąkać" },
  "pl/zamosc": { woj: "lubelskie", wLoc: "w Zamościu", gen: "Zamościa", strefa: "wyzyna",
    polozenie: "nad Łabuńką, w Padole Zamojskim, u progu wzniesień Roztocza", woda: "Łabuńka", wodaGen: "Łabuńki",
    wlasne: "Padół jest obniżeniem między wyżynami i w pogodną noc zbiera chłód z obu, co daje tu jedne z najniższych minimów poza górami i Suwalszczyzną",
    wlasne2: "Roztocze na południu podnosi napływ z tego kierunku, więc burze przychodzą nad miasto już rozwinięte, a nie formują się nad nim" },
  "pl/ostrowiec-swietokrzyski": { woj: "świętokrzyskie", wLoc: "w Ostrowcu Świętokrzyskim", gen: "Ostrowca Świętokrzyskiego", strefa: "wyzyna",
    polozenie: "nad Kamienną, w dolinie na północnym skraju Gór Świętokrzyskich", woda: "Kamienna", wodaGen: "Kamiennej",
    wlasne: "Kamienna zbiera wodę z całego północnego stoku gór i po ulewie w pasmie przybiera tu, choć nad miastem może nie spaść ani kropla",
    wlasne2: "Dolina osłania miasto od południa, więc najsilniejszy wiatr przychodzi tu z zachodu, wzdłuż rzeki" },
  "pl/stalowa-wola": { woj: "podkarpackie", wLoc: "w Stalowej Woli", gen: "Stalowej Woli", strefa: "nizina",
    polozenie: "w Kotlinie Sandomierskiej, w Puszczy Sandomierskiej, na piaskach między Sanem i Wisłą",
    wlasne: "Miasto zostało zbudowane w środku puszczy na piaskach i dlatego ryzyko pożaru lasu jest tu realne już po tygodniu bez opadu",
    wlasne2: "Kotlina jest zamknięta z trzech stron i w bezwietrzną noc zbiera powietrze, które nie ma gdzie odejść" },
  "pl/lodz": { woj: "łódzkie", wLoc: "w Łodzi", gen: "Łodzi", strefa: "wyzyna",
    polozenie: "na Wyżynie Łódzkiej, na dziale wodnym między dorzeczem Wisły i Odry, bez żadnej większej rzeki",
    wlasne: "To największe polskie miasto bez rzeki: woda deszczowa rozchodzi się stąd w dwie strony kraju i nie ma doliny, która by ją zbierała",
    wlasne2: "Wyżyna wznosi się nad otaczającymi ją nizinami, więc pokrywa śnieżna utrzymuje się w Łodzi o kilka dni dłużej niż w dolinie Warty" },
  "pl/pabianice": { woj: "łódzkie", wLoc: "w Pabianicach", gen: "Pabianic", strefa: "wyzyna",
    polozenie: "nad Dobrzynką, na południowo-zachodnim stoku Wyżyny Łódzkiej, u progu niziny", woda: "Dobrzynka", wodaGen: "Dobrzynki",
    wlasne: "Miasto leży niżej od Łodzi, na stoku schodzącym ku nizinie, i wiosna zaczyna się tu kilka dni przed sąsiadem na szczycie wyżyny",
    wlasne2: "Dobrzynka jest małym ciekiem o natychmiastowej reakcji: krótka ulewa nad miastem robi tu więcej niż długi deszcz nad wyżyną" },
  "pl/belchatow": { woj: "łódzkie", wLoc: "w Bełchatowie", gen: "Bełchatowa", strefa: "nizina",
    polozenie: "u progu Wzgórz Radomszczańskich, obok największej odkrywki węgla brunatnego i nasypanej z niej Góry Kamieńsk",
    wlasne: "Obok miasta leży najgłębsze wykopalisko w kraju i nasypane z niego wzniesienie – dwa sztuczne elementy rzeźby, które realnie zmieniają tu lokalny wiatr",
    wlasne2: "Odwodnienie odkrywki obniżyło poziom wód gruntowych w promieniu kilkudziesięciu kilometrów, więc susza glebowa zaczyna się tu wcześniej niż wynikałoby z opadu" },
  "pl/tarnow": { woj: "małopolskie", wLoc: "w Tarnowie", gen: "Tarnowa", strefa: "wyzyna",
    polozenie: "nad Białą, w Kotlinie Sandomierskiej u stóp Pogórza Ciężkowickiego", woda: "Biała", wodaGen: "Białej",
    wlasne: "Tarnów jest zwykle najcieplejszym miastem w Polsce: kotlina osłonięta od północy i otwarta na południe zbiera tu ciepło, które nie ma jak odejść",
    wlasne2: "Wiatr z południa schodzący z pogórza jest przesuszony i potrafi zimą zdjąć tu śnieg w jeden dzień" },

  // ── SUDETY ───────────────────────────────────────────────────────────────────────────────
  "pl/walbrzych": { woj: "dolnośląskie", wLoc: "w Wałbrzychu", gen: "Wałbrzycha", strefa: "sudety",
    polozenie: "w kotlinie śródgórskiej między Górami Wałbrzyskimi i Kamiennymi, na wysokości kilkuset metrów",
    wlasne: "Miasto jest rozłożone po stokach kotliny, więc między najniższą i najwyższą dzielnicą różnica wysokości daje realną różnicę temperatury i liczby dni ze śniegiem",
    wlasne2: "Kotlina zamyka się z czterech stron i przy bezwietrznej pogodzie zimą powietrze stoi w niej dłużej niż w otwartej dolinie" },
  "pl/jelenia-gora": { woj: "dolnośląskie", wLoc: "w Jeleniej Górze", gen: "Jeleniej Góry", strefa: "sudety",
    polozenie: "w Kotlinie Jeleniogórskiej, otoczonej Karkonoszami, Rudawami i Górami Izerskimi", woda: "Bóbr", wodaGen: "Bobru",
    wlasne: "Kotlina jest zamknięta pasmami ze wszystkich stron i leży w ich cieniu opadowym, więc pada tu wyraźnie mniej niż na grzbiecie Karkonoszy nad nią",
    wlasne2: "To samo zamknięcie zbiera w kotlinie zimny powietrze z otaczających stoków, a Bóbr reaguje na roztopy w górach z opóźnieniem jednego dnia" },

  // ── ŁUK KARPACKI ─────────────────────────────────────────────────────────────────────────
  "pl/bielsko-biala": { woj: "śląskie", wLoc: "w Bielsku-Białej", gen: "Bielska-Białej", nazwa: "Bielsko-Biała", strefa: "karpaty",
    polozenie: "u stóp Beskidu Śląskiego, nad Białą, w bramie między górami i Pogórzem Śląskim", woda: "Biała", wodaGen: "Białej",
    wlasne: "Miasto wchodzi zabudową w dolinę górską, więc w obrębie jego granic jest kilkaset metrów różnicy wysokości i dwie różne zimy",
    wlasne2: "Przy napływie z południa powietrze schodzi tu z grzbietu Beskidu i ociepla się po drodze – to dlatego odwilż przychodzi do Bielska wcześniej niż na Śląsk" },
  "pl/nowy-sacz": { woj: "małopolskie", wLoc: "w Nowym Sączu", gen: "Nowego Sącza", strefa: "karpaty",
    polozenie: "w Kotlinie Sądeckiej, u zbiegu Dunajca i Kamienicy, wśród beskidzkich pasm", woda: "Dunajec", wodaGen: "Dunajca",
    wlasne: "Kotlina osłonięta pasmami z każdej strony ma tu jedno z najmniejszych w Polsce zachmurzenie zimowe i jednocześnie najsilniejsze inwersje",
    wlasne2: "Dunajec zbiera wodę z całych Beskidów, więc po ulewie w górach przybiera tu w ciągu kilku godzin, a nie dni" },
  "pl/przemysl": { woj: "podkarpackie", wLoc: "w Przemyślu", gen: "Przemyśla", strefa: "karpaty",
    polozenie: "nad Sanem, w Bramie Przemyskiej, gdzie rzeka przecina pogórze karpackie", woda: "San", wodaGen: "Sanu",
    wlasne: "Brama w pogórzu prowadzi tu napływ ze wschodu, którego reszta Podkarpacia nie dostaje – i dlatego zima jest w Przemyślu ostrzejsza niż w Rzeszowie",
    wlasne2: "San wychodzi tu z gór na pogórze, więc przełom rzeki reaguje na opad w Bieszczadach szybciej niż jakikolwiek odcinek poniżej" },
  "pl/rzeszow": { woj: "podkarpackie", wLoc: "w Rzeszowie", gen: "Rzeszowa", strefa: "karpaty",
    polozenie: "nad Wisłokiem, w Kotlinie Sandomierskiej, na przedpolu łuku karpackiego", woda: "Wisłok", wodaGen: "Wisłoka",
    wlasne: "Miasto stoi na przedpolu gór, więc dostaje ich wpływ bez ich opadu: ocieplenie z południa przychodzi tu, a ulewa zatrzymuje się na pogórzu",
    wlasne2: "Kotlina osłania Rzeszów od zachodu i północy, co daje tu mniejszą prędkość wiatru niż na otwartym Mazowszu przy tym samym układzie" },

  // ── KONTYNENTALNY WSCHÓD ─────────────────────────────────────────────────────────────────
  "pl/bialystok": { woj: "podlaskie", wLoc: "w Białymstoku", gen: "Białegostoku", strefa: "wschod",
    polozenie: "nad Białą, na Wysoczyźnie Białostockiej, u progu Puszczy Knyszyńskiej", woda: "Biała", wodaGen: "Białej",
    wlasne: "To największe polskie miasto o zimie wyraźnie kontynentalnej: pokrywa śnieżna leży tu dłużej niż w którymkolwiek innym ośrodku tej wielkości",
    wlasne2: "Puszcza Knyszyńska przy granicy miasta wychładza się nocą mocniej niż zabudowa, więc różnica między osiedlem i skrajem lasu jest tu łatwa do zmierzenia" },
  "pl/lomza": { woj: "podlaskie", wLoc: "w Łomży", gen: "Łomży", strefa: "wschod",
    polozenie: "nad Narwią, na skarpie nad doliną rzeki, w pasie bagien i łąk nadnarwiańskich", woda: "Narew", wodaGen: "Narwi",
    wlasne: "Dolina Narwi pod miastem jest szeroka i podmokła, więc wiosenne rozlewiska trwają tu tygodniami, a nie dniami",
    wlasne2: "Nad tą samą doliną mgła tworzy się nocą przez większą część roku, podczas gdy na skarpie nad nią bywa czyste niebo" },
  "pl/suwalki": { woj: "podlaskie", wLoc: "w Suwałkach", gen: "Suwałk", strefa: "wschod",
    polozenie: "nad Czarną Hańczą, na Pojezierzu Suwalskim, w najzimniejszej nizinnej części kraju", woda: "Czarna Hańcza", wodaGen: "Czarnej Hańczy",
    wlasne: "Suwałki są polskim biegunem zimna poza górami: zima trwa tu najdłużej, a lato zaczyna się najpóźniej w całym kraju",
    wlasne2: "Pojezierze jest tu wysokie i otwarte, więc wiatr zimą jest silny, a zawieje odcinają drogi przy opadzie, który dalej na zachód nie robi nic" },
};

/** Jak się ta strefa nazywa, w formie gotowej do zdania „należy do {nazwa}”. */
export const STREFA_NAZWA: Readonly<Record<Strefa, string>> = {
  baltyk: "strefy nadmorskiej",
  pojezierze: "pasa pojezierzy",
  nizina: "pasa nizin i kotlin wewnętrznych",
  wyzyna: "wyżyn południowej Polski",
  slask: "Górnośląskiego okręgu przemysłowego",
  sudety: "pasma sudeckiego",
  karpaty: "łuku karpackiego",
  wschod: "kontynentalnego wschodu kraju",
};

/** Co ta strefa ROBI z pogodą. Pełne ZDANIE GŁÓWNE z wielkiej litery i bez kropki – kropkę
 *  stawia szablon.
 *
 *  DLACZEGO ZDANIE GŁÓWNE, A NIE PODRZĘDNE. Po polsku zdanie podrzędne wymaga spójnika i
 *  innego szyku („ponieważ nad otwartą równiną wiatr ma pełną swobodę”), a te same słowa po
 *  kropce brzmią urwanie. Pole, które musi pasować w obu miejscach, nie pasuje w żadnym –
 *  tak samo jak w warstwie niemieckiej, gdzie „weil {zweitens}” dało „weil in der
 *  Flussniederung hält sich der Nebel”. Wybór: pole jest ZAWSZE zdaniem głównym i stoi w
 *  każdym szablonie jako zdanie samodzielne. */
export const STREFA_MECHANIKA: Readonly<Record<Strefa, string>> = {
  baltyk:
    "Morze wygładza skrajności: mrozy są tu krótsze niż w głębi kraju, ale wiatr wieje niemal zawsze",
  pojezierze:
    "Jeziora i morena pracują przeciw sobie – woda opóźnia wiosnę o tydzień, a wzniesienia moreny podnoszą sumę opadów",
  nizina:
    "Nad otwartą równiną nic nie zatrzymuje powietrza, więc front przechodzi tu szybko i równie szybko zostawia pogodę za sobą",
  wyzyna:
    "Każde sto metrów wysokości to około pół stopnia mniej i kilka dni śniegu więcej, a wyżyna trzyma tę różnicę wobec niziny przez całą zimę",
  slask:
    "Zwarta zabudowa i przemysł trzymają nocą ciepło, którego okolica już nie ma, a przy bezwietrznej inwersji to samo niecenie zatrzymuje pod sobą powietrze",
  sudety:
    "Pasmo stoi w poprzek napływu z zachodu, więc po stronie nawietrznej pada więcej, a w cieniu opadowym wyraźnie mniej",
  karpaty:
    "Góry zamykają horyzont od południa: napływ z tego kierunku musi się wspiąć i oddaje opad po drodze, a z grzbietu schodzi już przesuszony i cieplejszy",
  wschod:
    "Od wschodu nie ma żadnej osłony, więc kontynentalny wyż siada tu na kilka dni i wtedy zima jest mroźniejsza, a lato gorętsze niż nad Odrą",
};

/** Drugie sformułowanie tej samej mechaniki. Dwie tabele, a wybór zależy od POZYCJI WIDOKU,
 *  nie od hasza.
 *
 *  Powód, zmierzony w warstwie francuskiej: ta sama miejscowość pojawia się na dwudziestu
 *  pięciu widokach, a Strasburg przy haszu zamykał cztery z pięciu akapitów tym samym
 *  zdaniem na sto pięćdziesiąt znaków. Przy pozycji dwa sąsiednie widoki leżą gwarantowanie
 *  na dwóch różnych tabelach, a miejsce decyduje już tylko o tym, która z nich idzie pierwsza. */
export const STREFA_MECHANIKA_2: Readonly<Record<Strefa, string>> = {
  baltyk:
    "Bryza wchodzi w lecie dopiero po południu i wtedy ścina kilka stopni z tego, co pokazywał termometr przed obiadem",
  pojezierze:
    "Nad wodą noc jest łagodniejsza, a nad polem między jeziorami przymrozek przy gruncie wypada wcześniej, niż wskazuje pomiar na dwóch metrach",
  nizina:
    "Nawałnica latem rozwija się tu nad samym miejscem, a nie przychodzi gotowa z daleka – i dlatego spada bez zapowiedzi",
  wyzyna:
    "Wiosną przymrozek wraca tu o dwa do trzech tygodni dłużej niż nad morzem, co dla sadów rozstrzyga o całym roku",
  slask:
    "Zimą przy bezwietrznej pogodzie smog zostaje pod pokrywą inwersyjną do kilku dni, bo nie ma czym go wywietrzyć",
  sudety:
    "Dolina śródgórska wychładza się nocą mocniej niż grzbiet nad nią, a mgła zbiera się w niej wtedy, gdy wyżej jest czyste niebo",
  karpaty:
    "Wiatr z południa potrafi tu zimą podnieść temperaturę o kilkanaście stopni w ciągu jednego dnia i zdjąć śnieg z pogórza",
  wschod:
    "Wiosna przychodzi tu najpóźniej w kraju, a pokrywa śnieżna leży dłużej niż gdziekolwiek poza górami",
};

export interface PlMiejsceRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Ukryty imiennik w tym samym kraju NIGDY nie dziedziczy fiszki miejscowości głównej – ta
   *  sama reguła, co w city-desc-overrides, i z tego samego powodu. Po polsku lista takich
   *  nazw jest długa: Nowe Miasto, Kamieniec, Brzezie, Wola i Dąbrowa istnieją w Polsce po
   *  kilkanaście razy i dzielą slug. */
  shadowed?: boolean;
}

/** Klucze `pl/<slug>` miejscowości, w kolejności, w jakiej należy szukać: najpierw kanoniczny
 *  slug z bazy, potem slugify(nazwa) dla miejsc geokodowanych na bieżąco. Napisane tu od nowa,
 *  a nie zaimportowane z city-desc-overrides: tamten moduł ciągnie za sobą 22 MB portretów, a
 *  do przeczytania klucza nie trzeba z tego nic. */
function plKlucze(name: string, slug?: string): string[] {
  const keys: string[] = [];
  if (slug) keys.push(`pl/${slug.toLowerCase()}`);
  const bySlugify = `pl/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** Polska fiszka miejscowości albo undefined. Odpowiada WYŁĄCZNIE dla Polski; brama językowa
 *  stoi u wywołującego, bo tylko on wie, w jakim języku renderuje się strona. */
export function plMiastoFakty(place: PlMiejsceRef): PlMiejsceFakty | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !PL_CC.has(cc.toUpperCase())) return undefined;
  for (const key of plKlucze(place.name, place.slug)) {
    const row = PL_MIASTA[key];
    if (row) return row;
  }
  return undefined;
}

/** Prawda, jeśli ta strona może czytać warstwę polską: język JEST polski I miejscowość leży w
 *  Polsce. Jedno i drugie, nigdy jedno z dwojga – to właśnie trzyma tę kampanię w granicach
 *  zlecenia, które dostała. */
export function isPlStrona(lang: string, countryCode?: string): boolean {
  return lang === "pl" && !!countryCode && PL_CC.has(countryCode.toUpperCase());
}

/** Nazwa miejscowości po polsku: poprawka z fiszki, jeśli baza ma nazwę błędną, w przeciwnym
 *  razie nazwa, którą podał wywołujący (już zlokalizowana przez localizedCity).
 *
 *  Po co to w ogóle: baza daje „Bielsko-Biala” bez ogonka i „Białołeka” bez ę. Nazwa
 *  miejscowości jest tą jedną częścią tytułu, która musi przeżyć obcięcie – jeśli jest
 *  zapisana błędnie, to przeżywa błąd. */
export function plNazwa(fallback: string, f?: PlMiejsceFakty): string {
  return f?.nazwa ?? fallback;
}

/** Dla strażnika: klucze tak, jak je zna RUNTIME. Strażnik porównuje tę liczbę z liczbą kluczy
 *  zapisanych w ŹRÓDLE. Brzmi to zbędnie i nie jest: w tabeli francuskiej przed jednym
 *  dwukropkiem stała spacja niełamiąca („fr/saint-leu” :), TypeScript wziął U+00A0 za odstęp,
 *  tsc przeszedł dalej i wszystkie 10 782 testy zostały zielone – wiersz zniknął tylko dla
 *  NARZĘDZI. */
export const PL_MIASTA_KEYS: readonly string[] = Object.keys(PL_MIASTA);
