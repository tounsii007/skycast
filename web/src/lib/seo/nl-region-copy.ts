// NEDERLANDSE ALINEA VOOR DE PROVINCIEPAGINA'S — /weather/netherlands/<provincie>.
//
// Derde Nederlandse laag, naast nl-city-copy (plaatsen) en nl-beach-copy (kust). Weer een
// andere SLEUTEL: de regioslug uit de plaatsendatabase, en die is ENGELS — `north-holland`,
// `south-holland`, `north-brabant`. De pagina toont wel "Noord-Holland", want localizedRegion
// doet zijn werk; het is alleen de sleutel die Engels is. Precies dezelfde val als `the-hague`
// in de plaatsenlaag, en zij wordt op dezelfde manier gevangen: een bewaker legt de sleutels
// tegen de echte sitemapslugs.
//
// ── WAAROM DEZE ACHT PAGINA'S ───────────────────────────────────────────────────────────────
//
// De sitemap voert acht Nederlandse provinciehubs: drenthe, flevoland, gelderland, limburg,
// north-brabant, north-holland, overijssel, south-holland. Gemeten op 07.10.2026 antwoorden zij
// met 200 en `robots=index`. RegionHub droeg tot vandaag in geen enkele taallaag iets dat over
// DEZE provincie ging — de pagina zet de gedeelde `region.metaDesc` onder de H1 en verder een
// stedenlijst, en die zin is voor elke regio ter wereld dezelfde op twee ingevulde namen na.
//
// Vier provincies ontbreken in de sitemap (Groningen, Friesland, Utrecht, Zeeland) en krijgen
// daarom geen regel: hun naam valt samen met die van een stad, en voor die slug bedient het
// systeem de PLAATS. Dat is dezelfde regel als in de plaatsenlaag — een sleutel die niets
// bereikt, is erger dan een ontbrekende regel.
//
// WAT DE ALINEA MOET DOEN, en het is iets anders dan bij een plaats: een provincie heeft geen
// `ligging` die haar van de buurprovincie onderscheidt, zij HEEFT buren. De tekst zegt daarom
// wat het weer BINNEN de provincie uiteen doet lopen — want dat is wat een lezer op een
// overzichtspagina wil weten, en wat een gedeelde sjabloon nooit kan zeggen.
//
// TYPOGRAFIE: half kastlijntje met spaties ( – ), rechte apostrof. nl-region-copy.test.ts
// controleert het, want de typography.guard ziet dit bestand niet als Nederlands.
import { keuzeUitHash } from "./nl-city-copy";

export interface NlProvincieFeiten {
  /** Wat het weer BINNEN deze provincie uiteen doet lopen. Volledige hoofdzin, hoofdletter,
   *  geen punt — het sjabloon zet de punt. */
  spreiding: string;
  /** Een tweede, ANDERE ingang op dezelfde provincie: waar de eerste over de ruimte gaat, gaat
   *  deze over de tijd, de bodem of het water. Zelfde contract. */
  tweede: string;
}

/** Sleutels zijn de regioslugs zoals de sitemap ze voert — ENGELS waar de database dat is. */
export const NL_PROVINCIES: Readonly<Record<string, NlProvincieFeiten>> = {
  "north-holland": {
    spreiding: "Tussen de duinenrij en het IJsselmeer liggen nog geen vijftig kilometer, en toch vriest het aan de oostkant eerder dan aan de kust",
    tweede: "De droogmakerijen in het midden liggen meters onder NAP, en juist daar staat de mist het langst",
  },
  "south-holland": {
    spreiding: "De provincie loopt van open zee tot diep in het veenweidegebied, en de zeewind verliest op die afstand merkbaar aan kracht",
    tweede: "Het is het dichtstbebouwde deel van het land, en de aaneengesloten steden houden de nachten er zachter dan het weiland ertussen",
  },
  "north-brabant": {
    spreiding: "Het westen ligt op zeeklei met zee-invloed en het oosten op droog Peelzand, en tussen die twee verschilt de nachtvorst over tientallen kilometers",
    tweede: "Op het zand komen zomerse onweersbuien eerder tot ontwikkeling dan boven de koelere kuststrook ten westen",
  },
  gelderland: {
    spreiding: "De Veluwe steekt tientallen meters boven het rivierenland uit, en dat hoogteverschil is in een heldere nacht aan de temperatuur af te lezen",
    tweede: "De rivieren voeren water aan uit stroomgebieden tot over de grens, zodat een hoge stand hier dagen na de regen elders komt",
  },
  overijssel: {
    spreiding: "Van het natte Zwarte Water tot de Twentse stuwwallen loopt de provincie van laag naar hoog, en de regen volgt dat verloop",
    tweede: "Twente ligt verder van zee dan vrijwel heel Nederland, en het verschil tussen de warmste en de koudste maand is er het grootst",
  },
  drenthe: {
    spreiding: "Het Drents plateau ligt hoger dan al zijn buren, en in de beekdalen eronder verzamelt zich op heldere nachten de koudste lucht",
    tweede: "Waar het veen is afgegraven bleef een donkere dalgrond achter die overdag sterk opwarmt en 's nachts diep afkoelt",
  },
  limburg: {
    spreiding: "Van het vlakke Noord-Limburgse zand tot het Zuid-Limburgse plateau scheelt het meer dan honderd meter, en sneeuw blijft boven dagen langer liggen",
    tweede: "De Maas komt uit de Ardennen en zwelt snel aan, zodat hevige regen daar binnen een dag in de waterstand staat",
  },
  flevoland: {
    spreiding: "De hele provincie is drooggelegde zeebodem en ligt meters onder NAP, zodat de nachtvorst er aan de grond eerder optreedt dan elders",
    tweede: "De randmeren aan drie zijden lopen op de lucht achter, wat het voorjaar er afremt en de herfst lang zacht houdt",
  },
};

