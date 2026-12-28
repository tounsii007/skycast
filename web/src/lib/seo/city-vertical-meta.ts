// The meta description for a per-CITY secondary vertical (/uv-index, /solar-weather, /air-quality,
// …), built from the same evergreen paragraph the page body already renders.
//
// The problem, in the same shape as the curated verticals but two orders of magnitude larger:
// each of these views ships ONE metaDesc template across every city in it. /uv-index alone is
// ~57,000 canonical URLs, ~228,000 once the language twins count — all with the same sentence and
// two words swapped. The city-vertical-context paragraph was written precisely because those
// pages carried no place-specific text; it is exact for every city (derived from latitude alone),
// evergreen across crawls, and already translated into all 34 languages. It is the natural lead.
//
// Live readings are deliberately NOT used here: they are different on the next crawl, so they
// distinguish nothing, and a description that contradicts the page an hour later is worse than a
// generic one. The paragraph's variant is chosen from a hash of the place, so the same city keeps
// the same opening sentence across crawls while neighbours differ.
//
// Where the paragraph is unavailable — a place with no finite latitude, or a language whose
// context copy has not landed — composeMetaDesc falls back to the plain template, unchanged.
import { cityVerticalContext, type ContextView } from "./city-vertical-context";
import { composeMetaDesc } from "./meta-description";
import { deVerticalLead } from "./de-city-copy";
import { alpineVerticalLead } from "./alpine-city-copy";
import type { PageLang } from "./i18n-seo";
import { frCityCopy, type FrCityView } from "./fr-city-copy";
import { maghrebCityCopy, type MaghrebCityView } from "./maghreb-city-copy";
import { nlVerticalLead } from "./nl-city-copy";
import { daVerticalLead } from "./da-city-copy";
import { plVerticalLead } from "./pl-city-copy";
import { jaVerticalLead } from "./ja-city-copy";
import { ptCityCopy, type PtCityView } from "./pt-city-copy";
import { brCityCopy, type BrCityView } from "./br-city-copy";
import { lusoCityCopy, type LusoCityView } from "./lusofonia-city-copy";
import { itCityCopy, type ItCityView } from "./it-city-copy";
import { elCityCopy, type ElCityView } from "./el-city-copy";
import { ruCityCopy, type RuCityView } from "./ru-city-copy";
import { trCityCopy, type TrCityView } from "./tr-city-copy";
import { capitalCityCopy, type CapitalCityView } from "./capital-city-copy";
import { naCityCopy, type NaCityView } from "./nafrica-en-city-copy";
import { auCityCopy, type AuCityView } from "./au-city-copy";
import { esCityCopy, type EsCityView } from "./es-city-copy";

/** ContextView → FrCityView, pour les vues où les deux familles se recouvrent.
 *
 *  POURQUOI ICI ET PAS AU SITE D'APPEL : `cityVerticalDescription` est l'unique goulot par
 *  lequel passent les descriptions de TOUTES les vues secondaires, les routes (en) comme les
 *  routes (intl). Un seul branchement couvre les dix-sept vues d'un coup, et aucune des
 *  dix-sept pages n'a besoin d'être touchée.
 *
 *  Les vues absentes de la table — tomorrow, weekend, ski, beach, surf, faq — n'ont pas de
 *  gabarit français de commune, et la description y reste exactement ce qu'elle était. */
/** Dieselbe Umsetzungstabelle fuer das Spanische. Die Ansichtsnamen sind in beiden Schichten
 *  identisch, aber `ContextView` nennt die Regenradarseite `rain` — ohne diese EINE Zeile
 *  ginge ausgerechnet die nachfragestaerkste Ansicht leer aus, genau wie es in der deutschen
 *  Kampagne beinahe passiert ist. */
const OPSI_EL: Partial<Record<ContextView, ElCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // ΚΑΙ Η «faq», που λείπει από τους τέσσερις αδελφούς πίνακες πιο κάτω. Το ContextView γνωρίζει
  // αυτό το κλειδί από την αρχή και το faqCityMetadata περνάει κανονικά από εδώ, άρα η υποδοχή
  // υπήρχε και ήταν άδεια σε τέσσερις αγορές — βρέθηκε στην απογραφή των διαδρομών της
  // 07.10.2026. Η ελληνική στρώση τη γεμίζει· οι άλλες τέσσερις μένουν όπως ήταν.
  faq: "faq",
};

