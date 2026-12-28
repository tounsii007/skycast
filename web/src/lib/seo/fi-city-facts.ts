// ── FINNISCHE ORTE, NUR FUER DIE FINNISCHE SPRACHE ────────────────────────────────────────
//
// Stabile Fakten je Ort — maakunta, Landschaftstyp, die eigene Lage, das Wasser, wo es eines
// gibt. Diese Tabelle speist AUSSCHLIESSLICH die Sprache `fi` und AUSSCHLIESSLICH Finnland
// (siehe FI_CC). Keine andere Sprache und kein anderes Land liest sie, und es wird hier nichts
// uebersetzt: das ist genau der Auftrag vom 09.10.2026 — die finnischen Seiten finnischer Orte
// verbessern, ohne die dreiunddreissig anderen Sprachen und ohne die finnischen Seiten
// auslaendischer Orte anzufassen.
//
// Schwesterschichten: nl-city-facts, de-city-facts, fr-city-facts, el-city-facts. Dasselbe
// Hausmuster, mit Absicht.
//
// ── WARUM DIESE SCHICHT KASUSFORMEN TRAEGT ───────────────────────────────────────────────
//
// Das ist der eine Punkt, an dem Finnisch sich von jedem bisherigen Markt unterscheidet. Das
// Niederlaendische brauchte einen Artikel, das Franzoesische eine Praeposition, das
// Griechische einen Akkusativ — das Finnische braucht ZWEI Formen des Ortsnamens, und beide
// sind lexikalisch, nicht ableitbar:
//
//     Helsinki   ->  Helsingissä    Helsingin      (Stufenwechsel k -> g)
//     Lahti      ->  Lahdessa       Lahden         (t -> d)
//     Turku      ->  Turussa        Turun          (k faellt weg)
//     Tampere    ->  TampereELLA    Tampereen      (Adessiv statt Inessiv!)
//     Rovaniemi  ->  RovaniemELLÄ   Rovaniemen
//     Seinäjoki  ->  SeinäjoELLA    Seinäjoen
//     Vantaa     ->  VantaALLA      Vantaan
//
// Welcher Ort den Inessiv (-ssa/-ssä, „in") und welcher den Adessiv (-lla/-llä, „auf") nimmt,
// ist Konvention und steht in keiner Regel: Tampereella und Helsingissä, beide Grossstaedte,
// beide ohne erkennbaren Grund fuer das eine oder das andere. Eine Vorlage, die „-ssa"
// anhaengt, schreibt also „Tampereessa" — und das ist kein Stilfehler, das ist fuer einen
// Finnen schlicht falsch. Darum traegt JEDE Zeile `ssa` und `n` ausgeschrieben.
//
// DIE MAAKUNTA BEUGT SICH EBENSO, aber dort ist es eine Tabelle von achtzehn Eintraegen und
// keine Arbeit je Ort — siehe MAAKUNTA_LLA.
//
// ── DIE GROSSE NEGATIVE MESSUNG: KEINE MAAKUNTA IM TITEL ─────────────────────────────────
//
// Gemessen am 09.10.2026 an der finnischen Google-SERP („sää tampere", hl=fi gl=fi):
//
//     Sää Tampere 10 vrk                                Foreca
//     Sää Tampere                                       Ilmatieteen laitos
//     Tuntiennuste Tampere                              Foreca
//     Tampere | Sää tänään - Supersää - sääennuste      Ilta-Sanomat
//     Viikon sää Tampere | 9 päivän sääennuste          Iltalehti
//     Sää Tampere – Sääennusteet ja sadetutka           Yle
//     Sää Tampere 10 vrk – tuntiennuste ja havainnot    saa.hylly.org
//     Sää Tampere | Säätiedot ja Sadetutka              MTV
//     Tampere, Pirkanmaa: sääennuste | MSN Sää          MSN
//
// Acht von neun nennen die maakunta NICHT. Der einzige, der sie traegt, ist MSN — ein nicht
// finnisches Produkt mit einer weltweit gleichen Vorlage. Derselbe Befund wie in den
// Niederlanden, und das Gegenteil von Frankreich und Deutschland, wo Departement und
// Bundesland in jedem Wettbewerbstitel stehen. `maakunta` steht deshalb SEHR WOHL in dieser
// Tabelle — einen Ort zu verorten gehoert dazu und der Leser hat etwas davon —, aber nirgends
// in einem Titel. Das ist keine Nachlaessigkeit, das ist die Messung.
//
// ── WAS STATT EINES KLIMATYPS DRINSTEHT ──────────────────────────────────────────────────
//
// Finnland hat nicht sieben Klimate wie Frankreich. Es hat eine NORD-SUED-ACHSE von rund
// 1.100 km, und die traegt die groesste Varianz. Die Achse steht aber schon im Breitengrad,
// den city-vertical-context ohnehin liest — und genau das war das Problem, das diese Schicht
// loest: Kuopio und Joensuu liegen fast auf demselben Breitengrad und bekamen deshalb
// denselben Absatz.
//
// Was in Finnland JE ORT verschieden ist und das Wetter wirklich anders macht, ist die LAGE
// ZU WASSER UND RELIEF: Schaerenkueste gegen offene Perameri-Kueste, Seenplatte gegen die
// oesterbottnische Ebene, Vaara-Huegelland gegen Fjell. Das ist das Feld `seutu`, und es
// stimmt bei jedem Crawl.
//
// `vesi` traegt nur ein Gewaesser, an dem der Ort WIRKLICH liegt. Grund, es zu haben: „veden
// lämpötila <kaupunki>" kam am 09.10.2026 in 28 von 30 gemessenen Listen zurueck, und die
// Fortsetzungen nennen das Gewaesser beim NAMEN (veden lämpötila helsinki mustikkamaa,
// … ruissalo, … pyhäjärvi). Von Hand gefuellt und nie aus `sijainti` abgeleitet.
import { slugify } from "@/lib/slug";

/** Der Laendercode, fuer den „Finnland" hier steht — und es ist genau einer.
 *
 *  DIE GEFAEHRLICHEN NEGATIVEN FAELLE. `lang-country.ts` rechnet unter `fi` nur FI, aber die
 *  Gefahr sitzt INNERHALB des Landes und in der Nachbarschaft:
 *
 *    • ÅLAND. Die autonome Inselprovinz ist einsprachig SCHWEDISCH. Ein finnischer Satz ueber
 *      die maakunta unter Maarianhamina ginge am Ort vorbei. Die Tabelle enthaelt deshalb
 *      keinen einzigen Ahvenanmaa-Schluessel — kein Schluessel heisst `undefined` heisst: die
 *      Seite rendert wie zuvor.
 *    • DIE SCHWEDISCHSPRACHIGE KUESTE (Pohjanmaa, Raasepori, Parainen). Diese Orte liegen in
 *      Finnland, ihre Seite auf `fi` ist richtig finnisch, und sie stehen deshalb SEHR WOHL in
 *      der Tabelle — aber unter dem Namen, den die Ortsdatenbank fuehrt, und der ist dort
 *      teilweise schwedisch (`fi/raseborg`, nicht `fi/raasepori`). Siehe FI_KAUPUNGIT.
 *    • ESTLAND und SCHWEDEN. Finnisch wird in beiden gesprochen (Meänkieli, Sverigefinnar),
 *      aber `lang-country` fuehrt sie nicht, und diese Tabelle fuehrt sie erst recht nicht.
 *
 *  Der Waechter prueft deshalb die NEGATIVEN Faelle, nicht die positiven. */
export const FI_CC: ReadonlySet<string> = new Set(["FI"]);

/** Der Landschaftstyp, der in Finnland das Wetter eines Ortes praegt. Ein TYP, keine
 *  Temperatur: er stimmt bei jedem Crawl und veraltet nicht. */
export type Seutu =
  | "rannikko"    // offene Kueste an Ostsee oder Bottnischem Meer, ohne vorgelagerte Schaeren
  | "saaristo"    // Schaerenkueste: zerschnittenes Wasser, eigenes Kleinklima
  | "jarviseutu"  // die Seenplatte – Saimaa, Paeijaenne, Kallavesi, Naesijaervi
  | "lakeus"      // die offene Ebene Oesterbottens, baumlos und windig
  | "vaara"       // das oestliche Huegelland Kainuus und Nordkareliens
  | "tunturi"     // Lappland: Fjell, Polarkreis, Kaamos
  | "sisamaa";    // Binnenland ohne eines der obigen Merkmale

export interface FiKaupunkiFakta {
  /** Die maakunta, wie die finnische SERP sie schreibt — NOMINATIV. Steht in der PROSA, nie
   *  in einem Titel; siehe die Messung im Kopf dieser Datei. Die gebeugte Form holt
   *  MAAKUNTA_LLA, damit sie nicht achtzigmal von Hand getippt werden muss. */
  maakunta: string;
  seutu: Seutu;
  /** DER INESSIV ODER ADESSIV DES ORTSNAMENS: „Helsingissä", „Tampereella". Welcher von
   *  beiden, ist lexikalisch — siehe den Kopf dieser Datei. Immer ausgeschrieben, nie
   *  angehaengt. */
  ssa: string;
  /** DER GENITIV: „Helsingin", „Tampereen", „Lahden". Ebenso lexikalisch (Stufenwechsel),
   *  und er traegt die Wendung, die der finnische Markt am haeufigsten tippt:
   *  „<Genitiv> sää", „<Genitiv> seudulla". */
  n: string;
  /** EINE Lageangabe im passenden Kasus, fertig, um hinter „sijaitsee" zu stehen:
   *  „Näsijärven ja Pyhäjärven välisellä kannaksella". Nie ein ganzer Satz, nie mit Punkt.
   *
   *  IN JEDER VORLAGE PFLICHT, und das ist eine strukturelle Forderung, keine Stilvorliebe.
   *  In der franzoesischen Schicht lieferte die erste Fassung 841 wortgleiche Absaetze auf
   *  3.003, weil dreiunddreissig Gemeinden Departement, Region UND Klimatyp teilten. In
   *  Finnland ist das Risiko GROESSER: es gibt achtzehn maakunnat und sieben seudut, also
   *  teilen zwei beliebige Orte beide Felder viel oefter als zwei franzoesische Gemeinden
   *  ihr Departement. Die eigene Lage ist das Einzige, was sie auseinanderhaelt. */
  sijainti: string;
  /** Das Gewaesser, AN DEM der Ort liegt, im Nominativ: „Näsijärvi", „Suomenlahti".
   *  Abwesend, wo es keines gibt — die Regel korrigiert, sie erfindet nicht. */
  vesi?: string;
  /** Der Genitiv desselben Gewaessers („Näsijärven"), weil die Vorlagen es besitzanzeigend
   *  brauchen und der Stufenwechsel auch hier zuschlaegt (Saimaa -> Saimaan, Perämeri ->
   *  Perämeren). Nur gesetzt, wo `vesi` gesetzt ist; der Waechter haelt die beiden zusammen. */
  vedenN?: string;
  /** EIN Wetterzug, der zu diesem Ort und zu keinem anderen gehoert. Vollstaendiger
   *  HAUPTSATZ, mit Grossbuchstabe und OHNE Punkt — dasselbe Vertragsformat wie
   *  SEUTU_MEKANIIKKA, damit er ueberall stehen kann, wo jene steht.
   *
   *  WARUM ES DIESES FELD GIBT. Mit `seutu` allein als Mechanik trugen zwei Orte derselben
   *  Landschaft wortgleiche Saetze — in der niederlaendischen Schicht gemessen: Spitze
   *  54,8 % geteilte Sechs-Wort-Folgen. Eine andere FORMULIERUNG desselben Gedankens hilft
   *  dagegen nicht, ein anderer ZUGANG je Ort schon. */
  oma: string;
  /** Der ZWEITE eigene Wetterzug, mit einem ANDEREN Zugang als der erste: wo `oma` vom Wind
   *  spricht, spricht `oma2` von Wasser, Boden, Nebel oder Frost. Gleicher Vertrag. */
  oma2: string;
}

