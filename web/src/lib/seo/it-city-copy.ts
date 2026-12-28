// IL PARAGRAFO ITALIANO PER LE LOCALITÀ ITALIANE — in ogni vista, in una lingua sola.
//
// Gemello di de-city-copy.ts, fr-city-copy.ts, pt-city-copy.ts e us-city-copy.ts, stessa porta
// e stesso contratto: il paragrafo compare solo se la lingua della pagina è l'italiano E il
// luogo sta in Italia. Nessun altro mercato, nessun'altra lingua. Non è una precauzione — è
// l'incarico del 06.10.2026: migliorare le pagine italiane delle città italiane senza toccare
// le altre trentatré lingue né le pagine italiane di città straniere. Mettere mano alle catene
// comuni (i18n-seo, city-vertical-context) avrebbe fatto esattamente questo.
//
// `itCityCopy` è quindi l'unica porta, e verifica quattro cose in quest'ordine: lingua, paese,
// omonimo coperto, scheda. Se manca una, restituisce `undefined` e il chiamante disegna come
// prima. Il rischio di questo file è così limitato per eccesso: nel caso peggiore manca un
// paragrafo, mai compare un paragrafo falso.
//
// ── CHE COSA CHIEDE LA RICERCA ITALIANA, MISURATO IL 06.10.2026 ───────────────────────────
//
// I numeri stanno in it-city-facts; qui sta ciò che ne discende. In breve: Google Trends
// Italia, media di dodici mesi, dà «meteo domani» 63,7 contro «meteo oggi» 13,9, «meteo 15
// giorni» 2,5, «meteo ora per ora» 0,3 e «meteo 16 giorni» 0,0. Sulla forma della domanda,
// «meteo roma» 41,7 contro «previsioni roma» 2,2.
//
// Da qui NON discende che si debbano ammucchiare queste parole — ha smesso di essere un
// fattore di posizionamento vent'anni fa e si legge come una macchina. Discendono due cose, e
// stanno entrambe nei gabariti qui sotto:
//
//   1. OGNI VISTA PARLA LA SUA PAROLA ITALIANA. Il radar dice «radar meteo» (23,4 di media
//      annua, quanto la più forte formula di orizzonte) e «rovesci»; la pagina dei pollini
//      nomina le graminacee, la parietaria e l'olivo, che sono le specie dei bollettini
//      ITALIANI; quella dell'aria dice «polveri sottili» e «smog» (2,4, davanti a «qualità
//      dell'aria» 1,6); quella del clima dice «temperature medie» e non «medie climatiche»
//      (0,0); quella dello storico dice «ieri» (5,6, davanti a «meteo storico» 3,0 e
//      «archivio meteo» 2,2); quella delle piene parla di «allerta gialla, arancione e rossa»,
//      che è il vocabolario della Protezione Civile. Prima di questo strato TUTTE portavano lo
//      stesso paragrafo di geometria solare, che non conteneva nessuna di queste parole.
//   2. IL PARAGRAFO NOMINA LA REGIONE E L'INQUADRAMENTO PROPRIO DELLA LOCALITÀ. La regione è
//      l'entità con cui il mercato italiano ordina i luoghi: 3bmeteo la porta nel filo di
//      Arianna e nel suo JSON-LD, iLMeteo intitola «Comune di Roma».
//
// ── QUATTRO TRAPPOLE DI LINGUA, TUTTE PROPRIE DELL'ITALIANO ───────────────────────────────
//
//   «a Ancona»          La d eufonica: davanti a un nome che comincia per a- la preposizione
//                       diventa «ad». Nessun gabarito mette una preposizione davanti al nome:
//                       o usa {aCitta} / {diCitta}, che la portano già fusa, o {laCitta}, che
//                       è il nome come soggetto col suo articolo.
//   «a La Spezia»       Due nomi in tutta la tabella portano l'articolo — L'Aquila e La Spezia
//                       — e la preposizione ci si fonde: all'Aquila, alla Spezia, dell'Aquila,
//                       della Spezia. È la prima cosa da cui un lettore italiano vede che il
//                       testo è stato tradotto a macchina.
//   «in Lazio»          Il nome di una regione può reggere la preposizione nuda o volere
//                       l'articolo, e la grafia non lo dice: in Lombardia ma NEL Lazio, in
//                       Toscana ma NELLE Marche. Tabella a mano, venti righe, in it-city-facts.
//   «parlare di la bora» {vento} porta già il suo articolo, quindi nessuna preposizione può
//                       stargli davanti, e non lo segue mai un verbo: la bora è singolare, le
//                       brezze sono plurali, e un gabarito non concorda con entrambe.
//                       L'apposizione fra lineette risolve i due casi in una volta — «— {vento} —».
//
// E una quinta, che non è di lingua ma di fatti: regione, clima e vento sono IDENTICI per le
// città della cintura milanese e per i venti comuni della piana campana. Solo
// l'inquadramento le distingue. Per questo {quadro} è obbligatorio in TUTTI i gabariti e il
// guardiano lo pretende — rende l'assenza di ripetizioni una proprietà strutturale e non una
// statistica che un giorno smette di valere.
//
// E una sesta, imparata dal lato tedesco: NESSUN gabarito rimanda al CONTENUTO di {quadro}.
// Sopra duecento località per diciannove viste nessun modello può sapere di che cosa parli
// quella frase, e «proprio questo decide se...» dietro un inquadramento che parla di saline
// sarebbe un nonsenso.
import { stableHash } from "./stable-hash";
import { clampTitle } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMA_MECCANICA,
  CLIMA_MECCANICA_2,
  CLIMA_NOME,
  aCitta,
  conArticolo,
  diCitta,
  ePaginaItIt,
  itCittaFatti,
  regioneDi,
  regioneIn,
  type ItCittaFatti,
  type ItCittaRef,
} from "./it-city-facts";

/**
 * stableHash, MESCOLATO — e il motivo per cui non lo si usa nudo con un modulo piccolo.
 *
 * `stable-hash.ts` calcola `h = h * 31 + charCode`, e **31 ≡ 1 (mod 3)**: a meno
 * dell'overflow a 32 bit, `stableHash(s) % 3` non e un hash ma la SOMMA dei codici dei
 * caratteri modulo 3. Lo stesso vale per ogni modulo che divide 30 — 2, 3, 5, 6, 10, 15, 30 —
 * e questo strato usa proprio 3, 4 e 2.
 *
 * MISURATO il 07.10.2026 su questa tabella, e il difetto non si vede nella media: su 46.056
 * coppie senza vento la media di viste che pescano lo stesso scheletro era 6,31 contro un
 * valore atteso di 6,33, e la distribuzione per vista era uniforme. E nella CODA che sta:
 * `viterbo ~ vittoria` pescavano lo stesso gabarito su **18 viste su 19**, quattro coppie su
 * 18, ventisei su 17, centoquattro su almeno 16 — dove il caso ne prevede circa zero. Due
 * località le cui somme di caratteri sono congrue modulo 3 non sono due estrazioni, sono una
 * sola scritta due volte.
 *
 * Il finalizzatore lowbias32 porta i bit alti dentro quelli bassi. Tre dettagli non
 * negoziabili:
 *   • `Math.imul` e non `*`: una moltiplicazione normale passa per i 53 bit di un double e
 *     perde esattamente i bit bassi che qui fanno il lavoro.
 *   • `>>> 0` DOPO l'ultimo XOR: in JavaScript lo XOR restituisce un valore CON segno, e un
 *     modulo negativo indicizza fuori dall'array.
 *   • La mescolata sta QUI e non in `stable-hash.ts`: quel modulo e letto da una decina di
 *     posti (geometria dei confronti, suggerimenti dei continenti, strisce festive, le altre
 *     camere linguistiche) e cambiarlo sposterebbe la variante scelta su tutte quelle pagine.
 */
function mescola(seme: string, n: number): number {
  let h = stableHash(seme);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % n;
}

/** Le viste per cui c'è un paragrafo italiano. I nomi seguono ESATTAMENTE quelli di
 *  DeCityView, FrCityView e PtCityView: gli stessi diciannove punti di aggancio, quindi niente
 *  da tradurre nel posto della chiamata e un solo posto da rileggere quando si aggiunge una
 *  vista. */
