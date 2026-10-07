// NEDERLANDSE ALINEA VOOR NEDERLANDSE STRANDEN — /beach-weather, alleen in het Nederlands.
//
// Aparte laag naast nl-city-copy, en dat is geen smaak maar een KEYING: strandpagina's worden
// gesleuteld op de strandslug uit `lib/travel-data` (BEACHES), niet op de plaatsslug uit de
// plaatsendatabase. Scheveningen staat in allebei en betekent er niet hetzelfde: de plaatsrij
// gaat over een wijk achter de duinen, deze rij over het strand ervoor.
//
// ── WAAROM DEZE TIEN PAGINA'S ERTOE DOEN, EN DE PLAATSPAGINA'S VAN DEZELFDE PLAATSEN NIET ──
//
// Gemeten op 07.10.2026 tegen de productie, met `Cookie: wv_ok=1`:
//
//     /nl/weather/netherlands/zandvoort    200, 407 KB, robots=noindex, follow
//     /nl/beach-weather/zandvoort          200, 330 KB, robots=index
//
// Dezelfde plaats, twee pagina's, tegengestelde poorten. De PLAATSpagina's van Zandvoort,
// Texel, Domburg, Giethoorn en elf andere badplaatsen liggen onder PRIMARY_CITY_MIN_POP
// (20.000) en staan daarom bewust op noindex — vijftien van vijftien gecontroleerd, zonder
// uitzondering, want de bestuurszetel-vrijstelling vuurt voor Nederlandse plaatsen niet. De
// STRANDpagina's van precies die plaatsen zijn wel indexeerbaar.
//
// En de vraag is er: de Google-aanvulling op `weer <plaats> ` geeft voor alle veertig geteste
// badplaatsen een volle lijst van tien, met hetzelfde patroon als de steden — `14 dagen`
// vooraan, dan `morgen`, `per uur` en `30 dagen`. Texel, Domburg, Renesse en Zoutelande horen
// daarbij. Dit zijn dus tien indexeerbare pagina's met gemeten vraag en, tot vandaag, geen
// regel Nederlands die iets over de plek zelf zei: BeachView draagt in GEEN taallaag een
// alinea.
//
// TYPOGRAFIE: half kastlijntje met spaties ( – ), rechte apostrof. De typography.guard ziet dit
// bestand niet als Nederlands (zijn taalherkenning hangt aan een `nl: {`-blok of aan een
// bestandsnaam op `nl.ts`), dus nl-beach-copy.test.ts controleert het zelf.
import { keuzeUitHash } from "./nl-city-copy";

export interface NlStrandFeiten {
  /** Een VOORZETSELGROEP die het strand situeert, klaar om achter "Het strand ligt" te staan.
   *  Nooit een zin, nooit een persoonsvorm. Verplicht in elk sjabloon — zonder haar zouden
   *  tien stranden tien keer dezelfde alinea krijgen, de val die de Franse laag 841 gelijke
   *  alinea's kostte. */
  ligging: string;
  /** Eén trek die bij DIT strand hoort en bij geen ander. Volledige hoofdzin, hoofdletter,
   *  geen punt — het sjabloon zet de punt. Geen getallen: deze pagina's worden gecachet en
   *  door robots op onvoorspelbare momenten gelezen. */
  eigen: string;
}