/** Die maakunta im Adessiv oder Inessiv — „Uudellamaalla", „Pirkanmaalla",
 *  „Varsinais-Suomessa". Auch das ist lexikalisch: die -maa-Namen nehmen den Adessiv, die
 *  -Suomi- und -Savo-Namen den Inessiv, und `Uusimaa` beugt BEIDE Glieder (uusi -> uudella).
 *  Achtzehn Zeilen einmal, statt achtzig Zeilen je Ort. */
export const MAAKUNTA_LLA: Readonly<Record<string, string>> = {
  "Uusimaa": "Uudellamaalla",
  "Varsinais-Suomi": "Varsinais-Suomessa",
  "Satakunta": "Satakunnassa",
  "Kanta-Häme": "Kanta-Hämeessä",
  "Pirkanmaa": "Pirkanmaalla",
  "Päijät-Häme": "Päijät-Hämeessä",
  "Kymenlaakso": "Kymenlaaksossa",
  "Etelä-Karjala": "Etelä-Karjalassa",
  "Etelä-Savo": "Etelä-Savossa",
  "Pohjois-Savo": "Pohjois-Savossa",
  "Pohjois-Karjala": "Pohjois-Karjalassa",
  "Keski-Suomi": "Keski-Suomessa",
  "Etelä-Pohjanmaa": "Etelä-Pohjanmaalla",
  "Pohjanmaa": "Pohjanmaalla",
  "Keski-Pohjanmaa": "Keski-Pohjanmaalla",
  "Pohjois-Pohjanmaa": "Pohjois-Pohjanmaalla",
  "Kainuu": "Kainuussa",
  "Lappi": "Lapissa",
};

/** Der Name der Landschaft, so wie ein Satz ihn nennt (Nominativ, klein). */
export const SEUTU_NIMI: Readonly<Record<Seutu, string>> = {
  rannikko: "avoin merenrannikko",
  saaristo: "saaristo",
  jarviseutu: "järviseutu",
  lakeus: "Pohjanmaan lakeus",
  vaara: "itäinen vaaramaa",
  tunturi: "Lapin tunturiseutu",
  sisamaa: "sisämaa",
};

// DIE SAETZE DER LANDSCHAFT STANDEN HIER, UND SIE SIND GEMESSEN VERSCHWUNDEN.
//
// SEUTU_MEKANIIKKA und SEUTU_MEKANIIKKA_2 gaben je Landschaftstyp einen fertigen Satz —
// und der ist fuer alle Orte desselben Typs wortgleich. Die Zwillingssonde ueber alle
// Ortspaare und alle fuenfundzwanzig Ansichten mass daraufhin eine Spitze von 79 %
// geteilter Sechs-Wort-Folgen zwischen Kirkkonummi und Pori: zwei Kuestenorte, dieselbe
// Vorlage, derselbe Landschaftssatz. An ihrer Stelle stehen jetzt `oma` und `oma2`, die je
// Ort geschrieben sind. Siehe fi-city-copy.ts, fiMalli.
//
// SEUTU_NIMI bleibt: das ist ein Substantiv in einer Apposition, kein ganzer Satz, und es
// traegt keine gemeinsame Aussage.

export interface FiPaikkaRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Ein verdeckter Namensvetter im selben Land darf NIE die Karte des Hauptortes erben —
   *  dieselbe Regel wie in city-desc-overrides. In Finnland ist das kein Randfall: Hollola
   *  und Sastamala kamen in der Ortsliste doppelt vor. */
  shadowed?: boolean;
}

export function isFiSivu(lang: string, countryCode?: string): boolean {
  return lang === "fi" && !!countryCode && FI_CC.has(countryCode.toUpperCase());
}