export type ItCityView =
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
  /** `/river-weather/<luogo>`, che NON è `/flood-risk/<luogo>`.
   *
   *  Le due pagine le rende lo stesso componente — `RiverFlood` — e quel componente riceve
   *  per questo un prop `variant: "flood" | "river"`. La chiamata italiana lo ignorava e
   *  passava sempre `"flood"`: misurato l'08.10.2026 su `/it/flood-risk/italy/verona` e
   *  `/it/river-weather/italy/verona`, entrambe `index`, entrambe con lo STESSO paragrafo,
   *  carattere per carattere. Con 1.083 chiavi sono 1.083 coppie di pagine che si ripetono.
   *
   *  Lo strato delle capitali lo faceva già giusto TRE RIGHE sopra la chiamata italiana nello
   *  stesso file (`capitalCityCopy(variant === "river" ? "river" : "flood", …)`). Dieci altri
   *  strati hanno ancora il difetto; qui si corregge solo l'italiano, perché l'incarico è
   *  quello — vedi la nota in RiverFlood.tsx.
   *
   *  L'angolo è un altro, non una variante dello stesso: `/flood-risk` parla del PERICOLO
   *  (allerta, terreno saturo, piena), `/river-weather` delle CONDIZIONI di tutti i giorni —
   *  dove sta la portata dentro il suo intervallo, magra o abbondante. Il titolo pubblicato
   *  lo dice già così: «Meteo fluviale a Verona — portata».
   *
   *  NON risolto qui: il lead della meta description. `ContextView` non ha un membro `river`,
   *  quindi la catena di `city-vertical-meta` serve a questa pagina il contesto `flood`, e la
   *  prima frase resta la stessa sulle due pagine. Aggiungere il membro toccherebbe tutti i
   *  dodici strati: quelli senza la riga perderebbero il lead che oggi hanno. Le due
   *  descrizioni divergono comunque dopo la prima frase, il paragrafo del corpo no — ed era
   *  quello il duplicato intero. */
  | "river"
  /** `/surf-weather/<luogo>`, che è la vista del mare di un COMUNE e non uno dei break
   *  censiti di `/surf-spots`. Misurata l'08.10.2026: `index` sulla costa (Viareggio, Rimini),
   *  `noindex` nell'interno (Verona, Aosta, Potenza) — il cancello è già giusto sulla pagina.
   *
   *  Qui c'è comunque un cancello PROPRIO, in `itCityCopy`: senza `acqua: "mare"` la vista non
   *  torna niente. Il `noindex` della pagina rende il paragrafo invisibile, non falso, e un
   *  paragrafo sull'onda di Isernia resterebbe sbagliato anche se nessuno lo leggesse. Gli
   *  strati spagnolo e olandese hanno questa vista dal v1.38.x; l'italiano no, ed era una
   *  delle due lacune misurate l'08.10.2026. */
  | "surf"
  /** `/climate-risk/<luogo>`: le proiezioni al 2050, non il meteo. `index` dai ~50.000
   *  abitanti in su e solo dove esistono i dati di proiezione — Verona e Potenza sì, Aosta,
   *  Maratea e Gaby no. Dell'ordine di 130 città italiane, quindi.
   *
   *  ATTENZIONE AI DUE RAMI. `ClimateRiskProfile` rende la pagina con i dati,
   *  `ClimateRiskFallback` quella senza, e ognuno ha il suo `<ViewProse>`. Oggi lo spagnolo
   *  sta SOLO nel ramo senza dati e il greco SOLO in quello con i dati: il paragrafo
   *  spagnolo non compare quindi su nessuna pagina che abbia davvero le proiezioni. Misurato
   *  l'08.10.2026 leggendo le righe 324 e 372 del componente. L'italiano entra in TUTTI E DUE,
   *  e il guardiano lo verifica sulla fonte — perché un test sul solo testo resterebbe verde
   *  con un ramo scoperto. L'asimmetria di spagnolo e greco è annotata, non corretta: questo
   *  incarico è l'italiano. */
  | "climaterisk"
  | "outdoor"
  /** `/weather/<luogo>/tomorrow` e `/weather/<luogo>/weekend`, le due finestre della pagina
   *  principale. Aggiunte il 09.10.2026, e la misura dice che la prima NON e una vista di
   *  rincalzo come le altre due aggiunte prima di lei.
   *
   *  «domani» esce come SECONDA riga dei suggerimenti di «meteo <citta> » su 8 citta su 8
   *  (Roma, Milano, Napoli, Torino, Firenze, Bologna, Palermo, Venezia; rango mediano 2). Per
   *  confronto, nel corpus delle capitali inglesi `tomorrow` usciva nudo su 1 caso su 34: la
   *  conclusione di quel giro non si trasporta, e questo e il motivo per cui ogni mercato va
   *  misurato da solo. «weekend» invece non esce mai da solo (0 su 8) — la pagina merita il
   *  paragrafo ma non e una leva di posizionamento.
   *
   *  Le parole che le due pagine devono dire sono quelle che la stessa sonda ha riportato come
   *  continuazioni. Per «meteo <citta> domani »: `mattina` 6 volte su 8, `ora per ora` 3,
   *  `sera` 2, `allerta` 2 — la domanda e l'ORA, non il giorno. Per «meteo <citta> weekend »
   *  nessuna continuazione domina, e quelle che ci sono distinguono QUALE fine settimana
   *  (`prossimo`, `questo`) o nominano i due giorni. Per questo i gabariti del weekend dicono
   *  «sabato» e «domenica» invece di sommarli.
   *
   *  Fino a questa riga le due pagine prendevano il paragrafo del latitudine di
   *  city-vertical-context, che non nomina ne domani ne il fine settimana ed e costruito sulla
   *  SOLA latitudine: due localita dello stesso parallelo ricevevano la stessa frase. */
  | "tomorrow"
  | "weekend";

/** I gabariti di una vista. `vento` serve solo dove la scheda porta un vento con nome
 *  proprio; una località senza non vede mai quelle righe. */
interface Gabariti {
  base: readonly [string, string, string];
  vento?: readonly string[];
  /** Righe che valgono SOLO per una stazione sciistica. Non dipendono dal clima ma dal fatto
   *  che in quel posto ci si vada per la neve — vedi `sci` in it-city-facts. */
  sci?: readonly string[];
}

/** Le fughe disponibili in qualunque gabarito:
 *    {laCitta}    il nome come SOGGETTO, col suo articolo e la maiuscola: «Roma», «L'Aquila»,
 *                 «La Spezia». A inizio frase è questa la fuga da usare
 *    {laCittaL}   lo stesso con l'articolo minuscolo, per dentro la frase
 *    {aCitta}     «a Roma», «ad Ancona», «all'Aquila», «alla Spezia»
 *    {diCitta}    «di Roma», «dell'Aquila», «della Spezia»
 *    {posizione}  la proposizione che nomina la regione: «è il capoluogo della Lombardia»,
 *                 «si trova nel Lazio». Porta il verbo con sé
 *    {regioneIn}  «in Lombardia», «nel Lazio», «nelle Marche»
 *    {regioneDi}  «della Lombardia», «del Lazio», «delle Marche»
 *    {clima}      «clima mediterraneo», pronto a stare dietro «un»
 *    {meccanica}  la proposizione subordinata del clima: SEMPRE dietro «dove», «in cui» o
 *                 «nel quale», mai da sola
 *    {quadro}     l'inquadramento proprio del luogo. OBBLIGATORIO in ogni gabarito
 *    {vento}      il vento col suo articolo. SOLO in apposizione fra lineette
 */