/** Die Ansichtsnamen dieser Datei auf die der russischen Schicht. `rain` heisst dort `nowcast`
 *  (wie in allen Schwestertabellen), `faq` fehlt, weil die Schicht dafuer keine Vorlagen hat.
 *  `airhistory`, `climate`, `climaterisk` und `history` stehen hier nicht, weil `ContextView`
 *  sie nicht kennt — die Schicht bedient sie ueber die Komponenten, nicht ueber diese Datei. */
const ANSICHT_RU: Partial<Record<ContextView, RuCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
};

/** ContextView -> TrCityView. Ayni liste, ayni gerekce: iki aile gorunumleri ayni adla
 *  anar, ama `ContextView` yagis radari sayfasina `rain` der. O TEK satir olmasa,
 *  Turkiye'de ikincil gorunumlerin tamami aciklamasini enlemden turetilmis ORTAK
 *  paragraftan almaya devam ederdi — yani Antalya ile Osaka ayni cumleyle arama
 *  sonucuna girerdi. */
const GORUNUM_TR: Partial<Record<ContextView, TrCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor", faq: "faq",
};

const VISTA_ES: Partial<Record<ContextView, EsCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // Y «faq», igual que en la tabla griega de arriba y por el mismo motivo: `ContextView` conoce
  // esta clave desde el principio y `faqCityMetadata` pasa por aquí, así que el enchufe existía
  // y estaba vacío. Sin esta línea las plantillas españolas de `faq` llegarían al cuerpo de la
  // página pero no a la meta-descripción — media conexión, y silenciosa.
  faq: "faq",
};

const VUE_FR: Partial<Record<ContextView, FrCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
};

/** ContextView -> MaghrebCityView. La même liste et la même raison que VUE_FR juste au-dessus :
 *  les deux familles couvrent exactement les mêmes vues secondaires, et c'est l'unique goulot
 *  par lequel passent leurs descriptions. Les deux portes françaises sont disjointes par
 *  construction — fr-city-copy exige un territoire français, celle-ci le Maroc, l'Algérie ou la
 *  Tunisie — donc elles ne peuvent pas se déclencher sur la même page. */
const VUE_MAGHREB: Partial<Record<ContextView, MaghrebCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
};

/** ContextView -> PtCityView. Mesma lista e mesma razao que VUE_FR logo acima: as duas
 *  familias cobrem exactamente as mesmas dezassete vistas secundarias, e este e o unico
 *  gargalo por onde passam as descricoes de todas elas. */
/** ContextView -> CapitalCityView. The same list and the same reason as VUE_FR above: the four
 *  language layers cover exactly the same seventeen secondary views, and this is the one
 *  bottleneck every one of their descriptions passes through. `climate` and `history` are absent
 *  here because they are not ContextViews — those two pages build their own description, and the
 *  capital paragraph reaches them through ViewProse in the body. */
export const VIEW_CAP: Partial<Record<ContextView, CapitalCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // The two forecast-window variants reach this function through windowVariantDescription, so
  // without these rows the paragraph landed in the BODY of /tomorrow and /weekend while their
  // meta description still came from the shared latitude composer. Added 08.10.2026 with the
  // views themselves; the key is the same on both sides here, unlike `rain: "nowcast"`.
  tomorrow: "tomorrow", weekend: "weekend",
};

/** The same table for the Australian layer. The row that matters is `rain: "nowcast"`: this
 *  module calls the radar page `rain` and the place layers call it `nowcast`, and the German side
 *  once forgot exactly that row. Here it would have been the most expensive one to forget — for
 *  "brisbane weather" the strongest related query on Google Trends Australia is "brisbane weather
 *  radar" at 100, ahead of "forecast" itself.
 *
 *  `pollen`, `climate` and `history` do not come through here: those three pages build their
 *  description elsewhere and have a call of their own. */
const VIEW_AU: Partial<Record<ContextView, AuCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // The two forecast-window variants reach this function through windowVariantDescription, and
  // without these rows the Australian paragraph landed in the BODY of /tomorrow and /weekend
  // while their meta description still came from the shared latitude composer — exactly the
  // split the capital layer had on 08.10.2026 before its own two rows were added.
  tomorrow: "tomorrow", weekend: "weekend",
};

