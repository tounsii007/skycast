// POLSKI AKAPIT DLA POLSKICH MIEJSCOWOŚCI – na każdym widoku, w jednym języku.
//
// Bliźniak de-city-copy.ts, fr-city-copy.ts i nl-city-copy.ts, z tą samą bramą i tym samym
// kontraktem: akapit pojawia się TYLKO wtedy, gdy język strony jest polski ORAZ miejscowość
// leży w Polsce. Żaden inny rynek, żaden inny język. To nie ostrożność, to zlecenie z
// 09.10.2026 – poprawić polskie strony polskich miejscowości, bez pozostałych trzydziestu
// trzech języków i bez polskich stron miejscowości zagranicznych. Zmiana wspólnych szablonów
// (i18n-seo, city-vertical-context) zrobiłaby dokładnie to drugie.
//
// `plCityCopy` jest więc jedyną bramą i sprawdza cztery rzeczy w tej kolejności: język, kraj,
// ukryty imiennik, fiszka. Brakuje którejkolwiek – zwraca `undefined`, a wywołujący renderuje
// tak jak dotąd. Ryzyko tego pliku jest przez to ograniczone z góry: w najgorszym razie
// brakuje akapitu, nigdy nie pojawia się akapit błędny.
//
// ── CO MÓWI POMIAR, I DLACZEGO TYTUŁ GŁÓWNY BYŁ ZEPSUTY U KAŻDEGO MIASTA ───────────────────
//
// Pełny model słów kluczowych stoi w nagłówku pl-city-facts.ts (autouzupełnianie dla 249
// adresów, Trendy PL po pięć haseł w jednej serii, dziesięć pierwszych tytułów SERP-y).
// Tutaj liczy się, co z niego wynika dla TEKSTU, i wynikają trzy rzeczy:
//
//   1. KAŻDY WIDOK MÓWI SWOIM POLSKIM SŁOWEM. Strona radarowa mówi „burza” i „najbliższe
//      godziny”, strona pyłkowa mówi „pylenie” i „alergicy”, strona powietrza mówi „smog” i
//      „inwersja”, strona powodziowa „stan wody” i „wezbranie”. Do tej pory wszystkie nosiły
//      ten sam akapit o geometrii słońca, w którym nie występowało żadne z tych słów.
//   2. AKAPIT NAZYWA WŁASNE POŁOŻENIE MIEJSCA, zawsze. Bez tego piętnaście miast Górnego
//      Śląska i trzynaście dzielnic Warszawy dostałoby tekst identyczny co do słowa.
//   3. NAZWA JEST ODMIENIONA. „Pogoda w Radomiu”, nie „w mieście Radom” i tym bardziej nie
//      „w Radom”. Formy przypadków stoją w fiszce, bo żadna reguła ich nie wyprowadzi.
//
// ── TYTUŁ GŁÓWNY: DOBRE SŁOWO, KTÓRE NIE DOCIERAŁO NIGDZIE ────────────────────────────────
//
// Wspólny szablon polski brzmi „{c}: pogoda – dziś, godzinowa i 16-dniowa prognoza”. Słowo
// „16-dniowa” jest DOBRE – polski rynek jest rynkiem szesnastu dni, co potwierdzają cztery
// niezależne pomiary (patrz pl-city-facts). Problem jest inny i został zmierzony PRAWDZIWYM
// clampTitle na wszystkich 85 nazwach pierwszej partii, przy budżecie 49 jednostek:
//
//     „Pogoda {c} – dziś, godzinowa i 16-dniowa prognoza”
//        nienaruszone 0/85        dziś 100 %   godzinowa 100 %   16-dniowa 0 %   prognoza 0 %
//
// ZERO PROCENT. Okno prognozy – jedyne, czego ten rynek naprawdę szuka po słowie „pogoda” –
// nie dotarło do SERP-y u ANI JEDNEGO miasta. Na żywo widać to na produkcji: tytuł Radomia to
// „Radom: pogoda – dziś, godzinowa – Weathervio”, a Krakowa „Kraków: pogoda – dziś,
// godzinowa”. Dokładnie ta sama wada, co w warstwie niemieckiej, francuskiej i holenderskiej.
//
// NOWY: „Pogoda {c} jutro – 16 dni, godzinowa”. Trzy decyzje, każda zmierzona:
//
//   • „Pogoda {c}” na początku, bo tak otwierają wszyscy polscy liderzy rynku (Interia, Onet,
//     TwojaPogoda, WP, Meteoprog).
//   • „jutro” stoi PRZED separatorem, tam gdzie clampTitle nie ma do niego dostępu. To
//     największe słowo tego języka: 178 z 249 list autouzupełniania, a w Trendach `pogoda
//     jutro` 62,0 przy `pogoda dzisiaj` 4,8 – w tej samej serii.
//   • „16 dni, godzinowa” to ogon, bo ogon wolno stracić. Zmierzone: `16 dni` dociera do
//     100 % miast, `godzinowa` do 93 %, a całość zostaje nienaruszona u 78 z 85.
//
// CZEGO W TYM TYTULE NIE MA, CHOĆ JEST DRUGIM NAJWIĘKSZYM SŁOWEM: „długoterminowa”. Mierzone
// uczciwie, jest mocniejsze od „godzinowa” (166 list na medianie pozycji 2 wobec 159 na
// medianie 6; w Trendach 54,6). Ale kosztuje czternaście jednostek i znaczy TO SAMO, co
// „16 dni” – a trzy różne intencje (jutro, godzinowo, długi horyzont) obsłużone jednym słowem
// każda są warte więcej niż dwa słowa na jedną intencję. Zmierzone warianty:
//
//     „Pogoda {c} jutro – długoterminowa, 16 dni”      długoterminowa 96 %  16 dni 83 %  (bez „godzinowa”)
//     „Pogoda długoterminowa {c} – jutro i godzinowa”  jutro 96 %  godzinowa 52 %
//     „Pogoda {c} jutro – 16 dni, godzinowa”           16 dni 100 %  godzinowa 93 %   ← wybrane
//
// Słowo „długoterminowa” nie przepada: stoi w akapicie strony głównej i w odpowiedzi na
// pytanie FAQ, które ten rynek zadaje najczęściej.
//
// ── PUŁAPKA KAPTURA, ZNALEZIONA PRZY TYM POMIARZE ─────────────────────────────────────────
//
// clampTitle ucina na granicy listy, ale gdy ogon stoi PRZED separatorem, zostaje wisząca
// spójka. Zmierzone, nie przewidziane:
//
//     „Temperatura odczuwalna {c} dzisiaj i jutro”  ->  „Temperatura odczuwalna Bielsko-Biała dzisiaj i”
//     „Pogoda {c} miesiąc po miesiącu i rekordy”    ->  „Pogoda Bielsko-Biała miesiąc po miesiącu i”
//
// Dlatego żaden szablon w tym pliku nie stawia samotnego „i” poza ogonem po separatorze.
//
// TYPOGRAFIA: półpauza ze spacjami ( – ), nigdy pauza; prosty apostrof; polskie cudzysłowy
// („ ”) w komentarzach. Strażnik lib/seo/typography.guard nie rozpoznaje tego pliku jako
// polskiego, więc pl-city-copy.guard.test.ts sprawdza to osobno.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import { clampTitle } from "./title-clamp";
import {
  STREFA_MECHANIKA,
  STREFA_MECHANIKA_2,
  STREFA_NAZWA,
  isPlStrona,
  plMiastoFakty,
  plNazwa,
  type PlMiejsceRef,
  type PlMiejsceFakty,
} from "./pl-city-facts";

/** Widoki, dla których napisany jest polski akapit. Nazwy idą DOKŁADNIE za DeCityView,
 *  FrCityView i NlCityView: te same dwadzieścia pięć zaczepów, więc w miejscu wywołania nie ma
 *  nic do tłumaczenia i jest jedno miejsce do przeczytania, gdy dojdzie widok. */
export type PlCityView =
  | "weather"
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "outdoor"
  | "surf"
  | "climatefuture"
  | "climatetemp"
  | "climateheat"
  | "climaterain"
  | "climaterisk";

/** Szablony jednego widoku. `woda` służy tylko tam, gdzie fiszka nosi wodę; miejscowość bez
 *  wody nigdy tych zdań nie zobaczy. */
interface Szablony {
  /** Co najmniej cztery. Dlaczego cztery, a nie trzy: sonda bliźniacza w warstwie
   *  holenderskiej rozebrała najgorszą parę i stwierdziła, że na 13 z 19 widoków ciągnie ona
   *  ten sam szkielet – przy trzech szablonach dwa miasta pokrywają się co trzeci raz. Czwarty
   *  schodzi z oczekiwanych 6,3 na 4,75 widoku, a to był ostatni krok pod próg 33 %. */
  bazowe: readonly string[];
  woda?: readonly string[];
}

/** Gniazda dostępne w każdym szablonie:
 *    {city}        nazwa miejscowości w MIANOWNIKU, już poprawiona przez fiszkę
 *    {wLoc}        „w Radomiu”, „we Wrocławiu”, „na Mokotowie” – CAŁA grupa przyimkowa
 *    {gen}         „Radomia”, „Wrocławia”, „Woli” – dopełniacz bez przyimka
 *    {wojW}        „, w województwie mazowieckim” – Z przecinkiem i przyimkiem; tylko w
 *                  prozie, nigdy w tytule (patrz pl-city-facts dla pomiaru, który o tym
 *                  decyduje)
 *    {dzielnicaOf} „, dzielnica Warszawy,” – Z przecinkami, albo PUSTE dla miejscowości
 *                  samodzielnej. To gniazdo jest odpowiedzią na pułapkę „The city lies…”:
 *                  szablon nie wie, czy pisze o Rudzie Śląskiej, czy o Mokotowie, a fiszka wie
 *    {strefa}      „pasa nizin i kotlin wewnętrznych” – w dopełniaczu, do zwrotu „należy do”
 *    {mechanika}   PEŁNE zdanie główne; stoi zawsze jako zdanie samodzielne, nigdy po spójniku
 *    {polozenie}   grupa przyimkowa, która lokuje miejsce – OBOWIĄZKOWA w każdym szablonie
 *    {woda}        „Wisła”, „Odra”, „Brda” – tylko w szablonach wodnych
 *    {wodaGen}     „Wisły”, „Odry”, „Brdy” – tamże
 *
 * CZEGO W TEJ LIŚCIE NIE MA: słowa „miasto”. I to nie jest reguła stylu, lecz zmierzony błąd.
 * Dwadzieścia pięć szablonów mogłoby powiedzieć „Miasto leży {polozenie}”, a szablon
 * obowiązuje WSZYSTKIE fiszki – w tym piętnaście dzielnic (Mokotów, Wrzeszcz, Fordon, Psie
 * Pole, Prawobrzeże) i gminy wiejskie z drugiej partii. Odwrotnie, „dzielnica” dla Wrocławia
 * byłoby równie nieprawdziwe. Szablon nie może więc rodzaju ZNAĆ; fiszka go zna, a
 * pl-city-copy.test.ts trzyma to słowo poza szablonami.
 */
/** Wody STOJĄCE z całej tabeli: morze, zalewy, jeziora i zbiorniki zaporowe.
 *
 *  Lista jest JAWNA i nie wyprowadzona z nazwy, tak samo jak WODY_Z_TEMPERATURA i z tego
 *  samego powodu: regex na „jezioro ” złapie każde jezioro, ale nie złapie Bałtyku ani
 *  Zbiornika Rybnickiego, a regex na „Zalew” nie odróżni zalewu od rzeki o nazwie, która
 *  tak się zaczyna. Strażnik sprawdza, że KAŻDA woda z fiszek jest tu albo świadomie
 *  pominięta jako płynąca – pominięcie przez nieuwagę jest wtedy widoczne. */
/** Wody, nad którymi zdanie o FALI i o temperaturze MORZA jest prawdziwe: otwarty Bałtyk,
 *  zatoka i zalew. Jezioro tu nie wchodzi – fala na jeziorze rynnowym to inne zjawisko i ma
 *  własne zdania w fiszkach tych miejscowości. */