const GABARITI: Record<ItCityView, Gabariti> = {
  // ── /weather ────────────────────────────────────────────────────────────────────────────
  // Qui la domanda è quella nuda e più forte di tutte: «meteo <città> oggi», «meteo <città>
  // domani». Il paragrafo non la ripete, le dà il contesto che un valore del giorno non ha.
  weather: {
    base: [
      "{laCitta} {posizione}, {quadro}. Fra il meteo di oggi e quello di domani la differenza la fa la stagione {regioneDi} più che il singolo numero: qui vale un {clima}, dove {meccanica}.",
      "Il meteo {diCitta} si legge sullo sfondo di un {clima}, in cui {meccanica}. {laCitta} {posizione}, {quadro}, e sono questi due fatti a decidere quanto una giornata somigli alla media del mese.",
      "{laCitta} {posizione}, {quadro}: è la cornice entro cui si collocano oggi, domani e i quindici giorni che seguono. Il regime è un {clima}, nel quale {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e il vento regionale — {vento} — cambia una giornata con più sicurezza di due gradi in più o in meno. Il regime di fondo resta un {clima}, dove {meccanica}.",
    ],
  },

  // ── /rain (radar) ───────────────────────────────────────────────────────────────────────
  // «radar meteo» vale 23,4 di media annua, quanto «meteo 15 giorni» nello stesso confronto:
  // è la seconda domanda del mercato italiano dopo la previsione stessa. «radar pioggia»
  // (0,7) e «mappa pioggia» (0,0) sono formule che nessuno scrive — l'ordine delle parole è
  // «radar meteo», e i concorrenti lo titolano così.
  nowcast: {
    base: [
      "Il radar meteo {diCitta} serve a vedere i rovesci mezz'ora prima che arrivino, non a sapere se sta piovendo adesso. {laCitta} {posizione}, {quadro}, e la velocità con cui una cella attraversa dipende da un {clima}, dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Su una mappa di radar meteo conta la direzione da cui entrano i rovesci e quanto tempo resta prima che tocchino il centro: due cose che un {clima} governa, perché {meccanica}.",
      "Quanto manca alla fine del rovescio {aCitta}? Il radar lo mostra, una percentuale no. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e il vento regionale — {vento} — decide in che direzione il radar vedrà scorrere i rovesci. Il resto lo fa un {clima}, in cui {meccanica}.",
    ],
  },

  // ── /pollen ─────────────────────────────────────────────────────────────────────────────
  // IL TITOLO COMUNE NOMINAVA LE SPECIE SBAGLIATE. I bollettini pollinici italiani (AIA, rete
  // dei centri di monitoraggio) aprono l'anno con la PARIETARIA e il CIPRESSO, poi le
  // GRAMINACEE e l'OLIVO: la parietaria è la specie mediterranea per eccellenza e l'Italia è
  // il suo centro. La betulla è un albero del nord d'Europa.
  //
  // E una trappola di ricerca: «pollini <città>» da sola NON è una domanda sul polline. Fra i
  // suggerimenti di «pollini roma» ci sono negozi di scarpe in via Cola di Rienzo — Pollini è
  // una marca italiana di calzature. La domanda sul polline si scrive «bollettino pollinico»
  // o «pollini allergia», e per questo il testo nomina le specie e l'allergia, non la parola
  // nuda.
  pollen: {
    base: [
      "Il calendario dei pollini {diCitta} segue le specie dei bollettini italiani: cipresso e parietaria aprono l'anno, le graminacee e l'olivo fanno il picco di maggio e giugno. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Per chi soffre di allergia conta meno la conta del giorno che il momento in cui parietaria, graminacee e olivo si sovrappongono, e quel momento lo sposta un {clima}, nel quale {meccanica}.",
      "Il bollettino dei pollini {diCitta} va letto per specie: la parietaria tiene banco per mesi, le graminacee fanno un picco corto e violento. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e il vento regionale — {vento} — conta qui più della conta del giorno, perché è lui a portare il polline da fuori o a spazzarlo via. Il calendario però lo fissa un {clima}, dove {meccanica}.",
    ],
  },

  // ── /air ────────────────────────────────────────────────────────────────────────────────
  // «smog» vale 2,4, «qualità dell'aria» 1,6, «pm10» 1,3: la parola tecnica e quella di tutti
  // i giorni convivono, e il testo porta entrambe. «polveri sottili» è il nome con cui la
  // stampa italiana chiama il PM10, e l'ARPA è l'autorità regionale che pubblica i dati —
  // i suggerimenti la chiamano per nome («qualità aria milano arpa»).
  air: {
    base: [
      "Le polveri sottili {diCitta} dipendono più da quanto l'aria si muove che da quanto ne viene emessa: con l'aria ferma lo smog si accumula al suolo in due giorni. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. La qualità dell'aria peggiora quando un tetto di aria calda chiude lo scambio verticale e trattiene PM10 e biossido di azoto; d'estate il problema cambia nome e diventa ozono. Il regime resta un {clima}, in cui {meccanica}.",
      "Lo smog {aCitta} può peggiorare da un giorno all'altro con le stesse auto in strada, perché è il rimescolamento a cambiare e non la sorgente. {laCitta} {posizione}, {quadro}, sotto un {clima} nel quale {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e il vento regionale — {vento} — è il meccanismo che dilava le polveri sottili meglio di qualunque misura di breve periodo. Sotto resta un {clima}, dove {meccanica}.",
    ],
  },

  // ── /uv ─────────────────────────────────────────────────────────────────────────────────
  uv: {
    base: [
      "L'indice UV {diCitta} segue l'altezza del sole, quindi tocca il massimo a mezzogiorno vero e non nel pomeriggio più caldo: è lo scarto che fa prendere le scottature peggiori. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Sull'indice UV pesano tre cose oltre alla stagione — la quota, la nuvolosità sottile e il riverbero di acqua, sabbia o neve — e il resto lo imposta un {clima}, nel quale {meccanica}.",
      "L'indice UV {aCitta} conta nelle ore centrali più che in tutto il resto della giornata messo insieme. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /climate ────────────────────────────────────────────────────────────────────────────
  // «medie climatiche» vale 0,0 e «temperature medie» 1,7: la formula che il mercato italiano
  // scrive è la seconda, e la prima era quella che questa pagina usava.
  climate: {
    base: [
      "Le temperature medie {diCitta} dicono dove cade un singolo giorno, e questo è il loro unico mestiere: senza il mese di confronto, venti gradi non significano niente. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Il clima di qui si riassume in due numeri che contano più della media annua — il mese più piovoso e l'ampiezza fra il mese più freddo e il più caldo — ed è un {clima}, nel quale {meccanica}.",
      "Che clima c'è {aCitta}? Un {clima}, quello in cui {meccanica}. {laCitta} {posizione}, {quadro}, ed è a questa scala che le medie di trent'anni hanno senso come termine di paragone.",
    ],
  },

  // ── /history ────────────────────────────────────────────────────────────────────────────
  // «meteo ieri» vale 5,6, «meteo storico» 3,0, «archivio meteo» 2,2: la domanda vera è su
  // IERI, e la parola «ieri» non compariva in questa pagina.
  history: {
    base: [
      "Ha piovuto ieri {aCitta}, e quanto? È la domanda per cui esiste questa pagina, e un archivio risponde meglio della memoria. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Rileggere i giorni appena passati serve a capire se questa settimana è fuori norma o soltanto fastidiosa, e la norma qui la fissa un {clima}, nel quale {meccanica}.",
      "I giorni passati {aCitta}, messi in fila, dicono quanto durano le fasi — cosa che nessuna previsione dice. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /long-range ─────────────────────────────────────────────────────────────────────────
  // «meteo 30 giorni» compare nei suggerimenti di sei città su quindici, e 3bmeteo intitola
  // la sua voce di menù «Tendenze lungo termine». La parola italiana è «tendenza», non
  // «previsione»: oltre i dieci giorni non si prevede, si pesa una tendenza.
  longrange: {
    base: [
      "Oltre i dieci giorni non c'è una previsione {diCitta}, c'è una tendenza: la direzione in cui pendono temperatura e piogge rispetto alla media, senza il giorno preciso. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Una tendenza a lungo termine va letta per segno e non per cifra — più caldo o più freddo del normale, più secco o più piovoso — e il normale qui lo definisce un {clima}, nel quale {meccanica}.",
      "La tendenza {diCitta} a trenta giorni regge solo come scostamento dalla media del periodo, ed è anche l'unica cosa utile per decidere. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /best-time ──────────────────────────────────────────────────────────────────────────
  besttime: {
    base: [
      "Il periodo migliore per andare {aCitta} non è il più caldo: è quello in cui caldo, pioggia e affollamento non cadono insieme. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Quando conviene venire dipende da quale mese tiene insieme giornate lunghe e notti ancora respirabili, e il calendario di questo compromesso lo scrive un {clima}, nel quale {meccanica}.",
      "Il mese giusto per venire {aCitta} si sceglie sulle ore utili al giorno, non sui gradi del pomeriggio. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    sci: [
      "Quando venire {aCitta} dipende da che cosa si cerca: la neve più sicura sta nel cuore dell'inverno, le giornate lunghe e il sole in primavera, e le due cose non cadono insieme. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
    ],
  },

  // ── /heat ───────────────────────────────────────────────────────────────────────────────
  heat: {
    base: [
      "In un'ondata di calore {aCitta} la notte conta più del pomeriggio: quando il minimo non scende sotto i venti gradi il corpo non recupera, ed è la notte tropicale a fare i danni. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. L'afa si misura sull'umidità oltre che sul termometro, perché è l'umidità a impedire al sudore di raffreddare la pelle. Il regime di fondo è un {clima}, nel quale {meccanica}.",
      "Trentuno gradi umidi {aCitta} pesano più di trentacinque asciutti, e il corpo lo sente tutto nella notte. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e durante un'ondata di calore il vento regionale — {vento} — può alzare o abbassare la sensazione di diversi gradi senza che il termometro si muova. Resta un {clima}, dove {meccanica}.",
    ],
  },

  // ── /fire ───────────────────────────────────────────────────────────────────────────────
  fire: {
    base: [
      "Il rischio di incendi {diCitta} si costruisce in settimane e si scatena in un'ora: contano i giorni senza pioggia alle spalle, l'umidità dell'aria e il vento del momento. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Dopo una stagione secca le sterpaglie bruciano a umidità molto più alte di quanto si creda, e la lunghezza di quella stagione la decide un {clima}, nel quale {meccanica}.",
      "Un incendio {aCitta} non lo fa la temperatura del giorno, lo fa il combustibile asciugato nelle settimane prima. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e nel rischio di incendi il vento regionale — {vento} — è la variabile che trasforma un focolaio in un fronte. Il contesto resta un {clima}, dove {meccanica}.",
    ],
  },

  // ── /mountain ───────────────────────────────────────────────────────────────────────────
  // iLMeteo intitola la sua voce «Bollettino Neve», e «neve» vale 20,7 di media annua: è una
  // delle parole più cercate di tutta questa lista.
  mountain: {
    base: [
      // `sopra` NON vuole `di` davanti a un nome di luogo: «sopra di Amalfi» è sbagliato, e con
      // un nome che porta l'articolo diventava «sopra della Maddalena». Si dice «sopra Amalfi»,
      // «sopra la Spezia», «sopra l'Aquila» — cioè il nome col suo articolo minuscolo, che è
      // esattamente {laCittaL}. («sopra di» esiste, ma solo davanti a un pronome: sopra di me.)
      "In montagna sopra {laCittaL} la quota neve conta più della temperatura a valle: duecento metri spostano la pioggia in neve e cambiano la giornata. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Un bollettino di montagna si legge per quota — zero termico, vento in cresta, visibilità — e non per il valore del fondovalle, perché qui comanda un {clima}, nel quale {meccanica}.",
      "In quota sopra {laCittaL} il fondovalle e la cresta possono vivere due stagioni diverse nello stesso giorno, con dieci gradi di scarto. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e in quota il vento regionale — {vento} — decide più della temperatura quanto una giornata sia praticabile. Sotto resta un {clima}, dove {meccanica}.",
    ],
    sci: [
      "Il meteo neve {diCitta} si legge sulla quota dello zero termico più che sul termometro a valle: duecento metri decidono se la pista tiene o se ci piove sopra. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "Per sciare {aCitta} contano la quota dello zero termico, l'esposizione del versante e quanto ha tenuto la neve vecchia: un versante a nord conserva per settimane quello che uno a sud perde in tre giornate di sole. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /solar ──────────────────────────────────────────────────────────────────────────────
  solar: {
    base: [
      "La resa di un impianto fotovoltaico {aCitta} dipende dall'irraggiamento ma anche dal caldo, perché oltre i venticinque gradi di cella il rendimento scende. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Sull'irraggiamento pesano la nuvolosità alta, che taglia poco, e la foschia bassa, che taglia molto; la stagionalità di entrambe la fissa un {clima}, nel quale {meccanica}.",
      "Un impianto {aCitta} rende più in una giornata limpida e fredda che in una torrida e lattiginosa, e questo sorprende quasi sempre. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /wind ───────────────────────────────────────────────────────────────────────────────
  wind: {
    base: [
      "Il vento {diCitta} si giudica dalle raffiche e non dalla media: è la raffica a spostare gli oggetti e a fermare una gru, e può valere il doppio del valore medio. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. La direzione dice più della velocità, perché da una parte arriva aria umida e dall'altra aria secca a parità di chilometri all'ora. Il regime è un {clima}, nel quale {meccanica}.",
      "Due giornate da trenta chilometri all'ora {aCitta} non si somigliano, se in una il vento è costante e nell'altra arriva a raffiche. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e qui il vento ha un nome proprio — {vento} —, il che vuol dire che torna con una direzione e una stagione sue. Il resto lo fa un {clima}, dove {meccanica}.",
    ],
  },

  // ── /farming ────────────────────────────────────────────────────────────────────────────
  farming: {
    base: [
      "In campagna {aCitta} le date che contano sono due, l'ultima gelata di primavera e la prima d'autunno, e stanno fuori da qualunque previsione a quindici giorni. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Per irrigare serve il bilancio fra quanto piove e quanto evapora, non la pioggia da sola, e il rapporto fra i due lo imposta un {clima}, nel quale {meccanica}.",
      "Una gelata tardiva {aCitta} su una pianta già in fiore costa l'intera annata, e la finestra in cui può capitare è precisa. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /soaring ────────────────────────────────────────────────────────────────────────────
  soaring: {
    base: [
      "Per il volo a vela {aCitta} conta l'ora in cui le termiche si staccano da terra e la quota a cui si fermano, non la temperatura massima. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Una buona giornata di termiche vuole sole, aria instabile e poco vento in quota, e la frequenza con cui le tre cose capitano insieme la decide un {clima}, nel quale {meccanica}.",
      "Il cielo senza una nuvola {aCitta} è spesso la giornata peggiore per volare, perché manca il segnale della termica. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /confidence ─────────────────────────────────────────────────────────────────────────
  // «attendibilità» è la parola italiana per questo, e la usa anche la stampa meteo.
  confidence: {
    base: [
      "L'attendibilità di una previsione {diCitta} si vede dallo scarto fra i modelli: quando concordano, tre giorni valgono quanto uno; quando divergono, anche domani va preso con cautela. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Alcune situazioni sono per loro natura meno prevedibili — i temporali di calore più dei fronti organizzati — e quanto spesso capitino dipende da un {clima}, nel quale {meccanica}.",
      "Una previsione {diCitta} che cambia ogni sei ore non è sbagliata: sta dicendo che l'incertezza è alta, e conviene ascoltarla. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /flood ──────────────────────────────────────────────────────────────────────────────
  // «allerta gialla, arancione e rossa» è il vocabolario della Protezione Civile, ed è quello
  // con cui in Italia si parla del rischio: i suggerimenti chiamano per nome anche l'agenzia
  // regionale, «meteo genova arpal».
  flood: {
    base: [
      "Una piena {diCitta} non si decide dalla pioggia che cade qui, ma da quella caduta a monte nelle ore precedenti: è lo scarto che rende un fiume pericoloso sotto un cielo che si sta aprendo. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. L'allerta gialla, arancione o rossa pesa il terreno già saturo oltre alla pioggia prevista, perché la stessa quantità d'acqua su suolo asciutto o imbevuto dà due esiti diversi. Il regime è un {clima}, nel quale {meccanica}.",
      "Un rovescio breve {aCitta} può provocare allagamenti dopo settimane di secco, perché il suolo indurito respinge l'acqua invece di assorbirla. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /river-weather ──────────────────────────────────────────────────────────────────────
  //
  // Le condizioni di tutti i giorni, non l'allerta: dove sta la portata dentro il suo
  // intervallo. Nessuna di queste righe nomina l'allerta gialla o il terreno saturo — quelli
  // sono di `flood`, e due pagine indicizzate non possono portare lo stesso paragrafo.
  river: {
    base: [
      "La portata del fiume {aCitta} si legge sul suo intervallo normale e non su un valore assoluto: gli stessi metri cubi al secondo sono abbondanza a marzo e magra ad agosto. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Il livello del fiume risponde alla pioggia con ore di ritardo e scende molto più lentamente di quanto sale, perché a svuotarsi è tutto il bacino che sta a monte. Il regime è un {clima}, nel quale {meccanica}.",
      "Il fiume {aCitta} passa dalla magra all'acqua grossa in poche ore, e fra le due sta la fascia in cui conviene guardare il livello invece del cielo. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /surf-weather ───────────────────────────────────────────────────────────────────────
  //
  // Solo dove la scheda porta `acqua: "mare"` — il cancello sta in itCityCopy. Le tre righe
  // parlano dei tre numeri del mare (altezza, periodo, direzione), non del bagno: la risposta
  // sulla temperatura dell'acqua ce l'ha gia la FAQ, e due testi che dicono la stessa cosa su
  // due superfici sono il difetto che questo strato ha gia pagato con flood e river.
  surf: {
    base: [
      "Per il surf {aCitta} conta la direzione dell'onda più della sua altezza: lo stesso metro e mezzo entra pulito o scomposto secondo da dove arriva. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. L'onda qui arriva dal mare aperto e non dal vento che si sente sulla spiaggia: è il periodo a dire quale delle due si sta guardando. Il regime è un {clima}, nel quale {meccanica}.",
      "Il mare {aCitta} si legge su tre numeri insieme — altezza, periodo e direzione — e il terzo decide se l'onda è surfabile o solo grossa. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /climate-risk ───────────────────────────────────────────────────────────────────────
  //
  // Le proiezioni al 2050. Nessuna delle tre righe porta un NUMERO: i valori li scrive la
  // pagina dai dati CMIP6, e una cifra scritta nel gabarito sarebbe falsa su 129 luoghi su 130.
  // Quello che la riga aggiunge e l'ancoraggio al luogo e la lettura giusta della proiezione —
  // uno spostamento delle medie, non una previsione.
  climaterisk: {
    base: [
      "Il rischio climatico {diCitta} al 2050 non è una previsione del tempo ma uno spostamento delle medie: cambia quanto spesso ritorna un giorno che oggi è eccezionale. {laCitta} {posizione}, {quadro}, in un {clima} dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Delle proiezioni al 2050 conta meno il grado in più sulla media che il numero di notti tropicali e di giorni di pioggia intensa, perché sono quelli a cambiare una stagione. Il regime di partenza è un {clima}, nel quale {meccanica}.",
      "Verso il 2050 {aCitta} si sposta l'intervallo intero e non solo il suo valore centrale: la coda calda si allunga e quella fredda si accorcia. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
  },

  // ── /outdoor ────────────────────────────────────────────────────────────────────────────
  outdoor: {
    base: [
      "Per una giornata all'aperto {aCitta} conta la successione delle ore e la finestra asciutta, non la media del giorno. {laCitta} {posizione}, {quadro}, e quella finestra la sposta un {clima}, dove {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Camminare, correre o pedalare qui si organizza intorno alla conca di calore o a quella di pioggia della giornata, secondo la stagione di un {clima}, nel quale {meccanica}.",
      "L'ora giusta per uscire {aCitta} cambia di mese in mese molto più di quanto cambi la temperatura massima. {laCitta} {posizione}, {quadro}, sotto un {clima} in cui {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e chi esce fa meglio a guardare l'ora in cui si alza il vento regionale — {vento} — che la massima del giorno. Il resto lo fa un {clima}, dove {meccanica}.",
    ],
  },

  // ── /weather/<luogo>/tomorrow ─────────────────────────────────────────────────
  // «domani» e la seconda riga dei suggerimenti su 8 citta su 8. Le continuazioni misurate
  // dicono che la domanda e l'ORA e non il giorno: mattina 6/8, ora per ora 3, sera 2. I tre
  // gabariti parlano quindi dello scarto fra le ore della stessa giornata, non di che tempo
  // fara — quello lo dice la pagina, e un paragrafo perenne non puo saperlo.
  tomorrow: {
    base: [
      "{laCitta} {posizione}, {quadro}: è per questo che fra la mattina e la sera di una stessa giornata lo scarto conta più del numero del giorno. Il regime di fondo è un {clima}, dove {meccanica}.",
      "Il meteo {diCitta} di domani si legge ora per ora più che a colpo d'occhio. {laCitta} {posizione}, {quadro}, e quello che sposta l'ora in cui la giornata cambia, e non soltanto la sua media, è un {clima} in cui {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Una previsione {regioneDi} dà un numero per il giorno; la mattina, il pomeriggio e la sera ne vogliono tre, perché qui vale un {clima} nel quale {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e il vento regionale — {vento} — decide a che ora la giornata di domani cambia faccia. Resta un {clima}, dove {meccanica}.",
    ],
  },

  // ── /weather/<luogo>/weekend ──────────────────────────────────────────────────
  // «weekend» non esce mai come continuazione nuda (0 su 8): la pagina merita il paragrafo, non
  // e una leva. Le continuazioni che esistono distinguono QUALE fine settimana (`prossimo`,
  // `questo`) oppure nominano i giorni, e per questo i gabariti dicono sabato e domenica invece
  // di sommarli in uno. Nessuno dei tre dice quale dei due giorni sia il migliore: sopra
  // millecinquecento localita non si puo sapere.
  weekend: {
    base: [
      "{laCitta} {posizione}, {quadro}: sabato e domenica non sono lo stesso giorno due volte, e una media del fine settimana nasconde proprio quello su cui si fa un programma. Il regime è un {clima}, dove {meccanica}.",
      "Un fine settimana {aCitta} si legge un giorno per volta. {laCitta} {posizione}, {quadro}, e quello che può mettere sabato e domenica sotto due arie diverse è un {clima} in cui {meccanica}.",
      "{laCitta} {posizione}, {quadro}. Il valore di un programma del sabato o della domenica sta nella differenza fra i due giorni, più che nella previsione {regioneDi}: qui vale un {clima} nel quale {meccanica}.",
    ],
    vento: [
      "{laCitta} {posizione}, {quadro}, e fra sabato e domenica è il vento regionale — {vento} — a cambiare le carte più della temperatura. Il regime resta un {clima}, dove {meccanica}.",
    ],
  },
};

/**
 * Il paragrafo italiano di una località italiana per una vista, oppure undefined.
 *
 * Quattro verifiche in quest'ordine — lingua, paese, omonimo coperto, scheda — e se manca una
 * qualunque il chiamante disegna come prima.
 */
export function itCityCopy(view: ItCityView, lang: string, place: ItCittaRef): string | undefined {
  if (!ePaginaItIt(lang, place.countryCode)) return undefined;
  const f = itCittaFatti(place);
  if (!f) return undefined;
  // IL CANCELLO DELLA VISTA SURF. `/surf-weather/<luogo>` risponde 200 anche per Isernia, e la
  // pagina la mette giustamente a noindex; ma un paragrafo sull'onda di un comune dell'interno
  // sarebbe sbagliato comunque, e `noindex` non e una scusa per scrivere il falso. Le 190
  // schede con `acqua: "mare"` sono l'insieme esatto a cui la vista si applica.
  if (view === "surf" && f.acqua !== "mare") return undefined;
  const testo = itGabarito(
    view,
    localizedCity(place.name, "it", place.countryCode),
    f,
    `${place.slug ?? place.name}|${view}`,
  );
  return testo ?? undefined;
}

/** La proposizione breve che nomina la regione. Di serie «si trova in Lombardia»; per un
 *  capoluogo di regione la scheda porta la sua, perché «Milano si trova in Lombardia» è una
 *  frase che nessun italiano scrive di un capoluogo. In entrambi i casi la regione viene
 *  NOMINATA, che è il punto di tutta la campagna. */
function posizioneDi(f: ItCittaFatti): string | undefined {
  if (f.posizione) return f.posizione;
  const dentro = regioneIn(f.regione);
  return dentro ? `si trova ${dentro}` : undefined;
}

/** Il disegno nudo, senza la porta — per il guardiano, che deve percorrere tutta la tabella. */
export function itGabarito(
  view: ItCityView,
  city: string,
  f: ItCittaFatti,
  seme: string,
): string | null {
  const pool = GABARITI[view];
  if (!pool) return null;

  // Una regione che mancasse alle tabelle degli articoli allontana i gabariti che ne avevano
  // bisogno, invece di scrivere «in Lazio». La regola corregge, non indovina.
  const pos = posizioneDi(f);
  const rDi = regioneDi(f.regione);
  const usabile = (t: string) =>
    (pos !== undefined || !t.includes("{posizione}")) &&
    (rDi !== undefined || !t.includes("{regioneDi}"));

  const tutti = [
    ...pool.base,
    ...(f.vento ? pool.vento ?? [] : []),
    ...(f.sci ? pool.sci ?? [] : []),
  ].filter(usabile);
  if (tutti.length === 0) return null;

  // Riassunto sullo slug E sulla vista: due località vicine raramente aprono allo stesso modo
  // nella stessa vista, e la stessa località apre per forza in un altro modo passando da una
  // vista all'altra — altrimenti un lettore che va dal radar ai pollini rilegge la stessa frase.
  // `river` NON pesca per conto suo: parte dall'estrazione di `flood` e fa UN passo oltre.
  //
  // Misurato il 09.10.2026 su 1.521 luoghi con estrazioni indipendenti: **503 (33,1 %)**
  // aprivano /flood-risk e /river-weather con lo stesso gabarito — esattamente il terzo che il
  // caso prevede (atteso 507). Le due pagine le rende lo stesso componente e sono legate da un
  // cross-canonical, quindi non si fanno concorrenza nell'indice; ma un lettore che passa da una
  // all'altra rilegge la stessa forma, e questo e il motivo per cui il paragrafo esiste.
  //
  // Lo stesso rimedio degli strati us e gb (v1.40.11): seminare su `flood` e scalare di uno. Il
  // passo garantisce la differenza invece di sperarci — e funziona perche i due insiemi hanno la
  // stessa misura: tutti e sei i gabariti portano `{posizione}`, quindi il filtro `usabile` ne
  // scarta zero o sei, mai tre da un lato e due dall'altro.
  const semeBase = view === "river" ? seme.replace(/\|river$/, "|flood") : seme;
  const estratto = mescola(semeBase, tutti.length);
  const t = tutti[view === "river" ? (estratto + 1) % tutti.length : estratto];
  const vals: Record<string, string | undefined> = {
    city,
    laCitta: conArticolo(city, f.art, true),
    laCittaL: conArticolo(city, f.art, false),
    aCitta: aCitta(city, f.art),
    diCitta: diCitta(city, f.art),
    posizione: pos,
    regioneIn: regioneIn(f.regione),
    regioneDi: rDi,
    clima: CLIMA_NOME[f.clima],
    // Due tabelle per la stessa proposizione, e l'alternanza pende dall'ORDINE DELLA VISTA e
    // non da un riassunto. La stessa località compare in diciannove viste: col riassunto
    // uscivano ancora quattro proposizioni uguali su cinque (misurato dal lato francese,
    // 05.10.2026). Per ordine, due viste vicine cadono per forza in tabelle diverse, e la
    // località decide solo quale delle due venga prima.
    meccanica: ((IT_CITY_VIEWS.indexOf(view) + mescola(f.quadro, 2)) % 2 === 0
      ? CLIMA_MECCANICA
      : CLIMA_MECCANICA_2)[f.clima],
    quadro: f.quadro,
    vento: f.vento,
  };
  return t.replace(/\{(\w+)\}/g, (m, k: string) => vals[k] ?? m);
}

/**
 * Il titolo della pagina /weather di una località italiana, in italiano — undefined in ogni
 * altro posto. Stessa porta e stessa ragione di deCityTitle, frCityTitle e ptCityTitle.
 *
 * IL TITOLO COMUNE ERA «Meteo {c}: oggi, ora per ora e a 16 giorni», e due dei suoi tre posti
 * erano occupati da formule che la ricerca italiana non usa. Misurato su Google Trends Italia,
 * media di dodici mesi:
 *
 *   • «meteo domani» 63,7 — e NON compariva nel titolo. È la parola che mancava, e da sola
 *     vale più di tutte le formule di orizzonte sommate.
 *   • «meteo oggi» 13,9 — resta, perché è corta e perché è l'altra metà della domanda.
 *   • «meteo ora per ora» 0,3 — occupava il posto della parola più cercata.
 *   • «meteo 16 giorni» 0,0 — e «16 giorni» non compare in NESSUNA delle quindici liste di
 *     suggerimenti misurate, né in un solo titolo dei primi dieci risultati di «meteo roma».
 *     L'orizzonte che il mercato italiano scrive è 15: 3bmeteo titola «Fino a 15 Giorni»,
 *     iLMeteo «Prossimi 15 Giorni». Il 16 è l'abitudine tedesca, ereditata dal gabarito comune.
 *
 * NEL CORPO DELLA PAGINA «16 giorni» RESTA, e non è una contraddizione: lì è un'affermazione
 * sul prodotto — la previsione copre davvero sedici giorni — mentre nel titolo è una scelta di
 * parole chiave. «Previsioni a 15 giorni» è vero di una previsione che ne copre sedici.
 *
 * IL TAGLIO cade dopo «domani»: il corpo del titolo ha 49 unità di budget (62 meno le 13 della
 * marca), e «Meteo {c} oggi e domani» ne occupa 23 più il nome. Un nome lungo deve perdere
 * «15 giorni», non «domani» — per questo la lineetta sta PRIMA dell'orizzonte e non dopo.
 *
 * PERCHÉ NON NEL GABARITO COMUNE: quello serve anche /it/weather/germany/berlin. Cambiarlo
 * vorrebbe dire cambiare pagine italiane di città STRANIERE, fuori da ciò che questo passaggio
 * tocca.
 *
 * Il chiamante passa il risultato così com'è al suo clampTitle; qui non si taglia niente.
 */
export function itCityTitle(label: string, lang: string, place: ItCittaRef): string | undefined {
  if (!ePaginaItIt(lang, place.countryCode)) return undefined;
  return `Meteo ${label} oggi e domani — 15 giorni`;
}

/**
 * Le domande che il blocco «Altre domande» di Google fa per le località italiane, con la loro
 * risposta — e una lista vuota in ogni altro posto.
 *
 * MISURATO IL 06.10.2026, non supposto. Le «Ricerche correlate» di «meteo roma» su google.it
 * sono: Meteo Roma domani · Meteo Roma 7 giorni · Meteo Roma domani nubifragio · Meteo roma
 * aeronautica · Meteo Roma oggi · 3b meteo roma · Meteo roma aeronautica 15 giorni · Meteo
 * Roma 15 giorni. Da qui vengono la prima domanda e il suo taglio.
 *
 * LA SECONDA DOVE C'È ACQUA. «temperatura mare» vale 4,4 di media annua, più di «indice uv»
 * (1,2) e di «pm10» (1,3), e i suggerimenti la chiedono PER MESE: «temperatura mare rimini
 * agosto», poi luglio, giugno, settembre. La risposta non cita NESSUN numero — spiega il
 * ritardo stagionale, che è la cosa che il valore del giorno non dice e che non cambia da un
 * passaggio del robot all'altro.
 *
 * E il lago ha una risposta PROPRIA, non una variante di quella del mare: un lago ha una massa
 * d'acqua molto minore e si scalda e si raffredda in settimane invece che in mesi. Dargli la
 * risposta del mare direbbe il contrario del vero.
 *
 * La risposta diceva «un lago PREALPINO», e per 34 delle 42 righe con `acqua: "lago"` era vero.
 * Per le altre otto no: i tre invasi lucani (Pignola, Senise, Spinoso), Bracciano e Anguillara
 * dentro un cratere vulcanico, e i tre comuni del Trasimeno. Lo stesso errore di quando la
 * meccanica del clima sublitoraneo parlava del mare e finiva su Perugia: una frase scritta per
 * un caso finisce su tutti, e il torto non si vede nel modulo ma sulla pagina. Il fatto —
 * massa d'acqua minore, inerzia di settimane, strato freddo sotto — vale per ogni lago, quindi
 * l'aggettivo era l'unica cosa da togliere.
 *
 * LA TERZA DOVE IL VENTO HA UN NOME. Che sia una domanda vera è misurato: fra i suggerimenti
 * di «vento trieste» c'è «vento trieste NOME». E {vento} non tocca mai un verbo —
 * l'apposizione lo risolve.
 */
export function itCityFaq(
  lang: string,
  place: ItCittaRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!ePaginaItIt(lang, place.countryCode)) return [];
  const f = itCittaFatti(place);
  if (!f) return [];
  const pos = posizioneDi(f);
  if (!pos) return [];
  const grezzo = cityLoc ?? localizedCity(place.name, "it", place.countryCode);
  // Il nome come SOGGETTO passa da conArticolo anche se l'archivio dei luoghi scrive già
  // «L'Aquila» e «La Spezia» con il loro articolo: la funzione è idempotente, e così la frase
  // resta giusta anche se un giorno l'archivio scrivesse «Aquila» o «Spezia» nudi.
  const nome = conArticolo(grezzo, f.art, true);
  const a = aCitta(grezzo, f.art);
  const di = diCitta(grezzo, f.art);
  const clima = CLIMA_NOME[f.clima];
  const meccanica = CLIMA_MECCANICA[f.clima];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Che clima c'è ${a}?`,
      a: `Un ${clima}. È il regime in cui ${meccanica}. ${nome} ${pos}, ${f.quadro}, ed è a questa scala che si calcolano le medie di trent'anni contro cui ha senso confrontare una giornata e che il Servizio Meteorologico dell'Aeronautica Militare e l'ARPA regionale pubblicano gli avvisi di allerta gialla, arancione e rossa.`,
    },
  ];
  if (f.vento) {
    faq.push({
      q: `Come si chiama il vento ${di}?`,
      a: `Il vento regionale ha qui un nome proprio — ${f.vento} — e la sua presenza cambia una giornata con più sicurezza di due gradi in più o in meno: asciuga l'aria, pulisce il cielo e abbassa la temperatura percepita. ${nome} ${pos}, ${f.quadro}, e nei giorni in cui cala l'aria resta ferma e più pesante di quanto il termometro ammetta.`,
    });
  }
  if (f.acqua === "mare") {
    // LA DOMANDA SI SCRIVE «METEO MARE», e la differenza non è di stile. Misurato il 07.10.2026
    // su Google Trends Italia, media di dodici mesi: «meteo mare» vale 30,3 — quasi quanto
    // «meteo 15 giorni» (31,5), che è la più forte formula di orizzonte — contro 6,7 di
    // «temperatura acqua» e **2,3** di «temperatura mare». La prima stesura di questa domanda
    // usava la formula tredici volte più piccola.
    //
    // Una domanda, una risposta: l'attacco porta la parola cercata e il corpo copre entrambe le
    // cose che un lettore intende con essa — lo stato del mare, che segue il vento, e la
    // temperatura dell'acqua, che segue l'aria. Nessun numero, perché un numero cambia da un
    // passaggio del robot all'altro; solo i due meccanismi, che non cambiano.
    faq.push({
      q: `Com'è il meteo mare ${a}?`,
      a: `Il mare risponde al vento con ritardo e continua a correre dopo che il vento è calato: è per questo che una giornata serena può trovare onda lunga e una giornata ventosa un mare ancora piatto. ${nome} ${pos}, ${f.quadro}, e conta più la direzione che la velocità, perché il mare ha bisogno di distanza libera per formarsi. La temperatura dell'acqua segue invece l'aria con uno o due mesi di ritardo: minimo a fine inverno, molto dopo le notti più fredde, e massimo a fine estate, molto dopo il solstizio — per questo a settembre si fa il bagno meglio che a giugno. Qualche giorno di vento da terra può però spingere al largo l'acqua di superficie e far risalire quella fredda del fondo, con il sole pieno in cielo.`,
    });
  }
  if (f.sci) {
    // «meteo neve» vale 12,5 di media annua contro 0,9 di «altezza neve»: la formula del
    // mercato è quella, e questa domanda la porta. La risposta spiega i tre meccanismi che
    // decidono la neve in una stazione e che un centimetro del giorno non dice — la QUOTA dello
    // zero termico, l'ESPOSIZIONE del versante e il fatto che la neve vecchia tiene o no. Nessun
    // numero: un'altezza in centimetri cambia ogni notte, questi tre no.
    faq.push({
      q: `Com'è il meteo neve ${a}?`,
      a: `Per la neve contano tre cose, e nessuna è la temperatura a valle. La prima è la quota dello zero termico: duecento metri più in alto o più in basso trasformano la pioggia in neve e decidono da dove in su la pista tiene. La seconda è l'esposizione, perché un versante a nord conserva per settimane quello che un versante a sud perde in tre giornate di sole. La terza è la neve già caduta, che regge meglio se è stata compattata dal freddo che se ha preso pioggia. ${nome} ${pos}, ${f.quadro}, e il momento in cui la stagione si apre e si chiude qui dipende da un ${clima}, quello in cui ${meccanica}.`,
    });
  }
  if (f.acqua === "lago") {
    faq.push({
      q: `Qual è la temperatura dell'acqua del lago ${a}?`,
      a: `Un lago non si comporta come il mare: la massa d'acqua è molto minore, quindi si scalda e si raffredda in settimane invece che in mesi, e in superficie può diventare tiepido molto prima del mare alla stessa latitudine. Sotto resta però uno strato freddo che l'estate non raggiunge. ${nome} ${pos}, ${f.quadro}, e proprio questa differenza fra superficie e fondo è ciò che rende il bagno ingannevole a inizio stagione.`,
    });
  }
  return faq;
}

/** Le viste il cui titolo italiano ha un difetto MISURATO.
 *
 *  ── ERANO TRE SU VENTIQUATTRO, E IL 10.10.2026 LA MISURA HA DETTO QUALI ALTRE ──────────────
 *
 *  Le altre ventuno cadevano sul gabarito comune italiano, che è la traduzione letterale di
 *  quello tedesco. Prima di scrivere un titolo nuovo sono state misurate DUE cose, perché la
 *  seconda da sola non basta: quali viste la ricerca può vedere, e quali parole il mercato
 *  italiano scrive davvero.
 *
 *  1. CHE COSA INDICIZZA. Sonda del 10.10.2026 su dieci città e ventitré rotte italiane, zero
 *     non misurati:
 *
 *       nove viste sono NOINDEX DAPPERTUTTO, anche su Roma — history, longrange, mountain,
 *       windenergy, soaring, confidence, outdoor, faq e air-history: sono i RITIRI del
 *       16./19.09.2026 (retired-views.ts), non un effetto della popolazione.
 *       Le altre scattano a SECONDARY_CITY_MIN_POP = 50.000, misurato al bordo: Lecco 47.837
 *       noindex, Cremona 71.901 index.
 *       /tomorrow e /weekend non hanno pavimento: index su tutte e dieci, Sapri 6.373 compresa.
 *
 *     Per l'Italia quel pavimento vale 138 comuni (Wikidata, P31 = comune italiano, ≥ 50.000),
 *     e questa tabella li serve tutti: 136 per slug esatto, Reggio nell'Emilia con la sua
 *     grafia ufficiale e Corigliano-Rossano sotto `rossano`, che è il nome che l'archivio porta.
 *     È su quei ~137 luoghi che un titolo di vista secondaria lavora per la ricerca.
 *
 *  2. CHE COSA SI CERCA. Sonda sull'autocompletamento (hl=it&gl=it) su venti città, OGNI
 *     formula nella propria interrogazione, zero non misurate. Il risultato più utile è
 *     negativo — queste formule non hanno NESSUNA lista di suggerimenti su venti città su
 *     venti, e sono esattamente le parole dei titoli spediti:
 *
 *       nowcast · nowcast pioggia        20/20 vuote   (la testa del titolo spedito!)
 *       stress da caldo                  20/20 vuote   (idem)
 *       previsione solare · resa fotovoltaico  20/20   (idem)
 *       meteo fluviale                   20/20 vuote   (idem)
 *       rischio climatico                20/20 vuote   (idem)
 *       condizioni surf                  20/20 vuote   (idem)
 *       meteo agricolo · temperatura del suolo  20/20  (idem)
 *       rischio incendi · pericolo incendi · meteo incendi  20/20 vuote
 *       livello del fiume 20/20 · bollettino incendi 19/20 · gelate 19/20 · clima 2050 18/20
 *       irraggiamento 15/20 · portata 15/20 · livello fiume 14/20 · indice qualità aria 14/20
 *
 *     E la parola che TUTTE le viste italiane condividono è «oggi»: esce come prima o seconda
 *     continuazione su radar meteo 19/20, indice uv 19/20, raggi uv 19/20, incendi 20/20,
 *     alluvione 20/20, allerta meteo 20/20, grandine 19/20, nebbia 17/20, pollini 17/20,
 *     umidità 16/20, temperatura percepita 16/20, qualità aria 16/20. Nessuno dei titoli
 *     spediti la portava, tranne quello dei pollini.
 *
 *  TRE DOMANDE GRANDI CHE LE NOSTRE PAGINE NON POSSONO ANCORA ANNUNCIARE, ed è il motivo per
 *  cui questa tabella resta a tredici viste e non a ventiquattro:
 *
 *   • `radar meteo` vale 23,4 su Trends — quanto la più forte formula di orizzonte — e
 *     l'ITALIA NON HA RADAR: coverage.ts porta DWD, FMI, NOAA e MSC, e `nowcastRadarProvider`
 *     torna null anche a Bolzano e a Udine (provato sulle sette città più settentrionali). Il
 *     titolo del nowcast NON nomina quindi il radar, e per questo sta nel ramo `_noradar`.
 *   • `allerta meteo <città>` e `allerta protezione civile <città>` escono su 20 città su 20,
 *     e NESSUNA pagina per città pubblica un'allerta ufficiale: in RiverFlood «alert» è un
 *     attributo ARIA, e /severe-weather è una rotta di PAESE. Il titolo delle piene non promette
 *     quindi un'allerta.
 *   • `incendi <città> oggi` esce su 20 su 20 al primo rango, ma è una domanda di CRONACA —
 *     dove sta bruciando adesso — e FireWeather dà indici di pericolo, non notizie. Il titolo
 *     guida con `siccità` (17/20), che è la cosa che la pagina misura per davvero.
 *
 *  DUE VISTE RESTANO SENZA TITOLO PROPRIO, E NON PER DIMENTICANZA. /farming-weather e
 *  /river-weather sono indicizzabili sopra i 50.000 e non hanno NESSUNA formula viva in
 *  italiano: tutte e sei quelle provate stanno fra 14/20 e 20/20 di liste vuote. Sostituire una
 *  parola morta con un'altra parola morta non è un miglioramento, e inventarne una viva che la
 *  pagina non mantiene è peggio. Sta scritto qui perché la prossima campagna non lo rifaccia.
 *
 *  `history` RESTA, e con una nota: /weather-history è una vista RITIRATA dal 19.09.2026, cioè
 *  noindex su ogni lingua e fuori dalla sitemap. Quel titolo non lavora per la ricerca; lavora
 *  per chi apre la pagina dal menu. Non si tocca — è italiano giusto — ma non va contato fra
 *  le leve di posizionamento. */
export type ItViewTitoloVista =
  | "pollen"
  | "climate"
  | "history"
  | "nowcast"
  | "air"
  | "uv"
  | "heat"
  | "flood"
  | "besttime"
  | "surf"
  | "climaterisk"
  | "fire"
  | "solar";

// I TITOLI PORTANO IL NOME NUDO, senza preposizione — «Pollini Roma», «Clima Roma», «Meteo
// Roma ieri». Non è pigrizia: è la forma in cui la domanda si scrive. Misurato il 06.10.2026 su
// Google Trends Italia, «meteo roma» vale 41,7 contro 2,2 di «previsioni roma», e i suggerimenti
// danno «pollini roma oggi» e «clima roma». Per giunta il nome nudo non ha nessun problema di
// fusione: «Pollini L'Aquila» e «Clima La Spezia» restano giusti senza tabelle.
//
// UNA SOLA ECCEZIONE, e porta la fuga `{aC}` invece di `{c}`: «Quando andare a Roma» è una
// FRASE, e una frase italiana non può saltare la preposizione. Lì la fusione serve davvero — ad
// Ancona, all'Aquila, alla Spezia, a La Thuile — e la porta `aCitta`, che questo strato ha già
// provato su tutta la tabella. La differenza è visibile: `{c}` è un'etichetta, `{aC}` è una
// preposizione fusa col nome.
const VISTA_TITOLI: Record<ItViewTitoloVista, string> = {
  // IL TITOLO DEL POLLINE NOMINAVA LE SPECIE SBAGLIATE. Il gabarito italiano comune diceva
  // «Previsioni pollini a {city} – graminacee, betulla e ambrosia», tradotto alla lettera da
  // quello tedesco.
  //
  // I nomi nudi delle specie NON misurano la domanda di chi è allergico: «betulla» vale 59,7 ma
  // è anche l'albero del vivaio e il legno del mobile, «ambrosia» 33,8 ed è anche un dolce,
  // «cipresso» 42,8 ed è l'albero del cimitero. Misurate con l'intenzione allergica davanti, le
  // quattro si ordinano così:
  //
  //     allergia graminacee 23,8 · allergia parietaria 4,2 · allergia ambrosia 3,2
  //     allergia betulla 1,2
  //
  // Il titolo nominava la PRIMA e l'ULTIMA, più la terza, e lasciava fuori la seconda. E il
  // fatto concorda con la misura: la parietaria è la specie mediterranea per eccellenza, di cui
  // l'Italia è il centro, e tiene banco da febbraio a novembre — più a lungo di ogni altra. La
  // betulla è un albero del nord d'Europa che nei bollettini italiani conta solo in alcune zone
  // alpine, e l'ambrosia è circoscritta all'alta pianura lombarda: nominarle sulla pagina di
  // Palermo è falso due volte.
  //
  // Due specie e non tre, perché il terzo posto è esattamente dove stava l'errore.
  pollen: "Pollini {c} oggi — graminacee e parietaria",
  // IL TITOLO DEL CLIMA PORTAVA UNA FORMULA CHE NESSUNO SCRIVE. Il gabarito italiano diceva
  // «Clima di {city} – medie mensili, record e tendenze», e «medie mensili» vale 0,3 su Google
  // Trends Italia, media di dodici mesi. «temperature medie» vale 58,9 — quasi duecento volte
  // tanto. («medie climatiche», che era il mio primo sospetto, vale 0,1: sbagliata pure quella,
  // ma non era lei a essere in pagina. Il titolo spedito va letto, non immaginato.)
  //
  // LA VIRGOLA NON È PUNTEGGIATURA, È UN PUNTO DI TAGLIO. Misurato il 09.10.2026 facendo girare
  // il clampTitle vero sui 1.521 nomi della tabella, budget 49: «temperature medie mese per
  // mese» è UNA frase senza interruzioni di lista, quindi il clamp non la accorcia — la butta
  // via intera. «Clima Civitavecchia» sta a 53 unità con la coda e a 19 senza, e la parola
  // misurata (58,9) spariva da 647 località su 1.521:
  //
  //     Clima {c} — temperature medie mese per mese    «temperature medie» su  57 % dei comuni
  //     Clima {c} — temperature medie, mese per mese   «temperature medie» su  99 %
  //     Clima {c} — temperature medie                  «temperature medie» su  99 %, coda su 0 %
  //
  // Con la virgola il clamp tiene il prefisso più lungo che entra, così «temperature medie»
  // arriva al 99 % e «mese per mese» resta comunque sul 48 %. Togliere la frase (terza riga)
  // avrebbe dato lo stesso 99 % buttando il 48 % per niente.
  climate: "Clima {c} — temperature medie, mese per mese",
  // AL TITOLO DELLO STORICO MANCAVA «IERI». Il gabarito diceva «Storico meteo di {city} – ultimi
  // 12 mesi e record»: «storico meteo» vale 29,4 e resta nel titolo, perché è il nome della
  // pagina e una domanda vera — ma «meteo ieri» vale 54,9, quasi il doppio, ed era assente.
  // Passa davanti alla lineetta, così un nome lungo perde «ultimi 12 mesi» e non «ieri».
  history: "Meteo {c} ieri — storico e ultimi 12 mesi",

  // ── LE DIECI AGGIUNTE DEL 10.10.2026 ─────────────────────────────────────────────────────
  //
  // Ognuna porta in TESTA la parola misurata e nella CODA, dietro la lineetta, ciò che la
  // pagina mostra per davvero. La coda è scritta con le virgole dove si può, perché il clamp
  // tiene il prefisso più lungo che entra invece di buttare la frase intera — è la lezione che
  // la riga `climate` qui sopra ha pagato: senza virgola «temperature medie» spariva da 647
  // località su 1.521.
  //
  // IL TITOLO SPEDITO DEL NOWCAST ERA «Nowcast pioggia a {città}», e non per via del clamp: è
  // il ramo `_noradar` del gabarito comune, con la coda già tagliata su tutte e sette le città
  // provate. «nowcast» non ha una sola lista di suggerimenti su venti città, quindi la testa
  // del titolo era una parola che in Italia nessuno scrive. Le parole vive che questa pagina
  // mantiene sono tre: `pioggia`, `temporali` (20/20 liste, con `oggi` al primo posto) e la
  // finestra delle due ore, che è il contenuto del componente. Il radar NON si nomina.
  nowcast: "Pioggia {c} oggi — temporali, prossime 2 ore",
  // IL TITOLO SPEDITO DELL'ARIA PARLAVA AMERICANO: «Qualità dell'aria a {città} — AQI, PM2.5 e
  // pollini». Tre difetti misurati. `aqi <città>` ha liste su 19 città su 20, ma guardandole
  // dentro sono query in inglese o di altri posti — «milano aqi right now», «aqi verona wi»,
  // «aqi parma ohio», «aqi bari brahmana»: è il vocabolario di chi cerca in inglese, non
  // dell'italiano. `pm2.5` è vuoto su 11 città su 20, mentre `pm10` lo è su 4: in Italia la
  // polvere che si misura e si legge sui giornali è il PM10. E «pollini» nel titolo dell'aria
  // ruba la parola alla pagina dei pollini, che ne ha una propria.
  //
  // In testa va `smog`, che su Trends vale 2,4 contro 1,6 di «qualità dell'aria» — ed entra nel
  // budget, mentre «Qualità dell'aria {c} oggi» sfora di tre unità col nome più largo della
  // tabella. La formula ufficiale resta nella coda, dove il clamp la concede al 99 % dei nomi.
  air: "Smog {c} oggi — qualità dell'aria, PM10",
  // L'UV AVEVA LA TESTA GIUSTA E LE MANCAVA «OGGI». «indice uv <città> oggi» esce su 19 città
  // su 20 al rango 1,3, e «raggi uv <città> oggi» su 19 su 20: sono due formule vive, non una
  // e un sinonimo. La coda porta la seconda più `ora` e `domani`, le due continuazioni che la
  // sonda ha trovato dietro entrambe. «protezione solare», che stava nel titolo spedito, non è
  // stata misurata da nessuna parte.
  uv: "Indice UV {c} oggi — raggi UV, ora e domani",
  // «STRESS DA CALDO» È UNA TRADUZIONE, NON UNA DOMANDA: 20 città su 20 senza suggerimenti. In
  // italiano si cerca `caldo` (liste piene, `oggi` 13/20 e `record` 11/20), `afa` (liste piene)
  // e `temperatura percepita` (liste piene, `oggi` 16/20 al rango 1,4) — e la percepita è
  // proprio il numero che HeatStress mette in pagina (`apparent`).
  heat: "Caldo {c} oggi — temperatura percepita, afa e umidità",
  // LE PIENE: IL TITOLO SPEDITO COMINCIAVA COL NOME NUDO — «Roma — rischio di alluvione,
  // portata del fiume» — quindi senza nessuna parola di testa, e chiudeva con `portata`, vuota
  // su 15 città su 20. `alluvione` invece è viva su tutte e venti (con `oggi` al primo posto), e
  // `rischio alluvione` su otto. La coda nomina i moventi che il componente mostra davvero —
  // pioggia, terreno saturo, piena — e NON un'allerta: vedi la nota sopra.
  //
  // E LA NEVE NE È USCITA DOPO AVER LETTO IL TITOLO DISEGNATO. La prima stesura diceva
  // «pioggia, neve e terreno saturo», che sono i tre `driver` del componente, e il clamp
  // consegnava quasi sempre le prime due: «Rischio alluvione Sapri — pioggia, neve» sul golfo
  // di Policastro, «Rischio alluvione Soleto — pioggia, neve» nel Salento. La fusione della
  // neve è un movente alpino e padano, non mediterraneo, ed è lo stesso errore della meccanica
  // sublitoranea che parlava del mare e finiva su Perugia: una coda condivisa da 1.570 località
  // non può nominare un meccanismo che vale solo per una parte del corpus. Trovato LEGGENDO il
  // titolo disegnato, non da un guardiano — come le altre tre volte in questo strato.
  flood: "Rischio alluvione {c} — pioggia, terreno saturo e piene",
  // IL PERIODO MIGLIORE: QUI L'ORDINE DELLE PAROLE È IL RISULTATO. `periodo migliore per
  // visitare <città>` esce su 17 città su 20, `miglior periodo per visitare <città>` è vuoto su
  // 6 su 20 — la stessa inversione che in finlandese costava un fattore dieci. E `quando andare
  // a <città>` esce su 16 su 20, con «quando conviene», «quando è meglio» e «quando non andare»
  // come varianti: è la forma più corta e lascia spazio alla coda. Il titolo spedito («Periodo
  // migliore per visitare {città}») non aveva NESSUNA lineetta, quindi niente da tagliare e
  // nessuna seconda intenzione.
  //
  // E IL MESE NON CI STA, misurato invece che supposto. «Quando andare a Mede — periodo
  // migliore, mese per mese» fa 54 unità contro 49, e «Mede» è uno dei nomi più CORTI della
  // tabella: la seconda metà della coda non arriverebbe a NESSUN comune, nemmeno al più
  // favorevole. Un elemento che il clamp butta sempre non è una coda, è peso morto — e la
  // scelta è fra le due metà, non fra tenerle entrambe. Vince `periodo migliore`, che è la
  // formula misurata della domanda (17/20) e arriva al 79 % dei nomi, mentre il mese è la
  // continuazione di un'ALTRA formula, `clima <città> dicembre` (15/20), e quella la serve il
  // titolo del clima.
  besttime: "Quando andare {aC} — periodo migliore",
  // IL SURF HA UN CANCELLO PROPRIO, come il paragrafo: senza `acqua: "mare"` niente titolo.
  // «Meteo mare Isernia» sarebbe falso, e il noindex della pagina lo renderebbe invisibile, non
  // vero. `condizioni surf` — la testa del titolo spedito — è vuota su 20 città su 20, mentre
  // `meteo mare` vale 30,3 su Trends, quasi quanto la più forte formula di orizzonte, ed è la
  // formula della costa italiana (`temperatura mare` vale 2,3: tredici volte meno). `onde` da
  // sola non si può mettere in testa: le sue liste sono piene di portoghese e di «onde d'urto».
  surf: "Meteo mare {c} oggi — onde, vento e temperatura",
  // IL 2050 È UNA DOMANDA DA GRANDE CITTÀ, e la misura lo dice due volte: `clima 2050 <città>`
  // è vuota su 18 città su 20 e `rischio climatico <città>` — la testa del titolo spedito — su
  // 20 su 20, mentre `notti tropicali <città>` esce su 7 su 20 e sono le più grandi, e `caldo
  // record` su 18 su 20. È lo stesso profilo del lato inglese, dove `in 2050` usciva su 10
  // capitali su 10 e su 0 città regionali su 20 — e combacia col cancello della pagina, che
  // indicizza dai ~50.000 e solo dove esistono le proiezioni. `notti tropicali` è un campo che
  // ClimateRiskProfile mostra (`tropicalNights`), non una promessa.
  climaterisk: "Clima {c} nel 2050 — caldo, notti tropicali",
  // GLI INCENDI: NESSUNA DELLE QUATTRO FORMULE DELLA PAGINA ESISTE. `rischio incendi`,
  // `pericolo incendi` e `meteo incendi` sono vuote su 20 città su 20, `bollettino incendi` su
  // 19, `incendi boschivi` su 15. L'unica formula viva è `incendi <città> oggi` (20/20, rango
  // 1,3) ed è una domanda di cronaca: chi la scrive vuole sapere dove sta bruciando, e questa
  // pagina dà indici di pericolo. Prometterglielo sarebbe la bugia che il lato inglese ha
  // evitato con la mappa delle piene. In testa va allora `siccità`, viva su 17 città su 20 ed
  // esattamente ciò che il componente misura (`daysSinceRain`), e il rischio resta nella coda.
  fire: "Siccità {c} — rischio incendi, vento e secco",
  // IL SOLARE: «previsione solare» e «resa fotovoltaico» — la testa e la coda del titolo
  // spedito — sono vuote su 20 città su 20, e `irraggiamento` su 15. Vive sono `ore di sole
  // <città>` (13/20, e le continuazioni chiedono «all'anno» e «annue») e `pannelli solari`
  // (20/20, ma è la domanda di chi cerca un installatore). La testa prende dunque la formula
  // informativa e la coda nomina i pannelli, che è ciò per cui si guarda questa pagina.
  solar: "Ore di sole {c} — resa, pannelli solari",
};

/**
 * Il titolo di una vista secondaria per una località italiana, in italiano — oppure undefined.
 *
 * STESSA PORTA di itCityTitle. Qui non è cosmetica: nominare la parietaria e l'olivo nel
 * titolo della pagina italiana di Helsinki sarebbe un errore di fatto, perché il calendario
 * pollinico del nord d'Europa è un altro.
 *
 * ── IL CLAMP STA QUI DENTRO, E FINO AL 09.10.2026 NON STAVA DA NESSUNA PARTE ──────────────
 *
 * Qui c'era scritto «il chiamante passa il risultato così com'è al suo clamp abituale». La
 * seconda metà era vera, la prima no: la rotta scrive `itViewTitle(…) ?? ps(…)` e solo il ramo
 * `ps()` passa per `maybeClampTitle`. Questa scorciatoia consegnava il titolo ai metadati di
 * Next esattamente come era scritto. La stessa frase stava, parola per parola, anche nello
 * strato tedesco, olandese e greco; quello portoghese l'aveva misurata il 06.10.2026 e aveva
 * portato il clamp dentro, quello francese il 08.10.
 *
 * E mettere il clamp PRIMA di accorciare il gabarito del clima avrebbe peggiorato il titolo,
 * non migliorato: vedi la misura sopra la riga `climate`. Rimisurato il 10.10.2026 sui 1.570
 * nomi della tabella (surf sui 230 che hanno il mare), budget 49, coi gabariti come stanno
 * adesso — e ogni coda è stata SCELTA con questa misura, non a orecchio:
 *
 *     vista        testa (nome più largo)   fuori budget   coda persa   coda intera
 *     pollen       41                       0               1 %           —
 *     climate      34                       0               1 %           —
 *     history      39                       0               0 %           —
 *     nowcast      41                       0               1 %          49 %
 *     air          38                       0               6 %          77 %
 *     uv           43                       0               1 %          59 %
 *     heat         39                       0              21 %           —
 *     flood        46                       0               2 %           —
 *     besttime     44                       0              21 %           —
 *     surf         42                       0               0 %          11 %
 *     climaterisk  43                       0               0 %          59 %
 *     fire         36                       0               1 %          49 %
 *     solar        40                       0               0 %          77 %
 *
 * LA VIRGOLA VALE PIÙ DI OGNI RIFORMULAZIONE, e qui si vede due volte. «temporali nelle
 * prossime 2 ore» sfora di UNA unità su Roma, quindi essendo una frase sola il clamp la
 * buttava intera: coda persa 100 %. Con la virgola — «temporali, prossime 2 ore» — scende
 * all'1 % e metà dei comuni tiene tutto. Il solare fa lo stesso salto, dal 35 % allo 0 %.
 * Per `heat` invece la scelta è stata l'OPPOSTA: «percepita, umidità e notti» perdeva la coda
 * solo nel 4 % dei casi, ma non consegnava a nessuno la frase misurata intera, mentre
 * «temperatura percepita, afa e umidità» la consegna al 79 % — e la frase che si cerca è
 * quella, non la sua abbreviazione.
 *
 * Il nome più largo della tabella è «Sant'Ambrogio di Valpolicella», 28 unità, ed entra nella
 * testa di tutti e tredici. `keep` riceve il nome della località — fuso con la preposizione
 * dove il gabarito la porta — così il taglio non può far uscire lo stesso titolo per due
 * comuni diversi.
 *
 * ── E DAL 10.10.2026 LA SCHEDA SERVE ANCHE COME DATO, in due punti e solo in due ───────────
 *
 * `{aC}` chiede `art`, perché «Quando andare a L'Aquila» è il tipo di frase da cui un lettore
 * italiano vede che il testo è stato tradotto a macchina; e il surf chiede `acqua`, perché
 * «Meteo mare Isernia» sarebbe falso e il noindex della pagina lo renderebbe invisibile, non
 * vero. Entrambi i cancelli stanno QUI e non nel chiamante: una rotta che li dimenticasse
 * scriverebbe la bugia, e la rotta non sa niente della scheda.
 */
export function itViewTitle(
  view: ItViewTitoloVista,
  label: string,
  lang: string,
  place: ItCittaRef,
): string | undefined {
  if (!ePaginaItIt(lang, place.countryCode)) return undefined;
  // La scheda serve come CONDIZIONE prima che come dato: un titolo che nomina le graminacee e
  // la parietaria vale per una località italiana di cui questo strato sa qualcosa, e non per
  // qualunque punto geocodificato in Italia.
  const f = itCittaFatti(place);
  if (!f) return undefined;
  // Il mare è un FATTO della scheda, non un dettaglio del gabarito.
  if (view === "surf" && f.acqua !== "mare") return undefined;
  const gabarito = VISTA_TITOLI[view];
  // `keep` DEVE essere la forma che il titolo porta davvero. Con `{aC}` il nome esce fuso —
  // «all'Aquila», «alla Spezia» — e `clampTitle` scarta un `keep` che non trova nella stringa
  // (title-clamp.ts lo dice e lo spiega: un keep assente lasciava passare 584 titoli non
  // tagliati). Passare `label` sui titoli con la preposizione avrebbe quindi disattivato in
  // silenzio la protezione del nome proprio sulle tre righe che portano l'articolo.
  const nome = gabarito.includes("{aC}") ? aCitta(label, f.art) : label;
  return clampTitle(gabarito.replace("{aC}", nome).replace("{c}", label), undefined, nome);
}

/** Per il guardiano: i gabariti dei titoli in chiaro. */
export const IT_VISTA_TITOLI: Readonly<Record<ItViewTitoloVista, string>> = VISTA_TITOLI;

/** Le viste che hanno un gabarito — per il guardiano e per un chiamante che voglia sapere se
 *  valga la pena l'aggancio. */
export const IT_CITY_VIEWS = Object.keys(GABARITI) as ItCityView[];

/** I gabariti in chiaro, perché il guardiano legga la FONTE e non solo ciò che il riassunto
 *  ha toccato. */
export const IT_CITY_GABARITI: Readonly<Record<ItCityView, Gabariti>> = GABARITI;
