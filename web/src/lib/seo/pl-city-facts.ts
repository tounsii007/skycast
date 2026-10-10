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
  // ── DRUGA CZĘŚĆ: ŁUK KARPACKI I MAŁOPOLSKA ───────────────────────────────────────────────
  //
  // Druga partia zamyka resztę sitemapy – 164 adresy, które pierwsza partia zostawiła, bo nie
  // niosły w sitemapie odsyłacza hreflang na polską wersję. Strony te odpowiadają HTTP 200 i
  // są indeksowalne, więc tekst im się należy; ustalenie o odsyłaczu dotyczy BRAMY i stoi
  // nienaruszone w pl-sitemap-slugs.
  //
  // ZAKOPANE STOI NA POCZĄTKU, i to jest pomiar, nie sentyment: zapytane wprost,
  // „pogoda zakopane” daje `16 dni` TRZY RAZY w pierwszych wierszach podpowiedzi (16 dni,
  // 16 dni interia, 16 dni tvn meteo) – dokładnie to słowo horyzontu, które ta warstwa nosi w
  // tytule, i nigdzie w kraju nie widać go tak wyraźnie.
  "pl/zakopane": { woj: "małopolskie", wLoc: "w Zakopanem", gen: "Zakopanego", strefa: "karpaty",
    polozenie: "w Rowie Podtatrzańskim, u północnych stóp Tatr, na wysokości od ośmiuset do dziewięciuset metrów",
    woda: "Biały Dunajec", wodaGen: "Białego Dunajca",
    wlasne: "Halny schodzi tu z tatrzańskich przełęczy jako wiatr ciepły i porywisty, i w ciągu jednej nocy potrafi podnieść temperaturę o kilkanaście stopni oraz zdjąć pokrywę śnieżną z dna rowu",
    wlasne2: "Dno rowu jest zamknięte od północy grzbietem Gubałówki, więc w bezwietrzną zimową noc mróz zbiera się niżej niż na stokach nad nim, a pensjonaty na wzniesieniach mają wtedy noc łagodniejszą od centrum" },
  "pl/nowy-targ": { woj: "małopolskie", wLoc: "w Nowym Targu", gen: "Nowego Targu", strefa: "karpaty",
    polozenie: "w Kotlinie Nowotarskiej, u zbiegu Czarnego i Białego Dunajca, między Tatrami i Gorcami",
    woda: "Dunajec", wodaGen: "Dunajca",
    wlasne: "Torfowiska na dnie kotliny wychładzają się nocą tak mocno, że przymrozek przy gruncie zdarza się tu nawet w pełni lata – poza szczytami jest to jedno z najzimniejszych miejsc w kraju",
    wlasne2: "Dwa Dunajce schodzą tutaj z dwóch różnych pasm, więc po ulewie nad Tatrami rzeka przybiera wcześniej niż po takim samym opadzie nad Gorcami" },
  "pl/gorlice": { woj: "małopolskie", wLoc: "w Gorlicach", gen: "Gorlic", strefa: "karpaty",
    polozenie: "nad Ropą, w Dołach Jasielsko-Sanockich, między Beskidem Niskim i Pogórzem Ciężkowickim",
    woda: "Ropa", wodaGen: "Ropy",
    wlasne: "Obniżenie między pogórzem i Beskidem Niskim działa jak koryto dla powietrza: przy napływie z południa wiatr przyspiesza tu wzdłuż doliny, a przy wyżu stoi w niej całymi dniami",
    wlasne2: "Pierwsze na świecie kopalnie ropy stanęły w tych dolinach dlatego, że nieprzepuszczalne łupki leżą tu blisko powierzchni – i ta sama skała sprawia, że deszcz spływa po stoku, zamiast wsiąkać" },
  "pl/jaslo": { woj: "podkarpackie", wLoc: "w Jaśle", gen: "Jasła", strefa: "karpaty",
    polozenie: "u zbiegu Wisłoki, Ropy i Jasiołki, w zapadlisku między dwoma pogórzami",
    woda: "Wisłoka", wodaGen: "Wisłoki",
    wlasne: "Trzy rzeki schodzą się w jednym punkcie, więc wezbranie bywa tu sumą trzech opadów, które spadły nad trzema różnymi pasmami",
    wlasne2: "Zapadlisko leży niżej od obu pogórzy, a to oznacza mgłę na dnie przez większą część jesieni i cieplejszy wieczór na zboczach powyżej" },
  "pl/krosno": { woj: "podkarpackie", wLoc: "w Krośnie", gen: "Krosna", strefa: "karpaty",
    polozenie: "na wysokiej terasie nad Wisłokiem, u progu Beskidu Niskiego",
    woda: "Wisłok", wodaGen: "Wisłoka",
    wlasne: "Starą część zabudowy postawiono kilkadziesiąt metrów nad korytem, dlatego wezbranie Wisłoka jest tutaj widokiem, a nie zagrożeniem dla rynku",
    wlasne2: "Lotnisko na płaskowyżu obok mierzy inne minima niż ulice: w pogodną noc chłód zbiera się na otwartym polu, a zabudowa na terasie zostaje cieplejsza" },
  "pl/sanok": { woj: "podkarpackie", wLoc: "w Sanoku", gen: "Sanoka", strefa: "karpaty",
    polozenie: "na pogórzu u wrót Bieszczadów, w dolinie wciętej między wzgórza",
    woda: "San", wodaGen: "Sanu",
    wlasne: "Dolina ustawiona z południa na północ prowadzi tu powietrze wprost z bieszczadzkich grzbietów, więc zimowa odwilż zaczyna się o kilka godzin wcześniej niż na otwartym pogórzu",
    wlasne2: "Rzeka płynie w głębokim wcięciu, a nad jej lustrem mgła trzyma się do południa wtedy, gdy wzgórza powyżej stoją już w słońcu" },
  "pl/bochnia": { woj: "małopolskie", wLoc: "w Bochni", gen: "Bochni", strefa: "karpaty",
    polozenie: "na Pogórzu Wiśnickim, na progu między kotliną i pierwszym pasmem pogórza",
    wlasne: "Najstarsza kopalnia soli w kraju sięga pod zabudowę, a w jej komorach stoi ta sama temperatura przez cały rok, niezależnie od tego, co dzieje się nad nimi",
    wlasne2: "Pierwszy próg pogórza podnosi tu napływ z północy, więc opad bywa wyższy niż w kotlinie kilka kilometrów dalej, a przymrozek na zboczu słabszy niż na dnie doliny" },
  "pl/andrychow": { woj: "małopolskie", wLoc: "w Andrychowie", gen: "Andrychowa", strefa: "karpaty",
    polozenie: "u północnych stóp Beskidu Małego, nad Wieprzówką, w pasie podgórskich pól",
    woda: "Wieprzówka", wodaGen: "Wieprzówki",
    wlasne: "Grzbiet Beskidu Małego stoi tuż na południe od zabudowy i zatrzymuje na sobie chmurę, więc deszcz spada tu wcześniej niż w dolinie za pasmem",
    wlasne2: "Wieprzówka spływa wprost ze stoku i reaguje na ulewę w ciągu godzin, bo od źródeł do zabudowy liczy się tu kilometry, a nie ich dziesiątki" },
  "pl/zywiec": { woj: "śląskie", wLoc: "w Żywcu", gen: "Żywca", strefa: "karpaty",
    polozenie: "w Kotlinie Żywieckiej, nad Sołą przy jeziorze zaporowym, w otoczeniu trzech beskidzkich pasm",
    woda: "Soła", wodaGen: "Soły",
    wlasne: "Kotlina zamknięta pasmami z trzech stron jest zimą jednym z najmroźniejszych miejsc w Beskidach: w pogodną noc chłodne powietrze zsuwa się ze stoków i nie ma go czym wymieszać",
    wlasne2: "Zbiornik powyżej zabudowy zmienia dobowy rytm wilgotności, a jego lustro opóźnia pierwszy przymrozek o kilka dni wobec pól nad doliną" },
  "pl/cieszyn": { woj: "śląskie", wLoc: "w Cieszynie", gen: "Cieszyna", strefa: "karpaty",
    polozenie: "nad Olzą, na Pogórzu Śląskim u stóp Beskidu Śląskiego, na samej granicy państwa",
    woda: "Olza", wodaGen: "Olzy",
    wlasne: "Pogórze opada tu ku Bramie Morawskiej, a to otwiera okolicę na napływ z południa: przy tym samym układzie bywa tutaj cieplej niż w konurbacji",
    wlasne2: "Olza schodzi z Beskidu tak krótkim odcinkiem, że wezbranie po górskiej burzy widać tego samego dnia, a nie następnego" },
  "pl/oswiecim": { woj: "małopolskie", wLoc: "w Oświęcimiu", gen: "Oświęcimia", strefa: "nizina",
    polozenie: "w Kotlinie Oświęcimskiej, u ujścia Soły do Wisły, na płaskim dnie doliny",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Na płaskim dnie kotliny woda po wezbraniu nie ma spadku, więc schodzi z łąk wolno i trzyma wysoką wilgotność gruntu długo po tym, jak rzeka wróci do brzegów",
    wlasne2: "Kotlinę osłania od zachodu Pogórze Śląskie, co osłabia tutaj wiatr i przedłuża zimową inwersję o kilka dni wobec otwartej niziny" },
  "pl/chrzanow": { woj: "małopolskie", wLoc: "w Chrzanowie", gen: "Chrzanowa", strefa: "wyzyna",
    polozenie: "w Rowie Chrzanowskim, między Garbem Tenczyńskim i krawędzią Jury, nad Chechłem",
    woda: "Chechło", wodaGen: "Chechła",
    wlasne: "Rów między dwoma garbami prowadzi powietrze z zachodu na wschód, a nocą je w sobie zbiera, więc amplituda dobowa jest tu większa niż na samych garbach",
    wlasne2: "Dawne wyrobiska i hałdy wapienne wokół zabudowy nagrzewają się szybciej niż pola i w upalne popołudnie dają nad sobą własne prądy wznoszące" },
  "pl/olkusz": { woj: "małopolskie", wLoc: "w Olkuszu", gen: "Olkusza", strefa: "wyzyna",
    polozenie: "na Wyżynie Olkuskiej, na piaskach u krawędzi Pustyni Błędowskiej, powyżej trzystu metrów",
    wlasne: "Piasek na wapiennym podłożu traci ciepło szybciej niż glina, dlatego minima są tu jednymi z najniższych w Małopolsce, a przymrozek przy gruncie zdarza się w maju",
    wlasne2: "Opad przesącza się przez spękany wapień, więc po ulewie potoki na powierzchni nikną, a poziom wody podziemnej odpowiada z opóźnieniem tygodni" },
  "pl/skawina": { woj: "małopolskie", wLoc: "w Skawinie", gen: "Skawiny", strefa: "nizina",
    polozenie: "w Bramie Krakowskiej, u ujścia Skawinki do Wisły, na płaskiej terasie zalewowej",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Elektrownia na skraju zabudowy oddaje ciepło i parę wprost w dolinę, a przy zimowej inwersji ta smuga zostaje w niej razem z całym powietrzem",
    wlasne2: "Brama Krakowska jest przewężeniem między wyżyną i pogórzem, więc wiatr z zachodu przyspiesza tutaj nawet wtedy, gdy kilka kilometrów dalej panuje cisza" },
  "pl/bienczyce": { woj: "małopolskie", wLoc: "w Bieńczycach", gen: "Bieńczyc",
    rodzaj: "dzielnica", wMiescie: "Krakowa", strefa: "wyzyna",
    polozenie: "we wschodniej części miasta, na płaskiej terasie wiślanej, w pasie osiedli zbudowanych razem z hutą",
    wlasne: "Osiedla stoją na otwartej terasie bez osłony od wschodu, więc wiatr, który do śródmieścia dochodzi złamany zabudową, wieje tu pełną siłą",
    wlasne2: "Zabudowa z lat pięćdziesiątych jest luźna i przeplatana zielenią, dlatego nocne minimum wypada tutaj niżej niż w zwartych kwartałach po drugiej stronie miasta" },
  "pl/grzegorzki": { woj: "małopolskie", wLoc: "na Grzegórzkach", gen: "Grzegórzek",
    rodzaj: "dzielnica", wMiescie: "Krakowa", strefa: "wyzyna",
    polozenie: "na lewym brzegu Wisły zaraz za starym miastem, w zakolu rzeki przy jej dawnym korycie",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Dzielnica leży w zakolu niżej od ulic, które ją otaczają, i to jedno z miejsc, w których krakowska mgła trzyma się najdłużej",
    wlasne2: "Bulwary nad wodą są tu szerokim korytarzem dla powietrza i w upalny dzień różnica między nimi i sąsiednim kwartałem daje się odczuć" },
  "pl/mielec": { woj: "podkarpackie", wLoc: "w Mielcu", gen: "Mielca", strefa: "nizina",
    polozenie: "w Kotlinie Sandomierskiej, nad Wisłoką, na skraju puszczy na piaskach",
    woda: "Wisłoka", wodaGen: "Wisłoki",
    wlasne: "Lotnisko fabryczne na skraju zabudowy leży na otwartej równinie i w pogodną noc notuje temperaturę o kilka stopni niższą niż osiedla",
    wlasne2: "Piaski pod borem oddają wodę szybko, więc susza glebowa jest tu widoczna po dwóch tygodniach bez opadu, wcześniej niż na żyznych glebach pogórza" },
  "pl/debica": { woj: "podkarpackie", wLoc: "w Dębicy", gen: "Dębicy", strefa: "nizina",
    polozenie: "nad Wisłoką poniżej progu pogórza, w pasie między kotliną i Pogórzem Strzyżowskim",
    woda: "Wisłoka", wodaGen: "Wisłoki",
    wlasne: "Rzeka wchodzi tu z pogórza do kotliny i gwałtownie traci spadek, dlatego po ulewie w górnej zlewni woda stoi na łąkach dłużej niż w przełomie powyżej",
    wlasne2: "Nocą chłodne powietrze zsuwa się ze zboczy pogórza na dno doliny, więc ogrody niżej łapią przymrozek wtedy, gdy wyżej termometr jeszcze go nie widzi" },
  "pl/jaroslaw": { woj: "podkarpackie", wLoc: "w Jarosławiu", gen: "Jarosławia", strefa: "nizina",
    polozenie: "na wysokiej krawędzi doliny dolnego Sanu, w lessowym pasie Podgórza Rzeszowskiego",
    woda: "San", wodaGen: "Sanu",
    wlasne: "Stare miasto stoi na lessowej krawędzi kilkadziesiąt metrów nad rzeką, a woda z ulewy schodzi z tej krawędzi w ciągu minut i zabiera ze sobą glebę z pól",
    wlasne2: "Szeroka dolina poniżej gromadzi w pogodną noc chłód z całej okolicy, więc różnica między nią i krawędzią bywa większa niż między dwoma kolejnymi dniami" },
  "pl/tarnobrzeg": { woj: "podkarpackie", wLoc: "w Tarnobrzegu", gen: "Tarnobrzega", strefa: "nizina",
    polozenie: "nad Wisłą w Kotlinie Sandomierskiej, przy jeziorze powstałym w wyrobisku siarki",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Jezioro w dawnej odkrywce ma kilkadziesiąt metrów głębokości i pracuje jak zbiornik ciepła: wieczorem oddaje je okolicy, a wiosną opóźnia nagrzewanie brzegu",
    wlasne2: "Wisła płynie tutaj w obwałowanym korycie wyżej niż okoliczne pola, więc przy wielkiej wodzie kłopotem jest nie rzeka, lecz opad, który nie ma jak do niej odejść" },
  // ── MAZOWSZE POZA WARSZAWĄ, I PIĘĆ DALSZYCH DZIELNIC STOLICY ─────────────────────────────
  //
  // Pierścień podmiejski jest tu osobnym zadaniem, a nie dodatkiem: trzynaście adresów dzieli
  // województwo, strefę ORAZ odległość od tej samej rzeki, a Piastów, Pruszków i Ursus stoją
  // na jednej wysoczyźnie w odstępie kilku kilometrów. Rozdziela je to, co każde z nich ma
  // naprawdę swojego – lotnisko w granicach, poligon, bocznica, fabryka, tory, torfowe łąki.
  "pl/rembertow": { woj: "mazowieckie", wLoc: "w Rembertowie", gen: "Rembertowa",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "we wschodniej części prawego brzegu, w pasie sosnowego lasu i poligonu, najdalej od doliny rzeki",
    wlasne: "Otwarta przestrzeń poligonu zachowuje się jak wielka polana w środku zabudowy: w pogodną noc powstaje nad nią własny zastój chłodnego powietrza",
    wlasne2: "Od rzeki dzieli tę dzielnicę kilkanaście kilometrów zabudowy, więc dolina nie łagodzi tu ani upału, ani mrozu" },
  "pl/wlochy": { woj: "mazowieckie", wLoc: "na Włochach", gen: "Włoch",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "w południowo-zachodniej części lewego brzegu, przy torach i lotnisku, na płaskiej wysoczyźnie",
    wlasne: "Lotnisko leży w granicach dzielnicy, a jego rozległa betonowa płyta nagrzewa się w dzień mocniej niż osiedla obok i oddaje to ciepło po zmierzchu",
    wlasne2: "Urzędowy pomiar pogody dla całej stolicy powstaje właśnie tutaj, na otwartym polu lotniska, i dlatego w nocy bywa niższy od tego, co pokazuje termometr w centrum" },
  "pl/ursus": { woj: "mazowieckie", wLoc: "w Ursusie", gen: "Ursusa",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na zachodnim skraju lewego brzegu, w osiedlach wyrosłych wokół dawnej fabryki traktorów",
    wlasne: "Po fabryce zostały wielkie powierzchnie utwardzone, które w upalny dzień podnoszą temperaturę odczuwalną wyżej niż zieleń w osiedlach obok",
    wlasne2: "Dawna bocznica i pas torów przecinają zabudowę szerokim pustym korytarzem, którym powietrze przechodzi szybciej niż między blokami" },
  "pl/zoliborz": { woj: "mazowieckie", wLoc: "na Żoliborzu", gen: "Żoliborza",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na skarpie w północnej części lewego brzegu, między Cytadelą i doliną rzeki, w zabudowie z międzywojennymi ogrodami",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Międzywojenne osiedla stoją tu wśród dojrzałych ogrodów i starych drzew, a taka zabudowa trzyma w upalny dzień o kilka stopni mniej niż zwarte kwartały centrum",
    wlasne2: "Krawędź skarpy opada wprost ku dolinie, więc chłodniejsze powietrze od rzeki wchodzi wieczorem w ulice prostopadłe do niej, a w równoległych go nie ma" },
  "pl/kabaty": { woj: "mazowieckie", wLoc: "na Kabatach", gen: "Kabat",
    rodzaj: "dzielnica", wMiescie: "Warszawy", strefa: "nizina",
    polozenie: "na południowym krańcu miasta, między rezerwatem leśnym i otwartym polem za granicą administracyjną",
    wlasne: "Miejskie ciepło dociera tu najpóźniej z całej stolicy: to ostatnie osiedle przed granicą i w zimową noc bywa o kilka stopni chłodniejsze od centrum",
    wlasne2: "Rezerwat na południu ma własną, wilgotną odmianę pogody, bo w zagłębieniach między wydmami woda stoi po roztopach i paruje długo po tym, jak pola obok wyschną" },
  "pl/legionowo": { woj: "mazowieckie", wLoc: "w Legionowie", gen: "Legionowa", strefa: "nizina",
    polozenie: "na piaszczystym międzyrzeczu Wisły i Narwi, poniżej zalewu na drugiej z nich",
    wlasne: "Dwa szerokie dna dolin otaczają miejscowość z dwóch stron i nocą zbierają chłód, który schodzi do nich z piaszczystego międzyrzecza",
    wlasne2: "Zalew leży kilka kilometrów na północ i przy wiatrze z tego kierunku jego lustro łagodzi tutaj wiosenne noce, choć sama woda nie sięga granic zabudowy" },
  "pl/marki": { woj: "mazowieckie", wLoc: "w Markach", gen: "Marek", strefa: "nizina",
    polozenie: "nad Długą, przy wschodnim wylocie ze stolicy, w pasie dawnych wsi zrośniętych wzdłuż szosy",
    woda: "Długa", wodaGen: "Długiej",
    wlasne: "Zabudowa ciągnie się tu jednym wąskim pasem wzdłuż drogi, więc wyspa ciepła nie ma gdzie się uformować, a termometr idzie za okolicznymi polami",
    wlasne2: "Długa ma niewielki spadek i po ulewie woda stoi w jej dolinie dłużej, niż trwał sam deszcz" },
  "pl/zabki": { woj: "mazowieckie", wLoc: "w Ząbkach", gen: "Ząbek", strefa: "nizina",
    polozenie: "u wschodniej granicy stolicy, na płaskim i gęsto zabudowanym terenie bez cieku i bez większego lasu",
    wlasne: "Gęstość zabudowy jest tu wyższa niż w większości dzielnic stolicy, a zieleni między blokami prawie nie ma, więc popołudniowy upał trzyma się do późnego wieczora",
    wlasne2: "Teren jest tak płaski, że po nawalnym deszczu woda nie ma spadku i zbiera się na ulicach, zamiast odejść do jakiegokolwiek cieku" },
  "pl/wolomin": { woj: "mazowieckie", wLoc: "w Wołominie", gen: "Wołomina", strefa: "nizina",
    polozenie: "nad Czarną, na skraju otwartej równiny na wschód od stolicy",
    woda: "Czarna", wodaGen: "Czarnej",
    wlasne: "Równina na wschodzie jest otwarta aż do doliny Bugu, więc mroźne powietrze kontynentalne dochodzi tu bez przeszkody i zima bywa ostrzejsza niż po drugiej stronie stolicy",
    wlasne2: "Czarna płynie wśród podmokłych łąk i w pogodne wiosenne noce mgła zbiera się nad nimi wtedy, gdy nad zabudową jest czysto" },
  "pl/otwock": { woj: "mazowieckie", wLoc: "w Otwocku", gen: "Otwocka", strefa: "nizina",
    polozenie: "nad Świdrem, w pasie mazowieckiego boru sosnowego, na piaskach wysokiej terasy",
    woda: "Świder", wodaGen: "Świdra",
    wlasne: "Sanatoria stanęły tu właśnie dla powietrza: suchy bór na piasku daje mniejszą wilgotność i spokojniejszy przebieg doby niż dolina rzeki kilka kilometrów dalej",
    wlasne2: "Świder wcina się w piaski głębokim i krętym jarem, a na jego dnie chłód oraz wilgoć utrzymują się przez cały dzień, nawet gdy w borze powyżej jest sucho i gorąco" },
  "pl/piaseczno": { woj: "mazowieckie", wLoc: "w Piasecznie", gen: "Piaseczna", strefa: "nizina",
    polozenie: "na południowym przedpolu stolicy, nad Jeziorką, u progu Lasów Chojnowskich",
    woda: "Jeziorka", wodaGen: "Jeziorki",
    wlasne: "Pas szklarni i ogrodnictw wokół zabudowy żyje z pierwszego przymrozku, a ten wypada tu wcześniej niż w stolicy, bo osiedla leżą niżej i dalej od miejskiego ciepła",
    wlasne2: "Jeziorka ma zlewnię w lasach na południu i odpowiada na ulewę z kilkugodzinnym opóźnieniem, więc wezbranie przychodzi długo po tym, jak deszcz ustanie" },
  "pl/pruszkow": { woj: "mazowieckie", wLoc: "w Pruszkowie", gen: "Pruszkowa", strefa: "nizina",
    polozenie: "nad Utratą, na otwartej wysoczyźnie na zachód od stolicy, w pasie podmiejskich osiedli i dawnych fabryk",
    woda: "Utrata", wodaGen: "Utraty",
    wlasne: "Dawne zakłady zostawiły tu wielkie szczelne powierzchnie, więc po nawalnym deszczu woda zbiega do rzeki w ciągu minut i to tempo, nie suma opadu, decyduje o podtopieniach",
    wlasne2: "Wysoczyzna jest w tym pasie bezleśna i równa, dlatego wiatr z zachodu osiąga nad nią większą prędkość niż w zabudowanej stolicy przy tym samym układzie" },
  "pl/piastow": { woj: "mazowieckie", wLoc: "w Piastowie", gen: "Piastowa", strefa: "nizina",
    polozenie: "na niewielkim i w całości zabudowanym skrawku wysoczyzny między dwiema większymi miejscowościami",
    wlasne: "Z całego pasa podmiejskiego to miejsce ma najmniejszą powierzchnię i najgęstszą zabudowę, więc pogoda idzie tu za tym, co dzieje się nad sąsiadami, a nie za czymś własnym",
    wlasne2: "Brak cieku i brak większej zieleni oznaczają jedno: po ulewie woda musi odejść kanalizacją, a w upał nie ma tutaj czym chłodzić powietrza" },
  "pl/grodzisk-mazowiecki": { woj: "mazowieckie", wLoc: "w Grodzisku Mazowieckim", gen: "Grodziska Mazowieckiego", strefa: "nizina",
    polozenie: "na Równinie Łowicko-Błońskiej, nad Rokitnicą, w pasie żyznych pól na zachód od stolicy",
    woda: "Rokitnica", wodaGen: "Rokitnicy",
    wlasne: "Równina Łowicko-Błońska jest jednym z najżyźniejszych i najbardziej bezleśnych obszarów Mazowsza, a nad takim terenem wiatr nie napotyka niczego, co by go hamowało",
    wlasne2: "Brak lasu to tutaj także brak osłony dla gleby: po suchym i wietrznym przedwiośniu pył z pól unosi się nad drogami, zanim ruszy wegetacja" },
  "pl/zyrardow": { woj: "mazowieckie", wLoc: "w Żyrardowie", gen: "Żyrardowa", strefa: "nizina",
    polozenie: "nad Pisią Gągoliną, na równinie, wokół dziewiętnastowiecznej osady fabrycznej",
    woda: "Pisia Gągolina", wodaGen: "Pisi Gągoliny",
    wlasne: "Całe centrum to jeden zwarty zespół ceglanych budynków fabrycznych, a ceglana masa oddaje nocą ciepło dłużej niż zabudowa, która stoi wokół niej",
    wlasne2: "Rzeka jest mała i reaguje natychmiast, a stawy spiętrzone kiedyś na potrzeby fabryki do dziś zmieniają tempo, w jakim schodzi tu woda po ulewie" },
  "pl/sochaczew": { woj: "mazowieckie", wLoc: "w Sochaczewie", gen: "Sochaczewa", strefa: "nizina",
    polozenie: "nad Bzurą blisko jej ujścia do Wisły, na skraju Puszczy Kampinoskiej",
    woda: "Bzura", wodaGen: "Bzury",
    wlasne: "Puszcza zaczyna się tuż na północ, a jej wydmy i bagna dają nocą inne minima niż pola po drugiej stronie rzeki – różnica bywa większa niż między dwiema miejscowościami",
    wlasne2: "Bzura ma tu niewielki spadek i przy wysokim stanie Wisły nie może do niej odejść, więc podtopienie przychodzi od strony ujścia, a nie z opadu nad zabudową" },
  "pl/nowy-dwor-mazowiecki": { woj: "mazowieckie", wLoc: "w Nowym Dworze Mazowieckim", gen: "Nowego Dworu Mazowieckiego", strefa: "nizina",
    polozenie: "u ujścia Narwi do Wisły, na płaskim międzyrzeczu przy twierdzy i lotnisku",
    woda: "Narew", wodaGen: "Narwi",
    wlasne: "Dwie duże rzeki łączą się dokładnie tutaj, więc o wezbraniu decyduje nie jeden opad, lecz to, czy fala z jednej spotka się z falą z drugiej",
    wlasne2: "Płyta lotniska i otwarte międzyrzecze leżą nisko nad lustrem wody, dlatego jesienna mgła zbiera się tu wcześniej i trzyma dłużej niż na wysoczyźnie" },
  "pl/plonsk": { woj: "mazowieckie", wLoc: "w Płońsku", gen: "Płońska", strefa: "nizina",
    polozenie: "nad Płonką, na wysoczyźnie w otwartym pasie rolniczym północnego Mazowsza",
    woda: "Płonka", wodaGen: "Płonki",
    wlasne: "Wysoczyzna jest tu pozbawiona lasu i jezior, a nad takim terenem zawieja tworzy się przy opadzie, który dalej na południe nie sypie nawet śniegu na drodze",
    wlasne2: "Płonka zbiera wodę wprost z pól i prowadzi ją szybko, dlatego najwyższe stany wypadają tutaj nie po letniej ulewie, lecz w marcu" },
  "pl/ciechanow": { woj: "mazowieckie", wLoc: "w Ciechanowie", gen: "Ciechanowa", strefa: "nizina",
    polozenie: "nad Łydynią, na Wysoczyźnie Ciechanowskiej, w dolinie wciętej w równinę rolniczą",
    woda: "Łydynia", wodaGen: "Łydyni",
    wlasne: "Dolina rzeki jest płytka, ale wcięta dostatecznie, by w pogodną noc gromadzić chłód: termometr na jej dnie pokazuje zimą mniej niż pole powyżej",
    wlasne2: "Północne Mazowsze nie ma osłony od północy, więc napływ arktyczny dochodzi tu w pełni i to on, a nie wschodni, przynosi najniższe temperatury" },
  "pl/mlawa": { woj: "mazowieckie", wLoc: "w Mławie", gen: "Mławy", strefa: "nizina",
    polozenie: "u progu Wzniesień Mławskich, w obniżeniu, którym od północy wchodzi na Mazowsze powietrze z pojezierza",
    woda: "Mławka", wodaGen: "Mławki",
    wlasne: "Tym obniżeniem północne Mazowsze dostaje powietrze z Pojezierza Mazurskiego bez żadnej osłony, i dlatego zima trwa tu dłużej niż sto kilometrów dalej na południe",
    wlasne2: "Pola wokół leżą wysoko i są bezleśne, więc przy mrozie z wiatrem śnieg zwiewa z nich na drogi, a na samych polach zostaje go za mało, by osłonić zboża" },
  "pl/ostroleka": { woj: "mazowieckie", wLoc: "w Ostrołęce", gen: "Ostrołęki", strefa: "nizina",
    polozenie: "nad Narwią, na skraju Puszczy Białej, w szerokiej piaszczystej dolinie rzeki",
    woda: "Narew", wodaGen: "Narwi",
    wlasne: "Dolina jest tu szeroka i piaszczysta, a rzeka płynie w niej kilkoma korytami, więc wezbranie rozlewa się na łąki, zamiast podnosić poziom w jednym kanale",
    wlasne2: "Zakład nad rzeką oddaje ciepło do wody i w mroźne dni para nad nią jest widoczna z daleka, choć nad samą zabudową nic to nie zmienia" },
  "pl/ostrow-mazowiecka": { woj: "mazowieckie", wLoc: "w Ostrowi Mazowieckiej", gen: "Ostrowi Mazowieckiej", strefa: "wschod",
    polozenie: "na wysoczyźnie między Puszczą Białą i doliną Bugu, w otwartym pasie pól wschodniego Mazowsza",
    wlasne: "Okoliczne pola są podzielone pasami zadrzewień śródpolnych, a te zatrzymują śnieg na miejscu, więc roztopy schodzą tu wolniej niż na otwartej równinie",
    wlasne2: "Puszcza Biała na zachodzie jest dużym kompleksem na piaskach i w pogodną noc jej wnętrze wychładza się mocniej niż pola wokół zabudowy" },
  "pl/wyszkow": { woj: "mazowieckie", wLoc: "w Wyszkowie", gen: "Wyszkowa", strefa: "nizina",
    polozenie: "nad Bugiem, w dolinie na skraju Puszczy Białej, poniżej dużego zakola rzeki",
    woda: "Bug", wodaGen: "Bugu",
    wlasne: "Bug jest jedną z ostatnich dużych rzek Europy o nieuregulowanym korycie, więc jego stan zmienia się tutaj nie według stopnia wodnego, lecz według tego, co spadło w zlewni",
    wlasne2: "Dolina jest szeroka i podmokła, a nad jej łąkami mgła stoi jesienią do południa wtedy, gdy na terasie z zabudową powietrze jest już przejrzyste" },
  "pl/minsk-mazowiecki": { woj: "mazowieckie", wLoc: "w Mińsku Mazowieckim", gen: "Mińska Mazowieckiego", strefa: "nizina",
    polozenie: "nad Srebrną, na Wysoczyźnie Kałuszyńskiej, przy dawnym trakcie ze stolicy na wschód",
    woda: "Srebrna", wodaGen: "Srebrnej",
    wlasne: "Wysoczyzna podnosi się tu o kilkadziesiąt metrów nad doliną Wisły, a to już wystarcza, by pokrywa śnieżna leżała o kilka dni dłużej niż w stolicy",
    wlasne2: "Srebrna jest niewielka i przechodzi przez środek zabudowy, więc o podtopieniu decyduje nie poziom rzeki, lecz tempo, w jakim kanalizacja odbiera wodę z ulic" },
  "pl/lowicz": { woj: "łódzkie", wLoc: "w Łowiczu", gen: "Łowicza", strefa: "nizina",
    polozenie: "nad Bzurą na Równinie Łowicko-Błońskiej, w dawnym rozlewisku rzeki przeciętym kanałami",
    woda: "Bzura", wodaGen: "Bzury",
    wlasne: "Łąki nad rzeką leżą na dawnych torfach, a torf wychładza się nocą mocniej niż grunt mineralny obok, więc przymrozek wypada tu wcześniej niż w sąsiedztwie",
    wlasne2: "Rzeka jest obwałowana i poprowadzona kanałami, dlatego woda po roztopach schodzi szybciej, niż schodziłaby z naturalnego rozlewiska" },
  "pl/skierniewice": { woj: "łódzkie", wLoc: "w Skierniewicach", gen: "Skierniewic", strefa: "nizina",
    polozenie: "na równinie między Rawką i Łupią, pośród sadów oraz pól doświadczalnych",
    woda: "Łupia", wodaGen: "Łupi",
    wlasne: "Instytut sadownictwa prowadzi tu pomiary od dziesięcioleci, a sad odpowiada na pogodę ostrzej niż pole: o plonie rozstrzyga jedna noc w kwietniu, nie cały rok",
    wlasne2: "Płaski i bezleśny teren nie daje osłony przed wiosennym wiatrem, a ten wysusza kwiat w sadzie szybciej niż samo słońce" },
  // ── ŁÓDZKIE, WIELKOPOLSKA, KUJAWY, WYŻYNY I WSCHÓD ───────────────────────────────────────
  //
  // Największa partia tej części i najbardziej jednorodna geograficznie: dwadzieścia kilka
  // miejscowości na równinie, z tego samego województwa po kilka, i nic w nich nie wygląda
  // z daleka na różne. Rozdziela je więc to, co w takim terenie rozstrzyga naprawdę – gleba
  // (czarne ziemie, less, glina, piasek), sposób odwodnienia i to, czy w granicach jest ciek.
  "pl/zgierz": { woj: "łódzkie", wLoc: "w Zgierzu", gen: "Zgierza", strefa: "wyzyna",
    polozenie: "u północnego skraju Wyżyny Łódzkiej, nad Bzurą blisko jej źródeł, w pasie zabudowy ciągnącym się ku wielkiemu miastu",
    woda: "Bzura", wodaGen: "Bzury",
    wlasne: "Rzeka ma tu jeszcze charakter strumienia i cały jej przepływ pochodzi z kilku kilometrów pól powyżej, więc po ulewie przybiera i opada w ciągu jednego dnia",
    wlasne2: "Zabudowa zrasta się z sąsiednim wielkim miastem i nie ma między nimi otwartego pasa, który wymieniałby nocą powietrze, więc wyspa ciepła jest tu wspólna" },
  "pl/zdunska-wola": { woj: "łódzkie", wLoc: "w Zduńskiej Woli", gen: "Zduńskiej Woli", strefa: "nizina",
    polozenie: "na Wysoczyźnie Łaskiej, w otwartym pasie rolniczym bez cieku w granicach zabudowy",
    wlasne: "Wysoczyzna leży kilkadziesiąt metrów nad doliną Warty na zachodzie, a to wystarcza, by wiosna przychodziła tu kilka dni później niż nad samą rzeką",
    wlasne2: "Bez doliny i bez większego lasu nie ma tutaj niczego, co hamowałoby wiatr, więc przy zachodnim napływie prędkość jest wyższa niż w okolicznych miejscowościach w dolinach" },
  "pl/sieradz": { woj: "łódzkie", wLoc: "w Sieradzu", gen: "Sieradza", strefa: "nizina",
    polozenie: "nad Wartą, w szerokiej dolinie na Nizinie Południowowielkopolskiej",
    woda: "Warta", wodaGen: "Warty",
    wlasne: "Dolina jest tu szeroka i płaska, a łąki w niej zalewane regularnie, więc wiosną powietrze nad nimi długo pozostaje wilgotne i chłodne",
    wlasne2: "Lotnisko na terasie powyżej mierzy wiatr bez osłony doliny, i jego pomiar bywa o kilka metrów na sekundę wyższy niż w zabudowie nad rzeką" },
  "pl/radomsko": { woj: "łódzkie", wLoc: "w Radomsku", gen: "Radomska", strefa: "nizina",
    polozenie: "na Wzgórzach Radomszczańskich, w pasie wzniesień między Wyżyną Łódzką i progiem Jury",
    wlasne: "Wzniesienia podnoszą się łagodnie, ale dostatecznie, by suma opadu była tu wyższa niż na równinie na północy, a pokrywa śnieżna leżała dłużej",
    wlasne2: "Odwodnienie wielkiej odkrywki w sąsiedztwie obniżyło poziom wód gruntowych także pod tymi wzgórzami, więc studnie odpowiadają na suszę szybciej niż dawniej" },
  "pl/kutno": { woj: "łódzkie", wLoc: "w Kutnie", gen: "Kutna", strefa: "nizina",
    polozenie: "na Równinie Kutnowskiej, nad Ochnią, na żyznych czarnych glebach bez lasu w okolicy",
    woda: "Ochnia", wodaGen: "Ochni",
    wlasne: "Czarne ziemie trzymają wodę długo, więc po mokrej wiośnie pole wysycha tu później niż piaski Mazowsza, a po suszy ta sama gleba pęka i traci ją nagle",
    wlasne2: "Największy w okolicy węzeł kolejowy leży na otwartej równinie, gdzie zimą zawieja zasypuje torowisko wcześniej niż drogi w pobliskich dolinach" },
  "pl/opoczno": { woj: "łódzkie", wLoc: "w Opocznie", gen: "Opoczna", strefa: "wyzyna",
    polozenie: "na Wzgórzach Opoczyńskich, nad Drzewiczką, w pasie przejściowym między niziną i wyżyną",
    woda: "Drzewiczka", wodaGen: "Drzewiczki",
    wlasne: "Glina, z której od wieków wypala się tu płytki, nie przepuszcza wody, dlatego spływ po ulewie jest większy niż na piaskach kilka kilometrów dalej",
    wlasne2: "Wzgórza są pierwszym progiem na drodze napływu z północy i zatrzymują część opadu, więc za nimi, w głębi wyżyny, pada już mniej" },
  "pl/turek": { woj: "wielkopolskie", wLoc: "w Turku", gen: "Turku", strefa: "nizina",
    polozenie: "na Wysoczyźnie Turkowskiej, nad Kiełbaską, obok dawnej odkrywki węgla brunatnego",
    woda: "Kiełbaska", wodaGen: "Kiełbaski",
    wlasne: "Po odkrywce zostały w okolicy głębokie wyrobiska i nasypy, a przy wiatrze z zachodu pył z nieobsadzonych zwałowisk podnosi się po kilku dniach bez opadu",
    wlasne2: "Zbiorniki zalewające dawne wyrobiska mają niewielką powierzchnię, ale dużą głębokość, i wiosną nagrzewają się wyraźnie później niż okoliczne pola" },
  "pl/kolo": { woj: "wielkopolskie", wLoc: "w Kole", gen: "Koła", strefa: "nizina",
    polozenie: "nad Wartą, w miejscu gdzie rzeka zakręca niemal o kąt prosty, na równinie bez wzniesień",
    woda: "Warta", wodaGen: "Warty",
    wlasne: "W tak ostrym zakolu lód po zimie zatrzymuje się najpierw, i właśnie stąd brały się dawniej najgroźniejsze na tej rzece zatory",
    wlasne2: "Dolina jest szeroka i wypełniona torfem, więc nocą temperatura nad łąkami spada szybciej niż nad piaskami terasy powyżej" },
  "pl/lubon": { woj: "wielkopolskie", wLoc: "w Luboniu", gen: "Lubonia", strefa: "nizina",
    polozenie: "nad Wartą powyżej dużego miasta, w pasie zabudowy wciśniętej między rzekę i tory",
    woda: "Warta", wodaGen: "Warty",
    wlasne: "Zabudowa leży w dolinie niżej niż osiedla sąsiadów, więc przy zimowej inwersji powietrze stoi tutaj dłużej niż na wysoczyźnie nad doliną",
    wlasne2: "Łąki nadwarciańskie na południu są korytarzem, którym chłodne powietrze wchodzi nocą do dużego miasta – i przechodzi ono najpierw właśnie tędy" },
  "pl/swarzedz": { woj: "wielkopolskie", wLoc: "w Swarzędzu", gen: "Swarzędza", strefa: "nizina",
    polozenie: "na wschodnim przedpolu dużego miasta, przy jeziorze przepływowym na Cybinie",
    woda: "Cybina", wodaGen: "Cybiny",
    wlasne: "Jezioro na skraju zabudowy jest płytkie i nagrzewa się szybko, dlatego w lipcu jego woda bywa cieplejsza niż w większych zbiornikach okolicy",
    wlasne2: "Ku wschodowi zabudowa kończy się nagle i zaczynają pola, więc chłodne powietrze wchodzi stamtąd nocą wprost w osiedla, zamiast zatrzymać się na przedmieściu" },
  "pl/srem": { woj: "wielkopolskie", wLoc: "w Śremie", gen: "Śremu", strefa: "nizina",
    polozenie: "nad Wartą w szerokim zakolu, między doliną rzeki i rynną jeziorną na wschodzie",
    woda: "Warta", wodaGen: "Warty",
    wlasne: "Rynna jeziorna i dolina zbiegają się tutaj, a dwa wilgotne obniżenia obok siebie dają nad zabudową częstszą mgłę niż na wysoczyźnie między nimi",
    wlasne2: "Rzeka ma w tym zakolu mały spadek, więc wezbranie przechodzi wolno i trzyma wysoki stan wiele dni po tym, jak w górnej zlewni już opadło" },
  "pl/koscian": { woj: "wielkopolskie", wLoc: "w Kościanie", gen: "Kościana", strefa: "nizina",
    polozenie: "na równinie nad kanałem Obry, w pasie pól przeciętym siecią rowów melioracyjnych",
    woda: "Obra", wodaGen: "Obry",
    wlasne: "Okolica jest odwodniona siecią rowów i kanałów, co zmieniło jej odpowiedź na opad: woda schodzi stąd szybko, a po trzech tygodniach bez deszczu w rowach nie ma już nic",
    wlasne2: "Teren jest równy jak stół, dlatego o nocnym minimum rozstrzyga nie rzeźba, lecz wilgotność gleby: nad świeżo zaoranym polem bywa inaczej niż nad łąką" },
  "pl/jarocin": { woj: "wielkopolskie", wLoc: "w Jarocinie", gen: "Jarocina", strefa: "nizina",
    polozenie: "nad Lutynią, w pasie równiny między doliną Warty i Wysoczyzną Kaliską",
    woda: "Lutynia", wodaGen: "Lutyni",
    wlasne: "Lutynia zbiera wodę z płaskiego i bezleśnego dorzecza, więc jej stan idzie niemal wprost za opadem, bez opóźnienia, jakie daje las albo jezioro",
    wlasne2: "Ten pas Wielkopolski ma jedne z najmniejszych sum opadu w kraju, dlatego o wegetacji decyduje tu rozkład deszczu w czasie, a nie jego suma w roku" },
  "pl/krotoszyn": { woj: "wielkopolskie", wLoc: "w Krotoszynie", gen: "Krotoszyna", strefa: "nizina",
    polozenie: "na Wysoczyźnie Kaliskiej, w pasie dębowych lasów rosnących na nieprzepuszczalnej glinie",
    wlasne: "Dęby rosną tu na glinie, która nie przepuszcza wody, więc po roztopach stoją w lesie kałuże, a po trzech tygodniach suszy ta sama glina twardnieje jak beton",
    wlasne2: "Las na glinie paruje inaczej niż bór na piasku: w upalny dzień utrzymuje nad sobą wyższą wilgotność i mocniej obniża temperaturę odczuwalną" },
  "pl/wrzesnia": { woj: "wielkopolskie", wLoc: "we Wrześni", gen: "Wrześni", strefa: "nizina",
    polozenie: "na Równinie Wrzesińskiej, nad niewielką rzeką, w pasie żyznych pól na wschód od doliny Warty",
    woda: "Wrześnica", wodaGen: "Wrześnicy",
    wlasne: "Równina jest bezleśna i wyrównana, a jej gleby żyzne i ciężkie, więc przedwiosenne roztopy zostawiają na polach wodę, która nie ma gdzie wsiąknąć",
    wlasne2: "Rzeka ma mały przepływ i latem niemal zanika, dlatego o wilgotności w jej dolinie decyduje opad z ostatnich dni, a nie stan wody" },
  "pl/wagrowiec": { woj: "wielkopolskie", wLoc: "w Wągrowcu", gen: "Wągrowca", strefa: "pojezierze",
    polozenie: "na Pojezierzu Chodzieskim, przy jeziorze rynnowym, w miejscu gdzie Wełna krzyżuje się z Nielbą",
    woda: "Wełna", wodaGen: "Wełny",
    wlasne: "Dwie rzeki przecinają się tutaj pod kątem prostym, nie łącząc się ze sobą, a dowodem na to jest różnica temperatury ich wody po obu stronach skrzyżowania",
    wlasne2: "Jezioro przy zabudowie jest długie i wąskie, więc wiatr rozpędza na nim falę tylko przy jednym kierunku, a przy prostopadłym woda zostaje gładka" },
  "pl/brodnica": { woj: "kujawsko-pomorskie", wLoc: "w Brodnicy", gen: "Brodnicy", strefa: "pojezierze",
    polozenie: "nad Drwęcą, u progu Pojezierza Brodnickiego, między pasem jezior i doliną dolnej Wisły",
    woda: "Drwęca", wodaGen: "Drwęcy",
    wlasne: "Rzeka jest tu w całym biegu rezerwatem i zasilają ją źródła oraz jeziora, dlatego jej woda jest latem chłodniejsza, a zimą dłużej wolna od lodu niż w ciekach obok",
    wlasne2: "Pas jezior zaczyna się tuż na północ i w pogodne wrześniowe noce para nad nimi tworzy mgłę, która do doliny schodzi dopiero nad ranem" },
  "pl/swiecie": { woj: "kujawsko-pomorskie", wLoc: "w Świeciu", gen: "Świecia", strefa: "nizina",
    polozenie: "u ujścia Wdy do Wisły, na terasie powyżej dawnego, wielokrotnie zalewanego starego miasta",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Stare miasto leżało na samym dnie doliny i po kolejnych powodziach zostało przeniesione wyżej – trudno o wyraźniejszy dowód, dokąd sięga tu wielka woda",
    wlasne2: "Kombinat celulozowy nad rzeką oddaje do powietrza parę, która w mroźne dni tworzy nad doliną własną, nisko wiszącą chmurę" },
  "pl/starachowice": { woj: "świętokrzyskie", wLoc: "w Starachowicach", gen: "Starachowic", strefa: "wyzyna",
    polozenie: "nad Kamienną w wąskiej dolinie między Przedgórzem Iłżeckim i Płaskowyżem Suchedniowskim",
    woda: "Kamienna", wodaGen: "Kamiennej",
    wlasne: "Dolina jest wąska i wcięta, a zabudowa rozłożona na obu zboczach, więc między jej dnem i górnym osiedlem stale utrzymuje się kilka stopni różnicy",
    wlasne2: "Zbiorniki spiętrzone na rzece powyżej wyrównują jej przepływ, ale po gwałtownej ulewie nad lasem nie zdążą przyjąć fali i wtedy woda przybiera skokowo" },
  "pl/skarzysko-kamienna": { woj: "świętokrzyskie", wLoc: "w Skarżysku-Kamiennej", gen: "Skarżyska-Kamiennej", strefa: "wyzyna",
    polozenie: "u źródeł Kamiennej, na Płaskowyżu Suchedniowskim, w pasie borów na piaskach",
    woda: "Kamienna", wodaGen: "Kamiennej",
    wlasne: "Bór na piasku zaczyna się zaraz za ulicami i po dwóch tygodniach bez opadu zagrożenie pożarowe rośnie tu wcześniej niż w lasach na glinie",
    wlasne2: "Płaskowyż leży wysoko i jest otwarty od północy, dlatego pokrywa śnieżna utrzymuje się tutaj dłużej niż w dolinie Wisły na tej samej szerokości" },
  "pl/sandomierz": { woj: "świętokrzyskie", wLoc: "w Sandomierzu", gen: "Sandomierza", strefa: "wyzyna",
    polozenie: "na lessowej skarpie nad Wisłą, u styku wyżyny z Kotliną Sandomierską",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Lessowa skarpa jest podmywana przez rzekę od dołu i przesuszana od góry, a po nawalnym deszczu w wąwozach pod starym miastem woda rusza razem z gruntem",
    wlasne2: "Sady na południowych zboczach dojrzewają o kilka dni wcześniej niż na wierzchowinie, bo zbocze dostaje więcej słońca i nie gromadzi nocą chłodu" },
  "pl/chelm": { woj: "lubelskie", wLoc: "w Chełmie", gen: "Chełma", strefa: "wyzyna",
    polozenie: "na Pagórach Chełmskich, na kredowym podłożu u progu Polesia Wołyńskiego",
    wlasne: "Pod zabudową biegną kredowe wyrobiska, a kreda jest skałą przepuszczalną: opad znika z powierzchni szybko i trafia wprost do wód podziemnych",
    wlasne2: "Na wschodzie zaczyna się już Polesie ze swoimi bagnami, i to stamtąd, a nie z zachodu, przychodzą tu najmroźniejsze noce zimy" },
  "pl/swidnik": { woj: "lubelskie", wLoc: "w Świdniku", gen: "Świdnika", strefa: "wyzyna",
    polozenie: "na lessowym płaskowyżu na wschód od Lublina, przy lotnisku i zakładach lotniczych",
    wlasne: "Szybowcowe lotnisko powstało tutaj dlatego, że nad płaskowyżem w upalny dzień regularnie tworzą się kominy termiczne – ta sama cecha, która latem rodzi burze",
    wlasne2: "Płaskowyż jest otwarty i bezleśny, a less przesusza się łatwo, więc wiosenna susza glebowa zaczyna się tu wcześniej niż w dolinie rzeki pod Lublinem" },
  "pl/krasnik": { woj: "lubelskie", wLoc: "w Kraśniku", gen: "Kraśnika", strefa: "wyzyna",
    polozenie: "na Wzniesieniach Urzędowskich, w pasie lessowych wąwozów nad doliną Wyżnicy",
    woda: "Wyżnica", wodaGen: "Wyżnicy",
    wlasne: "Sady na wierzchowinie są narażone na inny przymrozek niż te w dolinie: na górze szkodzi mróz z wiatrem, na dole zastój chłodnego powietrza",
    wlasne2: "Wyżnica płynie w głębokim lessowym wcięciu, a nad jej dnem mgła tworzy się nawet w tych nocach, gdy na wierzchowinie wilgotność jest niska" },
  "pl/bilgoraj": { woj: "lubelskie", wLoc: "w Biłgoraju", gen: "Biłgoraja", strefa: "nizina",
    polozenie: "na piaskach u skraju Puszczy Solskiej, w obniżeniu między Roztoczem i Kotliną Sandomierską",
    wlasne: "Piaski puszczy w bezwietrzną noc wychładzają się tak mocno, że to jedno z najzimniejszych miejsc nizinnej Polski – przymrozek przy gruncie zdarza się tu poza latem w każdym miesiącu",
    wlasne2: "Rozległy bór na piasku jest najbardziej palnym typem lasu w kraju, dlatego tydzień bez opadu podnosi tutaj zagrożenie pożarowe szybciej niż gdziekolwiek na Lubelszczyźnie" },
  "pl/pulawy": { woj: "lubelskie", wLoc: "w Puławach", gen: "Puław", strefa: "nizina",
    polozenie: "nad Wisłą u ujścia Kurówki, na krawędzi wyżyny schodzącej do doliny rzeki",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Instytut nad rzeką prowadzi jeden z najdłuższych nieprzerwanych szeregów pomiarowych w kraju, więc o tym, co jest tu normą, wiadomo z lepszą podstawą niż gdzie indziej",
    wlasne2: "Zakłady azotowe wypuszczają parę, a przy zimowej inwersji powstaje z niej nad doliną zasłona, która ogranicza dopływ promieniowania na całe godziny" },
  "pl/lubartow": { woj: "lubelskie", wLoc: "w Lubartowie", gen: "Lubartowa", strefa: "nizina",
    polozenie: "nad Wieprzem, na Wysoczyźnie Lubartowskiej, między doliną rzeki i Lasami Kozłowieckimi",
    woda: "Wieprz", wodaGen: "Wieprza",
    wlasne: "Wieprz zbiera wodę z całej Lubelszczyzny i odpowiada wolno, więc wezbranie dochodzi tu nie w godzinach po ulewie, lecz po dniu albo dwóch",
    wlasne2: "Lasy Kozłowieckie leżą na zachód od zabudowy i hamują napływ z tej strony, więc najsilniejszy wiatr przychodzi tutaj od otwartego pola po stronie doliny" },
  "pl/biala-podlaska": { woj: "lubelskie", wLoc: "w Białej Podlaskiej", gen: "Białej Podlaskiej", strefa: "wschod",
    polozenie: "nad Krzną, na Nizinie Południowopodlaskiej, w pasie pól między doliną Bugu i Polesiem",
    woda: "Krzna", wodaGen: "Krzny",
    wlasne: "Krzna ma mały spadek i prowadzi wodę przez podmokłe łąki, więc wiosenne rozlewiska stoją tu tygodniami i trzymają nad sobą chłodne, wilgotne powietrze",
    wlasne2: "Pola są rozdrobnione i poprzecinane zadrzewieniami, a to wyraźnie zmienia lokalny wiatr: za pasem drzew jego prędkość spada o połowę" },
  "pl/lukow": { woj: "lubelskie", wLoc: "w Łukowie", gen: "Łukowa", strefa: "wschod",
    polozenie: "na Równinie Łukowskiej, w płaskim i podmokłym pasie między doliną Wisły i Polesiem",
    wlasne: "Równina jest płaska i słabo odwodniona, a w takim terenie po roztopach woda stoi na łąkach do maja, zamiast odejść rzeką",
    wlasne2: "Ten pas leży już w zasięgu wyżu kontynentalnego, ale bez jakiejkolwiek osłony od wiatru, dlatego mróz bywa tu dotkliwszy, niż wskazuje sam termometr" },
  "pl/hajnowka": { woj: "podlaskie", wLoc: "w Hajnówce", gen: "Hajnówki", strefa: "wschod",
    polozenie: "na skraju Puszczy Białowieskiej, w pasie podmokłych lasów przy granicy państwa",
    wlasne: "Puszcza po wschodniej stronie zabudowy ma własną, chłodniejszą i wilgotniejszą odmianę pogody, a różnica wobec pola za jej granicą sięga w pogodną noc kilku stopni",
    wlasne2: "Lasy liściaste tej puszczy zatrzymują śnieg i osłaniają go od słońca, dlatego pokrywa utrzymuje się w nich dłużej niż na otwartej wysoczyźnie obok" },
  "pl/bielsk-podlaski": { woj: "podlaskie", wLoc: "w Bielsku Podlaskim", gen: "Bielska Podlaskiego", strefa: "wschod",
    polozenie: "na Wysoczyźnie Bielskiej, w otwartym pasie pól między dwiema puszczami",
    woda: "Biała", wodaGen: "Białej",
    wlasne: "Pola na wysoczyźnie są żyzne i ciężkie, więc po roztopach długo pozostają nieprzejezdne, a wegetacja startuje tu później niż na piaskach puszczy",
    wlasne2: "Dwa duże kompleksy leśne po obu stronach dają nocą dwa źródła chłodnego powietrza, które spotykają się nad otwartym pasem pośrodku" },
  "pl/zambrow": { woj: "podlaskie", wLoc: "w Zambrowie", gen: "Zambrowa", strefa: "wschod",
    polozenie: "na Wysoczyźnie Wysokomazowieckiej, nad Jabłonką, w pasie wysokich i bezleśnych pól",
    woda: "Jabłonka", wodaGen: "Jabłonki",
    wlasne: "Wysoczyzna wznosi się tu ponad sto pięćdziesiąt metrów nad poziom morza i jest w całości rolnicza, więc wiatr idzie nad nią bez przeszkody przez cały rok",
    wlasne2: "Jabłonka nie ma zasilania z jezior, dlatego w suche lato jej przepływ spada niemal do zera, a po roztopach rośnie kilkakrotnie" },
  "pl/grajewo": { woj: "podlaskie", wLoc: "w Grajewie", gen: "Grajewa", strefa: "wschod",
    polozenie: "na skraju doliny Biebrzy, w pasie torfowisk i łąk nad jej rozlewiskami",
    wlasne: "Torfowiska zaraz za zabudową są jednym z największych obszarów bagiennych Europy, a nad takim podłożem noc wychładza się znacznie mocniej niż nad polem",
    wlasne2: "Wiosenny rozlew na bagnach trwa tu do maja i trzyma nad doliną wilgotne powietrze, które opóźnia ruszenie wegetacji po mineralnej stronie jej krawędzi" },
  "pl/augustow": { woj: "podlaskie", wLoc: "w Augustowie", gen: "Augustowa", strefa: "wschod",
    polozenie: "między jeziorami na skraju Puszczy Augustowskiej, przy kanale łączącym dwie zlewnie",
    woda: "jezioro Necko", wodaGen: "jeziora Necko",
    wlasne: "Powietrze nad borem i jeziorami jest tu wyjątkowo czyste, bo w okolicy nie ma ani przemysłu, ani dużego miasta, z którego mógłby nadejść smog",
    wlasne2: "Jeziora są głębokie i opóźniają jesienne ochłodzenie, ale wiosną działają odwrotnie: dopóki ich woda jest zimna, brzeg nagrzewa się wolniej niż pole w głębi lądu" },
  "pl/elk": { woj: "warmińsko-mazurskie", wLoc: "w Ełku", gen: "Ełku", strefa: "wschod",
    polozenie: "nad długim jeziorem rynnowym, w najwyżej wyniesionej części pojezierza na wschodzie",
    woda: "jezioro Ełckie", wodaGen: "jeziora Ełckiego",
    wlasne: "Jezioro ma kształt wąskiej rynny przechodzącej przez środek zabudowy, więc jedna strona jest zawsze nawietrzna, a druga zaciszna – i tak samo jest z falą",
    wlasne2: "Ta część pojezierza leży wysoko i otwarcie, dlatego śniegu spada tu więcej niż gdziekolwiek w nizinnej Polsce poza Suwalszczyzną" },
  // ── RESZTA GÓRNEGO ŚLĄSKA, OPOLSZCZYZNA, DOLNY ŚLĄSK I LUBUSKIE ──────────────────────────
  //
  // Jeszcze raz ta sama trudność co w pierwszej partii, i jeszcze raz większa: po dopisaniu
  // tych wierszy strefa `slask` liczy ponad dwadzieścia miast stykających się granicami. Nic
  // ich nie rozdziela ani województwem, ani krajobrazem – rozdziela je hałda, niecka, staw,
  // rzeka płynąca do innego morza i to, po której stronie działu wodnego leży dana ulica.
  "pl/bedzin": { woj: "śląskie", wLoc: "w Będzinie", gen: "Będzina", strefa: "slask",
    polozenie: "nad Czarną Przemszą, u stóp wzgórza zamkowego, na zagłębiowskiej stronie konurbacji",
    woda: "Czarna Przemsza", wodaGen: "Czarnej Przemszy",
    wlasne: "Wzgórze zamkowe wznosi się ponad dnem doliny i jest jednym z niewielu miejsc w konurbacji, gdzie w bezwietrzną noc różnicę między górą i dołem widać na własnym termometrze",
    wlasne2: "Dolina rzeki prowadzi powietrze z południa na północ i przy słabym wiatrze to ona, a nie ulice, rozstrzyga, z której strony przychodzi tu chłód" },
  "pl/czeladz": { woj: "śląskie", wLoc: "w Czeladzi", gen: "Czeladzi", strefa: "slask",
    polozenie: "nad Brynicą, na granicy między Zagłębiem i Górnym Śląskiem, w najstarszej zagłębiowskiej zabudowie",
    woda: "Brynica", wodaGen: "Brynicy",
    wlasne: "Rzeka była tu kiedyś granicą dwóch państw i do dziś rozdziela dwa różne układy zabudowy: niską po jednej stronie i wysoką po drugiej, a z nimi dwa różne nocne minima",
    wlasne2: "Po zasypanych hałdach został grunt, który nagrzewa się szybciej niż naturalna gleba, więc pierwszy śnieg znika z tych miejsc wcześniej niż z pól obok" },
  "pl/piekary-slaskie": { woj: "śląskie", wLoc: "w Piekarach Śląskich", gen: "Piekar Śląskich", strefa: "slask",
    polozenie: "na północnej krawędzi konurbacji, na terenie poprzecinanym zapadliskami po eksploatacji węgla",
    wlasne: "Osiadanie terenu zmieniło tu kierunki spływu: zagłębienia bez odpływu zbierają po ulewie wodę, która nie ma jak dojść do żadnego cieku",
    wlasne2: "Wzniesienie z kopalnianą hałdą po wschodniej stronie jest najwyższym punktem okolicy i przy zimowej inwersji jego szczyt zostaje nad warstwą zalegającego powietrza" },
  "pl/swietochlowice": { woj: "śląskie", wLoc: "w Świętochłowicach", gen: "Świętochłowic", strefa: "slask",
    polozenie: "w środku konurbacji, na najmniejszej powierzchni ze wszystkich jej miast, w zabudowie bez przerwy między dzielnicami",
    wlasne: "Z całej konurbacji to tutaj wypada najmniej terenu niezabudowanego na mieszkańca, a to znaczy najmniej powierzchni, która mogłaby nocą oddać zgromadzone ciepło",
    wlasne2: "Osadnik po dawnej koksowni leży w środku zabudowy i jego tafla paruje przez cały rok, więc wilgotność bywa tu wyższa niż u sąsiada w tej samej dolinie" },
  "pl/knurow": { woj: "śląskie", wLoc: "w Knurowie", gen: "Knurowa", strefa: "slask",
    polozenie: "nad Bierawką, na zachodnim skraju konurbacji, w pasie między kopalnią i lasem",
    woda: "Bierawka", wodaGen: "Bierawki",
    wlasne: "Granica zabudowy jest tu ostra: po jednej stronie ulicy stoi kopalnia, po drugiej zaczyna się las, i nocą te dwa sąsiedztwa dają dwie różne temperatury",
    wlasne2: "Bierawka płynie na zachód do Odry, a nie na wschód do Wisły, więc ulewa nad zabudową trafia do innego dorzecza niż ta kilka kilometrów dalej" },
  "pl/mikolow": { woj: "śląskie", wLoc: "w Mikołowie", gen: "Mikołowa", strefa: "slask",
    polozenie: "między konurbacją i równiną na południu, w pasie lasów przeciętym łańcuchem stawów",
    wlasne: "Zabudowa leży na łagodnym stoku schodzącym ku dolinie, a lasy zajmują jego górną część, więc poranny chłód zsuwa się stamtąd do osiedli, zamiast nad nimi stać",
    wlasne2: "Pas lasu na południu odgradza osiedla od otwartej równiny, dlatego najzimniejsze powietrze, które zbiera się nocą nad polami, dochodzi tu już osłabione" },
  "pl/laziska-gorne": { woj: "śląskie", wLoc: "w Łaziskach Górnych", gen: "Łazisk Górnych", strefa: "slask",
    polozenie: "na skraju Płaskowyżu Rybnickiego, przy elektrowni i jej zbiorniku, nad doliną górnej Wisły",
    wlasne: "Elektrownia stoi w granicach zabudowy, a jej chłodnie oddają parę wprost w powietrze nad osiedlami, co przy inwersji podnosi tu wilgotność i obniża widzialność",
    wlasne2: "Płaskowyż opada stąd ku dolinie, a po tym spadku nocne powietrze zsuwa się z zabudowy w dół, więc minimum na dole wypada regularnie niżej" },
  "pl/lubliniec": { woj: "śląskie", wLoc: "w Lublińcu", gen: "Lublińca", strefa: "nizina",
    polozenie: "w Obniżeniu Małej Panwi, pośród największego zwartego kompleksu leśnego regionu, na piaskach",
    woda: "Mała Panew", wodaGen: "Małej Panwi",
    wlasne: "Piaski w leśnych kotlinkach nad rzeką schodzą zimą do temperatur, jakich nie notuje się nigdzie indziej w tej części kraju – to lokalny biegun zimna",
    wlasne2: "Jednolity bór sosnowy na suchym piasku ma najwyższą palność ze wszystkich typów lasu, dlatego kilka dni upału bez deszczu zmienia tu ocenę ryzyka szybciej niż w lesie mieszanym" },
  "pl/tarnowskie-gory": { woj: "śląskie", wLoc: "w Tarnowskich Górach", gen: "Tarnowskich Gór", strefa: "slask",
    polozenie: "na Garbie Tarnogórskim, na wapiennym i dolomitowym podłożu nad dawnymi kopalniami srebra",
    wlasne: "Pod zabudową biegną dziesiątki kilometrów dawnych chodników, a woda z opadu znika w nich razem z tym, co rozpuści w dolomicie, zamiast odejść rzeką",
    wlasne2: "Garb wznosi się ponad konurbacją i jest otwarty od północy, dlatego smog, który zbiera się w dolinach poniżej, sięga tutaj rzadziej" },
  "pl/myszkow": { woj: "śląskie", wLoc: "w Myszkowie", gen: "Myszkowa", strefa: "wyzyna",
    polozenie: "nad górną Wartą, między progiem Jury i Wyżyną Woźnicko-Wieluńską",
    woda: "Warta", wodaGen: "Warty",
    wlasne: "Rzeka jest tu jeszcze niewielka i płynie wąską doliną, więc jej stan odpowiada na ulewę nad Jurą w ciągu godzin, a nie dni",
    wlasne2: "Dolina przecina próg wyżyny i działa jak przewiew: przy napływie z zachodu wiatr w niej przyspiesza, a na wierzchowinie po obu stronach jest słabszy" },
  "pl/zawiercie": { woj: "śląskie", wLoc: "w Zawierciu", gen: "Zawiercia", strefa: "wyzyna",
    polozenie: "u źródeł Warty, w pasie wapiennych wzgórz i piasków na skraju Jury",
    woda: "Warta", wodaGen: "Warty",
    wlasne: "Rzeka zaczyna się kilka kilometrów od zabudowy i prowadzi potem wodę przez pół kraju, ale w tym miejscu jest strumieniem, który w suche lato niemal zanika",
    wlasne2: "Wapienne wzgórza nie trzymają wody na powierzchni, dlatego po roztopach pola wysychają tu szybciej niż na glinie, a studnie odpowiadają na opad z opóźnieniem" },
  "pl/czechowice-dziedzice": { woj: "śląskie", wLoc: "w Czechowicach-Dziedzicach", gen: "Czechowic-Dziedzic", strefa: "slask",
    polozenie: "w Kotlinie Oświęcimskiej u progu Pogórza Śląskiego, przy rafinerii i węźle kolejowym",
    woda: "Iłownica", wodaGen: "Iłownicy",
    wlasne: "Rafineria i węzeł leżą na płaskim dnie kotliny, a przy zimowej inwersji ich emisja zostaje pod pokrywą razem z dymem z domowych pieców",
    wlasne2: "Od południa zabudowa jest otwarta na pogórze, więc ciepły wiatr z gór dochodzi tu wcześniej niż do konurbacji i odwilż zaczyna się o pół dnia szybciej" },
  "pl/czerwionka-leszczyny": { woj: "śląskie", wLoc: "w Czerwionce-Leszczynach", gen: "Czerwionki-Leszczyn", strefa: "slask",
    polozenie: "na Płaskowyżu Rybnickim, wśród lasów, w zabudowie rozciągniętej między dwiema dawnymi gminami",
    wlasne: "Zabudowa jest rozciągnięta i przerywana lasem, dlatego między jej końcami bywa w pogodną noc większa różnica temperatury niż między dwoma sąsiednimi miastami",
    wlasne2: "Lasy na płaskowyżu leżą wyżej niż dna okolicznych dolin, a to znaczy, że pokrywa śnieżna utrzymuje się w nich o kilka dni dłużej niż w zabudowie poniżej" },
  "pl/rydultowy": { woj: "śląskie", wLoc: "w Rydułtowach", gen: "Rydułtów", strefa: "slask",
    polozenie: "na Płaskowyżu Rybnickim, u stóp najwyższej hałdy w tej części Europy, w pasie pól i dawnych kopalni",
    wlasne: "Nasypana z kamienia hałda ma ponad sto metrów wysokości i jest najwyższym punktem okolicy, a jej ciemna powierzchnia nagrzewa się mocniej niż jakiekolwiek pole wokół",
    wlasne2: "Zabudowa leży w obniżeniu po zawietrznej stronie tego nasypu, więc przy wiatrze z jednego kierunku jest tu zacisznie, a przy przeciwnym wieje bez osłony" },
  "pl/wodzislaw-slaski": { woj: "śląskie", wLoc: "w Wodzisławiu Śląskim", gen: "Wodzisławia Śląskiego", strefa: "slask",
    polozenie: "w dolinie Leśnicy na południowym skraju płaskowyżu, nad obniżeniem doliny Odry",
    woda: "Leśnica", wodaGen: "Leśnicy",
    wlasne: "Ku dolinie Odry schodzi stąd szeroki stok, a nocą zsuwa się po nim chłodne powietrze, więc zabudowa na jego górnej krawędzi notuje minima wyższe niż dna dolinek poniżej",
    wlasne2: "Leśnica jest małym ciekiem w zurbanizowanej zlewni, więc po nawalnym deszczu przybiera w kilkadziesiąt minut i opada równie szybko" },
  "pl/raciborz": { woj: "śląskie", wLoc: "w Raciborzu", gen: "Raciborza", strefa: "nizina",
    polozenie: "nad Odrą w Kotlinie Raciborskiej, u wylotu Bramy Morawskiej, powyżej wielkiego polderu przeciwpowodziowego",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Polder powyżej zabudowy może przyjąć ponad sto osiemdziesiąt milionów metrów sześciennych wody i jest ostatnim miejscem, gdzie falę na tej rzece daje się jeszcze obniżyć",
    wlasne2: "Odra wchodzi tu na nizinę z górskiej części zlewni, więc wezbranie przychodzi z czeskich Beskidów i widać je tutaj wcześniej niż na jakimkolwiek odcinku poniżej" },
  "pl/pszczyna": { woj: "śląskie", wLoc: "w Pszczynie", gen: "Pszczyny", strefa: "nizina",
    polozenie: "na równinie pszczyńskiej, między puszczą i stawami w dolinie górnej Wisły",
    wlasne: "Stawy hodowlane w dolinie zajmują większą powierzchnię niż zabudowa, a tyle otwartej wody zmienia dobowy przebieg wilgotności w całej okolicy",
    wlasne2: "Puszcza na wschodzie jest dużym kompleksem na podmokłym podłożu i w pogodne noce powstaje nad nią mgła, która do zabudowy dochodzi nad ranem" },
  "pl/brzeg": { woj: "opolskie", wLoc: "w Brzegu", gen: "Brzegu", strefa: "nizina",
    polozenie: "nad Odrą na Nizinie Śląskiej, w szerokiej dolinie powyżej ujścia Nysy Kłodzkiej",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Rzeka jest tu uregulowana stopniami wodnymi, więc o jej stanie rozstrzyga nie tylko opad, lecz i to, jak pracują zapory powyżej",
    wlasne2: "Dolina należy do najcieplejszego pasa kraju, a jednocześnie do najsuchszych: parowanie bywa latem większe od opadu i to ono decyduje o suszy glebowej" },
  "pl/nysa": { woj: "opolskie", wLoc: "w Nysie", gen: "Nysy", strefa: "nizina",
    polozenie: "nad Nysą Kłodzką poniżej zbiornika zaporowego, w Obniżeniu Otmuchowskim na przedpolu Sudetów",
    woda: "Nysa Kłodzka", wodaGen: "Nysy Kłodzkiej",
    wlasne: "Powyżej zabudowy stoją dwa duże zbiorniki, i to one, a nie opad nad samym miejscem, rozstrzygają o stanie rzeki w najbliższych dniach",
    wlasne2: "Lustro zbiornika ma kilkanaście kilometrów kwadratowych i przy wiatrze z zachodu podnosi wilgotność powietrza nad okolicą, a w maju opóźnia jej nagrzewanie" },
  "pl/kluczbork": { woj: "opolskie", wLoc: "w Kluczborku", gen: "Kluczborka", strefa: "nizina",
    polozenie: "nad Stobrawą, na pograniczu niziny i progu wyżyny, w pasie pól i borów sosnowych",
    woda: "Stobrawa", wodaGen: "Stobrawy",
    wlasne: "Przez okolicę przechodzi granica między cieplejszą doliną Odry i chłodniejszą wyżyną na wschodzie, a widać ją w terminach żniw po obu stronach",
    wlasne2: "Stobrawa płynie wśród borów na piaskach, więc jej przepływ zmienia się wolniej niż w rzekach zbierających wodę z pól – las oddaje ją stopniowo" },
  "pl/prudnik": { woj: "opolskie", wLoc: "w Prudniku", gen: "Prudnika", strefa: "sudety",
    polozenie: "u stóp Gór Opawskich, w dolinie wychodzącej z pasma ku nizinie",
    wlasne: "Dolina wychodząca z pasma działa jak dysza dla wiatru z południa: przy takim napływie porywy są tu silniejsze niż na otwartej nizinie na północy",
    wlasne2: "Powódź przychodzi w tej dolinie z opadu, który spadł w pasmie, a nie nad zabudową, więc rzeka przybiera tu przy czystym niebie nad dachami" },
  "pl/boleslawiec": { woj: "dolnośląskie", wLoc: "w Bolesławcu", gen: "Bolesławca", strefa: "nizina",
    polozenie: "nad Bobrem na północnym skraju Pogórza Izerskiego, w pasie glin, z których od wieków wypala się tu ceramikę",
    woda: "Bóbr", wodaGen: "Bobru",
    wlasne: "Dolina zwęża się pod starym miastem i właśnie w tym przewężeniu woda podnosi się najwyżej – ostatnia wielka powódź zostawiła na murach swój znak",
    wlasne2: "Pogórze jest tu niskie i otwarte na zachód, więc wilgotne powietrze z tej strony dochodzi bez przeszkody i zachmurzenie trzyma się dłużej niż na nizinie na północy" },
  "pl/luban": { woj: "dolnośląskie", wLoc: "w Lubaniu", gen: "Lubania", strefa: "sudety",
    polozenie: "nad Kwisą na Pogórzu Izerskim, w dolinie pod zachodnim skrajem pasma",
    woda: "Kwisa", wodaGen: "Kwisy",
    wlasne: "Pogórze jest tu zbudowane z bazaltowych wzgórz, a ich ciemna skała nagrzewa się mocniej niż gleba wokół, co w pogodny dzień widać w ruchu powietrza nad nimi",
    wlasne2: "Zachodni skraj pasma jest pierwszą przeszkodą dla powietrza z nizin na zachodzie, dlatego zima zaczyna się tu kilka dni później niż po wschodniej stronie gór" },
  "pl/zgorzelec": { woj: "dolnośląskie", wLoc: "w Zgorzelcu", gen: "Zgorzelca", strefa: "nizina",
    polozenie: "nad Nysą Łużycką przy granicy państwa, w dolinie między pogórzem i niziną",
    woda: "Nysa Łużycka", wodaGen: "Nysy Łużyckiej",
    wlasne: "Jedno miasto leży tu po dwóch stronach granicy i po dwóch stronach rzeki, więc ta sama ulewa bywa mierzona przez dwie służby i opisana dwoma różnymi ostrzeżeniami",
    wlasne2: "Elektrownia na węglu brunatnym stoi kilkanaście kilometrów na południe, a przy wiatrze z tego kierunku jej emisja jest głównym składnikiem tutejszego pomiaru powietrza" },
  "pl/jawor": { woj: "dolnośląskie", wLoc: "w Jaworze", gen: "Jawora", strefa: "nizina",
    polozenie: "nad Nysą Szaloną na Pogórzu Kaczawskim, w cieniu opadowym Karkonoszy",
    woda: "Nysa Szalona", wodaGen: "Nysy Szalonej",
    wlasne: "Nazwa rzeki nie jest przesadą: jej zlewnia jest mała i górska, więc po gwałtownej ulewie potrafi ona przybrać o kilka metrów w ciągu jednej doby",
    wlasne2: "Okolica leży w jednym z najsuchszych pasów kraju, bo pasma na południu zdejmują opad z napływu zachodniego, zanim ten tu dotrze" },
  "pl/swidnica": { woj: "dolnośląskie", wLoc: "w Świdnicy", gen: "Świdnicy", strefa: "sudety",
    polozenie: "nad Bystrzycą na Przedgórzu Sudeckim, u stóp Gór Sowich i Wałbrzyskich",
    woda: "Bystrzyca", wodaGen: "Bystrzycy",
    wlasne: "Przedgórze leży między pasmem i niziną, a to daje dwa reżimy w jednym miejscu: opad przynosi tu napływ z zachodu, a mróz wyż z północnego wschodu",
    wlasne2: "Rzeka jest spiętrzona zaporą w górach powyżej, więc jej stan przy zabudowie zależy od decyzji o zrzucie tak samo jak od deszczu" },
  "pl/swiebodzice": { woj: "dolnośląskie", wLoc: "w Świebodzicach", gen: "Świebodzic", strefa: "sudety",
    polozenie: "w dolinie Pełcznicy między Górami Wałbrzyskimi i Książańskim Grzbietem",
    woda: "Pełcznica", wodaGen: "Pełcznicy",
    wlasne: "Dolina jest tu wcięta w skały i zwężona, więc po gwałtownej ulewie woda przechodzi nią szybko i wysoko, zamiast rozlać się jak na przedgórzu",
    wlasne2: "Krawędź grzbietu na południu zasłania słońce niskie nad horyzontem, dlatego zimowy dzień jest w tej dolinie krótszy, niż wynikałoby z kalendarza" },
  "pl/dzierzoniow": { woj: "dolnośląskie", wLoc: "w Dzierżoniowie", gen: "Dzierżoniowa", strefa: "sudety",
    polozenie: "u stóp Gór Sowich, nad Piławą, w rowie między pasmem i wzgórzami przedgórza",
    woda: "Piława", wodaGen: "Piławy",
    wlasne: "Góry Sowie są jednym z najstarszych masywów Europy i stoją zwartą ścianą, dlatego zatrzymują opad po swojej zachodniej stronie, a dolina po wschodniej dostaje go mniej",
    wlasne2: "Rów między pasmem i wzgórzami zbiera nocą chłód z obu stron, więc mróz bywa tu silniejszy niż na zboczach kilkadziesiąt metrów wyżej" },
  "pl/bielawa": { woj: "dolnośląskie", wLoc: "w Bielawie", gen: "Bielawy", strefa: "sudety",
    polozenie: "na stoku Gór Sowich u podnóża ich najwyższego szczytu, w zabudowie wspinającej się po zboczu",
    wlasne: "Zabudowa wspina się po stoku na kilkaset metrów różnicy wysokości, więc pokrywa śnieżna w górnej części bywa jeszcze wtedy, gdy w dolnej od dawna jej nie ma",
    wlasne2: "Stok jest zwrócony na północny zachód i dostaje napływ z tej strony bez osłony, dlatego zachmurzenie i mżawka trzymają się tu dłużej niż w dolinie za pasmem" },
  "pl/klodzko": { woj: "dolnośląskie", wLoc: "w Kłodzku", gen: "Kłodzka", strefa: "sudety",
    polozenie: "w kotlinie otwartej na trzy pasma, nad Nysą Kłodzką, w miejscu gdzie zbiegają się ich doliny",
    woda: "Nysa Kłodzka", wodaGen: "Nysy Kłodzkiej",
    wlasne: "Wszystkie doliny prowadzą do jednego przewężenia, więc ulewa nad pasmami zbiera się w rzece dokładnie tutaj – i stąd najcięższe powodzie w historii kraju",
    wlasne2: "Dno kotliny leży kilkaset metrów niżej niż otaczające ją grzbiety, a w pogodną zimową noc różnica temperatury między dnem i stokiem bywa większa niż między porami dnia" },
  "pl/nowa-ruda": { woj: "dolnośląskie", wLoc: "w Nowej Rudzie", gen: "Nowej Rudy", strefa: "sudety",
    polozenie: "w wąskiej dolinie Włodzicy między Górami Sowimi i Wałbrzyskimi, w zabudowie rozciągniętej na kilkanaście kilometrów",
    woda: "Włodzica", wodaGen: "Włodzicy",
    wlasne: "Zabudowa ciągnie się doliną na kilkanaście kilometrów i wznosi po drodze o kilkaset metrów, więc jej dwa końce mają różną liczbę dni z przymrozkiem",
    wlasne2: "Wąska dolina nie przewietrza się przy słabym wiatrze, dlatego dym z domowych pieców zostaje w niej zimą dłużej niż na otwartym przedgórzu" },
  "pl/olawa": { woj: "dolnośląskie", wLoc: "w Oławie", gen: "Oławy", strefa: "nizina",
    polozenie: "u ujścia Oławy do Odry, na płaskiej terasie w najcieplejszym pasie Niziny Śląskiej",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Dwie rzeki o różnym charakterze spotykają się tu obok siebie: jedna prowadzi wodę z gór, druga z pól, i ich wezbrania przychodzą w różnym czasie",
    wlasne2: "Teren jest płaski, a poziom wód gruntowych wysoki, więc po długim deszczu woda podchodzi tutaj od dołu, a nie tylko spływa po powierzchni" },
  "pl/olesnica": { woj: "dolnośląskie", wLoc: "w Oleśnicy", gen: "Oleśnicy", strefa: "nizina",
    polozenie: "na Równinie Oleśnickiej, w pasie pól pod Wzgórzami Trzebnickimi",
    wlasne: "Wzgórza na zachodzie zasłaniają okolicę od tej strony, więc przy napływie z zachodu opad bywa tu mniejszy niż za nimi, w dolinie Odry",
    wlasne2: "Równina jest zbudowana z piasków i glin układających się w pasy, dlatego dwa pola kilkaset metrów od siebie potrafią inaczej znosić ten sam tydzień suszy" },
  "pl/zagan": { woj: "lubuskie", wLoc: "w Żaganiu", gen: "Żagania", strefa: "nizina",
    polozenie: "nad Bobrem, w pasie borów na piaskach, przy wielkim poligonie na zachód od zabudowy",
    woda: "Bóbr", wodaGen: "Bobru",
    wlasne: "Piaski pod borem mają tu najmniejszą w regionie zdolność zatrzymywania wody, więc po dwóch tygodniach bez deszczu runo jest już całkiem suche",
    wlasne2: "Rzeka przynosi wodę z Karkonoszy, czyli z obszaru o wielokrotnie większym opadzie niż tutejszy – jej stan mówi o pogodzie w górach, nie nad zabudową" },
  "pl/zary": { woj: "lubuskie", wLoc: "w Żarach", gen: "Żar", strefa: "nizina",
    polozenie: "na Wzniesieniach Żarskich, na morenowym garbie nad niziną, w zasięgu wpływu oceanicznego z zachodu",
    wlasne: "Ten kraniec kraju ma najłagodniejszą polską zimę: pokrywa śnieżna utrzymuje się tu krócej niż gdziekolwiek poza wąskim pasem nadmorskim",
    wlasne2: "Garb moreny wznosi się nad okoliczną niziną i przy napływie z zachodu wymusza wznoszenie, więc suma opadu jest tutaj wyższa niż kilkanaście kilometrów dalej na północ" },
  "pl/nowa-sol": { woj: "lubuskie", wLoc: "w Nowej Soli", gen: "Nowej Soli", strefa: "nizina",
    polozenie: "nad Odrą w szerokiej dolinie u podnóża Wału Zielonogórskiego, przy dawnym porcie rzecznym",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Port przy rzece pracował, dopóki pozwalał na to poziom wody, a dziś niska woda w lipcu i sierpniu zdarza się częściej niż wtedy, gdy go budowano",
    wlasne2: "Dolina leży poniżej morenowego garbu i w bezwietrzną noc zbiera z niego chłodne powietrze, więc mgła stoi tu wtedy, gdy na grzbiecie jest widno" },
  // ── WARMIA, MAZURY, KOCIEWIE, KASZUBY I PAS NADMORSKI ────────────────────────────────────
  //
  // Tu rozdziela przede wszystkim WODA, i nie dlatego, że ładnie brzmi: jezioro rynnowe,
  // przesmyk, pradolina i sandr zachowują się wobec pogody zupełnie inaczej, a dwa akweny tej
  // samej powierzchni, z których jeden jest głęboki, a drugi płytki, mają inny rytm dobowy i
  // inną jesień. Dlatego pytanie o TEMPERATURĘ wody ma dla tych miejscowości sens – i dlatego
  // rozszerzona została lista WODY_Z_TEMPERATURA w pl-city-copy.
  "pl/bartoszyce": { woj: "warmińsko-mazurskie", wLoc: "w Bartoszycach", gen: "Bartoszyc", strefa: "pojezierze",
    polozenie: "nad Łyną na Nizinie Sępopolskiej, w obniżeniu otwartym ku dolinie Pregoły",
    woda: "Łyna", wodaGen: "Łyny",
    wlasne: "Dno tego obniżenia jest jednym z najzimniejszych miejsc Warmii: w pogodną zimową noc chłód zbiera się z całej otwartej niziny i nie ma czym go wymieszać",
    wlasne2: "Łyna płynie stąd na północ do Pregoły, więc woda z roztopów odchodzi tu do Bałtyku inną drogą niż z reszty kraju" },
  "pl/ketrzyn": { woj: "warmińsko-mazurskie", wLoc: "w Kętrzynie", gen: "Kętrzyna", strefa: "pojezierze",
    polozenie: "nad Guberem, na pograniczu Niziny Sępopolskiej i moreny mazurskiej",
    woda: "Guber", wodaGen: "Gubra",
    wlasne: "Morena na południu podnosi się nad niziną o kilkadziesiąt metrów, a to już wystarcza, by po jej stronie spadło więcej śniegu niż na równinie na północy",
    wlasne2: "Guber zbiera wodę z pojezierza i wyprowadza ją na nizinę, dlatego po roztopach jego stan utrzymuje się wysoki dłużej niż w rzekach odwadniających same pola" },
  "pl/gierloz": { woj: "warmińsko-mazurskie", wLoc: "w Gierłoży", gen: "Gierłoży", strefa: "pojezierze",
    polozenie: "w lesie na wschód od najbliższego miasta, wśród mazurskich mokradeł i niewielkich jezior",
    wlasne: "Las, w którym stoją tutejsze ruiny, rośnie na podmokłym podłożu i utrzymuje własną wilgotność, więc latem jest w nim o kilka stopni chłodniej niż na otwartej drodze obok",
    wlasne2: "Betonowe bryły pozostawione w lesie oddają ciepło wolniej niż grunt, dlatego w pogodny poranek para skrapla się na nich jeszcze wtedy, gdy ściółka wokół jest już sucha" },
  "pl/gizycko": { woj: "warmińsko-mazurskie", wLoc: "w Giżycku", gen: "Giżycka", strefa: "pojezierze",
    polozenie: "na przesmyku między dwoma dużymi jeziorami, w środku krainy wielkich jezior",
    woda: "jezioro Niegocin", wodaGen: "jeziora Niegocin",
    wlasne: "Przesmyk między dwoma akwenami jest tak wąski, że wiatr nie traci na nim prędkości, i dlatego żeglarze mają tu podobne warunki po obu stronach lądu",
    wlasne2: "Woda po obu stronach zabudowy wyrównuje dobowy przebieg temperatury, więc noce są tutaj cieplejsze, a dni chłodniejsze niż kilkanaście kilometrów w głębi lądu" },
  "pl/mragowo": { woj: "warmińsko-mazurskie", wLoc: "w Mrągowie", gen: "Mrągowa", strefa: "pojezierze",
    polozenie: "na wysokiej morenie między dwoma jeziorami, w najbardziej pagórkowatej części pojezierza",
    woda: "jezioro Czos", wodaGen: "jeziora Czos",
    wlasne: "Morena jest tu silnie pofalowana, a zabudowa leży na kilku wzniesieniach, więc w pogodną noc między szczytem wzgórza i dnem rynny jeziornej jest kilka stopni różnicy",
    wlasne2: "Rynny jeziorne biegną z północy na południe i kanalizują w sobie wiatr, dlatego przy napływie wzdłuż rynny fala rośnie szybciej, niż wskazywałaby wielkość akwenu" },
  "pl/szczytno": { woj: "warmińsko-mazurskie", wLoc: "w Szczytnie", gen: "Szczytna", strefa: "pojezierze",
    polozenie: "między dwoma jeziorami na skraju Puszczy Piskiej, na morenie w południowej części Mazur",
    woda: "jezioro Domowe", wodaGen: "jeziora Domowego",
    wlasne: "Puszcza Piska na południu jest największym borem tej krainy, a nad takim kompleksem powstaje własny obieg wilgoci: po upalnym dniu burza rozwija się nad lasem, nie nad polem",
    wlasne2: "Jeziora w granicach zabudowy są płytkie, więc jesienią oddają ciepło szybko i już w październiku nie łagodzą nocy tak, jak robią to głębokie akweny na północy" },
  "pl/ostroda": { woj: "warmińsko-mazurskie", wLoc: "w Ostródzie", gen: "Ostródy", strefa: "pojezierze",
    polozenie: "nad jeziorem rynnowym na Pojezierzu Iławskim, przy kanale prowadzącym do Zalewu Wiślanego",
    woda: "jezioro Drwęckie", wodaGen: "jeziora Drwęckiego",
    wlasne: "Kanał prowadzi stąd wodę aż do zalewu, pokonując różnicę wysokości pochylniami, i jest jedyną taką drogą wodną w Europie – ale lód zamyka ją na kilka miesięcy w roku",
    wlasne2: "Jezioro jest długie i ustawione wzdłuż przewiewu, więc przy wiatrze z zachodu fala rozwija się na całej jego długości, a zabudowa na wschodnim brzegu dostaje ją w pełni" },
  "pl/ilawa": { woj: "warmińsko-mazurskie", wLoc: "w Iławie", gen: "Iławy", strefa: "pojezierze",
    polozenie: "nad najdłuższym jeziorem kraju, w pasie lasów i rynien na Pojezierzu Iławskim",
    woda: "jezioro Jeziorak", wodaGen: "jeziora Jeziorak",
    wlasne: "Jezioro ma kilkadziesiąt kilometrów długości i tylko kilkaset metrów szerokości, więc nagrzewa się i wychładza raczej jak rzeka niż jak akwen tej powierzchni",
    wlasne2: "Lasy wokół rynny ograniczają wiatr przy brzegu, dlatego fala rośnie dopiero na środku, a przy pomostach bywa spokojnie nawet w silniejszym napływie" },
  "pl/kwidzyn": { woj: "pomorskie", wLoc: "w Kwidzynie", gen: "Kwidzyna", strefa: "pojezierze",
    polozenie: "na wysokiej krawędzi doliny dolnej Wisły, nad Liwą, na skraju pojezierza",
    woda: "Liwa", wodaGen: "Liwy",
    wlasne: "Krawędź doliny opada tu kilkudziesięciometrowym stopniem, a zabudowa stoi na jej górze, więc wielka woda w dolinie nie sięga starego miasta nigdy",
    wlasne2: "Pod krawędzią leży szeroka terasa z łąkami i w pogodną noc tworzy się nad nią mgła, która do zabudowy na górze nie dochodzi wcale" },
  "pl/malbork": { woj: "pomorskie", wLoc: "w Malborku", gen: "Malborka", strefa: "nizina",
    polozenie: "nad Nogatem na skraju Żuław, na granicy między deltą i wysoczyzną",
    woda: "Nogat", wodaGen: "Nogatu",
    wlasne: "Żuławy za rzeką leżą miejscami poniżej poziomu morza i są odwadniane pompami, więc o tym, czy woda po ulewie odejdzie, rozstrzyga technika, a nie spadek terenu",
    wlasne2: "Ceglana bryła zamku ma ogromną masę i oddaje nocą ciepło dłużej niż cokolwiek w okolicy, co w mroźny poranek widać na szronie: na murach go nie ma" },
  "pl/tczew": { woj: "pomorskie", wLoc: "w Tczewie", gen: "Tczewa", strefa: "nizina",
    polozenie: "na wysokim brzegu Wisły u progu Żuław, przy starej przeprawie przez rzekę",
    woda: "Wisła", wodaGen: "Wisły",
    wlasne: "Rzeka ma tu przed sobą już tylko kilkadziesiąt kilometrów do morza, więc przy silnym wiatrze z północy woda z zatoki podpiera jej nurt i poziom rośnie bez żadnego deszczu",
    wlasne2: "Wysoki brzeg osłania zabudowę od strony lądu, ale od doliny nie ma tu nic, dlatego najsilniejsze porywy przychodzą od rzeki" },
  "pl/starogard-gdanski": { woj: "pomorskie", wLoc: "w Starogardzie Gdańskim", gen: "Starogardu Gdańskiego", strefa: "pojezierze",
    polozenie: "nad Wierzycą na Pojezierzu Starogardzkim, w pasie kociewskich pól i jezior",
    woda: "Wierzyca", wodaGen: "Wierzycy",
    wlasne: "Wierzyca ma duży spadek na krótkim odcinku i dlatego nie zamarza na całej długości, a para nad jej nurtem bywa w mroźny dzień widoczna z brzegu",
    wlasne2: "Pojezierze jest tu wyniesione nad dolinę Wisły, więc wiosna przychodzi na nie kilka dni później niż na terasę rzeki pod krawędzią" },
  "pl/koscierzyna": { woj: "pomorskie", wLoc: "w Kościerzynie", gen: "Kościerzyny", strefa: "pojezierze",
    polozenie: "na wysokiej morenie kaszubskiej, w pasie jezior rynnowych i lasów",
    wlasne: "Morena kaszubska wznosi się ponad trzysta metrów nad poziom morza, i to wystarcza, by spadało tu najwięcej śniegu w całej nizinnej części kraju",
    wlasne2: "Wilgotne powietrze od morza wznosi się na tej morenie i oddaje opad właśnie tutaj, dlatego nad pojezierzem pada więcej niż na samym wybrzeżu" },
  "pl/chojnice": { woj: "pomorskie", wLoc: "w Chojnicach", gen: "Chojnic", strefa: "pojezierze",
    polozenie: "na skraju Borów Tucholskich, przy jeziorze na sandrze, w pasie piasków i sosny",
    woda: "jezioro Charzykowskie", wodaGen: "jeziora Charzykowskiego",
    wlasne: "Sandr wokół zabudowy to piasek wymyty przez wody lodowca, a taki grunt nie trzyma ani wody, ani ciepła, więc noce bywają tu chłodniejsze niż w okolicznych dolinach",
    wlasne2: "Największy bór kraju zaczyna się na południe od zabudowy i po suchym, wietrznym tygodniu wiosny to on, a nie temperatura, rozstrzyga o poziomie zagrożenia" },
  "pl/lebork": { woj: "pomorskie", wLoc: "w Lęborku", gen: "Lęborka", strefa: "baltyk",
    polozenie: "nad Łebą w pradolinie między pojezierzem i wybrzeżem, kilkanaście kilometrów od brzegu",
    woda: "Łeba", wodaGen: "Łeby",
    wlasne: "Pradolina prowadzi powietrze od morza w głąb lądu, więc bryza dochodzi tu dalej, niż wskazywałaby sama odległość od brzegu",
    wlasne2: "Rzeka ma zlewnię na wysokiej morenie i spada z niej szybko, a potem na płaskim dnie pradoliny traci spadek i rozlewa się po łąkach" },
  "pl/wejherowo": { woj: "pomorskie", wLoc: "w Wejherowie", gen: "Wejherowa", strefa: "baltyk",
    polozenie: "nad Redą u wylotu pradoliny ku zatoce, pod krawędzią wysokiej moreny",
    woda: "Reda", wodaGen: "Redy",
    wlasne: "Krawędź moreny wznosi się tuż na południe ponad sto metrów nad dnem pradoliny, a taka różnica wysokości daje dwie różne zimy w granicach jednej miejscowości",
    wlasne2: "Pradolina jest szeroka i podmokła, więc nocą zbiera chłód schodzący z moreny po obu stronach, a nad jej łąkami mgła trzyma się dłużej niż nad brzegiem morza" },
  "pl/rumia": { woj: "pomorskie", wLoc: "w Rumi", gen: "Rumi", strefa: "baltyk",
    polozenie: "w Pradolinie Kaszubskiej u stóp krawędzi wysoczyzny, kilka kilometrów od brzegu zatoki",
    wlasne: "Dno pradoliny leży ledwie kilka metrów nad poziomem morza i jest zbudowane z torfu, dlatego przymrozek przy gruncie wypada tu wcześniej niż na wysoczyźnie powyżej",
    wlasne2: "Zabudowa stoi dokładnie w przewiewie między zatoką i otwartym korytarzem pradoliny, więc wiatr z północnego wschodu dochodzi bez osłony przez cały rok" },
  "pl/sopot": { woj: "pomorskie", wLoc: "w Sopocie", gen: "Sopotu", strefa: "baltyk",
    polozenie: "między plażą i krawędzią wysoczyzny, w wąskim pasie zabudowy nad samą zatoką",
    woda: "Zatoka Gdańska", wodaGen: "Zatoki Gdańskiej",
    wlasne: "Pas zabudowy ma miejscami niecały kilometr szerokości, więc od plaży do lasu na krawędzi idzie się kilkanaście minut – i w upalny dzień są to dwie różne temperatury",
    wlasne2: "Krawędź wysoczyzny stoi w poprzek napływu z zachodu i zasłania wąski pas nadmorski, dlatego przy takim wiatrze bywa tu zacisznie, choć na wodzie już wieje" },
  "pl/pruszcz-gdanski": { woj: "pomorskie", wLoc: "w Pruszczu Gdańskim", gen: "Pruszcza Gdańskiego", strefa: "nizina",
    polozenie: "u styku Żuław z wysoczyzną, nad Radunią, na południowym przedpolu dużego miasta",
    woda: "Radunia", wodaGen: "Raduni",
    wlasne: "Radunia jest tu prowadzona kanałem powyżej poziomu okolicznych pól, a to znaczy, że przy awarii obwałowania woda rozchodzi się po terenie, zamiast wrócić do rzeki",
    wlasne2: "Żuławy po wschodniej stronie są płaskie i bezleśne, a nad takim terenem mgła radiacyjna rozlewa się w pogodną noc szeroko i sięga aż do zabudowy" },
  "pl/przymorze-wielkie": { woj: "pomorskie", wLoc: "na Przymorzu Wielkim", gen: "Przymorza Wielkiego",
    rodzaj: "dzielnica", wMiescie: "Gdańska", strefa: "baltyk",
    polozenie: "na nadmorskiej nizinie między plażą i torami, w osiedlu najdłuższych bloków w kraju",
    woda: "Zatoka Gdańska", wodaGen: "Zatoki Gdańskiej",
    wlasne: "Najdłuższe bloki w kraju stoją równolegle do brzegu i działają jak mur: za nimi bryza morska traci siłę, a przed nimi wieje pełną prędkością",
    wlasne2: "Dzielnica leży na płaskiej nizinie kilka metrów nad poziomem morza, więc przy spiętrzeniu sztormowym woda nie ma gdzie odejść i zbiera się w ulicach" },
  "pl/piecki-migowo": { woj: "pomorskie", wLoc: "na Pieckach-Migowie", gen: "Piecek-Migowa",
    rodzaj: "dzielnica", wMiescie: "Gdańska", strefa: "baltyk",
    polozenie: "na górnym tarasie miasta, na morenie powyżej krawędzi wysoczyzny",
    wlasne: "Górny taras leży ponad sto metrów wyżej niż nadmorska część miasta, a to oznacza w ciągu zimy o kilka dni więcej z pokrywą śnieżną",
    wlasne2: "Krawędź wysoczyzny biegnie tuż na wschód od osiedli i w pogodną noc chłodne powietrze zsuwa się po niej w dół, więc minimum na górze bywa wyższe niż u jej stóp" },
  "pl/ujescisko-lostowice": { woj: "pomorskie", wLoc: "na Ujeścisku-Łostowicach", gen: "Ujeściska-Łostowic",
    rodzaj: "dzielnica", wMiescie: "Gdańska", strefa: "baltyk",
    polozenie: "na południowym skraju górnego tarasu, w nowych osiedlach postawionych na dawnych polach",
    wlasne: "Osiedla powstały na otwartych polach i zieleni wysokiej jest tu jeszcze niewiele, dlatego w upalne popołudnie temperatura odczuwalna rośnie szybciej niż w starszych dzielnicach",
    wlasne2: "Woda z opadu spływa stąd na dolny taras, a jej droga prowadzi przez potoki, które po nawalnym deszczu wypełniają się do brzegów w kilkadziesiąt minut" },
  // ── POMORZE ZACHODNIE, OSIEDLA WROCŁAWIA I SIEDEM GMIN ───────────────────────────────────
  //
  // Trzy rzeczy pierwsze w tej warstwie, i każda z nich to osobna decyzja:
  //
  //   GMINA NIE JEST MIASTEM, i jej nazwa też nie wygląda jak nazwa miasta: sitemapa prowadzi
  //   siedem adresów „gmina <nazwa>”, a jedyną poprawną polską formą miejscownika jest tu
  //   „w gminie Police”, nie „w Policach” – bo Police mają własny adres i własną fiszkę, i
  //   dwie strony nie mogą dostać tej samej H1. Dlatego wLoc zaczyna się przy tych wierszach
  //   od małej litery („w gminie …”), a strażnik zna ten wyjątek JAWNIE.
  //
  //   TAK SAMO DWA WROCŁAWSKIE OSIEDLA, których urzędowa nazwa zaczyna się od rzeczownika
  //   pospolitego: „Rejon placu Grunwaldzkiego” i „Rejon placu Świętego Macieja”. Po polsku
  //   mówi się „w rejonie placu Grunwaldzkiego” i nic innego tu nie przejdzie.
  //
  //   WODA MA TU TEMPERATURĘ, i to realne pytanie: nad Bałtykiem, nad zalewem i nad jeziorem
  //   rynnowym „temperatura wody” jest tym, o co ludzie pytają – inaczej niż nad Mleczną pod
  //   Radomiem, od której ta reguła się zaczęła. Lista WODY_Z_TEMPERATURA w pl-city-copy
  //   została o te akweny rozszerzona, i tylko o nie.
  "pl/kolobrzeg": { woj: "zachodniopomorskie", wLoc: "w Kołobrzegu", gen: "Kołobrzegu", strefa: "baltyk",
    polozenie: "u ujścia Parsęty do morza, w pasie uzdrowiskowym na równinie nadmorskiej",
    woda: "Bałtyk", wodaGen: "Bałtyku",
    wlasne: "Solanka i torf, na których stoi tutejsze uzdrowisko, pochodzą z tego samego morza, a sól w powietrzu przy sztormie dociera z plaży kilkaset metrów w głąb zabudowy",
    wlasne2: "Port na ujściu rzeki zamyka się przy wiatrze z północy nie z powodu fali na otwartym morzu, lecz tej, która wchodzi w samo wejście między falochronami" },
  "pl/swinoujscie": { woj: "zachodniopomorskie", wLoc: "w Świnoujściu", gen: "Świnoujścia", strefa: "baltyk",
    polozenie: "po dwóch stronach Świny, na wyspach w najbardziej zachodnim punkcie kraju",
    woda: "Bałtyk", wodaGen: "Bałtyku",
    wlasne: "Z całego kraju tutaj słońce zachodzi najpóźniej, a zima jest najkrótsza: łagodne powietrze z zachodu dochodzi tu pierwsze i odchodzi ostatnie",
    wlasne2: "Zabudowa leży na wyspach między morzem i zalewem, więc woda otacza ją z dwóch stron i przy każdym kierunku wiatru ścina skrajności" },
  "pl/bialogard": { woj: "zachodniopomorskie", wLoc: "w Białogardzie", gen: "Białogardu", strefa: "pojezierze",
    polozenie: "u zbiegu Parsęty i Leśnicy, na równinie kilkadziesiąt kilometrów od brzegu morza",
    woda: "Parsęta", wodaGen: "Parsęty",
    wlasne: "Parsęta jest rzeką łososiową o czystej i chłodnej wodzie, bo zasilają ją źródła, a nie spływ z pól – i dlatego w lipcu bywa chłodniejsza niż jeziora w okolicy",
    wlasne2: "Równina jest otwarta ku morzu, więc sztormowy wiatr z północy dochodzi tu bez przeszkody, ale bryza już nie: na nią odległość od brzegu jest za duża" },
  "pl/szczecinek": { woj: "zachodniopomorskie", wLoc: "w Szczecinku", gen: "Szczecinka", strefa: "pojezierze",
    polozenie: "między dwoma jeziorami na Pojezierzu Drawskim, na morenie w górnym biegu Gwdy",
    woda: "jezioro Trzesiecko", wodaGen: "jeziora Trzesiecko",
    wlasne: "Zabudowa leży między dwoma akwenami o różnej głębokości, więc jesienią jeden z nich trzyma ciepło dłużej niż drugi i mgła powstaje nad nimi w różnym czasie",
    wlasne2: "Morena wznosi się nad okolicą i wymusza wznoszenie wilgotnego powietrza od morza, dlatego opad jest tu wyższy niż na równinie między nią i brzegiem" },
  "pl/walcz": { woj: "zachodniopomorskie", wLoc: "w Wałczu", gen: "Wałcza", strefa: "pojezierze",
    polozenie: "między dwoma jeziorami rynnowymi na Pojezierzu Wałeckim, w pasie lasów i moreny",
    woda: "jezioro Raduń", wodaGen: "jeziora Raduń",
    wlasne: "Tor regatowy na jednym z jezior wybrano dlatego, że rynna jest prosta i osłonięta lasem – przy większości kierunków wiatru woda zostaje na niej gładka",
    wlasne2: "Lasy na morenie wokół zabudowy są zwarte i wysokie, dlatego nocny chłód zbiera się w zagłębieniach między nimi, a nie nad otwartą przestrzenią" },
  "pl/police": { woj: "zachodniopomorskie", wLoc: "w Policach", gen: "Polic", strefa: "baltyk",
    polozenie: "nad odnogą dolnej Odry na skraju Puszczy Wkrzańskiej, przy wielkich zakładach chemicznych",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Zakłady są największym w okolicy źródłem emisji punktowej, a to, czy ich smuga idzie nad zabudowę, czy nad puszczę, zależy wyłącznie od kierunku wiatru",
    wlasne2: "Puszcza po zachodniej stronie rośnie na piaskach i w pogodne noce jej wnętrze wychładza się mocniej niż brzeg rzeki po drugiej stronie zabudowy" },
  "pl/goleniow": { woj: "zachodniopomorskie", wLoc: "w Goleniowie", gen: "Goleniowa", strefa: "baltyk",
    polozenie: "nad Iną na skraju Puszczy Goleniowskiej, w pasie między doliną rzeki i wydmami zalewu",
    woda: "Ina", wodaGen: "Iny",
    wlasne: "Ina ma tu już niewielki spadek i przy wysokim stanie na zalewie woda w niej stoi, więc łąki w dolinie bywają podtopione bez żadnego opadu",
    wlasne2: "Zabudowa leży na granicy między piaskami puszczy i torfami doliny, a te dwa podłoża mają nocą zupełnie różną temperaturę przy gruncie" },
  "pl/kuznica": { woj: "zachodniopomorskie", wLoc: "w Kuźnicy", gen: "Kuźnicy", strefa: "baltyk",
    polozenie: "u północnego skraju zabudowy sąsiedniego miasta, nad rozlewiskami dolnej Odry",
    wlasne: "Rozlewiska zaczynają się tu zaraz za domami, a trzcinowiska na nich zatrzymują wiatr tak, że przy brzegu bywa cicho, gdy nad samą wodą wieje",
    wlasne2: "Od zalewu dzieli tę miejscowość kilka kilometrów płaskiego terenu, więc wiatr z północy dochodzi nieosłabiony, a letnia bryza sięga aż tutaj" },
  "pl/nadodrze": { woj: "dolnośląskie", wLoc: "na Nadodrzu", gen: "Nadodrza",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "na prawym brzegu Odry naprzeciw starego miasta, w zwartej kamienicznej zabudowie z końca dziewiętnastego wieku",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Kamienice stoją tu ścianą przy ścianie i prawie nie mają zieleni, dlatego nocą trzyma się tutaj ciepło dłużej niż w dzielnicach o luźniejszej zabudowie",
    wlasne2: "Podwórza są zamknięte z czterech stron, więc powietrze w ich wnętrzu stoi i po upalnym dniu oddają one ciepło aż do rana" },
  "pl/olbin": { woj: "dolnośląskie", wLoc: "na Ołbinie", gen: "Ołbina",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "na prawym brzegu na północ od centrum, między torami i starym cmentarzem, bez dostępu do rzeki",
    wlasne: "Dzielnica jest gęsto zabudowana, ale ma w środku duży stary cmentarz i park, a te dwa miejsca zachowują się nocą jak wyspa chłodu wśród kamienic",
    wlasne2: "Pas torów na wschodzie jest szerokim i otwartym przerwaniem zabudowy, więc przy wiatrze z tej strony powietrze wchodzi w ulice bez przeszkody" },
  "pl/karlowice-rozanka": { woj: "dolnośląskie", wLoc: "na Karłowicach-Różance", gen: "Karłowic-Różanki",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "w północnej części miasta między Odrą i Widawą, w zabudowie miasta-ogrodu z początku dwudziestego wieku",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Osiedle zaprojektowano jako miasto-ogród i do dziś ma najwięcej starych drzew w tej części miasta, co w upalny dzień widać na termometrze",
    wlasne2: "Dwie rzeki zamykają dzielnicę z dwóch stron, a w pogodną noc chłodne i wilgotne powietrze z obu dolin spotyka się nad jej środkiem" },
  "pl/gadow-popowice-poludniowe": { woj: "dolnośląskie", wLoc: "na Gądowie-Popowicach Południowych", gen: "Gądowa-Popowic Południowych",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "w zachodniej części miasta, na terenie dawnego lotniska zabudowanym wielkimi osiedlami",
    wlasne: "Osiedla stanęły na płycie dawnego lotniska, czyli na terenie równym i bez starych drzew, dlatego wiatr z zachodu przechodzi tu między blokami bez przeszkody",
    wlasne2: "Między blokami jest niewiele powierzchni przepuszczalnej, więc po nawalnym deszczu woda zbiera się na osiedlowych ulicach, zanim odejdzie kanalizacją" },
  "pl/pilczyce-kozanow-popowice-polnocne": { woj: "dolnośląskie", wLoc: "na Pilczycach-Kozanowie-Popowicach Północnych", gen: "Pilczyc-Kozanowa-Popowic Północnych",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "w północno-zachodniej części miasta, na niskiej terasie rzeki za wałem przeciwpowodziowym",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Osiedla stoją na dawnym terenie zalewowym, a wielka powódź z końca lat dziewięćdziesiątych pokazała, do jakiej wysokości woda tu dochodzi",
    wlasne2: "Teren leży niżej niż lustro rzeki przy wysokim stanie, więc wodę opadową trzeba stąd przepompować i sam spadek terenu nie wystarcza" },
  "pl/psie-pole-zawidawie": { woj: "dolnośląskie", wLoc: "na Psim Polu-Zawidawiu", gen: "Psiego Pola-Zawidawia",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "w północno-wschodnim narożniku miasta, w pasie dawnych wsi i pól po obu stronach Widawy",
    woda: "Widawa", wodaGen: "Widawy",
    wlasne: "Zabudowa jest tu rozproszona między pola i ogrody, więc nocą zachowuje się jak przedmieście, a nie jak miasto, i minima wypadają niżej niż w centrum",
    wlasne2: "Widawa ma mały spadek i przy wysokim stanie Odry nie może do niej odejść, dlatego łąki w jej dolinie stoją pod wodą dłużej, niż trwa samo wezbranie" },
  "pl/rejon-placu-grunwaldzkiego": { woj: "dolnośląskie", wLoc: "w rejonie placu Grunwaldzkiego", gen: "rejonu placu Grunwaldzkiego",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "nad Odrą na wschód od starego miasta, w kwartale uczelni i wysokich bloków z lat sześćdziesiątych",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Wysokie bloki stoją tu pojedynczo w otwartej przestrzeni, a wiatr opływa je z boków i przyspiesza w przesmykach między nimi",
    wlasne2: "Rzeka i jej bulwary przechodzą przez środek tego kwartału, więc w upalny dzień droga z cienia nad wodą w rozgrzaną ulicę trwa dwie minuty" },
  "pl/rejon-placu-swietego-macieja": { woj: "dolnośląskie", wLoc: "w rejonie placu Świętego Macieja", gen: "rejonu placu Świętego Macieja",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "między północną obwodnicą starego miasta i odnogami Odry, w kwartale wąskich ulic nad wodą",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Odnogi rzeki rozdzielają ten kwartał na wyspy, a woda z trzech stron zabudowy ścina tu dobową amplitudę mocniej niż gdziekolwiek w centrum",
    wlasne2: "Wąskie ulice między wysokimi kamienicami dostają słońce tylko w środku dnia, dlatego zimą szron utrzymuje się na nich do popołudnia" },
  "pl/osiedle-powstancow-slaskich": { woj: "dolnośląskie", wLoc: "na Osiedlu Powstańców Śląskich", gen: "Osiedla Powstańców Śląskich",
    rodzaj: "dzielnica", wMiescie: "Wrocławia", strefa: "nizina",
    polozenie: "w południowej części miasta, w pasie przedwojennych kamienic i wysokich bloków, daleko od rzeki",
    wlasne: "To jedna z najgęściej zabudowanych części miasta bez rzeki i bez dużego parku w środku, więc w upalny tydzień nie ma tu czym obniżyć temperatury odczuwalnej",
    wlasne2: "Zabudowa jest zwarta i wysoka, a ulice biegną w jednym kierunku, dlatego przy napływie wzdłuż nich wiatr przyspiesza, a przy prostopadłym stoi w kwartałach" },
  "pl/gmina-bogatynia": { woj: "dolnośląskie", wLoc: "w gminie Bogatynia", gen: "gminy Bogatynia",
    rodzaj: "gmina", strefa: "sudety",
    polozenie: "w worku turoszowskim przy styku trzech granic, między wielką odkrywką węgla brunatnego i pogórzem izerskim",
    wlasne: "Elektrownia i kopalnia pracują w granicach gminy, dlatego to, co mierzą tutejsze czujniki powietrza, zależy od kierunku wiatru bardziej niż od pory roku",
    wlasne2: "Miedzianka jest małym ciekiem o górskiej zlewni, a ulewa z dwa tysiące dziesiątego roku pokazała, że potrafi ona zabrać mosty w ciągu kilku godzin" },
  "pl/gmina-dobra-szczecinska": { woj: "zachodniopomorskie", wLoc: "w gminie Dobra Szczecińska", gen: "gminy Dobra Szczecińska",
    rodzaj: "gmina", strefa: "baltyk",
    polozenie: "na zachód od dużego miasta, w pasie podmiejskich osiedli wciśniętych w Puszczę Wkrzańską",
    wlasne: "Osiedla wyrosły tu w ciągu jednego pokolenia na dawnych polach i leśnych polanach, więc zieleni wysokiej jest między nimi więcej, a powierzchni szczelnych mniej niż w mieście",
    wlasne2: "Granica lasu przechodzi przez środek gminy i w pogodną noc po jej dwóch stronach termometr pokazuje co innego, choć odległość liczy się w setkach metrów" },
  "pl/gmina-goleniow": { woj: "zachodniopomorskie", wLoc: "w gminie Goleniów", gen: "gminy Goleniów",
    rodzaj: "gmina", strefa: "baltyk",
    polozenie: "w pasie puszczy wokół miasta, na piaskach między doliną Iny i brzegiem zalewu",
    wlasne: "Największe w regionie lotnisko leży na śródleśnej polanie tej gminy, a nad taką polaną mgła radiacyjna tworzy się w pogodną noc wcześniej niż nad otwartym polem",
    wlasne2: "Gmina sięga od doliny rzeki aż po brzeg zalewu, więc jej zachodni i wschodni skraj mają w ciągu zimy różną liczbę dni z mrozem" },
  "pl/gmina-gryfice": { woj: "zachodniopomorskie", wLoc: "w gminie Gryfice", gen: "gminy Gryfice",
    rodzaj: "gmina", strefa: "baltyk",
    polozenie: "w dolnym biegu Regi, w pasie rolniczym między wybrzeżem i pojezierzem",
    woda: "Rega", wodaGen: "Regi",
    wlasne: "Rega prowadzi wodę z pojezierza wprost do morza, więc jej stan w gminie zależy od opadu, który spadł kilkadziesiąt kilometrów wyżej",
    wlasne2: "Od morza dzieli tę okolicę około dwudziestu kilometrów płaskiego terenu, więc sztormowy wiatr dochodzi tu jeszcze w pełni, a bryza już nie" },
  "pl/gmina-gryfino": { woj: "zachodniopomorskie", wLoc: "w gminie Gryfino", gen: "gminy Gryfino",
    rodzaj: "gmina", strefa: "baltyk",
    polozenie: "nad Odrą przy rozlewiskach Międzyodrza, w sąsiedztwie elektrowni na dolnym odcinku rzeki",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Międzyodrze jest siecią starych kanałów i trzcinowisk między dwiema odnogami rzeki, a woda stoi w nich przez większość roku i paruje nawet zimą",
    wlasne2: "Zrzut ciepłej wody z elektrowni sprawia, że odnoga rzeki poniżej niej nie zamarza nawet w mroźną zimę, i jest to jedyne takie miejsce na tym odcinku" },
  "pl/gmina-nowogard": { woj: "zachodniopomorskie", wLoc: "w gminie Nowogard", gen: "gminy Nowogard",
    rodzaj: "gmina", strefa: "pojezierze",
    polozenie: "wokół jeziora na morenie, w pasie pól i lasów między pojezierzem i równiną nadmorską",
    woda: "jezioro Nowogardzkie", wodaGen: "jeziora Nowogardzkiego",
    wlasne: "Jezioro leży w środku zabudowy gminnego miasteczka i jest płytkie, dlatego zamarza wcześniej niż głębokie akweny pojezierza, a lód puszcza później",
    wlasne2: "Morena podnosi się nad równiną nadmorską, a to wystarcza, by opad był tu wyższy, a wiosna zaczynała się o kilka dni później niż przy brzegu morza" },
  "pl/gmina-police": { woj: "zachodniopomorskie", wLoc: "w gminie Police", gen: "gminy Police",
    rodzaj: "gmina", strefa: "baltyk",
    polozenie: "między Puszczą Wkrzańską i brzegiem Zalewu Szczecińskiego, z portem rybackim na jego wodach",
    woda: "Zalew Szczeciński", wodaGen: "Zalewu Szczecińskiego",
    wlasne: "Zalew jest szeroki i bardzo płytki, więc wiatr rozpędza na nim krótką i stromą falę szybciej, niż zrobiłby to na głębokiej wodzie tej samej powierzchni",
    wlasne2: "Woda zalewu nagrzewa się latem wyraźnie mocniej niż otwarte morze za mierzeją, bo jest płytka, a wymiana z nim idzie tylko trzema cieśninami" },
  // Ostatni adres sitemapy, i drugi szczeciński po Prawobrzeżu.
  "pl/drzetowo-grabowo": { woj: "zachodniopomorskie", wLoc: "na Drzetowie-Grabowie", gen: "Drzetowa-Grabowa",
    rodzaj: "dzielnica", wMiescie: "Szczecina", strefa: "baltyk",
    polozenie: "na lewym brzegu Odry na północ od centrum, w pasie dawnych stoczni i portowych nabrzeży",
    woda: "Odra", wodaGen: "Odry",
    wlasne: "Nabrzeża i hale stoczniowe zajmują tu cały brzeg, a ich betonowa i stalowa masa nagrzewa się w dzień mocniej niż zabudowa mieszkalna za nimi",
    wlasne2: "Rzeka jest w tym miejscu szeroka i rozdzielona na odnogi, więc wiatr idzie nad nią bez oporu i w porywach dochodzi do ulic prostopadłych do brzegu" },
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