export const WODY_MORSKIE: ReadonlySet<string> = new Set([
  "Bałtyk",
  "Zatoka Gdańska",
  "Zalew Szczeciński",
]);

export const WODY_STOJACE: ReadonlySet<string> = new Set([
  "Bałtyk",
  "Zatoka Gdańska",
  "Zalew Szczeciński",
  "jezioro Dąbie",
  "Zbiornik Rybnicki",
  "jezioro Niegocin",
  "jezioro Czos",
  "jezioro Domowe",
  "jezioro Drwęckie",
  "jezioro Jeziorak",
  "jezioro Charzykowskie",
  "jezioro Trzesiecko",
  "jezioro Raduń",
  "jezioro Nowogardzkie",
  "jezioro Necko",
  "jezioro Ełckie",
]);

const SZABLONY: Record<PlCityView, Szablony> = {
  // ── STRONA GŁÓWNA ────────────────────────────────────────────────────────────────────────
  // Pojawia się TYLKO tam, gdzie miejscowość nie ma portretu pisanego ręcznie
  // (city-desc-overrides): wywołujący próbuje najpierw portretu i dopiero potem schodzi tutaj,
  // więc te dwa teksty nie mogą stać jeden pod drugim i mówić tego samego. Piętnaście polskich
  // miast ma taki portret (Warszawa, Kraków, Wrocław, Łódź, Poznań, Gdańsk, Szczecin, Lublin,
  // Bydgoszcz, Białystok, Katowice, Gdynia, Częstochowa, Sopot, Zakopane); reszta tej tabeli
  // miała po polsku tylko wygenerowany akapit klimatyczny.
  weather: {
    bazowe: [
      "{city}{dzielnicaOf} leży {polozenie}{wojW}. {mechanika}. Ta rama rozstrzyga, w którą stronę przechyla się prognoza na jutro i na następne 16 dni – liczby z tej jednej godziny mówią o tym niewiele.",
      "Pogoda {wLoc} należy do {strefa}: miejscowość leży {polozenie}. {mechanika}. Kto czyta prognozę godzinową albo długoterminową, czyta w istocie ten właśnie układ.",
      "Tym, co rządzi pogodą {gen}, jest samo położenie – {polozenie}{wojW}. {mechanika}. Dzisiaj i jutro się zmieniają, to nie.",
      "Dobra prognoza {wLoc} zaczyna się nie od liczby, lecz od miejsca: {polozenie}. {mechanika}. To jest rama, w której stoi i prognoza godzinowa, i te 16 dni po niej.",
      "Prognoza {wLoc} zaczyna się od faktu, który się nie zmienia: miejscowość leży {polozenie}. {mechanika}. Wokół tego krążą liczby na dziś, na jutro i na kolejne dwa tygodnie.",
      "Czy {wLoc} wypadnie lepiej, czy gorzej, zależy głównie od tego, skąd nadchodzi powietrze. Miejscowość leży {polozenie}. {mechanika}. To właśnie stoi za prognozą na jutro i za tą długoterminową.",
    ],
    woda: [
      "{city} leży {polozenie}, a {woda} robi dla pogody więcej, niż pokazuje mapa: woda nagrzewa się wolniej od lądu i wolniej oddaje ciepło, co spłaszcza skrajności po obu stronach roku. {mechanika}.",
      "Pogodę {gen} czyta się z dwóch rzeczy: z położenia – {polozenie} – i z {wodaGen}, bo duża woda opóźnia tu każdą zmianę o pół kroku. {mechanika}.",
    ],
  },

  // ── RADAR OPADÓW ─────────────────────────────────────────────────────────────────────────
  // Największy popyt po stronie widoków i jednocześnie ten, który dotąd nosił akapit o
  // geometrii słońca. Słownictwo jest zmierzone: `radar` w 110 z 249 list, a w Trendach
  // `radar burz` 12,2 i `radar opadów` 10,2 wobec `mapa opadów` 0,9.
  nowcast: {
    bazowe: [
      "Czy {wLoc} spadnie deszcz w najbliższych godzinach, zależy nie tylko od frontu, ale i od tego, gdzie miejscowość leży: {polozenie}. {mechanika}. Dlatego komórka widoczna na radarze kilkanaście kilometrów dalej nie musi tu dotrzeć.",
      "{city}{dzielnicaOf} leży {polozenie}, a radar pokazuje tylko, gdzie opad JEST – nie gdzie będzie za godzinę. {mechanika}. O tym drugim rozstrzyga układ terenu, nie sam obraz z radaru.",
      "Burze {wLoc} rzadko przychodzą gotowe z daleka; częściej rozwijają się nad samym miejscem. Miejscowość leży {polozenie}. {mechanika}. Stąd skok od pogody suchej do ulewy bywa tu kwestią kwadransa.",
      // „nad” RZĄDZI NARZĘDNIKIEM, a {gen} jest dopełniaczem — stało tu „przechodzi nad {gen}”
      // i dawało „przechodzi nad Radomia”, „nad Kuźnicy”, „nad gminy Bogatynia”. Ten błąd
      // wyszedł z PRZECZYTANIA akapitu, nie z testu, i stał na produkcji od v1.40.65, czyli
      // dotyczył także pierwszej partii. Fiszka narzędnika nie nosi (nie potrzebuje go nigdzie
      // indziej), więc poprawka wyjmuje przyimek, zamiast dopisywać ósmą formę do tabeli.
      "To, jak szybko komórka burzowa przechodzi {wLoc}, wynika z położenia: {polozenie}. {mechanika}. Radar mówi więc o kierunku i tempie, a nie tylko o tym, że coś nadchodzi.",
      "{city} leży {polozenie}{wojW}, i to przesądza, którą stroną wchodzi tu opad. {mechanika}. Dwie dzielnice mogą przy jednej burzy dostać zupełnie różne sumy deszczu.",
    ],
  },

  // ── PYLENIE ──────────────────────────────────────────────────────────────────────────────
  // Słowo wiodące to CZASOWNIK, i jest to pomiar: „pyłki <miasto>” ma 63 z 85 list pustych,
  // „alergia pyłkowa <miasto>” wszystkie 85, a „pylenie <miasto>” ZERO pustych, z `dzisiaj` na
  // medianie pozycji 1. Oliwka z dotychczasowego opisu wypada: w Polsce nie rośnie.
  pollen: {
    bazowe: [
      "Sezon pylenia {wLoc} zaczyna się od leszczyny i olszy, w kwietniu bierze go brzoza, a od maja do końca czerwca trzymają go trawy. {city} leży {polozenie}. {mechanika}. A to przesądza, jak długo pyłek wisi w powietrzu, zamiast zostać wypłukanym.",
      "Dla alergików {wLoc} liczy się nie tylko to, co kwitnie, ale i to, czy powietrze stoi. Miejscowość leży {polozenie}. {mechanika}. Dzień bezwietrzny po suchym tygodniu jest tu zawsze gorszy od wietrznego.",
      "Pylenie {wLoc} idzie w tej samej kolejności co w całym kraju – brzoza, trawy, bylica – ale jego stężenie zależy od miejsca: {polozenie}. {mechanika}. Deszcz zbija pyłek w ciągu godziny, susza podnosi go przez tydzień.",
      "Brzoza bierze {wLoc} całą okolicę w ciągu dwóch tygodni kwietnia, a trawy ciągną do końca czerwca. {city}{dzielnicaOf} leży {polozenie}. {mechanika}. To dlatego ten sam dzień bywa tu łagodniejszy niż kilkanaście kilometrów dalej.",
      "Ile pyłku jest {wLoc} w powietrzu, rozstrzyga pogoda ostatnich dni, a nie kalendarz. Miejscowość leży {polozenie}. {mechanika}. Napływ z południa i wschodu dokłada przy tym pyłek przyniesiony z daleka do tego, co uwalniają drzewa na miejscu.",
    ],
  },

  // ── JAKOŚĆ POWIETRZA ─────────────────────────────────────────────────────────────────────
  // „AQI” nie pojawia się w ŻADNEJ polskiej liście autouzupełniania. Pojawia się `smog`
  // (Trendy 12,5 przy `jakość powietrza` 13,5 – w jednej serii), `dzisiaj` (36 z 85, mediana
  // pozycji 2), `mapa` (13) i `airly` (7). Polskie słowo na przyczynę to `niska emisja`.
  air: {
    bazowe: [
      "Jakość powietrza {wLoc} jest w równej mierze kwestią przewietrzania co emisji. Miejscowość leży {polozenie}. {mechanika}. Te same piece przy wietrze dają stężenia, których przy inwersji nie da się porównać.",
      "Smog {wLoc} pojawia się wtedy, gdy powietrze przestaje się ruszać – a o tym decyduje układ terenu, nie kalendarz. {city} leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, i to położenie rozstrzyga, jak szybko schodzi tu zimowe stężenie pyłu. {mechanika}. Dlatego dwa miasta z tą samą emisją mają różne powietrze.",
      "Zimą o jakości powietrza {wLoc} decyduje niska emisja z ogrzewania, a o tym, czy ona zostaje, decyduje układ terenu: {polozenie}. {mechanika}. Latem to już nie pył, lecz ozon jest tu wskaźnikiem, który rośnie w słońcu.",
      "Powietrze {wLoc} czyta się z dwóch liczb – PM2.5 i PM10 – ale wyjaśnia się je jedną rzeczą: {polozenie}. {mechanika}. Pierwsza wietrzna noc po mrozie zmienia tu sytuację szybciej niż jakikolwiek przepis.",
    ],
  },

  // ── INDEKS UV ────────────────────────────────────────────────────────────────────────────
  uv: {
    bazowe: [
      "Indeks UV {wLoc} wynika z kąta padania słońca, a ten zależy od szerokości geograficznej i pory roku – nie od temperatury. {city} leży {polozenie}. {mechanika}. Zachmurzenie przepuszcza przy tym więcej promieniowania, niż większość ludzi zakłada.",
      "Indeks UV {wLoc} osiąga maksimum około południa słonecznego i spada szybciej, niż rośnie. Miejscowość leży {polozenie}. {mechanika}. Chłodny dzień z wysokim UV jest tu zwyczajny, nie wyjątkowy.",
      "Najwyższe wartości UV wypadają {wLoc} w maju i czerwcu, zanim przyjdzie najcieplejsza część lata. {city}{dzielnicaOf} leży {polozenie}. {mechanika}. To rozejście między odczuciem ciepła i promieniowaniem jest tu główną pułapką.",
      "O promieniowaniu {wLoc} rozstrzyga geometria, a nie pogoda z wczoraj: {polozenie}. {mechanika}. Woda, piasek i świeży śnieg odbijają je dodatkowo, więc nad nimi dawka jest wyższa niż na trawie.",
    ],
  },

  // ── POGODA MIESIĄC PO MIESIĄCU ───────────────────────────────────────────────────────────
  // NIE „klimat”. „Klimat <miasto>” to po polsku KLIMATYZACJA – zmierzone dla 22 miast:
  // klimatyzacja, serwis, auto, firma, sklep, restauracja. W Trendach `klimat` 2,8 przy
  // `temperatura` 41,2 w jednej serii. Szablony mówią więc „miesiąc po miesiącu” i „średnia”.
  climate: {
    bazowe: [
      "Średnie miesięczne {wLoc} mówią więcej o tym, czego się spodziewać, niż jakakolwiek pojedyncza prognoza. {city} leży {polozenie}. {mechanika}. To właśnie widać w przebiegu roku.",
      "Rok {wLoc} ma kształt, który nie bierze się z przypadku: miejscowość leży {polozenie}. {mechanika}. Dlatego najcieplejszy i najwilgotniejszy miesiąc wypadają tu tam, gdzie wypadają.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, a średnie miesiąc po miesiącu są zapisem tego położenia. {mechanika}. Pojedynczy rok potrafi od nich odstawać, dekada już nie.",
      "Przebieg roku {wLoc} czyta się z dwóch rzeczy: ze średniej temperatury każdego miesiąca i z sumy opadów. Miejscowość leży {polozenie}. {mechanika}.",
    ],
    woda: [
      "Na przebieg roku {wLoc} wpływa {woda}: duża woda opóźnia zarówno ocieplenie wiosną, jak i wychłodzenie w jesieni. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── HISTORIA POGODY ──────────────────────────────────────────────────────────────────────
  history: {
    bazowe: [
      "Ostatnie dwanaście miesięcy {wLoc} ma sens dopiero w zestawieniu ze średnią: dopiero wtedy widać, co było odstępstwem. {city} leży {polozenie}. {mechanika}.",
      "To, jak wyglądał rok {wLoc}, zależało od tego samego, co zawsze – od położenia: {polozenie}. {mechanika}. Dlatego ten sam miesiąc wypadł tu inaczej niż po drugiej stronie kraju.",
      "{city}{dzielnicaOf} leży {polozenie}, i zapis minionego roku jest zapisem tej właśnie ramy. {mechanika}. Miesiąc cieplejszy od średniej mówi coś dopiero wtedy, gdy wiadomo, jaka ta średnia jest.",
      "Pogoda {gen} w ciągu minionego roku odbiegała od normy tam, gdzie zwykle odbiega. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── PROGNOZA DŁUGOTERMINOWA ──────────────────────────────────────────────────────────────
  // Tu wraca słowo, które nie zmieściło się w tytule głównym: `długoterminowa` jest drugim
  // największym słowem tego rynku (166 z 249 list, mediana pozycji 2; Trendy 54,6).
  longrange: {
    bazowe: [
      "Prognoza długoterminowa {wLoc} nie jest przedłużeniem prognozy na jutro, lecz czymś innym w istocie: pokazuje tendencję, nie dzień. {city} leży {polozenie}. {mechanika}. To jest ta część, która się nie zmienia.",
      "Po około tygodniu prognoza {gen} przestaje mówić o konkretnej dobie i zaczyna mówić o kierunku. Miejscowość leży {polozenie}. {mechanika}. To położenie określa, w którą stronę ta tendencja się przechyla.",
      "Czego można oczekiwać {wLoc} w dłuższym terminie, wynika z ramy, a nie z pojedynczego przebiegu modelu: {polozenie}. {mechanika}. Dlatego warto czytać kierunek, a nie liczbę z czternastego dnia.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}. {mechanika}. Im dalej w prognozę, tym mniej liczy się bieżący układ, a tym więcej właśnie to.",
    ],
  },

  // ── NAJLEPSZY CZAS NA WYJAZD ─────────────────────────────────────────────────────────────
  besttime: {
    bazowe: [
      // Trzeci raz ten sam rząd przypadka i trzeci raz znalazło go czytanie: „jechać {wLoc}”
      // dawało „jechać w Ostrowi Mazowieckiej” i „jechać na Osiedlu Powstańców Śląskich”.
      "Kiedy najlepiej jechać do {gen}, zależy od tego, co ma się udać – a nie od jednego najlepszego miesiąca. {city} leży {polozenie}. {mechanika}. To przesądza, który miesiąc daje tu najwięcej pogodnych dni.",
      "{city}{dzielnicaOf} leży {polozenie}, więc sezon układa się tu inaczej niż po drugiej stronie kraju. {mechanika}. Miesiąc po miesiącu widać, gdzie ciepło spotyka się z suchą pogodą.",
      "Najwygodniejsza pora {wLoc} wypada tam, gdzie kończy się chłód, a nie zaczęły jeszcze opady. Miejscowość leży {polozenie}. {mechanika}.",
      // „przyjechać” RZĄDZI „do + dopełniacz”, nie miejscownikiem: stało tu „przyjechać
      // {wLoc}” i dawało „przyjechać w Kuźnicy”, „przyjechać w gminie Police”. Drugi raz ta
      // sama klasa błędu i drugi raz znalazło go czytanie — czasownik ruchu nie bierze tej
      // formy, którą fiszka trzyma dla miejsca spoczynku.
      "O tym, kiedy warto przyjechać do {gen}, decyduje układ, nie kalendarz: {polozenie}. {mechanika}. Dwa tygodnie różnicy w terminie bywają tu ważniejsze niż wybór między dwoma miesiącami.",
    ],
  },

  // ── TEMPERATURA ODCZUWALNA ───────────────────────────────────────────────────────────────
  // „Stres cieplny” to tłumaczenie, nie polskie hasło. Zmierzone: „temperatura odczuwalna
  // <miasto>” ma 1 z 22 list pustych, z `dzisiaj` na medianie 2 i `jutro` na 4. Zarazem
  // „upał <miasto>” uzupełnia się na `upadłość` i `urząd pracy` – więc to słowo może stać w
  // treści, ale nie jako hasło wiodące.
  heat: {
    bazowe: [
      "Temperatura odczuwalna {wLoc} rozchodzi się z pomiarem wtedy, gdy dochodzi wilgotność albo wiatr – a o jednym i drugim decyduje miejsce. {city} leży {polozenie}. {mechanika}.",
      "Upał {wLoc} jest cięższy nie wtedy, gdy termometr pokazuje najwięcej, lecz gdy noc nie daje odpocząć. Miejscowość leży {polozenie}. {mechanika}. Dlatego liczy się nie maksimum, a minimum.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, i to przesądza, jak szybko schodzi tu ciepło po zachodzie słońca. {mechanika}. Dwa stopnie w minimum nocnym robią dla organizmu więcej niż dwa w maksimum.",
      "Co odczuwa się {wLoc} przy tej samej temperaturze, zależy od położenia: {polozenie}. {mechanika}. Mróz z wiatrem i mróz bez wiatru to po polsku dwa różne dni o tej samej liczbie.",
    ],
  },

  // ── RYZYKO POŻARU ────────────────────────────────────────────────────────────────────────
  // Tytuł tej strony zostaje NIETKNIĘTY, i jest to ustalenie, nie przeoczenie: „zagrożenie
  // pożarowe <miasto>” uzupełnia się w 11 z 22 list na „zagrożenie POWODZIOWE” (mediana
  // pozycji 1), a resztę zajmuje `pożar dzisiaj` – czyli wiadomości o pożarze, który już się
  // zdarzył. Polski popyt pod tą frazą nie dotyczy prognozy, więc tytuł obiecujący prognozę
  // nic nie zyska. Akapit zostaje, bo czytelnikowi strony się przydaje.
  fire: {
    bazowe: [
      "Ryzyko pożaru lasu {wLoc} nie bierze się z jednego gorącego dnia, lecz z kilku tygodni bez opadu. {city} leży {polozenie}. {mechanika}. Dopiero na to nakłada się wiatr, który decyduje o tempie.",
      "O tym, jak szybko wysycha ściółka {wLoc}, rozstrzyga podłoże i osłona: {polozenie}. {mechanika}. Piaski oddają wodę w kilka dni, glina trzyma ją tygodniami.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}. {mechanika}. Dlatego ten sam tydzień bez deszczu znaczy tu coś innego niż kilkadziesiąt kilometrów dalej.",
      "Suche powietrze, wiatr i kilka tygodni bez opadu składają się {wLoc} na ryzyko, którego sama temperatura nie pokazuje. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── POGODA NA WYSOKOŚCI ──────────────────────────────────────────────────────────────────
  mountain: {
    bazowe: [
      "Poziom zera {wLoc} mówi więcej niż temperatura przy gruncie: pokazuje, na jakiej wysokości opad przechodzi w śnieg. {city} leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}, a różnica wysokości zmienia tu pogodę szybciej niż odległość. {mechanika}. Kilkaset metrów w górę to inna temperatura i inna postać opadu.",
      "O tym, czy śnieg {wLoc} się utrzyma, decyduje nie jedna noc, lecz wysokość i ekspozycja zbocza: {polozenie}. {mechanika}.",
      "Powietrze {wLoc} wychładza się z wysokością, ale nie równomiernie – przy inwersji bywa odwrotnie. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── PRODUKCJA Z PANELI ───────────────────────────────────────────────────────────────────
  // Tytuł tej strony także zostaje nietknięty: „fotowoltaika <miasto>” to po polsku HANDEL
  // (dofinansowanie, sklep, praca, firmy, hurtownia, cena, opinie), a dla strony pogodowej nie
  // znalazłem zmierzonego hasła, które by nosiło. Zmieniać tytuł na podstawie przypuszczenia
  // byłoby tym samym błędem, co zostawić go bez pomiaru.
  solar: {
    bazowe: [
      "Ile dadzą panele {wLoc}, zależy w ciągu roku od długości dnia, a w ciągu dnia od zachmurzenia. {city} leży {polozenie}. {mechanika}. To przesądza, ile godzin ze słońcem przypada tu na miesiąc.",
      "{city}{dzielnicaOf} leży {polozenie}, więc produkcja rozkłada się w roku inaczej niż na południu kraju. {mechanika}. Chłodny i słoneczny dzień daje więcej niż upalny z zamgleniem.",
      "Uzysk {wLoc} ogranicza nie temperatura, lecz chmura – i o jej częstości decyduje położenie: {polozenie}. {mechanika}.",
      "Instalacja {wLoc} pracuje przy dniu, który między pełnią lata a pełnią zimy skraca się o połowę. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── WIATR ────────────────────────────────────────────────────────────────────────────────
  wind: {
    bazowe: [
      "Ile wieje {wLoc}, zależy przede wszystkim od tego, co stoi między miejscowością a kierunkiem napływu. {city} leży {polozenie}. {mechanika}.",
      "Porywy {wLoc} bywają o połowę silniejsze od średniej prędkości, a decyduje o tym rzeźba terenu: {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, i to przesądza, który kierunek wiatru jest tu najczęstszy. {mechanika}.",
      "Wiatr {wLoc} czyta się razem z osłoną: miejscowość leży {polozenie}. {mechanika}. Ten sam układ ciśnienia daje nad otwartym polem i w dolinie dwie różne prędkości.",
    ],
  },

  // ── TEMPERATURA GLEBY ────────────────────────────────────────────────────────────────────
  // Hasło wiodące jest zmierzone i trafione: „temperatura gleby <miasto>” ma tylko 5 z 22 list
  // pustych, z `prognoza` na medianie pozycji 3, i pojawiają się przy nim nazwy województw.
  farming: {
    bazowe: [
      "Temperatura gleby {wLoc} idzie za powietrzem z opóźnieniem i to ona, nie termometr, decyduje o terminie siewu. {city} leży {polozenie}. {mechanika}.",
      "Dla pola {wLoc} liczą się trzy rzeczy: temperatura gleby, jej wilgotność i ryzyko przymrozku. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, a podłoże przesądza, jak długo gleba trzyma wodę po deszczu. {mechanika}. Przymrozek przy gruncie wypada tu wcześniej, niż pokazuje pomiar na dwóch metrach.",
      "Okres wegetacyjny {wLoc} zaczyna się wtedy, gdy gleba przekroczy swój próg, a nie wtedy, gdy ociepli się powietrze: {polozenie}. {mechanika}.",
    ],
  },

  // ── TERMIKA ──────────────────────────────────────────────────────────────────────────────
  soaring: {
    bazowe: [
      "Termika {wLoc} jest napędzana słońcem, ale jej wysokość wyznacza podłoże i wilgotność powietrza. {city} leży {polozenie}. {mechanika}.",
      "Kominy {wLoc} ruszają później nad łąką niż nad piaskiem i kończą się wcześniej nad wodą. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}, i to rozstrzyga, jak wysoko sięga tu warstwa konwekcyjna. {mechanika}.",
      "O dobrym dniu {wLoc} decyduje nie sama temperatura, lecz różnica między gruntem i powietrzem nad nim: {polozenie}. {mechanika}.",
    ],
  },

  // ── WIARYGODNOŚĆ PROGNOZY ────────────────────────────────────────────────────────────────
  confidence: {
    bazowe: [
      "Prognoza {wLoc} nie jest jednym przebiegiem, lecz rozrzutem wielu – i tam, gdzie rozrzut jest wąski, można jej ufać. {city} leży {polozenie}. {mechanika}.",
      "Rozrzut zespołu modeli rośnie {wLoc} szybciej przy jednym typie pogody niż przy innym, a decyduje o tym położenie: {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}. {mechanika}. Dlatego ta sama liczba dni prognozy znaczy tu inną pewność niż nad morzem.",
      "Pewność prognozy {gen} spada z każdą dobą, ale nie w tym samym tempie w każdej porze roku. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── STAN WODY ────────────────────────────────────────────────────────────────────────────
  // Dwa zmierzone hasła, oba w tytule: `stan wody` (Trendy 26,3 przy `zagrożenie powodziowe`
  // 0,2) prowadzi, a `zagrożenie powodziowe` jest w autouzupełnianiu z nazwą miejscowości
  // odpowiedzią na medianie pozycji 1 w 11 z 22 list. W treści pojawia się też `susza`
  // (Trendy 31,0) – to ta sama liczba czytana z drugiej strony.
  flood: {
    bazowe: [
      "Stan wody {wLoc} jest powolną odpowiedzią na szybkie pytanie: opad z dzisiaj widać na wodowskazie dopiero po godzinach albo dniach. {city} leży {polozenie}. {mechanika}.",
      "Zagrożenie powodziowe {wLoc} zależy nie od tego, ile spadło tutaj, lecz ile spadło w górze zlewni. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, a to przesądza, jak szybko reaguje tu poziom wody. {mechanika}. Susza czyta się z tego samego wodowskazu, tylko z drugiej strony.",
      "O wezbraniu {wLoc} decyduje kolejność, a nie suma: dwa dopływy, które przyjdą razem, robią więcej niż te same dwa jeden po drugim. Miejscowość leży {polozenie}. {mechanika}.",
    ],
    woda: [
      "{woda} reaguje {wLoc} na opad z opóźnieniem, które zależy od długości i spadku zlewni powyżej. Miejscowość leży {polozenie}. {mechanika}. Dlatego stan wody {wodaGen} potrafi rosnąć przy bezchmurnym niebie nad samą miejscowością.",
      "Stan wody {wodaGen} {wLoc} mówi o tym, co padało w zlewni, a nie o tym, co pada za oknem. {city} leży {polozenie}. {mechanika}.",
    ],
  },

  // ── POGODA NA AKTYWNOŚĆ ──────────────────────────────────────────────────────────────────
  outdoor: {
    bazowe: [
      "Czy {wLoc} jest pogoda na wyjście, rozstrzyga nie temperatura, lecz zestaw: wiatr, opad i to, jak szybko się zmieniają. {city} leży {polozenie}. {mechanika}.",
      "Plan na dzień {wLoc} najlepiej czytać z prognozy godzinowej, bo okno dobrej pogody bywa tu krótsze niż doba. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}, więc to samo popołudnie wypada tu inaczej niż w sąsiedztwie. {mechanika}.",
      "O komforcie {wLoc} decyduje głównie wiatr: {polozenie}. {mechanika}. Dlatego ta sama liczba na termometrze bywa tu dniem na rower albo dniem w domu.",
    ],
  },

  // ── MORZE ────────────────────────────────────────────────────────────────────────────────
  // Renderuje się TYLKO w strefie nadmorskiej – patrz plSzablon. Zdanie o falach pod
  // miejscowością na Wyżynie Łódzkiej byłoby bzdurą, a szablon tej różnicy nie widzi.
  surf: {
    bazowe: [
      "Fala {wLoc} jest wytworem wiatru z ostatnich godzin, a nie odległego sztormu: Bałtyk jest za mały, żeby nieść martwą falę przez dni. {city} leży {polozenie}. {mechanika}.",
      "O warunkach {wLoc} decyduje kierunek wiatru względem brzegu, bo on rozstrzyga, czy fala się rozwija, czy jest zbijana. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}, i to przesądza, przy którym kierunku napływu jest tu zacisznie. {mechanika}.",
      "Temperatura morza {wLoc} idzie za powietrzem z opóźnieniem miesiąca do dwóch, więc wrzesień bywa tu przyjemniejszy od czerwca. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },

  // ── CZTERY PODSTRONY KLIMATYCZNE I RYZYKO ────────────────────────────────────────────────
  // Każda dostaje WŁASNY klucz, bo stoją jedno kliknięcie od siebie: wspólny akapit
  // oznaczałby cztery razy ten sam tekst o tym samym mieście. Wszystkie cztery są na noindex
  // (patrz klimat-podstrony), więc tytułów się tu nie rusza – akapit pisze się dla czytelnika,
  // który już jest na stronie.
  climatefuture: {
    bazowe: [
      "Projekcja dla {gen} nie jest prognozą na konkretny rok, lecz zakresem, w którym mieszczą się scenariusze emisji. {city} leży {polozenie}. {mechanika}. A samo położenie nie zmieni się w żadnym z nich.",
      "To, jak przesunie się rok {wLoc}, czyta się z różnicy między okresami odniesienia, a nie z pojedynczego lata. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}. {mechanika}. Przesunięcie dotknie tu najpierw tego, co już dziś jest na granicy.",
      "Zmiana {wLoc} rozkłada się w roku nierówno: zimy ocieplają się szybciej od lat. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },
  climatetemp: {
    bazowe: [
      "Średnia temperatura {wLoc} przesuwa się szybciej w miesiącach zimowych niż w letnich, i to jest tutaj główny kształt zmiany. {city} leży {polozenie}. {mechanika}.",
      "Rozkład temperatury {wLoc} czyta się po miesiącach, nie po roku: {polozenie}. {mechanika}. Rok średni może ukryć zimę, która wypadła o kilka stopni za ciepło.",
      "{city}{dzielnicaOf} leży {polozenie}, i to przesądza, jak szeroka jest tu roczna amplituda. {mechanika}.",
      "Temperaturę {wLoc} warto czytać razem z minimum nocnym, bo ono rośnie szybciej niż maksimum. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },
  climateheat: {
    bazowe: [
      "Dni upalnych {wLoc} przybywa szybciej niż rośnie średnia, bo przesuwa się cały rozkład, a liczy się jego ogon. {city} leży {polozenie}. {mechanika}.",
      "O tym, jak ciężki jest upał {wLoc}, decyduje noc, a nie południe: {polozenie}. {mechanika}. Nocy tropikalnych przybywa przy zwartej zabudowie prędzej niż na otwartym terenie.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}. {mechanika}. Dlatego ta sama fala ciepła znaczy tu coś innego niż nad morzem.",
      "Upał {wLoc} czyta się z dwóch rzeczy: z liczby dni powyżej progu i z tego, czy przychodzą pojedynczo, czy seriami. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },
  climaterain: {
    bazowe: [
      "Suma opadów {wLoc} zmienia się mniej niż ich ROZKŁAD: ta sama woda spada w mniejszej liczbie cięższych dni. {city} leży {polozenie}. {mechanika}.",
      "Opad {wLoc} czyta się po miesiącach, bo rok potrafi wyjść przeciętnie, mając suchą wiosnę i mokry lipiec. Miejscowość leży {polozenie}. {mechanika}.",
      "{city}{dzielnicaOf} leży {polozenie}, i to przesądza, ile z opadu zostaje w glebie, a ile spływa. {mechanika}.",
      "Susza i ulewa {wLoc} są dwiema stronami jednej liczby: {polozenie}. {mechanika}. Dłuższe przerwy między opadami znaczą cięższy opad, kiedy w końcu przyjdzie.",
    ],
  },
  climaterisk: {
    bazowe: [
      "Co przesunięcie klimatu zrobi {wLoc}, zależy od tego, gdzie miejscowość leży – a leży {polozenie}. {mechanika}. Ryzyko nie jest tu abstrakcją, lecz tą samą rzeźbą terenu w innej skali.",
      "{city}{dzielnicaOf} leży {polozenie}{wojW}, i każde ryzyko trzeba czytać przez to położenie. {mechanika}. To, co dziś jest zdarzeniem rzadkim, zmienia tu najpierw częstość, a nie siłę.",
      "Ryzyko {wLoc} nie rozkłada się równo między upałem, suszą i wodą: {polozenie}. {mechanika}. Jedno z tych trzech jest tu zawsze bliżej progu niż pozostałe.",
      "Dla {gen} liczy się nie średnia, lecz zdarzenie skrajne – i to ono zmienia się najszybciej. Miejscowość leży {polozenie}. {mechanika}.",
    ],
    woda: [
      "{woda} jest {wLoc} najbardziej widocznym kanałem ryzyka: ta sama woda w mniejszej liczbie cięższych dni oznacza wyższe szczyty na wodowskazie. Miejscowość leży {polozenie}. {mechanika}.",
    ],
  },
};

/**
 * stableHash, ZMIESZANY – i powód, dla którego nie używa się go nago z małym modułem.
 *
 * `stableHash` sumuje kody znaków z przesunięciem i przy małym module to, co zostaje, jest
 * praktycznie SUMĄ znaków, a nie haszem: `% 3` daje w efekcie sumę cyfrową. Zmierzone w
 * kampanii włoskiej, gdzie dwa sąsiednie miasta ciągnęły w ten sposób ten sam wariant na
 * wszystkich widokach. Dwa mnożenia i trzy przesunięcia (wariant lowbias32) rozsypują bity na
 * tyle, że reszta z dzielenia przez cztery albo sześć jest już losowaniem.
 *
 * `>>> 0` PO ostatnim XOR, nie przed: XOR daje w JavaScripcie liczbę ZE znakiem, a ujemne
 * modulo zamienia „wybierz wariant” w indeks poza tablicą. Pierwsza wersja odpowiednika w
 * warstwie holenderskiej pominęła ten wiersz i wywaliła się od razu.
 *
 * Napisane tutaj, a nie zaimportowane z nl-city-copy: tamten moduł ciągnie za sobą całą
 * holenderską tabelę szablonów, a warstwa polska nie ma powodu jej wczytywać. To osiem
 * wierszy; każda warstwa językowa w tym katalogu ma własne.
 */
export function wybor(ziarno: string, n: number): number {
  let h = stableHash(ziarno);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % n;
}

/**
 * „, w województwie mazowieckim” – miejscownik nazwy województwa, albo nic.
 *
 * JEDNA REGUŁA, I JEST BEZPIECZNA DLA WSZYSTKICH SZESNASTU. Polskie nazwy województw są
 * przymiotnikami w rodzaju nijakim i wszystkie kończą się na „-ie”; miejscownik rodzaju
 * nijakiego kończy się na „-im”. Sprawdzone na całej liście, łącznie z nazwami złożonymi:
 *
 *     mazowieckie -> mazowieckim · śląskie -> śląskim · małopolskie -> małopolskim
 *     kujawsko-pomorskie -> kujawsko-pomorskim · warmińsko-mazurskie -> warmińsko-mazurskim
 *     zachodniopomorskie -> zachodniopomorskim · świętokrzyskie -> świętokrzyskim
 *
 * To jest cała odmiana, jakiej ta warstwa nie trzyma w fiszce – i trzyma ją regułą właśnie
 * dlatego, że reguła tu DZIAŁA, inaczej niż przy nazwach miejscowości. pl-city-copy.test.ts
 * przechodzi po wszystkich szesnastu i to sprawdza; gdyby kiedyś doszła nazwa, która nie
 * kończy się na „-ie”, funkcja zwraca pusty łańcuch, a nie formę zmyśloną.
 *
 * ZNAK PRZESTANKOWY NALEŻY DO GNIAZDA, nie do szablonu: gdyby przecinek stał w szablonie,
 * zostałby po odpadnięciu województwa, a „Radom leży na Równinie Radomskiej,.” jest gorsze od
 * powtórzenia.
 *
 * CZY POWTÓRZENIE JEST PROBLEMEM – sprawdzone. W warstwie holenderskiej cała wstawka znika
 * tam, gdzie miejscowość nazywa się jak prowincja (Utrecht, Groningen), bo „Utrecht leży …, w
 * Utrechcie” zjada własny ogon. Po polsku ten przypadek NIE ZACHODZI: żadne miasto nie nosi
 * nazwy województwa, bo województwa są przymiotnikami. Trzy pary mają wspólny rdzeń – Opole i
 * opolskie, Lublin i lubelskie, Łódź i łódzkie – ale „Opole leży nad Odrą, w województwie
 * opolskim” jest po polsku zwrotem całkowicie zwyczajnym, a nie błędem. Dlatego nie ma tu
 * żadnego wyjątku i nie udaje się, że jest.
 */
function wojW(woj: string): string {
  if (!woj.endsWith("ie")) return "";
  return `, w województwie ${woj.slice(0, -2)}im`;
}

/**
 * „, dzielnica Warszawy,” – albo nic.
 *
 * TO GNIAZDO JEST ODPOWIEDZIĄ NA ZMIERZONY BŁĄD, a nie ozdobą. Piętnaście z osiemdziesięciu
 * pięciu adresów pierwszej partii to dzielnice: trzynaście warszawskich, Wrzeszcz w Gdańsku,
 * Fordon w Bydgoszczy, Psie Pole we Wrocławiu, Prawobrzeże w Szczecinie. Czytelnik, który
 * wchodzi na stronę Mokotowa, chce wiedzieć przede wszystkim jedną rzecz – gdzie Mokotów leży
 * – a wspólny szablon mówił mu „w mieście Mokotów”, co jest nieprawdą dwa razy.
 *
 * Oba przecinki stoją w gnieździe, nie w szablonie, z tego samego powodu co przy województwie.
 */
function dzielnicaOf(f: PlMiejsceFakty): string {
  if (f.rodzaj !== "dzielnica" || !f.wMiescie) return "";
  return `, dzielnica ${f.wMiescie},`;
}

/** Wypełnia gniazda. Świadomie nie jest to ogólna maszyna szablonowa: ta warstwa zna dokładnie
 *  dziewięć gniazd, a nieznane gniazdo ma być BŁĘDEM, nie pustym miejscem – dlatego zostaje w
 *  tekście w nawiasach, gdzie strażnik je zobaczy. Literówka `{dzielnikaOf}` w jednym z
 *  szablonów została znaleziona dokładnie tak. */
function wypelnij(t: string, v: Readonly<Record<string, string | undefined>>): string {
  return t.replace(/\{(\w+)\}/g, (cale, nazwa: string) => {
    const w = v[nazwa];
    return w === undefined ? cale : w;
  });
}

/**
 * Polski akapit polskiej miejscowości dla jednego widoku, albo undefined.
 *
 * Cztery kontrole w tej kolejności – język, kraj, ukryty imiennik, fiszka – i przy braku
 * którejkolwiek wywołujący renderuje tak jak dotąd.
 */
export function plCityCopy(view: PlCityView, lang: string, place: PlMiejsceRef): string | undefined {
  if (!isPlStrona(lang, place.countryCode)) return undefined;
  const f = plMiastoFakty(place);
  if (!f) return undefined;
  const nazwa = plNazwa(localizedCity(place.name, "pl", place.countryCode), f);
  return plSzablon(view, nazwa, f, `${place.slug ?? place.name}|${view}`) ?? undefined;
}

/** Samo renderowanie, bez bramy – dla strażnika, który musi przejść całą tabelę. */
export function plSzablon(view: PlCityView, city: string, f: PlMiejsceFakty, ziarno: string): string | null {
  const pool = SZABLONY[view];
  if (!pool) return null;
  // MORZE PISZE TYLKO NAD MORZEM. Sama strona pojawia się już tylko tam, gdzie są dane
  // morskie, ale to jest pytanie o siatkę modelu, na które tutaj nie ma odpowiedzi. Zdanie o
  // fali pod miejscowością na Wyżynie Łódzkiej byłoby bzdurą, a szablon tej różnicy nie widzi
  // – fiszka widzi.
  // ── MORZE PISZE TYLKO TAM, GDZIE JEST MORZE — A STREFA TO ZA MAŁO (10.10.2026) ───────────
  //
  // Stało tu `f.strefa !== "baltyk"`, i to była brama o jedno sito za szeroka. Strefa
  // `baltyk` znaczy w tej tabeli „pas nadmorski i jego bezpośrednie zaplecze”, więc obejmuje
  // Szczecin, Stargard trzydzieści pięć kilometrów od brzegu, Elbląg, Słupsk i Koszalin, a po
  // drugiej partii także gminy nad dolną Odrą i górny taras Gdańska. Zdanie o fali i o
  // temperaturze morza jest tam nieprawdziwe. Przeczytane, nie wytestowane:
  //
  //     „Temperatura morza w gminie Gryfino idzie za powietrzem z opóźnieniem…”
  //      – gmina Gryfino leży nad Odrą, sześćdziesiąt kilometrów od otwartego morza
  //
  // Decyduje więc FISZKA, nie strefa, i decyduje tym, co w niej stoi: morze, zatoka albo
  // zalew w polu `woda`. Zostaje przy tym siedem wierszy – Gdańsk, Gdynia, Sopot, Przymorze
  // Wielkie, Kołobrzeg, Świnoujście i gmina Police – i każdy z nich leży naprawdę nad wodą,
  // na której wiatr robi falę. To ta sama reguła, co przy „dużej wodzie” i przy zlewni:
  // twierdzenie szablonu musi mieć pokrycie w fiszce.
  if (view === "surf" && !(f.woda && WODY_MORSKIE.has(f.woda))) return null;
  // ── JEZIORO NIE MA ZLEWNI POWYŻEJ, A MORZE NIE MA WODOWSKAZU (10.10.2026) ────────────────
  //
  // Pula `woda` była pisana dla RZEKI, bo pierwsza partia miała w tym polu prawie wyłącznie
  // rzeki. Druga przyniosła morze, zalew i trzynaście jezior – i trzy szablony z tej puli
  // zrobiły się wtedy nieprawdziwe. Przeczytane, nie wytestowane:
  //
  //     „Bałtyk reaguje w Kołobrzegu na opad z opóźnieniem, które zależy od długości i
  //      spadku zlewni powyżej”
  //     „Stan wody jeziora Jeziorak w Iławie mówi o tym, co padało w zlewni”
  //     „Bałtyk jest w Kołobrzegu najbardziej widocznym kanałem ryzyka: … wyższe szczyty na
  //      wodowskazie”
  //
  // I nie jest to wyłącznie sprawa drugiej partii: PIERWSZA niosła już jezioro Dąbie na
  // Prawobrzeżu i Zbiornik Rybnicki w Rybniku, czyli ten sam defekt na dwóch stronach stał na
  // produkcji od v1.40.65. Zdania o zlewni i wodowskazie pisze więc odtąd tylko woda PŁYNĄCA;
  // dla stojącej zostaje pula bazowa, która o rzece nic nie twierdzi. Pytanie o TEMPERATURĘ
  // wody pozostaje bez zmian – ono dla jeziora jest nawet trafniejsze niż dla rzeki.
  // ── A „DUŻA WODA” WYMAGA DUŻEJ WODY (10.10.2026) ─────────────────────────────────────────
  //
  // Druga połowa tego samego ustalenia, i ta dotyczy PIERWSZEJ partii mocniej niż drugiej.
  // Szablony `weather` i `climate` z puli wody mówią o bezwładności cieplnej – „duża woda
  // opóźnia zarówno ocieplenie wiosną, jak i wychłodzenie w jesieni”, „woda nagrzewa się
  // wolniej od lądu”. To jest prawda o zatoce, jeziorze i Wiśle, a nieprawda o strumieniu
  // szerokości kilku metrów. Przeczytane, nie wytestowane:
  //
  //     „Na przebieg roku we Wrześni wpływa Wrześnica: duża woda opóźnia…”
  //      – a dwa zdania dalej ta sama Wrześnica „latem niemal zanika”
  //     „Na przebieg roku w Radomiu wpływa Mleczna: duża woda…”   (pierwsza partia, v1.40.65)
  //
  // Kryterium już istnieje i nie trzeba wymyślać drugiego: WODY_Z_TEMPERATURA to dokładnie
  // lista wód o własnej bezwładności cieplnej – po to została napisana. Pula wody wchodzi
  // więc tylko tam, gdzie jej twierdzenie jest prawdziwe:
  //
  //     weather, climate        – woda musi mieć BEZWŁADNOŚĆ CIEPLNĄ (morze, zalew, jezioro,
  //                               zbiornik, wielka rzeka)
  //     flood, climaterisk      – woda musi PŁYNĄĆ (zlewnia powyżej, wodowskaz)
  //
  // Małe cieki (Mleczna, Wrześnica, Srebrna, Utrata…) zostają więc przy puli bazowej w opisie
  // roku, a swoje zdanie dostają tam, gdzie są naprawdę ważne: przy stanie wody.
  const zlewniowy = view === "flood" || view === "climaterisk";
  const bezwladnosciowy = view === "weather" || view === "climate";
  const wodaPasuje =
    !!f.woda &&
    !(zlewniowy && WODY_STOJACE.has(f.woda)) &&
    !(bezwladnosciowy && !maTemperature(f.woda));
  const wszystkie = [...pool.bazowe, ...(wodaPasuje ? (pool.woda ?? []) : [])];
  // Ten sam powód, co przy wybor(): parzystość nagiego stableHash jest parzystością sumy
  // znaków, a dwa miejsca o tej samej parzystości ciągnęłyby na KAŻDYM widoku to samo zdanie
  // strefowe. Zmieszanie zamienia to w prawdziwe losowanie.
  const pozycja = PL_CITY_VIEWS.indexOf(view) + wybor(f.polozenie, 4);
  // Haszowane na slugu I na widoku: dwa sąsiednie miasta rzadko otwierają na tym samym widoku
  // tak samo, a to samo miasto musi otwierać inaczej z widoku na widok – inaczej ten, kto
  // przeklika z radaru na pylenie, czyta drugi raz to samo zdanie.
  return wypelnij(wszystkie[wybor(ziarno, wszystkie.length)], {
    city,
    wLoc: f.wLoc,
    gen: f.gen,
    wojW: wojW(f.woj),
    dzielnicaOf: dzielnicaOf(f),
    strefa: STREFA_NAZWA[f.strefa],
    polozenie: f.polozenie,
    woda: f.woda,
    wodaGen: f.wodaGen,
    // KAŻDY widok nosi zdanie, które obowiązuje TYLKO dla tego miejsca, a naprzemienność
    // zależy od POZYCJI WIDOKU, nie od hasza. To samo miejsce pojawia się na dwudziestu
    // pięciu widokach: przy haszu Strasburg w warstwie francuskiej i tak zamykał cztery z
    // pięciu akapitów tym samym zdaniem na sto pięćdziesiąt znaków. Przy pozycji dwa
    // sąsiednie widoki leżą gwarantowanie na dwóch różnych tabelach, a miejsce decyduje już
    // tylko o tym, gdzie ciąg się zaczyna.
    //
    // ZDANIA STREFOWEGO TU NIE MA, i to jest zmierzone. Pierwsza wersja warstwy holenderskiej
    // z samymi dwiema tabelami strefowymi dała szczyt 54,8 % wspólnych ciągów
    // sześciowyrazowych; z `wlasne` na połowie widoków – 41,6 %. Zdanie strefowe jest w
    // obrębie krajobrazu jednakowe co do słowa, a przy piętnastu miastach w strefie `slask`
    // to nie jest wyjątek, lecz reguła. Z dwoma własnymi zdaniami to, co dwa miasta jeszcze
    // dzielą, jest samym szkieletem szablonu.
    //
    // Zdania strefowe zostają w użyciu tam, gdzie nie zderzają się z miastem sąsiednim: w
    // portrecie strony głównej i w odpowiedzi na pytanie o prognozę długoterminową.
    mechanika: pozycja % 2 === 0 ? f.wlasne : f.wlasne2,
  });
}

/**
 * Akapit STRONY GŁÓWNEJ jako portret, albo undefined.
 *
 * Tylko dla miejscowości BEZ portretu pisanego ręcznie: wywołujący pisze
 * `cityDescOverride(…) ?? plCityProfile(…)` i nigdy odwrotnie, dokładnie tak jak warstwa
 * niemiecka, francuska i holenderska. Piętnaście polskich miast ma już portret.
 *
 * PIERWSZA GRUPA WYRAZOWA NIESIE NAZWĘ, i to nie jest wybór stylistyczny, lecz reguła
 * snippetu. `composeMetaDesc` stawia to na początku i ucina na pierwszej granicy zdania; po
 * niemiecku w 43 z 124 snippetów nazwa miasta w ogóle się przez to nie pojawiła, bo niemiecki
 * chętnie wysuwa okolicznik na przód. „{city} leży {polozenie}” zaczyna się od nazwy i stracić
 * jej nie może.
 *
 * PO POLSKU JEST TU DRUGI POWÓD, I WAŻNIEJSZY: nazwa stoi w MIANOWNIKU. Gdyby zdanie
 * otwierało się przyimkiem („W Radomiu…”), snippet zacząłby się formą odmienioną, a mianownik
 * jest tym, co użytkownik wpisuje w wyszukiwarkę. Dlatego miejscownik, który ta warstwa trzyma
 * w fiszce, pojawia się wszędzie w zdaniach dalszych, a nigdy jako pierwsze słowo portretu.
 */
export function plCityProfile(lang: string, place: PlMiejsceRef): string | undefined {
  if (!isPlStrona(lang, place.countryCode)) return undefined;
  const f = plMiastoFakty(place);
  if (!f) return undefined;
  const nazwa = plNazwa(localizedCity(place.name, "pl", place.countryCode), f);
  // `wlasne` I zdanie strefowe, nie jedno z dwóch. Widok nosi zawsze dokładnie jedno z nich,
  // więc dzieli z tym portretem najwyżej połowę – nigdy całość. Ta sama reguła, która po
  // stronie niemieckiej wstawiła do portretu oba zdania Prägung: z jednym portret byłby
  // właściwym PODZBIOREM dokładnie tego widoku, który pociągnął to samo zdanie, i wtedy dwie
  // strony tego samego miasta stoją z jednakowym tekstem.
  return `${nazwa}${dzielnicaOf(f)} leży ${f.polozenie}${wojW(f.woj)}. ${f.wlasne}. ${STREFA_MECHANIKA[f.strefa]}.`;
}

/**
 * <title> strony pogodowej polskiej miejscowości po polsku – albo undefined.
 *
 * Pomiar, uzasadnienie i odrzucone warianty stoją w nagłówku tego pliku. W skrócie: wspólny
 * szablon dostarczał słowo „16-dniowa” do ZERA z 85 miast, bo stało ono za kapturem; tutaj
 * „jutro” stoi przed separatorem, gdzie kaptur go nie dosięga, a „16 dni” dociera do 100 %
 * nazw i „godzinowa” do 93 %.
 *
 * KAPTUR JEST TUTAJ, i to jest różnica wobec wszystkich wcześniejszych warstw. Trasa pisze
 * `plCityTitle(…) ?? ps(…)`, a tylko gałąź `ps()` przechodzi przez `maybeClampTitle` – ta
 * droga dostarczałaby tytuł do metadanych Next nieobcięty. To samo twierdzenie stało słowo w
 * słowo w warstwie niemieckiej, włoskiej i greckiej; portugalska zmierzyła to 06.10.2026 i
 * wciągnęła kaptur do środka, francuska 08.10., holenderska 09.10.
 *
 * `keep` dostaje nazwę miejscowości, żeby cięcie nigdy nie doprowadziło dwóch miejsc do tego
 * samego tytułu.
 */
export function plCityTitle(label: string, lang: string, place: PlMiejsceRef): string | undefined {
  if (!isPlStrona(lang, place.countryCode)) return undefined;
  const f = plMiastoFakty(place);
  const nazwa = plNazwa(label, f);
  return clampTitle(`Pogoda ${nazwa} jutro – 16 dni, godzinowa`, undefined, nazwa);
}

/**
 * H1 strony pogodowej polskiej miejscowości, odmieniona – albo undefined.
 *
 * ── TO JEST NAPRAWA BŁĘDU GRAMATYCZNEGO, KTÓRY STOI NA KAŻDEJ POLSKIEJ STRONIE ────────────
 *
 * Wspólny szablon to `h1: (c, co) => "Pogoda w {c}, {co}"` – nazwa wchodzi tam w MIANOWNIKU,
 * a przyimek „w” wymaga miejscownika. Sprawdzone na żywo na produkcji 09.10.2026:
 *
 *     <h1>Pogoda w Zakopane, Polska</h1>      powinno być: w Zakopanem
 *     <h1>Pogoda w Kluczbork, Polska</h1>     powinno być: w Kluczborku
 *     <h1>Pogoda w Koło, Polska</h1>          powinno być: w Kole
 *     <h1>Pogoda w Kościan, Polska</h1>       powinno być: w Kościanie
 *     <h1>Pogoda w Kościerzyna, Polska</h1>   powinno być: w Kościerzynie
 *
 * H1 jest najmocniejszym sygnałem na stronie i pierwszą rzeczą, którą czyta człowiek. Dla
 * polskiego czytelnika ten błąd jest widoczny natychmiast.
 *
 * WSPÓLNEGO SZABLONU NIE RUSZAMY, i to nie jest ostrożność: ta sama funkcja buduje H1 dla
 * /pl/weather/france/paris („Pogoda w Paryż” – też błędną, bo miejscownik brzmi „w Paryżu”),
 * a odmiany 1,15 mln obcych nazw nie da się ani wyliczyć, ani napisać ręcznie. Polskie strony
 * polskich miejscowości mają fiszkę z formą odmienioną, więc dla nich da się to zrobić
 * dobrze – i tylko dla nich ta funkcja odpowiada.
 *
 * ── KWALIFIKATOR IMIENNIKA MUSI PRZEŻYĆ, I DOTYCZY JEDNEGO NA SIEDEMNAŚCIE ────────────────
 *
 * Wywołujący podaje `label` z `cityLabelWithRegion()`, więc przy nazwie niejednoznacznej
 * brzmi on „Leszno (wielkopolskie)” i ODRÓŻNIA tę stronę od strony imiennika. Zmierzone na
 * generated/ambiguous-slugs: z 85 adresów pierwszej partii pięć jest niejednoznacznych –
 * leszno, olsztyn, siedlce, srodmiescie, wola. Gdyby ta funkcja brała samo `wLoc`, pięć stron
 * straciłoby to, co je rozdziela, i dwie strony o tej samej nazwie dostałyby znów identyczną
 * H1 – dokładnie ten defekt, który cityLabelWithRegion naprawił.
 *
 * Dlatego kwalifikator jest ODCINANY od etykiety, a nie zgadywany: wszystko, co w `label`
 * stoi za nazwą, dołącza się do formy odmienionej bez zmian. Gdy etykieta nie zaczyna się od
 * nazwy (inne wywołanie, inna lokalizacja), funkcja zwraca undefined i wywołujący renderuje
 * wspólny szablon – gorzej po polsku, ale nigdy źle co do treści.
 */
export function plCityH1(
  label: string,
  cityLoc: string,
  countryLoc: string,
  lang: string,
  place: PlMiejsceRef,
): string | undefined {
  if (!isPlStrona(lang, place.countryCode)) return undefined;
  const f = plMiastoFakty(place);
  if (!f) return undefined;
  // Poprawka z fiszki obowiązuje i tutaj: „Bielsko-Biala” bez ogonka byłoby w H1 tak samo
  // błędne, jak w tytule. Porównanie idzie więc przeciw OBU zapisom.
  const nazwa = plNazwa(cityLoc, f);
  const baza = label.startsWith(cityLoc) ? cityLoc : (label.startsWith(nazwa) ? nazwa : null);
  if (baza === null) return undefined;
  const kwalifikator = label.slice(baza.length);
  return `Pogoda ${f.wLoc}${kwalifikator}, ${countryLoc}`;
}

/**
 * Dwa pytania, które polskie wyszukiwanie zadaje samo, odpowiedziane – i pusta lista wszędzie
 * indziej.
 *
 * ZMIERZONE NA AUTOUZUPEŁNIANIU I NA SERP-IE, nie wymyślone:
 *
 *   Blok „Inni wyszukiwali również” dla „pogoda radom”: Pogoda Radom DŁUGOTERMINOWA (pierwsza
 *   pozycja bloku), Pogoda Radom TVN, Pogoda Radom interia, Pogoda Radom Dzisiaj, Pogoda
 *   Radom dokładną, Pogoda Radom godzinowa, Pogoda Radom lotnisko, Pogoda Radom Radar.
 *
 *   `długoterminowa` – 166 z 249 list autouzupełniania, mediana pozycji 2, Trendy 54,6. To
 *   drugie największe słowo tego rynku i jedyne, które nie zmieściło się w tytule; tutaj
 *   dostaje całą odpowiedź.
 *
 *   `temperatura wody <miasto>` – 13 z 22 list PUSTYCH, ale tam, gdzie nosi, NAZYWA WODĘ
 *   („temperatura wody Brda”, „w Brdzie”, „Dojlidy”). Dlatego to pytanie pojawia się tylko
 *   tam, gdzie fiszka nosi wodę – nie ma wody, nie ma pytania.
 *
 *   A NIE WSZĘDZIE, GDZIE JEST JAKAKOLWIEK WODA, i to jest poprawka wobec pierwszej wersji,
 *   znaleziona przez PRZECZYTANIE wyniku, a nie przez test: Radom nosi w fiszce Mleczną, bo
 *   nad nią leży i bo jej stan wody jest realnym pytaniem – ale „Jaka jest temperatura wody
 *   Mlecznej?” to pytanie o strumień szerokości kilku metrów i nikt go nie zadaje. Pytanie o
 *   TEMPERATURĘ ma sens tam, gdzie woda ma własną bezwładność cieplną: zatoka, jezioro,
 *   zbiornik i wielka rzeka. Stąd WODY_Z_TEMPERATURA poniżej. Reguła poprawia, nie wymyśla –
 *   i dotyczy to pytań tak samo jak zdań.
 *
 * ŻADNYCH LICZB W ODPOWIEDZIACH. Te strony są trzymane w pamięci podręcznej i czytane przez
 * roboty w nieprzewidywalnych momentach; odpowiedź z temperaturą w środku byłaby nieprawdziwa
 * przy połowie odwiedzin. Oba wyjaśniają MECHANIZM, a ten nie zmienia się z jednego przejścia
 * robota na drugie.
 *
 * I OBA NIOSĄ `polozenie`. Bez tego czternaście gmin francuskich dawało odpowiedź identyczną
 * co do słowa, bo wiatr regionalny z definicji nie odróżnia dwóch gmin. Po polsku jest tak
 * samo przy piętnastu miastach Górnego Śląska i trzynastu dzielnicach Warszawy.
 */
/** Wody, przy których pytanie o TEMPERATURĘ ma sens – bo mają własną bezwładność cieplną i bo
 *  ktoś w nich pływa albo nad nimi stoi. Zatoki, jeziora, zbiorniki i wielkie rzeki.
 *
 *  Lista jest JAWNA, a nie wywiedziona z nazwy, i to jest ta sama decyzja, którą warstwa
 *  holenderska podjęła przy swoim polu `water`: regex nie odróżni Wisły pod Warszawą od
 *  Mlecznej pod Radomiem, a różnica między nimi jest dla tego pytania całą rzeczą. Dopisanie
 *  wody do fiszki NIE dopisuje jej automatycznie tutaj – to są dwa osobne pytania, i drugie
 *  wymaga spojrzenia na wodę.
 *
 *  Wszystko inne z fiszki (Mleczna, Silnica, Nacyna, Dobrzynka, Łabuńka, Muchawka, Brynica,
 *  Kłodnica, Ina, Kamienna, Bystrzyca, Biała, rzeka Elbląg) zostaje w pytaniu o STAN WODY,
 *  które dla małego cieku jest nawet ostrzejsze niż dla dużego – ale nie w pytaniu o
 *  temperaturę. */
const WODY_Z_TEMPERATURA: ReadonlySet<string> = new Set([
  "Zatoka Gdańska",
  "jezioro Dąbie",
  "Zbiornik Rybnicki",
  "Wisła",
  "Odra",
  "Warta",
  "Narew",
  "San",
  "Dunajec",
  "Bóbr",
  "Brda",
  "Przemsza",
  "Czarna Przemsza",
  "Pilica",
  "Słupia",
  "Gwda",
  "Łyna",
  "Prosna",
  "Czarna Hańcza",
  // ── DRUGA CZĘŚĆ: MORZE, ZALEW I JEZIORA ──────────────────────────────────────────────────
  //
  // Pierwsza partia nie miała ani jednego wiersza nad otwartym morzem ani nad jeziorem
  // rynnowym – stąd ta lista była wtedy listą wielkich rzek i jednej zatoki. Druga przynosi
  // Kołobrzeg, Świnoujście, Zalew Szczeciński i trzynaście jezior, a przy nich pytanie o
  // temperaturę wody jest DOKŁADNIE tym, o co ktoś pyta: nad jeziorem i nad plażą pyta się o
  // temperaturę, a nie o stan wody, i jest to odwrotnie niż nad małym ciekiem pod Radomiem,
  // od którego ta reguła się zaczęła.
  //
  // Nadal nie jest to „każda woda z fiszki”: Mławka, Rokitnica, Utrata, Pisia Gągolina,
  // Srebrna, Wrześnica, Jabłonka, Leśnica, Włodzica, Pełcznica, Piława i reszta małych cieków
  // zostają przy pytaniu o STAN WODY, bo dla nich ono jest ostrzejsze i prawdziwsze.
  "Bałtyk",
  "Zalew Szczeciński",
  "jezioro Niegocin",
  "jezioro Czos",
  "jezioro Domowe",
  "jezioro Drwęckie",
  "jezioro Jeziorak",
  "jezioro Charzykowskie",
  "jezioro Trzesiecko",
  "jezioro Raduń",
  "jezioro Nowogardzkie",
  "jezioro Necko",
  "jezioro Ełckie",
]);

function maTemperature(woda: string): boolean {
  return WODY_Z_TEMPERATURA.has(woda);
}

export function plCityFaq(
  lang: string,
  place: PlMiejsceRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!isPlStrona(lang, place.countryCode)) return [];
  const f = plMiastoFakty(place);
  if (!f) return [];
  const nazwa = plNazwa(cityLoc ?? localizedCity(place.name, "pl", place.countryCode), f);

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Czy prognoza długoterminowa ${f.wLoc} jest wiarygodna?`,
      a: `Do około tygodnia prognoza mówi o konkretnej dobie; dalej mówi już o tendencji, i tak należy ją czytać. Po szesnastym dniu nie ma sensu pytać o temperaturę danego dnia – ma sens pytać, czy układ przechyla się w stronę cieplejszą i suchszą, czy odwrotnie. ${nazwa} leży ${f.polozenie}${wojW(f.woj)}, a to położenie nie zmienia się między jednym przebiegiem modelu a drugim. ${STREFA_MECHANIKA_2[f.strefa]}. Dlatego prognoza długoterminowa ${f.wLoc} jest tym pewniejsza, im bardziej pyta się o kierunek, a nie o liczbę.`,
    },
  ];
  if (f.woda && f.wodaGen && maTemperature(f.woda)) {
    faq.push({
      q: `Jaka jest temperatura wody ${f.wodaGen}?`,
      // ── RODZAJ GRAMATYCZNY WODY, I DLACZEGO TO ZDANIE GO NIE DOTYKA (10.10.2026) ──────
      //
      // Stało tu „Dlatego ${f.woda} ${f.wLoc} bywa we wrześniu PRZYJEMNIEJSZA” – przymiotnik
      // w rodzaju żeńskim, uzgodniony z nazwą wody. Przy pierwszej partii to przechodziło,
      // bo każda woda z pytaniem o temperaturę była wtedy żeńska (Wisła, Odra, Warta, Brda,
      // Zatoka Gdańska). Druga partia przyniosła Bałtyk, Zalew Szczeciński i trzynaście
      // jezior, i wtedy to samo zdanie dało:
      //
      //     „Dlatego Bałtyk w Kołobrzegu bywa we wrześniu przyjemniejsza…”
      //     „Dlatego jezioro Niegocin w Giżycku bywa we wrześniu przyjemniejsza…”
      //     „Dlatego Zalew Szczeciński w gminie Police bywa we wrześniu przyjemniejsza…”
      //
      // Trzy błędy rodzaju na stronach, które są poprawne pod każdym testem – ŻADEN strażnik
      // tego nie widział, znalazło to CZYTANIE wyniku. Poprawka nie dopisuje rodzaju do
      // fiszki, bo nie musi: podmiotem jest teraz „woda”, zawsze żeńska, a nazwa stoi przy
      // niej w dopełniaczu i nie rządzi już niczym. Jedno pole mniej i jedna klasa błędów
      // mniej, zamiast trzeciej kolumny do uzupełniania przy każdym nowym akwenie.
      a: `Woda idzie za powietrzem z opóźnieniem jednego do dwóch miesięcy: najzimniejsza jest pod koniec zimy, długo po najmroźniejszych nocach, a najcieplejsza pod koniec lata, długo po najdłuższym dniu. Dlatego woda ${f.wodaGen} ${f.wLoc} bywa we wrześniu przyjemniejsza niż w czerwcu, choćby ten czerwcowy dzień był bardzo słoneczny. ${nazwa} leży ${f.polozenie}. Mocny wiatr od strony lądu potrafi przy tym wychłodzić wodę przy brzegu w ciągu jednego dnia, bo podnosi ku powierzchni warstwę głębszą.`,
    });
  }
  return faq;
}

/** Widoki, których polski TYTUŁ ma ZMIERZONĄ wadę. Świadomie krótka lista: pozostałe polskie
 *  tytuły zostały 09.10.2026 przeczytane obok wyników wyszukiwania i trzymają się – a dwa
 *  zostały tu NIEZMIENIONE Z POWODU POMIARU, nie przeoczenia:
 *
 *    fire    „zagrożenie pożarowe <miasto>” uzupełnia się w 11 z 22 list na „zagrożenie
 *            POWODZIOWE” (mediana pozycji 1), a resztę zajmuje `pożar dzisiaj` – wiadomości o
 *            pożarze, który już wybuchł. Pod tą frazą nie ma popytu na prognozę, więc tytuł
 *            obiecujący prognozę nic nie zyska.
 *    solar   „fotowoltaika <miasto>” to w 20 z 22 list HANDEL: dofinansowanie, sklep, praca,
 *            firmy, hurtownia, cena, opinie. Dla strony pogodowej nie znalazłem zmierzonego
 *            hasła, które by nosiło, a zmiana tytułu na podstawie przypuszczenia jest tym
 *            samym błędem co brak pomiaru.
 *
 *  ── SIEDEM WIDOKÓW JEST NA NOINDEX, I TRZEBA O TYM WIEDZIEĆ PRZED OPTYMALIZACJĄ ──────────
 *  Sprawdzone na żywo na polskich stronach Krakowa 09.10.2026: `surf`, `wind`, `soaring`,
 *  `outdoor`, `confidence`, `history` i `mountain` odpowiadają `robots: noindex, follow`, a
 *  `longrange` zwraca 404. Zoptymalizowany tytuł jest tam pracą wyrzuconą, więc żadnego z nich
 *  tu nie ma. Akapity dla nich są – czytelnik, który na stronie już jest, zyskuje na nich tak
 *  samo.
 *
 *  Indeksowalnych i zmierzonych jako wadliwe jest tych osiem. */
export type PlViewTitleView =
  | "nowcast" | "air" | "pollen" | "uv" | "heat" | "climate" | "flood" | "farming";

const VIEW_TITLES: Record<PlViewTitleView, string> = {
  // BRAKOWAŁO SŁOWA `radar`, a to w Polsce JEST to słowo. Wspólny szablon brzmiał
  // „{c}: prognoza opadów” i miał 23 jednostki przy budżecie 49 – czyli połowa budżetu stała
  // pusta, a najczęściej szukane słowo tej strony w tytule nie występowało wcale.
  //
  // Zmierzone: `radar` w 110 z 249 list autouzupełniania; w jednej serii Trendów `radar burz`
  // 12,2 · `radar opadów` 10,2 · `burze` 4,2 · `mapa opadów` 0,9 · `ostrzeżenia pogodowe` 0,0.
  // „radar opadów <miasto>” ma tylko 2 z 85 list pustych, więc jest to fraza wiązana z
  // miejscem. Prowadzi `radar opadów`, bo to forma rynkowa; `burze` idzie zaraz za
  // separatorem, bo przy „radar burz <miasto>” uzupełnieniem jest `burzowy` na MEDIANIE
  // POZYCJI 1 w 16 z 22 list – burza jest tu drugim pytaniem, nie dodatkiem.
  //
  // Zmierzone prawdziwym clampTitle na 85 nazwach: `burze` 100 %, `deszcz` 82 %,
  // `dzisiaj` 82 %, całość nienaruszona u 70 z 85.
  //
  // ── KONTRUSTALENIE Z SERP-Y, I DLACZEGO GO NIE POSŁUCHAŁEM ───────────────────────────────
  //
  // Dziesięć pierwszych tytułów na „radar opadów katowice” prowadzi NIE tym hasłem, a
  // `Radar pogodowy`: „Radar pogodowy: Katowice, Śląskie, Polska” (AccuWeather), „KATOWICE –
  // Radar pogodowy” (SkyRadar), „Radar pogodowy Katowice – deszcz, burze i zachmurzenie”
  // (Pogoda & Radar), „Radar pogodowy Katowice wtorek …”. Blok „Inni wyszukiwali również”
  // mówi to samo: Radar pogodowy Będzin, Radar pogodowy Chorzów, Radar pogodowy Mikołów.
  // Tego hasła pierwsza seria pomiarów NIE ZAWIERAŁA – zobaczyłem je dopiero czytając SERP-ę,
  // a nie wtedy, gdy wybierałem słowa do sondy.
  //
  // Dosondowane w JEDNEJ przestrzeni prefiksu („radar {miasto}”), bo tylko tam te trzy formy
  // są porównywalne:
  //
  //     burz        18 z 22 list   mediana pozycji 3
  //     opadów      17 z 22        mediana pozycji 2
  //     pogodowy    10 z 22        mediana pozycji 1
  //     deszczu      7 z 22        mediana pozycji 4
  //     chmur        5 z 22        mediana pozycji 6
  //
  // `pogodowy` ma najlepszą medianę i jednocześnie NAJWĘŻSZY zasięg – niecałą połowę list.
  // Hasło wiodące ma być najszersze, więc zostaje `radar opadów`; a `burze`, które jest
  // najczęstsze z trzech, stoi zaraz za separatorem i dociera do 100 % nazw. Tytuł
  // konkurencji („deszcz, burze i zachmurzenie”) potwierdza przy tym sam OGON.
  //
  // To jest różnica między tym, czego ludzie SZUKAJĄ, i tym, co konkurencja PISZE. Pierwsze
  // jest pomiarem popytu, drugie cudzą decyzją – i tam, gdzie się rozchodzą, warstwa idzie za
  // popytem i zapisuje, że wie o rozejściu.
  nowcast: "Radar opadów {city} – burze i deszcz dzisiaj",

  // „AQI” NIE JEST POLSKIM SŁOWEM NA TO. Wspólny szablon brzmiał
  // „{c} – jakość powietrza, AQI, PM2.5”, a skrót AQI nie pojawia się w ŻADNEJ z 85 polskich
  // list autouzupełniania. Co się pojawia: `dzisiaj` (36 z 85, mediana pozycji 2), `mapa`
  // (13), `airly` (7, polska marka). W jednej serii Trendów `jakość powietrza` 13,5 ·
  // `smog` 12,5 · `czujnik powietrza` 8,3 · `pm10` 1,6 · `pyły zawieszone` 0,0.
  //
  // `smog` wchodzi, bo jest prawie tak duży jak hasło wiodące i ma własny popyt wiązany z
  // miejscem („smog <miasto>” – tylko 5 z 85 list pustych, `dzisiaj` na medianie 2).
  // `pyły zawieszone` nie wchodzi, choć jest terminem urzędowym: zero w Trendach. To ta sama
  // lekcja co holenderskie `zonkracht` – fachowo poprawne nie znaczy znajdowalne.
  //
  // Zmierzone: `smog` 100 %, `PM2.5` 76 %, `dzisiaj` 76 %.
  air: "Jakość powietrza {city} – smog i PM2.5 dzisiaj",

  // SŁOWO WIODĄCE JEST CZASOWNIKIEM, i to jest najmocniejszy pojedynczy pomiar tej kampanii:
  //
  //     „pyłki <miasto>”            63 z 85 list PUSTYCH
  //     „alergia pyłkowa <miasto>”  85 z 85 list PUSTYCH
  //     „prognoza pyłkowa <miasto>” 0 pustych, ale uzupełnia się na `pogody długoterminowa` –
  //                                 Google czyta to jako „prognoza pogody”
  //     „pylenie <miasto>”          0 z 22 list pustych, `dzisiaj` na MEDIANIE POZYCJI 1
  //
  // Potwierdza to SERP-a: CoPyli.pl („Co teraz pyli w Krakowie?”), blok „Więcej pytań” („Co
  // dziś pyli w Krakowie?”, „Co pyli w tej chwili?”) i TwojaPogoda („Prognoza dla alergików”).
  //
  // OLIWKA WYPADA, i nie z powodu miejsca. Dotychczasowy opis wymieniał „pyłki traw, brzozy,
  // bylicy, ambrozji, OLIWKI i olchy” – oliwka w Polsce nie rośnie. To ta sama „ambrosia”, co
  // w kampanii holenderskiej, tylko że tam wypadała ambrozja, a tu ambrozja ZOSTAJE: polskie
  // komunikaty pyłkowe realnie ją podają. Wypada oliwka.
  //
  // Zmierzone: `pyłki` 99 %, `traw` 99 %, `brzozy` 82 %.
  pollen: "Pylenie {city} dzisiaj – pyłki traw i brzozy",

  // SŁOWO WIODĄCE JEST DOBRE, zmienia się OGON. „indeks uv <miasto>” ma 0 z 22 list pustych,
  // a uzupełnieniem na medianie pozycji 1 jest `dzisiaj`. Wspólny szablon brzmiał „Indeks UV
  // dla miasta {c}” – „dla miasta” kosztuje jedenaście jednostek i nie wnosi nic, a zarazem
  // twierdzi, że miejsce jest miastem, co dla piętnastu dzielnic nie jest prawdą.
  //
  // Zmierzone: `maksimum` 99 %, `ochrona` 78 %.
  uv: "Indeks UV {city} dzisiaj – maksimum i ochrona",

  // „STRES CIEPLNY” TO TŁUMACZENIE, NIE POLSKIE HASŁO. Wspólny szablon brzmiał „{c}: stres
  // cieplny – prognoza odczuwalna”. Zmierzone: „temperatura odczuwalna <miasto>” ma 1 z 22
  // list pustych, z `dzisiaj` na medianie 2, `jutro` na 4 i `godzinowa` na 3 – a sam zwrot
  // stoi już w polskim słowniku interfejsu, więc strona i tytuł mówiłyby wreszcie jednym
  // słowem.
  //
  // `upał` i `mróz` w ogonie, A NIE JAKO HASŁO WIODĄCE, i to też jest pomiar: „upał <miasto>”
  // uzupełnia się na `upadłość`, `upadłość konsumencka` i `urząd pracy`. Jako słowo treści
  // działa, jako brama nie.
  //
  // Zmierzone: `upał` 96 %, `mróz` 87 %.
  heat: "Temperatura odczuwalna {city} – upał i mróz",

  // „KLIMAT <MIASTO>” TO PO POLSKU KLIMATYZACJA. Wspólny szablon brzmiał „Klimat miasta {c} –
  // średnie miesięczne”, i są z tym dwa problemy, z których drugi jest cięższy:
  //
  //   1. Zapytane dla 22 miast, „klimat <miasto>” daje 6 list pustych, a resztę wypełniają
  //      `klimatyzacja`, `klimatyzacje`, `auto`, `serwis`, `firma`, `sklep`, `restauracja`,
  //      `eko`. W jednej serii Trendów `klimat` 2,8 przy `temperatura` 41,2. Dokładnie ta
  //      sama pułapka, co holenderskie „klimaat <stad>”, gdzie treścią była POLITYKA.
  //   2. „miasta {c}” znowu twierdzi, że miejsce jest miastem.
  //
  // Nowe hasło wiodące jest zmierzone: w prefiksie „pogoda {miasto} miesiąc” uzupełnieniem na
  // medianie pozycji 2 jest `miesięczna`, a `na` stoi na medianie 1. Forma „Pogoda miesięczna
  // {c}” idzie przy tym za wzorem, który na polskiej SERP-ie zajmuje pierwsze miejsce:
  // „Pogoda długoterminowa Radom na 16, 25 i 45 dni” – hasło PRZED nazwą miasta.
  //
  // Zmierzone: `średnie` 99 %, `rekordy` 82 %.
  climate: "Pogoda miesięczna {city} – średnie i rekordy",

  // DWA ZMIERZONE HASŁA, OBA W TYTULE, i jest to jedyne miejsce w tej warstwie, gdzie dwa
  // narzędzia dały wyniki pozornie sprzeczne – a rozstrzygnięcie polega na tym, że mierzą
  // dwie różne rzeczy:
  //
  //     Trendy, jedna seria:   `susza` 31,0 · `stan wody` 26,3 · `poziom wody` 17,9 ·
  //                            `imgw ostrzeżenia` 15,8 · `zagrożenie powodziowe` 0,2
  //     Autouzupełnianie z nazwą miejscowości: „zagrożenie pożarowe <miasto>” uzupełnia się
  //                            na „zagrożenie POWODZIOWE” w 11 z 22 list, MEDIANA POZYCJI 1
  //
  // Jedno i drugie jest prawdą: samego zwrotu „zagrożenie powodziowe” prawie nikt nie wpisuje
  // bez miejsca, ale z nazwą miejscowości jest on TĄ odpowiedzią, którą Google podpowiada
  // pierwszą. Dlatego `stan wody` prowadzi (większa masa), a `zagrożenie powodziowe` stoi za
  // separatorem (większa trafność z nazwą).
  //
  // Wspólny szablon brzmiał „{c} – ryzyko powodzi, przepływ rzeki”; `ryzyko powodzi` nie jest
  // formą, którą podpowiada autouzupełnianie, a `przepływ` jest słowem hydrologa.
  //
  // Zmierzone: `zagrożenie` 89 %, `powodziowe` 89 %, całość nienaruszona u 76 z 85. Wariant z
  // `przepływ` w ogonie dostarczał to słowo do 5 % nazw – stąd go nie ma.
  flood: "Stan wody {city} – zagrożenie powodziowe",

  // HASŁO WIODĄCE WYCHODZI Z OGONA NA PRZÓD. Wspólny szablon brzmiał „{c}: pogoda dla
  // rolnictwa – temperatura gleby” i miał 48 jednostek przy budżecie 49, czyli zmierzone słowo
  // stało na samej krawędzi kaptura. A zmierzone jest właśnie ono: „temperatura gleby
  // <miasto>” ma 5 z 22 list pustych, z `prognoza` na medianie pozycji 3, `teraz` i `online` w
  // treści oraz nazwami województw w uzupełnieniach. „pogoda dla rolnictwa” nie jest frazą,
  // którą ktokolwiek wpisuje z nazwą miejscowości.
  //
  // Zmierzone: `prognoza` 99 %, `wilgotność` 52 %.
  farming: "Temperatura gleby {city} – prognoza i wilgotność",
};

/**
 * Tytuł widoku drugorzędnego polskiej miejscowości po polsku – albo undefined. Ta sama brama,
 * co plCityTitle, i ten sam kaptur w środku, z tego samego powodu.
 *
 * ── ZMIERZONE PRAWDZIWYM clampTitle NA WSZYSTKICH 85 NAZWACH, BUDŻET 49 ───────────────────
 *
 *     widok     nienaruszone   co dociera
 *     nowcast        70/85     burze 100 % · deszcz 82 % · dzisiaj 82 %
 *     air            65/85     smog 100 % · PM2.5 76 % · dzisiaj 76 %
 *     pollen         70/85     pyłki 99 % · traw 99 % · brzozy 82 %
 *     uv             66/85     maksimum 99 % · ochrona 78 %
 *     heat           74/85     upał 96 % · mróz 87 %
 *     climate        70/85     średnie 99 % · rekordy 82 %
 *     flood          76/85     zagrożenie 89 % · powodziowe 89 %
 *     farming        44/85     prognoza 99 % · wilgotność 52 %
 *
 * W żadnym z ośmiu nie ginie hasło wiodące – to ono jest zmierzonym słowem kluczowym i stoi w
 * nagłówku, przed separatorem. Najdłuższa nazwa pierwszej partii to „Ostrowiec Świętokrzyski”
 * (23 jednostki); w drugiej partii dochodzą dłuższe (Gadów-Popowice Południowe, 25), więc ten
 * pomiar trzeba będzie powtórzyć, a nie przyjąć.
 *
 * ŻADEN Z OŚMIU NIE OBIECUJE CZEGOŚ, CZEGO STRONA NIE POKAZUJE. Największa pokusa była przy
 * `flood`: polskie wyniki kręcą się wokół komunikatów IMGW i stopni alarmowych, a tych nie
 * prowadzimy – więc ich w tytule nie ma.
 */
export function plViewTitle(
  view: PlViewTitleView,
  label: string,
  lang: string,
  place: PlMiejsceRef,
): string | undefined {
  if (!isPlStrona(lang, place.countryCode)) return undefined;
  const f = plMiastoFakty(place);
  const nazwa = plNazwa(label, f);
  return clampTitle(wypelnij(VIEW_TITLES[view], { city: nazwa }), undefined, nazwa);
}

/** ContextView → PlCityView dla cityVerticalDescription, żeby opis w wynikach wyszukiwania był
 *  tym samym zdaniem, które stoi u góry strony. */
export function plVerticalLead(view: string, lang: string, place: PlMiejsceRef): string | undefined {
  const own = VIEW_NAMES[view];
  return own ? plCityCopy(own, lang, place) : undefined;
}

/** Nazwy, których używa `city-vertical-context`, przetłumaczone na nazwy tego modułu.
 *
 *  TEN JEDEN WIERSZ JEST NAJWAŻNIEJSZY W TABELI: city-vertical-context nazywa stronę radarową
 *  `rain`, a ta warstwa nazywa ją `nowcast`. Bez tego przekładu właśnie widok o największym
 *  popycie zostałby jako jedyny bez zdania wiodącego. Po stronie niemieckiej dokładnie ten
 *  wiersz stał między „działa” i „działa wszędzie poza tym jednym miejscem”. */
const VIEW_NAMES: Readonly<Record<string, PlCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
};

/** Dla strażnika: surowe szablony, żeby czytał ŹRÓDŁO, a nie tylko to, czego losowanie
 *  przypadkiem dotknęło. */
export const PL_CITY_SZABLONY: Readonly<Record<PlCityView, Szablony>> = SZABLONY;

/** Widoki, które mają szablon – dla strażnika i dla wywołującego, który chce wiedzieć, czy
 *  podłączenie się opłaca. */
export const PL_CITY_VIEWS = Object.keys(SZABLONY) as PlCityView[];

/** Surowe szablony tytułów, dla strażnika. */
export const PL_VIEW_TITLES: Readonly<Record<PlViewTitleView, string>> = VIEW_TITLES;