function fiAvaimet(name: string, slug?: string): string[] {
  const keys: string[] = [];
  if (slug) keys.push(`fi/${slug.toLowerCase()}`);
  const bySlugify = `fi/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

export function fiKaupunkiFakta(place: FiPaikkaRef): FiKaupunkiFakta | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !FI_CC.has(cc.toUpperCase())) return undefined;
  for (const key of fiAvaimet(place.name, place.slug)) {
    const row = FI_KAUPUNGIT[key];
    if (row) return row;
  }
  return undefined;
}

/** Die maakunta im Ortskasus, oder undefined, wenn die Tabelle sie nicht kennt — dann laesst
 *  die Vorlage den Platz weg, statt eine falsche Form zu bauen. */
export function maakuntaLla(maakunta: string): string | undefined {
  return MAAKUNTA_LLA[maakunta];
}

/** Schluessel `fi/<slug>` in Kleinbuchstaben, wie in city-desc-overrides: der Slug, den
 *  slugify() aus dem Namen der ORTSDATENBANK macht.
 *
 *  ACHTUNG, DIE DATENBANK FUEHRT TEILS SCHWEDISCHE NAMEN. Am 09.10.2026 gegen die
 *  Produktions-API (/api/geocode) aufgeloest, nicht geraten — und genau das hat vier
 *  erfundene Schluessel verhindert:
 *
 *      Ortsliste sagte       Datenbank fuehrt      Schluessel
 *      Hyvinge               Hyvinkää              fi/hyvinkaa
 *      Raseborg              Raseborg              fi/raseborg      (NICHT raasepori)
 *      Väståboland           Länsi-Turunmaa        fi/lansi-turunmaa (NICHT parainen)
 *      Jakobstad             Pietarsaari           fi/pietarsaari
 *      Sibbo                 Sipoo                 fi/sipoo
 *
 *  Das ist dieselbe Falle, die die franzoesische Kampagne vier Schluessel kostete, und sie
 *  faellt nur auf, wenn man die Tabelle gegen die ECHTEN Slugs legt statt gegen eine
 *  Namensliste. `localizedCity()` gibt auf der Seite den richtigen Namen zurueck — es ist nur
 *  der SCHLUESSEL, der der Datenbank folgt. */
export const FI_KAUPUNGIT: Readonly<Record<string, FiKaupunkiFakta>> = {
  // ── Uusimaa ──────────────────────────────────────────────────────────────────────────────
  "fi/helsinki": {
    maakunta: "Uusimaa", seutu: "rannikko", ssa: "Helsingissä", n: "Helsingin",
    sijainti: "Suomenlahden rannalla niemellä, jota meri ympäröi kolmelta suunnalta",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Meri pitää pakkaset loivempina kuin sisämaassa, mutta keväällä sama meri viivyttää lämpenemistä parilla viikolla",
    oma2: "Kivinen kantakaupunki säilyttää päivän lämmön, ja selkeänä yönä se on esikaupunkeja pari astetta lämpimämpi",
  },
  "fi/espoo": {
    maakunta: "Uusimaa", seutu: "rannikko", ssa: "Espoossa", n: "Espoon",
    sijainti: "Helsingin länsipuolella, missä Suomenlahden lahdet työntyvät syvälle sisämaahan",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Rannan ja Nuuksion ylänköjen ero näkyy lumessa: ylhäällä hanki pysyy viikkoja pidempään kuin meren rannassa",
    oma2: "Etelälaita saa kesäpäivänä merituulen, kun taas pohjoisosien metsäalueet lämpenevät iltapäivällä selvästi enemmän",
  },
  "fi/vantaa": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Vantaalla", n: "Vantaan",
    sijainti: "Vantaanjoen laaksossa Helsingin pohjoispuolella",
    vesi: "Vantaanjoki", vedenN: "Vantaanjoen",
    oma: "Lentoaseman avoimilla kentillä halla tulee keväällä aikaisemmin kuin rannikolla muutamaa kilometriä etelämpänä",
    oma2: "Jokilaakso kerää selkeinä öinä kylmää ilmaa, ja lukema jää useita asteita ympäröiviä mäkiä matalammaksi",
  },
  "fi/porvoo": {
    maakunta: "Uusimaa", seutu: "saaristo", ssa: "Porvoossa", n: "Porvoon",
    sijainti: "Porvoonjoen suulla, itäisen Suomenlahden saariston reunalla",
    vesi: "Porvoonjoki", vedenN: "Porvoonjoen",
    oma: "Jokisuun ja avomeren välissä sumu nousee syksyisin illalla ja hälvenee vasta aamupäivällä",
    oma2: "Itäinen Suomenlahti jäätyy rannikon edustalta aikaisemmin kuin Helsingin edusta, ja se kääntää loppusyksyn sateet lumeksi",
  },
  "fi/jarvenpaa": {
    maakunta: "Uusimaa", seutu: "jarviseutu", ssa: "Järvenpäässä", n: "Järvenpään",
    sijainti: "Tuusulanjärven pohjoispäässä, pääradan varrella",
    vesi: "Tuusulanjärvi", vedenN: "Tuusulanjärven",
    oma: "Kapea järvi pitää rantavyöhykkeen kesäyöt lämpimämpinä kuin radan toisella puolella olevat pellot",
    oma2: "Peltoaukeat kaupungin ympärillä ovat hallanarkoja, ja ensimmäinen syyspakkanen tulee niille ennen keskustaa",
  },
  "fi/lohja": {
    maakunta: "Uusimaa", seutu: "jarviseutu", ssa: "Lohjalla", n: "Lohjan",
    // Hier ist der See nach dem ORT benannt und nicht umgekehrt — „Lohja liegt am Lohja-See"
    // sagt also nichts, und der Waechter hat es gefangen. Die Lage traegt jetzt den Harju und
    // die Himmelsrichtung; der See steht weiterhin in `vesi`, wo er hingehoert.
    sijainti: "läntisen Uudenmaan harjujaksolla, laajan järvialtaan pohjoisrannalla",
    vesi: "Lohjanjärvi", vedenN: "Lohjanjärven",
    oma: "Harjun hiekka kuivuu nopeasti sateen jälkeen, ja siksi maasto on täällä kuivempi kuin sademäärä antaisi odottaa",
    oma2: "Syvä järvi jäähtyy hitaasti, ja se siirtää ensimmäiset pakkasyöt rannoilla lokakuulle",
  },
  "fi/nurmijarvi": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Nurmijärvellä", n: "Nurmijärven",
    sijainti: "savisten peltolaaksojen keskellä, Helsingistä noin neljäkymmentä kilometriä pohjoiseen",
    oma: "Savikkolaaksot ovat hallanarkoja: kylmä ilma valuu niihin öisin ja lämpötila jää selvästi mäkien lukemia matalammaksi",
    oma2: "Pääkaupunkiseudun lämpösaareke ei yllä tänne, ja ero Helsinkiin kasvaa juuri kirkkaina talviöinä",
  },
  "fi/hyvinkaa": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Hyvinkäällä", n: "Hyvinkään",
    sijainti: "Salpausselän ensimmäisen reunamuodostuman päällä, Uudenmaan korkeimmilla kohdilla",
    oma: "Kaupunki on Salpausselän harjanteella runsaan sadan metrin korkeudella, ja lumi tulee tänne päivää tai paria ennen rannikkoa",
    oma2: "Harjun läpäisevä sora vie sulamisvedet nopeasti alas, joten kevättulvia ei juuri esiinny",
  },
  "fi/tuusula": {
    maakunta: "Uusimaa", seutu: "jarviseutu", ssa: "Tuusulassa", n: "Tuusulan",
    sijainti: "pitkänomaisen järven rannoilla, Hyrylän ja kirkonkylän välissä",
    vesi: "Tuusulanjärvi", vedenN: "Tuusulanjärven",
    oma: "Matala järvi lämpenee kesällä nopeasti ja jäätyy syksyllä aikaisin – molemmat näkyvät rantojen säässä",
    oma2: "Avoimet viljelyaukeat päästävät tuulen esteettä, ja talvella ne kinostuvat ensimmäisinä",
  },
  "fi/kirkkonummi": {
    maakunta: "Uusimaa", seutu: "rannikko", ssa: "Kirkkonummella", n: "Kirkkonummen",
    sijainti: "Suomenlahden rannalla, Porkkalanniemen juurella",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Porkkalan niemi työntyy kauas merelle, ja sen kärjessä tuulee lähes aina kovemmin kuin kuntakeskuksessa",
    oma2: "Meri pitää rannan sulana pitkälle talveen, kun taas pohjoisosien järvet ovat jo jäässä",
  },
  "fi/kerava": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Keravalla", n: "Keravan",
    sijainti: "pääradan varrella Keski-Uudenmaan savilaaksossa",
    vesi: "Keravanjoki", vedenN: "Keravanjoen",
    oma: "Tiivis ruutukaava pitää yöt hieman ympäröiviä peltoja lämpimämpinä, mutta ero kutistuu tuulisella säällä",
    oma2: "Jokilaakso on kapea, ja rankkasateen vedet nousevat siinä nopeammin kuin laajemmissa uomissa",
  },
  "fi/vihti": {
    maakunta: "Uusimaa", seutu: "jarviseutu", ssa: "Vihdissä", n: "Vihdin",
    sijainti: "Hiidenveden rannalla, Nummelan ja kirkonkylän välisellä viljelysseudulla",
    vesi: "Hiidenvesi", vedenN: "Hiidenveden",
    oma: "Hiidenvesi on laaja mutta matala, ja se jäätyy syksyllä aikaisemmin kuin syvemmät naapurijärvet",
    oma2: "Peltolaaksojen pohjat keräävät kylmää ilmaa, ja hallaöinä ero rinteisiin on useita asteita",
  },
  "fi/sipoo": {
    maakunta: "Uusimaa", seutu: "saaristo", ssa: "Sipoossa", n: "Sipoon",
    sijainti: "Helsingin ja Porvoon välissä, itäisen Suomenlahden saaristoon avautuvalla rannikolla",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Rannikon ja sisämaan ero on tässä kunnassa poikkeuksellisen jyrkkä: saaristossa on merisää, pohjoisosissa jo selvä sisämaan sää",
    oma2: "Sipoonkorven metsäalue viilenee selkeinä öinä nopeammin kuin rannikko, ja halla tulee sinne ensin",
  },
  "fi/mantsala": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Mäntsälässä", n: "Mäntsälän",
    sijainti: "Mäntsälänjoen laaksossa, Uudenmaan ja Hämeen rajaseudulla",
    oma: "Laaja peltoaukea ympäröi keskustaa, ja kevään ensimmäiset hallat iskevät siihen ennen metsäisempiä naapureita",
    oma2: "Rannikon lauhdutus ei yllä tänne asti, ja talven kylmimmät yöt jäävät Helsingin lukemia selvästi alemmaksi",
  },
  // DIE BEUGUNG FOLGT DEM ANGEZEIGTEN NAMEN, nicht dem, den finnische Medien schreiben.
  // place-i18n fuehrt fuer diesen Ort KEINEN finnischen Exonym-Eintrag, also druckt die Seite
  // „Raseborg" — und ein Absatz, der darunter „Raaseporissa" sagt, nennt den Ort auf
  // derselben Seite zweimal verschieden. Dasselbe gilt fuer `fi/lansi-turunmaa`.
  "fi/raseborg": {
    maakunta: "Uusimaa", seutu: "saaristo", ssa: "Raseborgissa", n: "Raseborgin",
    sijainti: "Tammisaaren saaristossa, läntisen Uudenmaan rannikolla",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Tammisaaren saaristo on matalaa ja suojaisaa, ja vesi lämpenee siellä kesällä nopeammin kuin avomerellä",
    oma2: "Lounaisrannikko on maan vähälumisimpia seutuja, ja sama sade tulee täällä usein vetenä, kun se sisämaassa tulee lumena",
  },
  "fi/klaukkala": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Klaukkalassa", n: "Klaukkalan",
    sijainti: "Nurmijärven eteläosassa, Luhtajoen peltolaaksojen keskellä",
    oma: "Taajama on kasvanut keskelle viljelyaukeaa, eikä mikään katkaise tuulta pelloilta",
    oma2: "Alavat savimaat pidättävät vettä, ja pitkän sadejakson jälkeen ojat täyttyvät täällä nopeammin kuin harjualueilla",
  },
  "fi/vuosaari": {
    maakunta: "Uusimaa", seutu: "rannikko", ssa: "Vuosaaressa", n: "Vuosaaren",
    sijainti: "Helsingin itäisimmällä niemellä, sataman ja ulkosaariston välissä",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Avoin meri alkaa heti kaupunginosan edustalta, ja tuulen nopeus on täällä säännöllisesti kantakaupunkia suurempi",
    oma2: "Meren läheisyys siirtää ensimmäiset pakkasyöt myöhemmäksi kuin Helsingin pohjoisissa kaupunginosissa",
  },
  "fi/mellunkyla": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Mellunkylässä", n: "Mellunkylän",
    sijainti: "Helsingin koillisosassa, Vartiokylänlahden pohjukan yläpuolisilla kallioilla",
    oma: "Kaupunginosa on rakennettu kallioselänteelle, ja se on selkeänä yönä meren rantaa kylmempi",
    oma2: "Lahden pohjukka jäätyy talvella ennen avomerta, ja silloin merensuojaava vaikutus katoaa päivässä",
  },
  "fi/vartiokyla": {
    maakunta: "Uusimaa", seutu: "rannikko", ssa: "Vartiokylässä", n: "Vartiokylän",
    sijainti: "kapean merenlahden pohjukassa Helsingin itäosassa",
    vesi: "Vartiokylänlahti", vedenN: "Vartiokylänlahden",
    oma: "Kapea lahti kanavoi tuulen etelä-pohjoissuuntaiseksi, ja se näkyy rantojen tuulilukemissa",
    oma2: "Matala lahtivesi lämpenee kesäkuussa nopeasti ja on uimakelpoinen ennen avomerta",
  },

  // ── Pirkanmaa ────────────────────────────────────────────────────────────────────────────
  "fi/tampere": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Tampereella", n: "Tampereen",
    sijainti: "Näsijärven ja Pyhäjärven välisellä kannaksella",
    vesi: "Näsijärvi", vedenN: "Näsijärven",
    oma: "Kaksi järveä ja niiden välinen koski pitävät ilman kosteana, ja syysaamuina sumu nousee kannakselle ensimmäisenä",
    oma2: "Järvien väliin puristuva tuuli kääntyy usein kannaksen suuntaiseksi, ja se ohjaa kesäkuurojen kulkua",
  },
  "fi/nokia": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Nokialla", n: "Nokian",
    sijainti: "Pyhäjärven ja Kulovedon välisen virran varrella",
    vesi: "Pyhäjärvi", vedenN: "Pyhäjärven",
    oma: "Virta pysyy sulana pakkasilla, ja sen yllä nousee talvella höyrysumua, joka ajoittain peittää rantatiet",
    oma2: "Vesistöjen välinen kannas on kapea, ja sateen määrä vaihtelee täällä lyhyelläkin matkalla",
  },
  "fi/kangasala": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Kangasalla", n: "Kangasalan",
    sijainti: "Roineen ja Längelmäveden välisellä harjujaksolla",
    vesi: "Roine", vedenN: "Roineen",
    oma: "Harjujakso kohoaa järvien väliin, ja sen laelta mitataan tuulta, joka ei tunnu lainkaan rantatasolla",
    oma2: "Syviä järviä on joka puolella, ja ne pitävät syksyn ensimmäiset pakkaset poissa pari viikkoa pidempään kuin sisämaassa keskimäärin",
  },
  "fi/ylojarvi": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Ylöjärvellä", n: "Ylöjärven",
    sijainti: "Näsijärven länsipuolella, Ylöjärvenharjun ja laajojen metsien välissä",
    vesi: "Näsijärvi", vedenN: "Näsijärven",
    oma: "Kunta ulottuu kauas pohjoiseen, ja sen pohjoisosissa lumi tulee aiemmin ja lähtee myöhemmin kuin keskustaajamassa",
    oma2: "Harjun sorapohja kuivuu nopeasti, ja metsäpalovaara nousee täällä aikaisemmin kuin savimailla",
  },
  "fi/lempaala": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Lempäälässä", n: "Lempäälän",
    sijainti: "Vanajaveden ja Pyhäjärven välisen kannaksen kapeimmalla kohdalla",
    vesi: "Vanajavesi", vedenN: "Vanajaveden",
    oma: "Kanava ja kapea kannas pitävät vesistöt liikkeessä, eikä jää synny täällä yhtä aikaisin kuin suojaisemmissa lahdissa",
    oma2: "Kaksi järviallasta vastakkain tasoittaa lämpötilaa, ja kesäyöt jäävät lauhemmiksi kuin metsien keskellä",
  },
  "fi/pirkkala": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Pirkkalassa", n: "Pirkkalan",
    sijainti: "Pyhäjärven rannalla, lentoaseman ja Tampereen välissä",
    vesi: "Pyhäjärvi", vedenN: "Pyhäjärven",
    oma: "Lentoaseman avokenttä jäähtyy selkeänä yönä nopeasti, ja siellä mitataan usein seudun alimmat lukemat",
    oma2: "Järven selkä avautuu lounaaseen, ja sieltä tulevat sadekuurot saapuvat tänne ilman esteitä",
  },
  "fi/sastamala": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Sastamalassa", n: "Sastamalan",
    sijainti: "Rautaveden rannalla, Kokemäenjoen vesistön yläjuoksulla",
    vesi: "Rautavesi", vedenN: "Rautaveden",
    oma: "Kaupunki koostuu useista kirkonkylistä laajalla alueella, ja sää vaihtelee niiden välillä enemmän kuin yhden taajaman sisällä",
    oma2: "Vesistöreitti kerää valumavedet laajalta alueelta, ja kevättulvan huippu tulee tänne päiviä myöhemmin kuin latvoille",
  },
  "fi/valkeakoski": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Valkeakoskella", n: "Valkeakosken",
    sijainti: "Mallasveden ja Vanajaveden välisen kosken partaalla",
    vesi: "Mallasvesi", vedenN: "Mallasveden",
    oma: "Koski pitää uoman sulana talvellakin, ja sen yllä nousee pakkasaamuina sumu, joka ei ulotu kauas rannasta",
    oma2: "Kaupunki on järvien välissä kapealla kannaksella, ja tuuli kiihtyy siinä kuin suppilossa",
  },

  // ── Varsinais-Suomi ──────────────────────────────────────────────────────────────────────
  "fi/turku": {
    maakunta: "Varsinais-Suomi", seutu: "saaristo", ssa: "Turussa", n: "Turun",
    sijainti: "Aurajoen suulla, Saaristomeren porttina",
    vesi: "Aurajoki", vedenN: "Aurajoen",
    oma: "Saariston rikkonainen rannikko hajottaa merituulen, ja sää voi vaihtua muutaman kilometrin matkalla",
    oma2: "Lounaisrannikko on maan aikaisin keväässä: lumi sulaa täällä viikkoja ennen sisämaata",
  },
  "fi/kaarina": {
    maakunta: "Varsinais-Suomi", seutu: "saaristo", ssa: "Kaarinassa", n: "Kaarinan",
    sijainti: "Turun itäpuolella, Airiston pohjukkaan laskevilla savimailla",
    vesi: "Airisto", vedenN: "Airiston",
    oma: "Airiston selkä avautuu etelään, ja syysmyrskyt tuntuvat rannoilla selvästi voimakkaampina kuin sisämaassa",
    oma2: "Savimaat pidättävät kosteutta, ja aamusumu viipyy niiden yllä pidempään kuin kallioisilla rannoilla",
  },
  "fi/raisio": {
    maakunta: "Varsinais-Suomi", seutu: "rannikko", ssa: "Raisiossa", n: "Raision",
    sijainti: "matalassa jokilaaksossa Turun ja Naantalin välissä",
    oma: "Jokilaakso on matala ja avoin merelle, ja läntinen tuuli työntää sitä pitkin kosteaa ilmaa sisämaahan",
    oma2: "Peltoaukeat jäähtyvät selkeinä öinä nopeasti, ja halla tulee niille ennen kaupungin keskustaa",
  },
  "fi/salo": {
    maakunta: "Varsinais-Suomi", seutu: "sisamaa", ssa: "Salossa", n: "Salon",
    sijainti: "laajassa jokilaaksossa, lyhyen matkan päässä Halikonlahdelta",
    vesi: "Salonjoki", vedenN: "Salonjoen",
    oma: "Laaja jokilaakso on hallanarkaa viljelysseutua, ja kevätyön kylmin lukema mitataan sen pohjalta",
    oma2: "Merenlahti alkaa parinkymmenen kilometrin päästä, ja etelätuuli tuo sen yli leudon ilman talvellakin",
  },
  "fi/naantali": {
    maakunta: "Varsinais-Suomi", seutu: "saaristo", ssa: "Naantalissa", n: "Naantalin",
    sijainti: "suojaisan salmen rannalla, Saaristomeren sisäreunalla",
    vesi: "Naantalinsalmi", vedenN: "Naantalinsalmen",
    oma: "Salmi on suojaisa, ja vesi lämpenee siinä kesäkuussa nopeammin kuin ulkosaaristossa",
    oma2: "Saarten rivistö pysäyttää lounaismyrskyn pahimman voiman ennen kuin se saavuttaa vanhan kaupungin",
  },
  "fi/lieto": {
    maakunta: "Varsinais-Suomi", seutu: "sisamaa", ssa: "Liedossa", n: "Liedon",
    sijainti: "Aurajoen keskijuoksulla, Turusta koilliseen",
    vesi: "Aurajoki", vedenN: "Aurajoen",
    oma: "Jokilaakson savikot ovat maan vanhinta viljelysseutua, ja niiden yllä halla iskee aikaisemmin kuin rannikolla",
    oma2: "Etäisyys merelle on vain parikymmentä kilometriä, mutta se riittää tekemään talvesta kylmemmän kuin Turussa",
  },
  "fi/lansi-turunmaa": {
    maakunta: "Varsinais-Suomi", seutu: "saaristo", ssa: "Länsi-Turunmaalla", n: "Länsi-Turunmaan",
    sijainti: "Saaristomeren sisäsaaristossa, useiden saarten ja salmien muodostamalla alueella",
    vesi: "Saaristomeri", vedenN: "Saaristomeren",
    oma: "Vesi ympäröi taajamaa joka suunnalta, ja se pitää vuorokauden lämpötilaerot pienempinä kuin missään mantereella",
    oma2: "Jään tulo ja lähtö ratkaisevat täällä liikenteen, ja salmet jäätyvät eri aikaan kuin avoimet selät",
  },

  // ── Pohjois-Pohjanmaa ja Lappi ───────────────────────────────────────────────────────────
  "fi/oulu": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "rannikko", ssa: "Oulussa", n: "Oulun",
    sijainti: "Oulujoen suulla Perämeren pohjukassa",
    vesi: "Perämeri", vedenN: "Perämeren",
    oma: "Perämeri jäätyy talvella umpeen, ja jään yli puhaltava tuuli tekee pakkasesta purevamman kuin mittari näyttää",
    oma2: "Kesäkuussa aurinko käy horisontin alla vain pari tuntia, eikä yö ehdi viilentyä samalla tavalla kuin etelässä",
  },
  "fi/raahe": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "rannikko", ssa: "Raahessa", n: "Raahen",
    sijainti: "Perämeren rannalla, matalien hiekkarantojen ja saarten suojassa",
    vesi: "Perämeri", vedenN: "Perämeren",
    oma: "Matala rannikko työntää jään keväällä kasoiksi rantaan, ja se viilentää ilmaa vielä toukokuussa",
    oma2: "Lounaistuuli saa pitkän matkan avoimen meren yli, ja se nostaa tuulilukemat täällä korkeammiksi kuin sisämaassa",
  },
  "fi/ylivieska": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "lakeus", ssa: "Ylivieskassa", n: "Ylivieskan",
    sijainti: "Kalajoen varrella, Pohjanmaan lakeuden ja vaarojen rajamailla",
    vesi: "Kalajoki", vedenN: "Kalajoen",
    oma: "Kalajoen kevättulva on seudun näkyvin sääilmiö, ja sen ajoitus riippuu lumen sulamisnopeudesta latvoilla",
    oma2: "Lakeus on avoin joka suuntaan, ja talvella tuuli kinostaa teitä umpeen nopeammin kuin metsäisemmillä seuduilla",
  },
  "fi/haukipudas": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "rannikko", ssa: "Haukiputaalla", n: "Haukiputaan",
    sijainti: "Kiiminkijoen suulla Perämeren rannalla, Oulun pohjoispuolella",
    vesi: "Kiiminkijoki", vedenN: "Kiiminkijoen",
    oma: "Jokisuu ja meri kohtaavat tässä, ja kevään jäiden lähtö näkyy rannoilla ennen kuin se näkyy ylempänä joella",
    oma2: "Rannikko on avoin lännelle, eikä mikään pysäytä merituulta ennen taajamaa",
  },
  "fi/rovaniemi": {
    maakunta: "Lappi", seutu: "tunturi", ssa: "Rovaniemellä", n: "Rovaniemen",
    sijainti: "Kemijoen ja Ounasjoen yhtymäkohdassa, napapiirin tuntumassa",
    vesi: "Kemijoki", vedenN: "Kemijoen",
    oma: "Napapiiri kulkee kaupungin pohjoispuolelta, ja siksi aurinko ei kesäkuussa laske lainkaan muutamaan vuorokauteen",
    oma2: "Kahden suuren joen yhtymäkohdassa kevättulva on seudun merkittävin sääriski, ja sen huippu osuu toukokuun alkuun",
  },
  "fi/tornio": {
    maakunta: "Lappi", seutu: "rannikko", ssa: "Torniossa", n: "Tornion",
    sijainti: "Tornionjoen suulla Perämeren pohjoiskärjessä, Ruotsin rajalla",
    vesi: "Tornionjoki", vedenN: "Tornionjoen",
    oma: "Tornionjoki on Euroopan pisin vapaana virtaava joki, ja sen jääpadot nostavat kevättulvan nopeasti",
    oma2: "Perämeren pohjukassa jää kestää toukokuulle, ja se pitää kevään viileänä vielä silloin, kun sisämaassa on jo lämmintä",
  },
  "fi/kemi": {
    maakunta: "Lappi", seutu: "rannikko", ssa: "Kemissä", n: "Kemin",
    sijainti: "Kemijoen suulla Perämeren pohjukassa",
    vesi: "Kemijoki", vedenN: "Kemijoen",
    oma: "Perämeren pohjukka jäätyy täällä ensimmäisenä ja sulaa viimeisenä, ja jääpeite muuttaa rannikon sään sisämaan säähän",
    oma2: "Jokisuu ja satama pitävät ilman kosteana, ja pakkasella sen yllä nousee jäätävää merisumua",
  },

  // ── Keski-Suomi, Savo ja Karjala ─────────────────────────────────────────────────────────
  "fi/jyvaskyla": {
    maakunta: "Keski-Suomi", seutu: "jarviseutu", ssa: "Jyväskylässä", n: "Jyväskylän",
    sijainti: "Jyväsjärven rannalla, Päijänteen pohjoispäässä",
    vesi: "Päijänne", vedenN: "Päijänteen",
    oma: "Kaupunki on rakennettu jyrkkien harjujen väliin, ja rinteiden ja rantojen lämpötilaero on selkeänä yönä useita asteita",
    oma2: "Päijänne on syvä ja jäähtyy hitaasti, ja se siirtää järven pohjoispään jäätymisen joulukuulle",
  },
  "fi/jamsa": {
    maakunta: "Keski-Suomi", seutu: "jarviseutu", ssa: "Jämsässä", n: "Jämsän",
    sijainti: "Jämsänjoen laaksossa, Päijänteen länsirannan tuntumassa",
    vesi: "Päijänne", vedenN: "Päijänteen",
    oma: "Himoksen rinteet kohoavat kaupungin eteläpuolella, ja lumi säilyy niillä keväällä viikkoja laaksoa pidempään",
    oma2: "Kapea jokilaakso kerää kylmää ilmaa, ja pakkasyön alin lukema mitataan sen pohjalta",
  },
  "fi/laukaa": {
    maakunta: "Keski-Suomi", seutu: "jarviseutu", ssa: "Laukaassa", n: "Laukaan",
    sijainti: "Kuusaankosken partaalla, Saraaveden ja Leppäveden välissä",
    vesi: "Leppävesi", vedenN: "Leppäveden",
    oma: "Koskien ketju pitää uomat sulina pakkasilla, ja niiden yllä kohoaa talvella pysyvä höyrysumu",
    oma2: "Järvien ja metsien vuorottelu tekee sademäärästä paikallista, ja kuuro voi ohittaa taajaman kokonaan",
  },
  "fi/aanekoski": {
    maakunta: "Keski-Suomi", seutu: "jarviseutu", ssa: "Äänekoskella", n: "Äänekosken",
    sijainti: "Kuhnamon rannalla, Keski-Suomen reittivesien solmukohdassa",
    vesi: "Kuhnamo", vedenN: "Kuhnamon",
    oma: "Reittivedet virtaavat kaupungin läpi, eikä jää synny niiden koskipaikkoihin edes kovilla pakkasilla",
    oma2: "Sisämaan asema pohjoisessa Keski-Suomessa tekee talvesta selvästi Jyväskylää kylmemmän",
  },
  "fi/kuopio": {
    maakunta: "Pohjois-Savo", seutu: "jarviseutu", ssa: "Kuopiossa", n: "Kuopion",
    sijainti: "Kallaveden saarten keskellä, Puijon vaaran juurella",
    vesi: "Kallavesi", vedenN: "Kallaveden",
    oma: "Puijo kohoaa yli sadan metrin korkeuteen kaupungin vierellä, ja sen laella tuulee silloinkin, kun torilla on tyyntä",
    oma2: "Kallavesi ympäröi keskustaa lähes joka suunnalta, ja sen jäätyminen joulukuussa muuttaa kaupungin sään kerralla sisämaan säähän",
  },
  "fi/iisalmi": {
    maakunta: "Pohjois-Savo", seutu: "jarviseutu", ssa: "Iisalmessa", n: "Iisalmen",
    sijainti: "Porovedon rannalla, Ylä-Savon reittivesien varrella",
    vesi: "Porovesi", vedenN: "Porovedon",
    oma: "Ylä-Savon asema sisämaassa tekee talvesta pitkän, ja lumipeite kestää täällä viikkoja Kuopiota pidempään",
    oma2: "Matalat reittivedet jäätyvät aikaisin, eikä järvi enää tasoita pakkasia tammikuussa",
  },
  "fi/varkaus": {
    maakunta: "Pohjois-Savo", seutu: "jarviseutu", ssa: "Varkaudessa", n: "Varkauden",
    sijainti: "Huruslahden rannalla, Saimaan ja Kallaveden reitin välissä",
    vesi: "Huruslahti", vedenN: "Huruslahden",
    oma: "Kapea lahti ja kanava pitävät vettä liikkeessä, ja jää on siinä ohuempi kuin avoimilla selillä",
    oma2: "Teollisuusalueen lämpö näkyy pakkasaamuina sumuna, joka viipyy kaupungin yllä pidempään kuin maaseudulla",
  },
  "fi/siilinjarvi": {
    maakunta: "Pohjois-Savo", seutu: "jarviseutu", ssa: "Siilinjärvellä", n: "Siilinjärven",
    sijainti: "Kallaveden pohjoispäässä, Kuopion pohjoispuolella",
    vesi: "Kallavesi", vedenN: "Kallaveden",
    oma: "Kallaveden pohjoispää on matalampi kuin Kuopion edusta, ja se jäätyy pari viikkoa aikaisemmin",
    oma2: "Avoimet vaarojen väliset laaksot keräävät kylmää ilmaa, ja hallaöinä ero rinteisiin on tuntuva",
  },
  "fi/joensuu": {
    maakunta: "Pohjois-Karjala", seutu: "vaara", ssa: "Joensuussa", n: "Joensuun",
    sijainti: "Pielisjoen suulla Pyhäselän pohjoispäässä",
    vesi: "Pielisjoki", vedenN: "Pielisjoen",
    oma: "Itäisin suuri kaupunki saa talvella lunta idästä tulevista kuuroista, joita rannikko ei näe lainkaan",
    oma2: "Pyhäselkä avautuu etelään, ja sen yli puhaltava tuuli nostaa rantojen tuulilukemat selvästi metsien yläpuolelle",
  },
  "fi/kontiolahti": {
    maakunta: "Pohjois-Karjala", seutu: "vaara", ssa: "Kontiolahdella", n: "Kontiolahden",
    sijainti: "Höytiäisen ja Pielisjoen välissä, vaarojen reunamalla",
    vesi: "Höytiäinen", vedenN: "Höytiäisen",
    oma: "Vaarojen rinteille kertyy lunta niin luotettavasti, että hiihtokausi alkaa täällä ennen muuta Etelä-Suomea",
    oma2: "Höytiäinen on syvä ja kirkas, ja se jäätyy myöhemmin kuin seudun matalat lammet",
  },
  "fi/kajaani": {
    maakunta: "Kainuu", seutu: "vaara", ssa: "Kajaanissa", n: "Kajaanin",
    sijainti: "Oulujärven itäpäässä, kosken partaalla",
    vesi: "Oulujärvi", vedenN: "Oulujärven",
    oma: "Oulujärvi on niin laaja, että se käyttäytyy kuin sisämeri: syksyllä se lämmittää rantoja, keväällä se viivyttää lämpenemistä",
    oma2: "Kainuun vaaramaasto nostaa sateet ylös, ja lumen syvyys on täällä talvella maan suurimpia",
  },
  "fi/lappeenranta": {
    maakunta: "Etelä-Karjala", seutu: "jarviseutu", ssa: "Lappeenrannassa", n: "Lappeenrannan",
    sijainti: "Saimaan eteläpäässä, Salpausselän harjanteen päällä",
    vesi: "Saimaa", vedenN: "Saimaan",
    oma: "Kaupunki on Salpausselän harjanteella Saimaan rannalla, ja korkeusero rantaan tekee tuulesta harjulla tuntuvasti kovemman",
    oma2: "Saimaa on niin suuri, että sen jäätyminen muuttaa koko seudun talven: sitä ennen ilma on kostea, sen jälkeen kuiva ja kylmä",
  },
  "fi/imatra": {
    maakunta: "Etelä-Karjala", seutu: "jarviseutu", ssa: "Imatralla", n: "Imatran",
    sijainti: "Vuoksen varrella, aivan itärajan tuntumassa",
    vesi: "Vuoksi", vedenN: "Vuoksen",
    oma: "Vuoksi virtaa kaupungin läpi eikä jäädy, ja sen yllä nousee kovilla pakkasilla paksu höyrysumu",
    oma2: "Itäinen sijainti tuo tänne mantereisen talven, ja pakkasjaksot ovat pidempiä kuin yhtä pohjoisessa rannikolla",
  },
  "fi/mikkeli": {
    maakunta: "Etelä-Savo", seutu: "jarviseutu", ssa: "Mikkelissä", n: "Mikkelin",
    sijainti: "Saimaan luoteisen altaan pohjukassa, harjujen ympäröimänä",
    vesi: "Saimaa", vedenN: "Saimaan",
    oma: "Altaan pohjukka on suojaisa, ja tyyniä pakkasaamuja on täällä enemmän kuin avoimilla Saimaan selillä",
    oma2: "Harjut ympäröivät kaupunkia, ja niiden väliin jäävä laakso kerää selkeinä öinä kylmää ilmaa",
  },
  "fi/savonlinna": {
    maakunta: "Etelä-Savo", seutu: "jarviseutu", ssa: "Savonlinnassa", n: "Savonlinnan",
    sijainti: "Kyrönsalmen rannoilla, keskellä Saimaan saaristoa",
    vesi: "Saimaa", vedenN: "Saimaan",
    oma: "Kyrönsalmen virtaus on niin voimakas, ettei salmi jäädy, ja sen yllä on talvella lähes aina sumua",
    oma2: "Vettä on joka puolella, ja se pitää kesäyöt lämpimämpinä kuin missään muualla Itä-Suomessa",
  },
  "fi/pieksamaki": {
    maakunta: "Etelä-Savo", seutu: "jarviseutu", ssa: "Pieksämäellä", n: "Pieksämäen",
    sijainti: "Pieksäjärven rannalla, Savon vedenjakajaseudulla",
    vesi: "Pieksäjärvi", vedenN: "Pieksäjärven",
    oma: "Kaupunki on vedenjakajalla, ja siksi sen järvet ovat pieniä eivätkä tasoita lämpötilaa samalla tavalla kuin Saimaan rannoilla",
    oma2: "Korkea sijainti sisämaassa tekee yöpakkasista aikaisia, ja ensimmäinen halla tulee tänne ennen Mikkeliä",
  },

  // ── Häme, Päijät-Häme ja Kymenlaakso ─────────────────────────────────────────────────────
  "fi/lahti": {
    maakunta: "Päijät-Häme", seutu: "jarviseutu", ssa: "Lahdessa", n: "Lahden",
    sijainti: "Salpausselän rinteellä Vesijärven eteläpäässä",
    vesi: "Vesijärvi", vedenN: "Vesijärven",
    oma: "Salpausselän rinne nousee kaupungin eteläpuolella, ja hiihtokausi alkaa sen päällä aiemmin kuin rannikolla",
    oma2: "Vesijärven selkä avautuu pohjoiseen, ja sen yli tuleva viima tuntuu satamassa kovempana kuin harjun takana",
  },
  "fi/heinola": {
    maakunta: "Päijät-Häme", seutu: "jarviseutu", ssa: "Heinolassa", n: "Heinolan",
    sijainti: "Jyrängönvirran partaalla, Ruotsalaisen ja Konniveden välissä",
    vesi: "Konnivesi", vedenN: "Konniveden",
    oma: "Virta ei jäädy, ja sen yllä on pakkasaamuina sumu, joka näkyy kaupungin keskustassa asti",
    oma2: "Kaupunki on kahden suuren järven välissä, ja ne pitävät syksyn ensimmäiset pakkaset poissa muuta Päijät-Hämettä pidempään",
  },
  "fi/orimattila": {
    maakunta: "Päijät-Häme", seutu: "sisamaa", ssa: "Orimattilassa", n: "Orimattilan",
    sijainti: "Porvoonjoen yläjuoksulla, Salpausselän eteläpuolisilla viljelysmailla",
    vesi: "Porvoonjoki", vedenN: "Porvoonjoen",
    oma: "Salpausselän eteläpuoli on laajaa viljelysaukeaa, ja halla iskee sinne aikaisemmin kuin harjun pohjoispuolelle",
    oma2: "Joen yläjuoksu on kapea, ja rankkasateen jälkeen vesi nousee siinä nopeasti",
  },
  "fi/hollola": {
    maakunta: "Päijät-Häme", seutu: "jarviseutu", ssa: "Hollolassa", n: "Hollolan",
    sijainti: "Vesijärven länsirannalla, Salpausselän ja Tiirismaan kupeessa",
    vesi: "Vesijärvi", vedenN: "Vesijärven",
    oma: "Tiirismaa on Etelä-Suomen korkein kohta, ja sen laella lunta on talvella selvästi enemmän kuin järven rannassa",
    oma2: "Harjun ja järven välinen kapea vyöhyke saa kesällä järvituulen, joka ei yllä sisämaan puolelle",
  },
  "fi/hameenlinna": {
    maakunta: "Kanta-Häme", seutu: "jarviseutu", ssa: "Hämeenlinnassa", n: "Hämeenlinnan",
    sijainti: "Vanajaveden rannalla, Hämeen harjujen keskellä",
    vesi: "Vanajavesi", vedenN: "Vanajaveden",
    oma: "Vanajaveden kapea allas kulkee kaupungin läpi, ja sen rannoilla sumu nousee syksyisin iltaa myöten",
    oma2: "Aulangon harjualue kohoaa kaupungin pohjoispuolella, ja sen laella tuuli on järven pintaa voimakkaampi",
  },
  "fi/riihimaki": {
    maakunta: "Kanta-Häme", seutu: "sisamaa", ssa: "Riihimäellä", n: "Riihimäen",
    sijainti: "Salpausselän reunamuodostuman päällä, pääradan risteyksessä",
    oma: "Kaupunki on Salpausselän harjanteella, ja lumiraja kulkee talvella usein juuri sen kohdalla",
    oma2: "Harjun sora vie vedet nopeasti alas, ja siksi pitkäkin sadejakso näkyy täällä ojissa vähemmän kuin savimailla",
  },
  "fi/janakkala": {
    maakunta: "Kanta-Häme", seutu: "jarviseutu", ssa: "Janakkalassa", n: "Janakkalan",
    sijainti: "Kernaalanjärven rannalla, Turengin ja Tervakosken taajamien välissä",
    vesi: "Kernaalanjärvi", vedenN: "Kernaalanjärven",
    oma: "Matala järvi lämpenee kesällä nopeasti, ja sen ympärillä on hellepäivinä muuta Hämettä lämpimämpää",
    oma2: "Viljelyaukeat ovat laajoja ja hallanarkoja, ja ensimmäinen syyshalla tulee niille ennen taajamia",
  },
  "fi/forssa": {
    maakunta: "Kanta-Häme", seutu: "sisamaa", ssa: "Forssassa", n: "Forssan",
    sijainti: "Loimijoen varrella, Lounais-Hämeen viljelylakeudella",
    vesi: "Loimijoki", vedenN: "Loimijoen",
    oma: "Lounais-Hämeen lakeus on avoin ja hallanarkaa viljelysmaata, ja kevätyöt ovat täällä kylmempiä kuin metsäisemmillä naapuriseuduilla",
    oma2: "Loimijoki kerää vetensä laajalta peltoalueelta, ja kevättulva nousee siinä nopeasti",
  },
  "fi/kouvola": {
    maakunta: "Kymenlaakso", seutu: "sisamaa", ssa: "Kouvolassa", n: "Kouvolan",
    sijainti: "Kymijoen varrella Salpausselän eteläpuolella",
    vesi: "Kymijoki", vedenN: "Kymijoen",
    oma: "Kymijoki virtaa kaupungin läpi koskina, jotka eivät jäädy, ja niiden yllä nousee pakkasaamuina sumu",
    oma2: "Salpausselkä kulkee kaupungin pohjoispuolitse, ja lumitilanne on harjun kahta puolta usein erilainen",
  },
  "fi/kotka": {
    maakunta: "Kymenlaakso", seutu: "saaristo", ssa: "Kotkassa", n: "Kotkan",
    sijainti: "Kymijoen suistossa saarella, Suomenlahden rannalla",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Keskusta on saarella, ja meri ympäröi sitä kolmelta suunnalta – syysmyrskyt tuntuvat täällä ennen muuta Kymenlaaksoa",
    oma2: "Kymijoen suisto tuo makeaa vettä mereen, ja se jäätyy rannan tuntumassa ennen avomerta",
  },
  "fi/hamina": {
    maakunta: "Kymenlaakso", seutu: "saaristo", ssa: "Haminassa", n: "Haminan",
    sijainti: "matalan merenlahden pohjukassa, itäisen Suomenlahden saariston suojassa",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Lahden pohjukka on matala ja suojaisa, ja se jäätyy aikaisemmin kuin ulkosaariston selät",
    oma2: "Itätuuli saa pitkän matkan Suomenlahden yli, ja se nostaa täällä vedenkorkeutta enemmän kuin lännessä",
  },

  // ── Satakunta ja Pohjanmaa ───────────────────────────────────────────────────────────────
  "fi/pori": {
    maakunta: "Satakunta", seutu: "rannikko", ssa: "Porissa", n: "Porin",
    sijainti: "Kokemäenjoen suistossa, Selkämeren rannalla",
    vesi: "Kokemäenjoki", vedenN: "Kokemäenjoen",
    oma: "Kokemäenjoen suisto on Pohjoismaiden laajin, ja jääpato siinä on kaupungin vakavin tulvariski",
    oma2: "Yyterin dyynit ja avoin Selkämeri alkavat heti kaupungin takaa, ja merituuli kääntää helteisen iltapäivän viileäksi",
  },
  "fi/rauma": {
    maakunta: "Satakunta", seutu: "saaristo", ssa: "Raumalla", n: "Rauman",
    sijainti: "Selkämeren rannalla, matalan saariston suojassa",
    vesi: "Selkämeri", vedenN: "Selkämeren",
    oma: "Matala saaristo pysäyttää aallokon mutta ei tuulta, ja länsimyrsky tuntuu vanhassa kaupungissa täydellä voimalla",
    oma2: "Selkämeri on avoin pohjoiseen, ja sen yli tuleva kylmä ilma pitää kevään viileänä toukokuulle",
  },
  "fi/vaasa": {
    maakunta: "Pohjanmaa", seutu: "rannikko", ssa: "Vaasassa", n: "Vaasan",
    sijainti: "Merenkurkun rannalla, Pohjanlahden kapeimmalla kohdalla",
    vesi: "Merenkurkku", vedenN: "Merenkurkun",
    oma: "Merenkurkku on niin matala, että maankohoaminen muuttaa rantaviivaa yhä, ja sama mataluus jäädyttää sen talvella kokonaan",
    oma2: "Kaupunki on maan aurinkoisimpia: avoin rannikko pitää pilvet liikkeessä eivätkä ne jää paikalleen kuten sisämaassa",
  },
  "fi/pietarsaari": {
    maakunta: "Pohjanmaa", seutu: "rannikko", ssa: "Pietarsaaressa", n: "Pietarsaaren",
    sijainti: "Luodon saariston suojassa, Pohjanlahden rannalla",
    vesi: "Pohjanlahti", vedenN: "Pohjanlahden",
    oma: "Saaristo on matalaa ja kapeaa, ja se suojaa satamaa aallokolta muttei lännentuulelta",
    oma2: "Tasainen rannikko ei pysäytä mitään, ja talvella lumi kinostuu avoimille peltoaukeille teiden poikki",
  },
  "fi/seinajoki": {
    maakunta: "Etelä-Pohjanmaa", seutu: "lakeus", ssa: "Seinäjoella", n: "Seinäjoen",
    sijainti: "Seinäjoen varrella, Etelä-Pohjanmaan lakeuden keskellä",
    vesi: "Seinäjoki", vedenN: "Seinäjoen",
    oma: "Lakeus on puuton ja avoin joka suuntaan, ja siksi tuulen nopeus on täällä sisämaan kaupungiksi poikkeuksellisen suuri",
    oma2: "Kevättulva on seudun oma sääilmiö: tasainen maasto ei johda vesiä pois, ja pellot jäävät veden alle päiviksi",
  },
  "fi/kurikka": {
    maakunta: "Etelä-Pohjanmaa", seutu: "lakeus", ssa: "Kurikassa", n: "Kurikan",
    sijainti: "Kyrönjoen varrella, Etelä-Pohjanmaan viljelylakeudella",
    vesi: "Kyrönjoki", vedenN: "Kyrönjoen",
    oma: "Kyrönjoen tulva nousee keväällä nopeasti, koska lakeudella ei ole järviä pidättämässä sulamisvesiä",
    oma2: "Avoin peltomaisema jäähtyy selkeinä öinä nopeasti, ja halla iskee tänne aikaisemmin kuin metsäisille seuduille",
  },
  "fi/kauhava": {
    maakunta: "Etelä-Pohjanmaa", seutu: "lakeus", ssa: "Kauhavalla", n: "Kauhavan",
    sijainti: "Lapuanjoen varrella, pohjalaisella viljelylakeudella",
    vesi: "Lapuanjoki", vedenN: "Lapuanjoen",
    oma: "Lapuanjoen vesistössä on vähän järviä, ja siksi sade näkyy joen korkeudessa jo saman vuorokauden aikana",
    oma2: "Lakeuden yli puhaltava tuuli ei kohtaa mitään estettä, ja se kinostaa talvella tiet umpeen tuulisina päivinä",
  },
  "fi/loimaa": {
    maakunta: "Varsinais-Suomi", seutu: "sisamaa", ssa: "Loimaalla", n: "Loimaan",
    sijainti: "Loimijoen varrella, Varsinais-Suomen viljelylakeudella",
    vesi: "Loimijoki", vedenN: "Loimijoen",
    oma: "Loimaan seutu on yhtenäistä viljelylakeutta, ja hallaöinä sen yllä on kylmempää kuin merellisessä Turussa",
    oma2: "Savimaa pidättää vettä, ja pitkän sadejakson jälkeen pellot kuivuvat täällä hitaasti",
  },
  // ── ZWEITE CHARGE, 09.10.2026: DIE VERWALTUNGSSITZE UNTER 20.000 ─────────────────────────
  //
  // Die erste Charge zog die Grenze bei PRIMARY_CITY_MIN_POP (20.000). Das war zu eng: die
  // Hauptseite kennt neben der Einwohnerschranke die VERWALTUNGSSITZ-AUSNAHME, und die ist
  // in Finnland kein Randfall. `primaryCityRobots` ruft `cityIndexRobots(…, seatExemption:
  // true)`, und `ADMIN_SEAT_CODES` enthaelt PPLA3 — den Code, den praktisch jede finnische
  // Gemeinde traegt.
  //
  // An der Produktion nachgesehen statt aus dem Quelltext geschlossen: /fi/weather/finland/
  // kuusamo, /sodankyla, /inari und /kittila tragen am 09.10.2026 KEIN robots-Meta. Sie sind
  // also indexierbar, obwohl keiner von ihnen 15.000 Einwohner hat.
  //
  // Von 119 gesondeten Orten unter 15.100 sind 74 Verwaltungssitze. Diese Charge nimmt davon
  // 32: alle 22 ueber 10.000, dazu Hanko und die neun Sitze Lapplands, Kainuus und
  // Nordkareliens, deren Nachfrage gemessen ist (revontulet, lumitilanne, hiihtoladut). Die
  // restlichen 42 sind kleiner als 10.000 und liegen im Sueden — sie bleiben offen, und das
  // ist eine Mengenentscheidung, keine Aussage ueber ihren Wert.
  "fi/kuusamo": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "vaara", ssa: "Kuusamossa", n: "Kuusamon",
    sijainti: "Koillismaan vaarojen keskellä, lähellä Venäjän rajaa",
    vesi: "Kitkajärvi", vedenN: "Kitkajärven",
    oma: "Rukan rinteet kohoavat kirkonkylän pohjoispuolella, ja lumi tulee niille lokakuussa ja lähtee vasta toukokuussa",
    oma2: "Vaarojen väliset laaksot keräävät kylmää ilmaa, ja pakkasyön alin lukema mitataan niiden pohjalta eikä rinteiltä",
  },
  "fi/uusikaupunki": {
    // DIE BOESESTE BEUGUNG DER GANZEN TABELLE: beide Glieder des Namens beugen sich.
    // „Uusikaupunki" wird im Inessiv zu „UudessaKAUPUNGISSA" und im Genitiv zu
    // „UudenKAUPUNGIN". Eine Vorlage, die „-ssa" anhaengt, schriebe „Uusikaupunkissa".
    maakunta: "Varsinais-Suomi", seutu: "saaristo", ssa: "Uudessakaupungissa", n: "Uudenkaupungin",
    sijainti: "Selkämeren rannalla, matalan ulkosaariston suojassa",
    vesi: "Selkämeri", vedenN: "Selkämeren",
    oma: "Matala saaristo jäätyy talvella aikaisin, ja jääpeite muuttaa rannikon sään sisämaan sääksi muutamassa päivässä",
    oma2: "Lounaisrannikon kevät on maan aikaisin, ja jäiden lähdön jälkeen vesi lämpenee matalissa lahdissa nopeasti",
  },
  "fi/loviisa": {
    maakunta: "Uusimaa", seutu: "saaristo", ssa: "Loviisassa", n: "Loviisan",
    sijainti: "pitkän merenlahden pohjukassa, itäisen Suomenlahden saaristossa",
    vesi: "Suomenlahti", vedenN: "Suomenlahden",
    oma: "Kapea lahti johtaa merituulen suoraan kaupunkiin, ja etelämyrsky nostaa vedenkorkeutta sen pohjukassa enemmän kuin avoimella rannalla",
    oma2: "Saariston suoja loppuu muutaman kilometrin päässä, ja sen takana aallokko kasvaa nopeasti",
  },
  "fi/kempele": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "rannikko", ssa: "Kempeleessä", n: "Kempeleen",
    sijainti: "Perämeren rannalla heti Oulun eteläpuolella, tasaisella rantamaalla",
    vesi: "Perämeri", vedenN: "Perämeren",
    oma: "Maankohoaminen siirtää rantaviivaa yhä, ja lahden pohjukka on niin matala, että se jäätyy ensimmäisten pakkasten jälkeen",
    oma2: "Tasainen rantamaa ei katkaise tuulta, ja talvella se kinostaa pellonreunat umpeen nopeasti",
  },
  "fi/lapua": {
    maakunta: "Etelä-Pohjanmaa", seutu: "lakeus", ssa: "Lapualla", n: "Lapuan",
    sijainti: "Etelä-Pohjanmaan viljelylakeudella, jokivarren savikoilla",
    vesi: "Lapuanjoki", vedenN: "Lapuanjoen",
    oma: "Joen vesistössä on vähän järviä, ja siksi sade näkyy sen korkeudessa jo saman vuorokauden aikana",
    oma2: "Avoin peltoaukea jäähtyy selkeänä yönä nopeasti, ja kevään halla iskee tänne ennen metsäisiä naapureita",
  },
  "fi/kankaanpaa": {
    maakunta: "Satakunta", seutu: "sisamaa", ssa: "Kankaanpäässä", n: "Kankaanpään",
    sijainti: "Hämeenkankaan harjujakson kupeessa, Pohjois-Satakunnan metsäseudulla",
    oma: "Harjun karu kangasmaasto kuivuu sateen jälkeen nopeasti, ja metsäpalovaara nousee täällä aikaisemmin kuin savimailla",
    oma2: "Laajat metsät ympäröivät taajamaa joka suunnalta, ja ne vaimentavat tuulta mutta pidättävät myös aamusumun",
  },
  "fi/kauhajoki": {
    maakunta: "Etelä-Pohjanmaa", seutu: "lakeus", ssa: "Kauhajoella", n: "Kauhajoen",
    sijainti: "lakeuden eteläreunalla, Hämeenkankaan ja peltoaukeiden rajalla",
    oma: "Lakeus päättyy tähän ja maasto alkaa nousta, ja se näkyy sademäärässä: harjun puolella sataa enemmän kuin pelloilla",
    oma2: "Kevättulva on seudun oma sääilmiö, koska tasainen maasto ei johda sulamisvesiä pois",
  },
  "fi/ilmajoki": {
    maakunta: "Etelä-Pohjanmaa", seutu: "lakeus", ssa: "Ilmajoella", n: "Ilmajoen",
    sijainti: "Kyrönjoen varrella, Etelä-Pohjanmaan vanhimmalla viljelysseudulla",
    vesi: "Kyrönjoki", vedenN: "Kyrönjoen",
    oma: "Kyrönjoen tulva nousee keväällä nopeasti ja jää peltoaukeille päiviksi, koska vesistössä ei ole järviä pidättämässä sitä",
    oma2: "Puuton lakeus päästää tuulen esteettä, ja se tekee pakkaspäivästä selvästi kylmemmän tuntuisen kuin mittari näyttää",
  },
  "fi/ulvila": {
    maakunta: "Satakunta", seutu: "rannikko", ssa: "Ulvilassa", n: "Ulvilan",
    sijainti: "Kokemäenjoen varrella hieman ylävirtaan jokisuistosta",
    vesi: "Kokemäenjoki", vedenN: "Kokemäenjoen",
    oma: "Jääpato joen mutkissa on seudun vakavin tulvariski, ja se syntyy tunneissa leudon jakson jälkeen",
    oma2: "Meri on parinkymmenen kilometrin päässä, ja länsituuli tuo sen lauhan ilman tänne asti talvellakin",
  },
  "fi/kalajoki": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "rannikko", ssa: "Kalajoella", n: "Kalajoen",
    sijainti: "Perämeren rannalla, laajan hiekkasärkkäalueen kupeessa",
    vesi: "Perämeri", vedenN: "Perämeren",
    oma: "Hiekkasärkät ovat avointa dyynimaastoa, ja tuuli muokkaa niitä yhä – merituuli kääntää helteisen iltapäivän rannalla viileäksi",
    oma2: "Matala ranta jäätyy talvella kauas ulapalle, ja jään päältä puhaltava tuuli tekee pakkasesta purevamman",
  },
  "fi/parainen": {
    // Zwei Eintraege, ein Ort: die Datenbank fuehrt neben `fi/lansi-turunmaa` (dem alten
    // amtlichen Namen) auch diesen Verwaltungssitz. Beide bekommen eine Zeile, weil beide
    // eine Seite haben — und beide beugen nach ihrem ANGEZEIGTEN Namen.
    maakunta: "Varsinais-Suomi", seutu: "saaristo", ssa: "Paraisilla", n: "Paraisten",
    sijainti: "Saaristomeren sisäsaaristossa, salmien ja saarten keskellä",
    vesi: "Saaristomeri", vedenN: "Saaristomeren",
    oma: "Vettä on joka suunnalla, ja se pitää vuorokauden lämpötilaerot pienempinä kuin missään mantereella",
    oma2: "Salmet jäätyvät eri aikaan kuin avoimet selät, ja siksi jäätilanne vaihtelee täällä lyhyelläkin matkalla",
  },
  "fi/pedersoren-kunta": {
    maakunta: "Pohjanmaa", seutu: "rannikko", ssa: "Pedersöressä", n: "Pedersören",
    sijainti: "Pohjanlahden rannikon takamaalla, Pietarsaaren ympärillä",
    oma: "Kunta kiertää naapurikaupunkia, ja sen sisäosissa yöt ovat selvästi rannikkoa kylmempiä",
    oma2: "Tasainen viljelysmaa ei katkaise tuulta, ja lumi kinostaa teiden poikki avoimilla osuuksilla",
  },
  "fi/paimio": {
    maakunta: "Varsinais-Suomi", seutu: "sisamaa", ssa: "Paimiossa", n: "Paimion",
    sijainti: "jokilaaksossa Turun ja Salon välisellä savikkoseudulla",
    vesi: "Paimionjoki", vedenN: "Paimionjoen",
    oma: "Jokilaakson savikot ovat hallanarkoja, ja kevätyön alin lukema mitataan laakson pohjalta eikä rinteiltä",
    oma2: "Merenlahti alkaa runsaan kymmenen kilometrin päässä, ja etelätuuli tuo sen yli leudon ilman talvellakin",
  },
  "fi/liperi": {
    maakunta: "Pohjois-Karjala", seutu: "jarviseutu", ssa: "Liperissä", n: "Liperin",
    sijainti: "Pyhäselän ja Viinijärven välisellä kannaksella",
    vesi: "Viinijärvi", vedenN: "Viinijärven",
    oma: "Kahden suuren selän välissä tuuli kääntyy helposti kannaksen suuntaiseksi, ja se ohjaa kesäkuurojen kulkua",
    oma2: "Järvet pitävät syksyn ensimmäiset pakkaset poissa viikkoja pidempään kuin maakunnan metsäisissä osissa",
  },
  "fi/alavus": {
    // `Alavus` beugt mit Stufenwechsel: Alavudella, Alavuden — nicht „Alavuksessa".
    maakunta: "Etelä-Pohjanmaa", seutu: "sisamaa", ssa: "Alavudella", n: "Alavuden",
    sijainti: "lakeuden ja Suomenselän vedenjakajan välissä, järvien ja metsien seudulla",
    oma: "Suomenselän vedenjakaja kulkee kunnan halki, ja sen kahta puolta vedet valuvat eri meriin",
    oma2: "Maasto nousee lakeudelta ylöspäin, ja lumi pysyy täällä viikkoja pidempään kuin rannikolla",
  },
  "fi/muurame": {
    maakunta: "Keski-Suomi", seutu: "jarviseutu", ssa: "Muuramessa", n: "Muuramen",
    sijainti: "Päijänteen pohjoispään rannalla, jyrkkien harjujen välissä",
    vesi: "Päijänne", vedenN: "Päijänteen",
    oma: "Päijänne on syvä ja jäähtyy hitaasti, ja se siirtää rantojen ensimmäiset pakkasyöt pitkälle lokakuulle",
    oma2: "Rinteiden ja rannan lämpötilaero on selkeänä yönä useita asteita, ja kylmin kohta on laakson pohja",
  },
  "fi/nivala": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "lakeus", ssa: "Nivalassa", n: "Nivalan",
    sijainti: "Kalajoen keskijuoksulla, Pohjois-Pohjanmaan viljelylakeudella",
    vesi: "Kalajoki", vedenN: "Kalajoen",
    oma: "Joen kevättulva on seudun näkyvin sääilmiö, ja sen ajoitus riippuu siitä, kuinka nopeasti lumi sulaa latvoilla",
    oma2: "Avoin lakeus jäähtyy selkeänä yönä nopeasti, ja halla tulee pelloille ennen taajamaa",
  },
  "fi/hameenkyro": {
    maakunta: "Pirkanmaa", seutu: "jarviseutu", ssa: "Hämeenkyrössä", n: "Hämeenkyrön",
    sijainti: "Kyrösjärven rannalla, viljelysmaiden ja harjujen vuorottelussa",
    vesi: "Kyrösjärvi", vedenN: "Kyrösjärven",
    oma: "Järven selkä avautuu luoteeseen, ja sieltä tulevat syyskuurot saapuvat rannalle ilman esteitä",
    oma2: "Viljelysaukeat ja harjut vuorottelevat, ja hallayönä niiden lämpötilaero on useita asteita",
  },
  "fi/kauniainen": {
    maakunta: "Uusimaa", seutu: "sisamaa", ssa: "Kauniaisissa", n: "Kauniaisten",
    sijainti: "Espoon ympäröimänä, kallioisella ja metsäisellä ylänteellä",
    oma: "Kaupunki on ympäröivää maastoa korkeammalla, ja se jäähtyy selkeänä yönä nopeammin kuin rannikon kaupunginosat",
    oma2: "Puusto peittää suurimman osan pinta-alasta, ja se vaimentaa tuulta mutta pidättää myös kosteuden",
  },
  "fi/liminka": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "rannikko", ssa: "Limingassa", n: "Limingan",
    sijainti: "Perämeren pohjukassa, laajojen merenrantaniittyjen reunalla",
    vesi: "Perämeri", vedenN: "Perämeren",
    oma: "Lahden rantaniityt ovat niin matalia, että tuuli siirtää vedenrajaa satoja metrejä suuntaan tai toiseen",
    oma2: "Avoin niittymaa ei katkaise tuulta lainkaan, ja talvella pakkanen tuntuu siellä selvästi lukemaa kylmemmältä",
  },
  "fi/sotkamo": {
    maakunta: "Kainuu", seutu: "vaara", ssa: "Sotkamossa", n: "Sotkamon",
    sijainti: "Vuokatin vaaran juurella, Kainuun reittivesien varrella",
    vesi: "Sotkamojärvi", vedenN: "Sotkamojärven",
    oma: "Vuokatin vaara kohoaa taajaman vierellä, ja lumi säilyy sen rinteillä viikkoja pidempään kuin rannalla",
    oma2: "Kainuun vaaramaasto nostaa sateet ylös, ja lumen syvyys on täällä talvella maan suurimpia",
  },
  "fi/lieksa": {
    maakunta: "Pohjois-Karjala", seutu: "vaara", ssa: "Lieksassa", n: "Lieksan",
    sijainti: "Pielisen itärannalla, Kolin vaarojen vastapäätä",
    vesi: "Pielinen", vedenN: "Pielisen",
    oma: "Pielinen on niin laaja, että se käyttäytyy kuin sisämeri: syksyllä se lämmittää rantoja ja keväällä viivyttää lämpenemistä",
    oma2: "Itäisin Suomi saa talvella lunta idästä tulevista kuuroista, joita rannikko ei näe lainkaan",
  },
  "fi/hanko": {
    maakunta: "Uusimaa", seutu: "rannikko", ssa: "Hangossa", n: "Hangon",
    sijainti: "pitkän niemen kärjessä, Suomen eteläisimmässä kohdassa",
    vesi: "Itämeri", vedenN: "Itämeren",
    oma: "Niemen kärjessä meri on kolmella puolella, ja se tekee paikasta maan vähälumisimman ja tuulisimman yhtä aikaa",
    oma2: "Kevät tulee tänne maan ensimmäisenä, mutta sama meri viivyttää kesän lämpenemistä juhannukseen asti",
  },
  "fi/sodankyla": {
    maakunta: "Lappi", seutu: "tunturi", ssa: "Sodankylässä", n: "Sodankylän",
    sijainti: "Kitisen varrella napapiirin pohjoispuolella, keskisessä Lapissa",
    vesi: "Kitinen", vedenN: "Kitisen",
    oma: "Mantereinen sijainti kaukana merestä tekee pakkasista maan ankarimpia, ja kylmin lukema mitataan yleensä selkeänä tyynenä yönä",
    oma2: "Kaamos kestää täällä joulukuusta tammikuuhun, ja silloin aurinko ei nouse horisontin yläpuolelle lainkaan",
  },
  "fi/inari": {
    maakunta: "Lappi", seutu: "tunturi", ssa: "Inarissa", n: "Inarin",
    sijainti: "Suomen suurimman pohjoisen järven rannalla, maan pohjoisosassa",
    vesi: "Inarijärvi", vedenN: "Inarijärven",
    oma: "Inarijärvi on niin suuri ja syvä, että se jäätyy vasta joulukuussa ja pitää rannat siihen asti ympäristöään lauhempina",
    oma2: "Kesäkuussa aurinko ei laske lainkaan useaan viikkoon, ja yö jää yhtä valoisaksi kuin iltapäivä",
  },
  "fi/kittila": {
    maakunta: "Lappi", seutu: "tunturi", ssa: "Kittilässä", n: "Kittilän",
    sijainti: "Ounasjoen varrella, Levin tunturin juurella",
    vesi: "Ounasjoki", vedenN: "Ounasjoen",
    oma: "Levin tunturi kohoaa kirkonkylän vierellä, ja laen ja laakson sää on talvella kaksi eri asiaa",
    oma2: "Jokilaakso kerää kylmää ilmaa, ja Suomen alin mitattu lämpötila on kirjattu juuri tästä kunnasta",
  },
  "fi/kemijarvi": {
    maakunta: "Lappi", seutu: "tunturi", ssa: "Kemijärvellä", n: "Kemijärven",
    sijainti: "Kemijärven rannalla, Itä-Lapin vaarojen keskellä",
    vesi: "Kemijoki", vedenN: "Kemijoen",
    oma: "Säännöstelty järvi jäätyy ja sulaa eri tahtiin kuin luonnontilaiset vedet, ja jään paksuus vaihtelee rannan ja selän välillä",
    oma2: "Pohjoisin kaupunki Suomessa saa talvella lumen lokakuussa, ja hanki kestää tavallisesti vappuun",
  },
  "fi/kuhmo": {
    maakunta: "Kainuu", seutu: "vaara", ssa: "Kuhmossa", n: "Kuhmon",
    sijainti: "Kainuun vaaramaalla, laajojen erämetsien keskellä itärajan tuntumassa",
    oma: "Mantereinen itäinen sijainti tuo pitkiä pakkasjaksoja, ja ne kestävät täällä kauemmin kuin yhtä pohjoisessa rannikolla",
    oma2: "Metsää on joka suunnalla kymmeniä kilometrejä, ja se vaimentaa tuulta mutta pidättää myös aamusumun laaksoissa",
  },
  "fi/suomussalmi": {
    maakunta: "Kainuu", seutu: "vaara", ssa: "Suomussalmella", n: "Suomussalmen",
    sijainti: "Kiantajärven rannalla, pohjoisen Kainuun vaarojen keskellä",
    vesi: "Kiantajärvi", vedenN: "Kiantajärven",
    oma: "Vaarojen korkeusero näkyy lumessa: ylhäällä hanki on syvempi ja kestää viikkoja pidempään kuin järven rannalla",
    oma2: "Idästä tulevat lumikuurot osuvat tänne ennen muuta maata, ja ne voivat tuoda kymmeniä senttejä vuorokaudessa",
  },
  "fi/nurmes": {
    // „Nurmes" beugt mit -kse-: Nurmeksessa, Nurmeksen.
    maakunta: "Pohjois-Karjala", seutu: "vaara", ssa: "Nurmeksessa", n: "Nurmeksen",
    sijainti: "Pielisen pohjoispäässä, vaarojen ja järven välissä",
    vesi: "Pielinen", vedenN: "Pielisen",
    oma: "Järven pohjoispää on matalampi kuin eteläpää ja jäätyy pari viikkoa aikaisemmin",
    oma2: "Vaaroilta valuu öisin kylmää ilmaa rantatasolle, ja hallayönä ero rinteisiin on tuntuva",
  },
  "fi/pudasjarvi": {
    maakunta: "Pohjois-Pohjanmaa", seutu: "vaara", ssa: "Pudasjärvellä", n: "Pudasjärven",
    sijainti: "Iijoen varrella, soiden ja vaarojen vuorottelussa Koillismaan reunalla",
    vesi: "Iijoki", vedenN: "Iijoen",
    oma: "Laajat suot ympäröivät taajamaa, ja niiden yllä halla iskee elokuussa ennen kuin se osuu kivennäismaille",
    oma2: "Iijoen kevättulva nousee nopeasti, koska soilta vedet valuvat jokeen muutamassa vuorokaudessa",
  },
  "fi/keminmaa": {
    maakunta: "Lappi", seutu: "rannikko", ssa: "Keminmaassa", n: "Keminmaan",
    sijainti: "Kemijoen alajuoksulla, muutaman kilometrin päässä Perämeren rannasta",
    vesi: "Kemijoki", vedenN: "Kemijoen",
    oma: "Jokisuun ja meren välissä kevään jäidenlähtö ratkaisee tulvariskin, ja jääpato voi nostaa veden tunneissa",
    oma2: "Perämeren jääpeite viilentää kevättä vielä toukokuussa, kun sisämaassa on jo lämmintä",
  },

  "fi/kokkola": {
    maakunta: "Keski-Pohjanmaa", seutu: "rannikko", ssa: "Kokkolassa", n: "Kokkolan",
    sijainti: "Perämeren rannalla, matalan rannikon ja lakeuden rajalla",
    vesi: "Perämeri", vedenN: "Perämeren",
    oma: "Rannikko on matala ja maankohoaminen siirtää rantaviivaa yhä, ja satamaväylän jää kestää täällä huhtikuulle",
    oma2: "Lakeus alkaa heti kaupungin takaa, eikä mikään katkaise tuulta meren ja peltojen välillä",
  },
};