/** Sleutels zijn de strandslugs uit `lib/travel-data` (BEACHES), in kleine letters. */
export const NL_STRANDEN: Readonly<Record<string, NlStrandFeiten>> = {
  scheveningen: {
    ligging: "aan de Haagse kust, met de pier aan de ene en de vissershaven aan de andere kant",
    eigen: "Het strand kijkt hier pal naar het westen, zodat de zon er tot het laatst op staat en de zeewind recht op de kust aankomt",
  },
  zandvoort: {
    ligging: "achter een brede duinenrij, op een halfuur sporen van de hoofdstad",
    eigen: "De duinen erachter zijn hoog genoeg om de wind te breken, en in hun luwte is het op een zomerse dag een paar graden warmer dan aan de vloedlijn",
  },
  texel: {
    ligging: "op het grootste Waddeneiland, met de Noordzee in het westen en de Waddenzee in het oosten",
    eigen: "De westkust vangt de volle zee en de oostkant ligt in de luwte, zodat er bij elke windrichting wel een beschut stuk strand is",
  },
  domburg: {
    ligging: "aan de noordwestkust van Walcheren, achter een smalle duinenrij",
    eigen: "Het strand loopt hier flauw af en het water blijft lang ondiep, waardoor het bij aflandige wind opvallend snel opwarmt",
  },
  "bloemendaal-aan-zee": {
    ligging: "tussen Zandvoort en het duingebied van Zuid-Kennemerland",
    eigen: "De paviljoens staan hier los in het duin, en tussen de duinhoofden door komt de wind in vlagen aan in plaats van gelijkmatig",
  },
  katwijk: {
    ligging: "waar de Oude Rijn via het uitwateringskanaal de zee bereikt",
    eigen: "Het kanaal loost bij eb op zee, en die stroming maakt het water voor de monding kouder en troebeler dan een kilometer verderop",
  },
  noordwijk: {
    ligging: "tussen de bollenvelden en een brede duinenrij",
    eigen: "Het strand is hier ongewoon breed, zodat het bij hoogwater nog droog blijft waar smallere stranden al tot de duinvoet onderlopen",
  },
  "wijk-aan-zee": {
    ligging: "waar het Noordzeekanaal de duinenrij doorsnijdt, naast de pieren van IJmuiden",
    eigen: "De pieren vangen de deining op en buigen haar af, zodat de golven hier onder een andere hoek aankomen dan elders langs de kust",
  },
  renesse: {
    ligging: "op de noordwestpunt van Schouwen-Duiveland, achter de Kop van Schouwen",
    eigen: "Het duingebied erachter is een van de breedste van het land en houdt de zoute wind tegen die het strand onafgebroken bestrijkt",
  },
  ameland: {
    ligging: "op het Waddeneiland tussen Terschelling en Schiermonnikoog",
    eigen: "Het strand loopt over de volle lengte van het eiland door, en bij laag water valt er een zandplaat droog die bij vloed verdwijnt",
  },
};

/** Gleuven: {beach} (de al gelokaliseerde naam), {ligging} (VERPLICHT), {eigen}. */
const SJABLONEN: readonly string[] = [
  "Strandweer bij {beach} hangt aan twee dingen tegelijk: de wind op zee en het getij aan de kust. Het strand ligt {ligging}. {eigen}.",
  "Of het bij {beach} strandweer is, beslist de windrichting vaker dan de temperatuur – aflandig geeft warm en vlak water, aanlandig geeft koeler en woeliger. Het strand ligt {ligging}. {eigen}.",
  "Zeewater loopt op de lucht achter met een maand of twee, zodat het bij {beach} pas laat in de zomer op zijn warmst is, lang na de langste dag. Het strand ligt {ligging}. {eigen}.",
  "Het getij verschuift elke dag bijna een uur, en daarmee ook het moment waarop het strand bij {beach} op zijn breedst is. Het strand ligt {ligging}. {eigen}.",
  "De zeewind zet bij {beach} meestal pas in de loop van de middag door en duwt de temperatuur dan een paar graden terug. Het strand ligt {ligging}. {eigen}.",
  "Ultraviolet telt aan het strand bij {beach} dubbel: het zand kaatst de straling terug, en de wind zorgt dat je de warmte niet voelt die er wel is. Het strand ligt {ligging}. {eigen}.",
];

/** Waar als deze pagina de Nederlandse strandlaag mag lezen: taal EN land, allebei. */
export function isNlStrandPagina(lang: string, countryCode?: string): boolean {
  return lang === "nl" && countryCode?.toUpperCase() === "NL";
}

/**
 * De Nederlandse alinea van een Nederlands strand, of undefined.
 *
 * Drie controles: taal, land, fiche. Ontbreekt er één, dan rendert de aanroeper zoals eerst —
 * in het slechtste geval ontbreekt een alinea, nooit verschijnt er een verkeerde.
 */
export function nlBeachCopy(
  slug: string,
  lang: string,
  countryCode: string | undefined,
  beachName: string,
): string | undefined {
  if (!isNlStrandPagina(lang, countryCode)) return undefined;
  const f = NL_STRANDEN[slug.toLowerCase()];
  if (!f) return undefined;
  const t = SJABLONEN[keuzeUitHash(`strand|${slug}`, SJABLONEN.length)];
  return t
    .replace(/\{beach\}/g, beachName)
    .replace(/\{ligging\}/g, f.ligging)
    .replace(/\{eigen\}/g, f.eigen);
}