/** Gleuven: {prov} (de al gelokaliseerde naam), {spreiding}, {tweede}. */
const SJABLONEN: readonly string[] = [
  "Het weer in {prov} is geen enkel getal: de provincie is groot genoeg om er binnen twee te hebben. {spreiding}. {tweede}.",
  "Wie de steden van {prov} naast elkaar legt, ziet geen toeval maar een patroon. {spreiding}. {tweede}.",
  "Een verwachting voor {prov} als geheel verbergt wat haar uiteen doet lopen. {spreiding}. {tweede}.",
  "Binnen {prov} scheelt het weer vaak meer dan tussen {prov} en de buurprovincie. {spreiding}. {tweede}.",
];

/** Waar als deze pagina de Nederlandse provincielaag mag lezen: taal EN land. */
export function isNlProvinciePagina(lang: string, countryCode?: string): boolean {
  return lang === "nl" && countryCode?.toUpperCase() === "NL";
}

/**
 * De Nederlandse alinea van een Nederlandse provincie, of undefined.
 *
 * Drie controles: taal, land, fiche. Ontbreekt er één, dan rendert de aanroeper zoals eerst.
 */
export function nlRegionCopy(
  regionSlug: string,
  lang: string,
  countryCode: string | undefined,
  regionName: string,
): string | undefined {
  if (!isNlProvinciePagina(lang, countryCode)) return undefined;
  const f = NL_PROVINCIES[regionSlug.toLowerCase()];
  if (!f) return undefined;
  const t = SJABLONEN[keuzeUitHash(`provincie|${regionSlug}`, SJABLONEN.length)];
  return t
    .replace(/\{prov\}/g, regionName)
    .replace(/\{spreiding\}/g, f.spreiding)
    .replace(/\{tweede\}/g, f.tweede);
}

/** Voor de bewaker. */
export const NL_PROVINCIE_SJABLONEN: readonly string[] = SJABLONEN;

// ── DE LANDPAGINA, één pagina en de ingang van het hele land ────────────────────────────────
//
// /nl/country/netherlands antwoordt met 200 en `index` (gemeten 08.10.2026, 325 KB). Eronder
// stond alleen `country.metaDesc`, en die zin is voor ELK land ter wereld dezelfde op één
// ingevulde naam na — terwijl dit de pagina is waar een bezoeker binnenkomt die nog niet weet
// welke stad hij zoekt.
//
// Één pagina, dus geen sjabloonrotatie: een vaste alinea die zegt wat het Nederlandse weer
// Nederlands maakt, en niets wat van een meting van vandaag afhangt.
const NEDERLAND = [
  "Het weer in Nederland wordt door de zee gemaakt en niet door het land: geen plek ligt verder dan ongeveer honderdtachtig kilometer van open water, en het hoogste punt haalt nog geen driehonderdvijftig meter.",
  "Daardoor komt het weer hier bijna altijd van de Atlantische Oceaan aan, in een opeenvolging van fronten die van west naar oost trekken – en daarom draait een Nederlandse verwachting eerder om de WINDRICHTING dan om de temperatuur.",
  "Wat de ene plaats van de andere onderscheidt is dan ook niet het klimaat, want dat is overal hetzelfde, maar de ligging: hoe ver van zee, hoe hoog boven NAP, en wat voor bodem eronder zit.",
].join(" ");

/**
 * De Nederlandse alinea voor de landpagina, of undefined.
 *
 * Twee controles: taal en land. Geen fiche, want er is maar één land.
 */
export function nlCountryCopy(countryCode: string | undefined, lang: string): string | undefined {
  if (!isNlProvinciePagina(lang, countryCode)) return undefined;
  return NEDERLAND;
}

/** Voor de bewaker. */
export const NL_LAND_ALINEA = NEDERLAND;