/** La stessa tabella per l'italiano, e la riga che conta e `rain: "nowcast"`: questo modulo
 *  chiama la pagina del radar `rain`, lo strato italiano la chiama `nowcast`. Senza quella
 *  corrispondenza sarebbe rimasta scoperta proprio la vista con piu domanda — «radar meteo»
 *  vale 23,4 di media annua su Google Trends Italia, quanto la piu forte formula di orizzonte.
 *  Dal lato tedesco questa riga era stata dimenticata una volta.
 *
 *  `pollen`, `climate` e `history` non passano da qui: quelle tre pagine costruiscono la loro
 *  descrizione altrove e hanno una chiamata propria. */
const VISTA_IT: Partial<Record<ContextView, ItCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  // `surf` c'e in ContextView (a differenza di `river`), quindi questa riga basta perche il
  // lead della meta description di /surf-weather venga dallo strato italiano come su tutte le
  // altre viste. Dentro, itCityCopy tiene il suo cancello: senza `acqua: "mare"` torna
  // undefined e composeMetaDesc resta con la base, esattamente come prima di questa riga.
  surf: "surf",
  outdoor: "outdoor",
};

const VISTA_PT: Partial<Record<ContextView, PtCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // A vista do mar, desde 08.10.2026 — a descricao passa a abrir pelo paragrafo da propria
  // pagina em vez do gabarito comum.
  surf: "surf",
};

/** ContextView -> BrCityView. A mesma lista das outras familias: as dezassete vistas
 *  secundarias que passam por este gargalo. A porta brasileira exige pt + BR e a portuguesa
 *  pt + PT, por isso as duas nunca disparam na mesma pagina. */
const VISTA_LUSO: Partial<Record<ContextView, LusoCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // A vista do mar, desde 08.10.2026 — a descricao passa a abrir pelo paragrafo da propria
  // pagina em vez do gabarito comum.
  surf: "surf",
};

const VISTA_BR: Partial<Record<ContextView, BrCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
  // A vista do mar, desde 08.10.2026 — a descricao passa a abrir pelo paragrafo da propria
  // pagina em vez do gabarito comum.
  surf: "surf",
};

/** `base` is the vertical's existing metaDesc template, already interpolated and localized.
 *  `place` is the SAME object the body passes to cityVerticalContext, so the sentence a searcher
 *  reads in the SERP is the sentence that opens the page. */