/** Voor de bewaker: de ruwe sjablonen. */
export const NL_STRAND_SJABLONEN: readonly string[] = SJABLONEN;

// ── DE SURFSPOTS, EEN EIGEN TABEL EN GEEN TWEEDE GEBRUIK VAN DE STRANDREGELS ───────────────
//
// `lib/seo/surf-spots` voert twee Nederlandse plekken: Scheveningen en Domburg. Allebei staan
// ze OOK in de strandtabel hierboven, en allebei antwoorden hun pagina's met 200 en `index`
// (gemeten 07.10.2026). Dezelfde regel tweemaal tonen zou dus twee pagina's van dezelfde plek
// hetzelfde laten zeggen — /beach-weather/domburg en /surf-spots/domburg staan één klik uit
// elkaar.
//
// De surfregel kijkt daarom naar iets anders dan de strandregel: niet naar het zand en het
// getij, maar naar waar de deining vandaan komt en wat de wind ermee doet.
export const NL_SURFSPOTS: Readonly<Record<string, NlStrandFeiten>> = {
  scheveningen: {
    ligging: "aan een pier die de deining breekt en er aan weerszijden iets anders van maakt",
    eigen: "De Noordzee is ondiep, dus de golven hier zijn windgolven en geen oceaandeining: zij bouwen binnen uren op en zakken even snel weer weg",
  },
  domburg: {
    ligging: "aan de open Zeeuwse kust, met strandhoofden die de stroming langs het strand onderbreken",
    eigen: "De strandhoofden maken van een vlakke kust een reeks kleine baaien, en bij elk tij valt de golf bij een ander hoofd het schoonst",
  },
};

// Deze vier mijden met opzet het GETIJ en de WATERTEMPERATUUR: daar gaan de strandsjablonen
// hierboven over, en Scheveningen en Domburg staan in allebei de tabellen. De bewaker ving het
// toen de eerste versie het getij in allebei had staan — Domburg deelde drie zes-woord-reeksen
// tussen /beach-weather en /surf-spots.
const SURF_SJABLONEN: readonly string[] = [
  "Wat er bij {beach} te surfen valt, wordt op zee beslist en niet aan de kant: de deining is dagen eerder op gang gebracht. De plek ligt {ligging}. {eigen}.",
  "Aflandige wind maakt de golven bij {beach} schoon en aanlandige maakt ze rommelig, bij precies dezelfde hoogte. De plek ligt {ligging}. {eigen}.",
  "Een golf van dezelfde hoogte voelt bij {beach} anders naargelang haar periode: lange deining loopt rustig op, een korte windgolf valt kort en hard. De plek ligt {ligging}. {eigen}.",
  "De bodem onder water bepaalt bij {beach} waar een golf breekt, en zandbanken verleggen zich na elke storm. De plek ligt {ligging}. {eigen}.",
];

/**
 * De Nederlandse alinea van een Nederlandse surfplek, of undefined. Zelfde poort als de
 * strandlaag: taal, land, fiche.
 */
export function nlSurfSpotCopy(
  slug: string,
  lang: string,
  countryCode: string | undefined,
  spotName: string,
): string | undefined {
  if (!isNlStrandPagina(lang, countryCode)) return undefined;
  const f = NL_SURFSPOTS[slug.toLowerCase()];
  if (!f) return undefined;
  // Ander zaad dan de strandlaag, anders trekken /beach-weather/domburg en /surf-spots/domburg
  // dezelfde index uit twee tabellen van verschillende lengte — toevallig, maar niet gestuurd.
  const t = SURF_SJABLONEN[keuzeUitHash(`surfspot|${slug}`, SURF_SJABLONEN.length)];
  return t
    .replace(/\{beach\}/g, spotName)
    .replace(/\{ligging\}/g, f.ligging)
    .replace(/\{eigen\}/g, f.eigen);
}

/** Voor de bewaker. */
export const NL_SURF_SJABLONEN: readonly string[] = SURF_SJABLONEN;