export function cityVerticalDescription(
  view: ContextView,
  lang: PageLang,
  // `region` ist das admin1-Slug und nur fuer die griechische Schicht noetig: ein verdeckter
  // Zwilling findet seine Faktenzeile ausschliesslich unter `gr/<region>/<slug>`. Optional,
  // also reicht jeder Aufrufer weiter, was er hat — die meisten geben ohnehin das City-Objekt.
  place: { name: string; lat: number; countryCode?: string; slug?: string; shadowed?: boolean; region?: string },
  base: string,
): string {
  // Deutsche Orte auf der deutschen Fassung bekommen ihren eigenen Absatz als Lead. Der
  // sonnengeometrische beginnt mit dem Breitengrad, und das ist der Satz, den composeMetaDesc
  // behaelt - auf Deutsch stand damit vor jeder Nebenansicht "Berlin liegt bei 52,5 Grad Nord".
  // Siehe lib/seo/de-city-copy (deVerticalLead). Faellt er aus, bleibt alles wie bisher.
  //
  // ET LA FRANCE, EN FRANÇAIS, pour exactement la même raison : le paragraphe solaire est tiré
  // de la LATITUDE SEULE, donc deux villes du même parallèle entrent dans la SERP avec la même
  // phrase à deux chiffres près, et aucun des mots qu'un lecteur français tape. Là où la commune
  // a une fiche (lib/seo/fr-city-facts), c'est le paragraphe français qui mène : département,
  // type de climat Météo-France, vent régional nommé, et le mot propre à la vue (indice ATMO,
  // radar de pluie, normales de saison…). C'est AUSSI un paragraphe de la page, posé par
  // ViewProse, donc la règle de composeMetaDesc tient : ce que le chercheur lit dans la SERP est
  // sur la page.
  //
  // Les deux portes s'excluent par construction — chacune exige SA langue ET son pays — et la
  // description reste exactement ce qu'elle était partout ailleurs.
  const vueFr = VUE_FR[view];
  const fr = vueFr
    ? frCityCopy(vueFr, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // E O MESMO para as localidades portuguesas na versao portuguesa, pela mesma razao: o
  // paragrafo solar sai da LATITUDE sozinha, por isso duas cidades do mesmo paralelo entram
  // na SERP com a mesma frase a dois numeros de distancia, e sem nenhuma das palavras que um
  // leitor portugues escreve. Onde a localidade tem ficha (lib/seo/pt-city-facts), e o
  // paragrafo portugues que manda: distrito, tipo de clima, vento com nome proprio, e a
  // palavra propria da vista (qualidade do ar, radar de chuva, normais climatologicas...).
  //
  // As tres portas excluem-se por construcao — cada uma exige A SUA lingua E o seu pais — e a
  // descricao fica exactamente o que era em todo o lado restante.
  // ET LES VILLES DU MAGHREB, EN FRANÇAIS, pour exactement la même raison : le paragraphe
  // solaire est tiré de la LATITUDE SEULE, de sorte que /fr/air-quality/morocco/casablanca et
  // /fr/air-quality/japan/osaka entraient dans la SERP avec la même phrase à deux chiffres
  // près, et sans un seul des mots que ce marché tape — ni la région, ni la wilaya, ni l'IQA,
  // ni le chergui. Là où la ville a une fiche (lib/seo/maghreb-city-facts), c'est le
  // paragraphe maghrébin qui mène. C'est AUSSI un paragraphe de la page, posé par ViewProse,
  // donc la règle de composeMetaDesc tient : ce que le chercheur lit dans la SERP est sur la
  // page.
  const vueMaghreb = VUE_MAGHREB[view];
  const maghreb = vueMaghreb
    ? maghrebCityCopy(vueMaghreb, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  const vistaPt = VISTA_PT[view];
  const pt = vistaPt
    ? ptCityCopy(vistaPt, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // AND THE WORLD'S CAPITALS, IN ENGLISH, for the same reason and with the heaviest consequence,
  // because English is the un-prefixed route: the solar paragraph opens on the LATITUDE, so
  // /air-quality/egypt/cairo and /air-quality/mexico/mexico-city entered the SERP with the same
  // sentence and two numbers swapped — and with none of the words an English searcher types. The
  // capital layer leads instead where the place has a row with written prose: the country (which
  // Trends ranks a primary query modifier, "portugal lisbon weather" at 100), a month where the
  // station data verifies one, and the view's own measured product word — "pollen count", "air
  // quality today", "rain radar", "by month". It is also a paragraph OF the page, laid down by
  // ViewProse, so composeMetaDesc's rule holds: what the searcher reads in the SERP is on the page.
  //
  // FOUR doors now, and they still exclude each other by construction — the three above each
  // demand THEIR language and their country, this one demands English and refuses the United
  // States, which us-city-copy owns. Everywhere else the description is exactly what it was.
  // AND NORTH AFRICA BEYOND THE MAGHREB, IN ENGLISH, for the same reason as every layer
  // above: the solar paragraph is derived from LATITUDE ALONE, so /air-quality/egypt/hurghada
  // and /air-quality/japan/osaka entered the SERP with the same sentence and two numbers
  // swapped, and with none of the words this market types. The view map is the capital one,
  // and the two doors cannot both open: that layer holds the four capitals, this one refuses
  // them.
  const viewNa = VIEW_CAP[view] as NaCityView | undefined;
  const na = viewNa
    ? naCityCopy(viewNa, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  const viewCap = VIEW_CAP[view];
  const cap = viewCap
    ? capitalCityCopy(viewCap, lang, { name: place.name, countryCode: place.countryCode ?? "", slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // AND AUSTRALIA, in English, which until now fell through to the latitude paragraph with
  // exactly two exceptions — Sydney and Canberra, the only two Australian rows the capital table
  // carried. So /uv-index/australia/melbourne and /uv-index/australia/perth entered the SERP
  // with the same sentence, derived from a parallel, and with none of the words an Australian
  // searcher types: no "bushfire", no "flood map", no "rain radar", no "UV rating", and no
  // state, which every competing title carries. The Australian lead names the state in its
  // FIRST clause, because this is where composeMetaDesc cuts — the defect the American campaign
  // found by reading its own snippets, where Chicago's lead was "On the south-western shore of
  // Lake Michigan" with neither city nor state in it.
  //
  // FIVE doors now, and they still exclude each other by construction: the language-specific
  // ones each demand THEIR language and country, us-city-copy demands English and the United
  // States, the capital one demands English and refuses both the United States and Australia,
  // and this one demands English and Australia.
  const viewAu = VIEW_AU[view];
  const au = viewAu
    ? auCityCopy(viewAu, lang, { name: place.name, countryCode: place.countryCode ?? "", slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // Y lo mismo para España, por el mismo motivo exacto: el párrafo solar se deduce de la
  // LATITUD SOLA, de modo que dos ciudades del mismo paralelo entraban en la SERP con la misma
  // frase a dos cifras de distancia y sin una sola de las palabras que un lector español teclea
  // («ICA», «calima», «radar de lluvia», «valores normales», «ola de calor»).
  //
  // Las puertas se excluyen por construcción — cada una exige SU lengua Y su país, y la de las
  // capitales exige el inglés y rechaza los Estados Unidos. En todo lo demás la descripción
  // sigue siendo exactamente la que era.
  const vistaEs = VISTA_ES[view];
  const es = vistaEs
    ? esCityCopy(vistaEs, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // E LA STESSA COSA PER L'ITALIANO, che fino alla v1.38.88 non c'era affatto. `VISTA_IT` e
  // `itCityCopy` sono stati scritti con lo strato italiano (c79aaae, v1.38.51) e NON sono mai
  // stati collegati alla catena: dichiarati, importati, mai chiamati. eslint lo segnalava come
  // `no-unused-vars` fra altre sessanta avvertenze, quindi nessuno l'ha letto per quattro
  // settimane. Conseguenza misurata: su ogni vista secondaria italiana di una localita italiana
  // — /it/air-quality, /it/pollen, /it/uv-index e le altre quindici — lo snippet continuava a
  // portare il paragrafo di geometria solare di `cityVerticalContext`, dedotto dalla SOLA
  // LATITUDINE. Esattamente lo stato che lo strato italiano era stato scritto per correggere, e
  // che `de`, `fr`, `pt`, `nl`, `es`, `ja` ed `el` si erano gia lasciati alle spalle.
  const vistaIt = VISTA_IT[view];
  const it = vistaIt
    ? itCityCopy(vistaIt, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // ΚΑΙ ΤΟ ΙΔΙΟ για τους ελληνικούς τόπους στην ελληνική έκδοση, για τον ίδιο λόγο: η παράγραφος
  // ηλιακής γεωμετρίας βγαίνει από το ΓΕΩΓΡΑΦΙΚΟ ΠΛΑΤΟΣ και μόνο, οπότε δύο πόλεις στον ίδιο
  // παράλληλο μπαίνουν στα αποτελέσματα με την ίδια περίοδο, δύο νούμερα απόσταση η μία από την
  // άλλη, και χωρίς καμία από τις λέξεις που γράφει ένας Έλληνας. Όπου ο τόπος έχει καρτέλα
  // (lib/seo/el-city-facts), κουμαντάρει η ελληνική παράγραφος: νομός, τύπος κλίματος, άνεμος με
  // δικό του όνομα, και η λέξη της όψης (ποιότητα αέρα, ραντάρ βροχής, κλιματικά δεδομένα…).
  //
  // Οι πόρτες αποκλείονται ΕΚ ΚΑΤΑΣΚΕΥΗΣ — καθεμία απαιτεί ΤΗ ΔΙΚΗ ΤΗΣ γλώσσα ΚΑΙ τη δική της
  // χώρα — και η περιγραφή μένει ακριβώς ό,τι ήταν σε κάθε άλλο σημείο.
  const opsiEl = OPSI_EL[view];
  const el = opsiEl
    ? elCityCopy(opsiEl, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed, region: place.region })
    : undefined;
  const vistaBr = VISTA_BR[view];
  const br = vistaBr
    ? brCityCopy(vistaBr, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  const vistaLuso = VISTA_LUSO[view];
  const luso = vistaLuso
    ? lusoCityCopy(vistaLuso, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // UND DIE SCHWEIZ, auf Deutsch UND auf Französisch. Sie ist der einzige Markt dieser Liste,
  // der durch JEDES der Tore darüber fällt: `deVerticalLead` verlangt `DE`, `frCityCopy`
  // verlangt `FR`, und ein Schweizer Ort hat `CH`. Auf jeder deutschen und französischen
  // Nebenansicht eines Schweizer Orts stand deshalb weiter der sonnengeometrische Absatz, der
  // AUS DEM BREITENGRAD ALLEIN gebildet wird — „Bei 47,4°N ist die vorherrschende Zirkulation
  // die Westwindzone der mittleren Breiten", „À 47,4°N, la circulation dominante est la
  // ceinture des vents d'ouest". Am 08.10.2026 live gelesen, auf /de/rain-nowcast und
  // /fr/rain-nowcast für Zürich, und wortgleich für jeden Ort desselben Parallels.
  //
  // Dieses Tor verlangt `CH` und eine der beiden Landessprachen, schliesst sich also mit allen
  // anderen aus. Der Absatz steht zugleich über ViewProse IM Körper der Seite, womit die Regel
  // von composeMetaDesc hält: was in der SERP steht, steht auf der Seite.
  const ch = alpineVerticalLead(view, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed });
  // UND RUSSLAND, auf Russisch, aus demselben Grund wie jede Schicht dieser Kette und mit einem
  // eigenen dazu. Der sonnengeometrische Absatz wird aus dem BREITENGRAD ALLEIN gebildet, also
  // gingen /ru/rain-nowcast/russia/krasnoyarsk und /ru/rain-nowcast/japan/sapporo mit demselben
  // Satz und zwei anderen Zahlen in die SERP — und mit keinem der Worte, die dieser Markt tippt:
  // kein «карта осадков» (Trends 28,2 gegen «радар осадков» 0,2), kein Foederationssubjekt, und
  // der Ortsname im NOMINATIV statt im Praepositiv, in dem alle zehn organischen Treffer ihn
  // schreiben. Das Tor verlangt `ru` UND RU und schliesst sich damit mit allen anderen aus.
  const ansichtRu = ANSICHT_RU[view];
  const ru = ansichtRu
    ? ruCityCopy(ansichtRu, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  // VE AYNI SEY Turk yerlerinin Turkce sayfasinda. Kapi dil olarak `tr`, ulke olarak `TR`
  // ister, yani butun otekilerle ayriktir ve aciklama baska her yerde oldugu gibi kalir.
  // Paragraf ayni zamanda ViewProse ile sayfanin GOVDESINDE durur, boylece
  // composeMetaDesc'in kurali tutar: arama sonucunda yazan sey sayfada da yazar.
  const gorunumTr = GORUNUM_TR[view];
  const tr = gorunumTr
    ? trCityCopy(gorunumTr, lang, { name: place.name, countryCode: place.countryCode, slug: place.slug, shadowed: place.shadowed })
    : undefined;
  return composeMetaDesc(
    // En de Nederlandse laag. Zij vertaalt de naam die city-vertical-context gebruikt zelf
    // (die noemt de radarpagina `rain`, de laag `nowcast`), zodat uitgerekend de weergave
    // met de grootste Nederlandse vraag niet als enige zonder voorzin blijft.
    ch ?? deVerticalLead(view, lang, place) ?? fr ?? maghreb ?? pt ?? br ?? luso ?? au ?? cap ?? na ?? nlVerticalLead(view, lang, place) ?? daVerticalLead(view, lang, place) ?? plVerticalLead(view, lang, place) ?? es ?? jaVerticalLead(view, lang, place) ?? it ?? el ?? ru ?? tr ?? cityVerticalContext(view, lang, place),
    base,
  );
}

/**
 * Same thing for the forecast-window variants of the primary city page (/weather/<city>/tomorrow,
 * …/weekend). ONLY those two: the 14-day and hourly variants measured neither thin nor duplicate
 * and carry no evergreen paragraph in the body either, and the un-suffixed city page measured
 * 0.10 sibling similarity — none of the three needs a lead, so none gets one. Keeping that rule
 * here rather than at four call sites means the metadata and CityWeather cannot drift apart.
 */
export function windowVariantDescription(
  variant: string | null | undefined,
  lang: PageLang,
  place: { name: string; lat: number; countryCode?: string },
  base: string,
): string {
  return variant === "tomorrow" || variant === "weekend"
    ? cityVerticalDescription(variant, lang, place, base)
    : base;
}
