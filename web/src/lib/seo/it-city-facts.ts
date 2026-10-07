// FATTI DELLE LOCALITÀ ITALIANE — la base dello strato italiano, e soltanto suo.
//
// Gemello di de-city-facts.ts, fr-city-facts.ts, pt-city-facts.ts e us-city-facts.ts: una
// tabella di fatti STABILI, mai di valori. Regione, tipo di clima, inquadramento geografico,
// vento con nome proprio, acqua accanto. Nulla di tutto questo cambia fra due passaggi del
// robot, ed è per questo che si può scrivere una volta e leggere in tutte le viste.
//
// ── CHE COSA CHIEDE LA RICERCA ITALIANA, MISURATO IL 06.10.2026 ───────────────────────────
//
// Tre fonti, tutte in Chrome, tutte dello stesso giorno.
//
// 1. SUGGERIMENTI DI GOOGLE (hl=it, gl=it) su quindici città: Roma, Milano, Napoli, Torino,
//    Palermo, Genova, Bologna, Firenze, Venezia, Bari, Catania, Trieste, Rimini, Bolzano,
//    Verona, Cagliari, Perugia. Lo schema e lo stesso dappertutto:
//
//        meteo <città>  →  oggi  →  domani  →  15 giorni  →  3b  →  aeronautica
//
//    «15 giorni» compare in 15 liste su 15. «16 giorni» in NESSUNA.
//    «ora per ora» in NESSUNA.
//
// 2. GOOGLE TRENDS ITALIA, media di dodici mesi:
//
//        meteo domani        63,7      meteo oggi            13,9
//        meteo 15 giorni      2,5      meteo ora per ora      0,3
//        meteo 16 giorni      0,0
//
//    E sulla forma della domanda: «meteo roma» 41,7 contro «tempo roma» 6,7, «previsioni
//    roma» 2,2, «previsioni meteo roma» 1,6, «che tempo fa a roma» 0,7. L'italiano chiede il
//    METEO; «previsioni» è la parola dei siti, non quella di chi cerca.
//
//    Fra le formule di orizzonte: 15 giorni 59,7 · 10 giorni 31,5 · 7 giorni 2,7 ·
//    3 giorni 2,0 · 14 giorni 1,5 · 16 giorni 0,0.
//
// 3. I CONCORRENTI. 3bmeteo (51,8 di media annua, il primo marchio del mercato) titola
//    «Previsioni Meteo Roma Oggi - Fino a 15 Giorni»; iLMeteo (17,6) titola «Meteo Roma -
//    Previsioni Oggi, Prossimi 15 Giorni». Nei primi dieci risultati di «meteo roma» ogni
//    titolo porta «Meteo <città>», «oggi» e un orizzonte, e l'orizzonte è sempre 15.
//
// ── PERCHÉ LA REGIONE, E NON ALTRO ────────────────────────────────────────────────────────
//
// 3bmeteo porta la regione nel filo di Arianna (Home › Italia › Lazio › Roma), nel suo JSON-LD
// (`containedIn: Lazio`) e nella scheda del luogo («Provincia RM · Regione Lazio · Altitudine
// 20 m»). iLMeteo intitola un blocco «Comune di Roma». La regione è l'entita con cui il
// mercato italiano ordina i suoi luoghi, esattamente come il distrito in Portogallo, il
// departement in Francia e il Bundesland in Germania — e non compariva nel testo di NESSUNA
// vista di questo sito.
//
// ── L'AUTORITA, E PERCHÉ NE BASTANO DUE ───────────────────────────────────────────────────
//
// «aeronautica» o «am» compare in 14 liste di suggerimenti su 15, e vale 12,7 di media annua:
// il Servizio Meteorologico dell'Aeronautica Militare e l'autorita nazionale. Accanto, «arpa»
// vale 11,1, e i suggerimenti la chiamano per nome dove la regione ha la sua agenzia — «meteo
// genova arpal», «meteo venezia arpav». Sono le due voci da cui passa il vocabolario
// dell'allerta in Italia: allerta gialla, arancione e rossa.
//
// Da qui NON discende che si debbano ammucchiare queste parole. Discende che ogni vista parli
// la SUA parola italiana, e che il paragrafo nomini la regione e l'inquadramento del luogo.
import { slugify } from "@/lib/slug";

/** I codici di paese che questo strato serve. L'Italia è uno solo.
 *
 *  I casi pericolosi non sono il francese o il tedesco: sono i vicini DI LINGUA ITALIANA —
 *  la Svizzera italiana (Lugano, Locarno, Bellinzona), San Marino e la Città del Vaticano.
 *  Stessa lingua, e dire «si trova in Lombardia» di Lugano sarebbe falso, non sgraziato. Il
 *  guardiano prova i casi NEGATIVI, non quelli positivi. */
export const IT_CC: ReadonlySet<string> = new Set(["IT"]);

/** La tipologia climatica dell'Italia, coi nomi con cui il paese la descrive — la
 *  classificazione di Pinna, quella degli atlanti e della scuola italiana. Un TIPO, non una
 *  temperatura: resta vero a ogni passaggio del robot.
 *
 *  Le lettere di Koeppen non compaiono: in Italia reggono bene sulle coste (Csa) e male
 *  lungo la dorsale, dove la quota cambia tutto in pochi chilometri. Il nome italiano e
 *  più onesto è, per giunta, è quello che il lettore riconosce. */
export type Clima =
  | "mediterraneo"
  | "temperato-sublitoraneo"
  | "temperato-subcontinentale"
  | "temperato-fresco"
  | "alpino";

/** Le venti regioni, scritte come le scrive la SERP italiana. Tipizzate, perché le tabelle
 *  delle preposizioni qui sotto devono rispondere per ognuna: una regione che mancasse
 *  all'elenco non inventerebbe nulla, toglierebbe dal sorteggio i gabariti che la nominano. */
export type Regione =
  | "Abruzzo" | "Basilicata" | "Calabria" | "Campania" | "Emilia-Romagna"
  | "Friuli-Venezia Giulia" | "Lazio" | "Liguria" | "Lombardia" | "Marche"
  | "Molise" | "Piemonte" | "Puglia" | "Sardegna" | "Sicilia"
  | "Toscana" | "Trentino-Alto Adige" | "Umbria" | "Valle d'Aosta" | "Veneto";

export interface ItCittaFatti {
  /** La regione. E l'entita con cui il mercato italiano ordina i luoghi: vedi l'intestazione. */
  regione: Regione;
  clima: Clima;
  /** Il gruppo PREPOSIZIONALE che situa il luogo, pronto a posarsi dopo una virgola:
   *  «sul ciglione del Carso, a picco sul golfo».
   *
   *  LA REGOLA ESATTA, perche la prima stesura di questa nota diceva «mai un verbo coniugato» e
   *  non era vero di se stessa: una relativa col PROPRIO soggetto va benissimo — «allo sbocco
   *  della val di Susa, dove il Po lascia le Alpi» entra senza fare danni, perche il gruppo
   *  resta avverbiale. Cio che non entra e un verbo il cui SOGGETTO sia la citta: «si trova sul
   *  Po» collide con {posizione}, che quel verbo lo porta gia.
   *
   *  E nemmeno un EVENTO: la prima versione di Torre Annunziata diceva «dove la lava raggiunse
   *  il porto», al passato remoto. Vero, e fuori posto sulla pagina della qualita dell'aria —
   *  la stessa riga compare in diciannove viste, quindi deve essere un tratto permanente del
   *  luogo e non un fatto accaduto una volta. Stessa lezione del campo `zweitens` tedesco.
   *
   *  E OBBLIGATORIO in tutti i gabariti, per la ragione misurata dal lato francese: regione,
   *  clima e vento sono IDENTICI per le diciotto città della cintura milanese, e solo
   *  l'inquadramento le distingue. Senza, metà dei paragrafi uscirebbero uguali parola per
   *  parola. Il guardiano lo pretende: così l'assenza di ripetizioni è una proprieta
   *  strutturale e non una statistica che un giorno smette di valere. */
  quadro: string;
  /** L'articolo che il nome porta con se, per la fusione con la preposizione. Due soli nomi
   *  in tutta la tabella — L'Aquila e La Spezia — è per questo appunto un errore li salta
   *  agli occhi: «a La Spezia» e «di L'Aquila» sono quello che scrive una vista tradotta a
   *  macchina. Assente = il nome non porta articolo, ed è il caso normale. */
  art?: "l'" | "la";
  /** Il nome porta un articolo che NON si contrae, perché appartiene a un toponimo straniero.
   *
   *  La Thuile, in Valle d'Aosta, è francoprovenzale: si scrive «vacanze a La Thuile» e «il
   *  comprensorio di La Thuile», mai «alla Thuile» né «della Thuile» — l'articolo fa corpo col
   *  nome e la preposizione gli resta davanti. Lo stesso valdostano ne ha altri (La Salle, La
   *  Magdeleine), per questo è un campo e non un'eccezione nel guardiano.
   *
   *  Distinto da `art`, che è il caso italiano: La Spezia e L'Aquila SI contraggono — «alla
   *  Spezia», «all'Aquila» — e La Maddalena con loro, «della Maddalena». La differenza non si
   *  vede dalla grafia, solo dalla lingua di origine del nome. */
  artEstero?: true;
  /** La località sta SUL BORDO dell'acqua, e di quale — mare aperto o lago?
   *
   *  Non e un dettaglio: dal lato francese la temperatura dell'acqua risultava la PRIMA o la
   *  seconda domanda di Google in quattro città d'acqua su quattro, sopra ogni domanda di
   *  previsione. In Italia «temperatura mare» vale 4,4 di media annua e i suggerimenti la
   *  chiedono PER MESE («temperatura mare rimini agosto», «...luglio», «...giugno»), il che
   *  è esattamente cio che un valore del giorno non dice e un fatto stabile si.
   *
   *  Riempito A MANO e mai dedotto dall'inquadramento — la trappola misurata in Francia: una
   *  regex su «costa» prende il versante collinare, «porto» prende il porto fluviale. Entrano
   *  solo le località SUL bordo dell'acqua, non quelle che ne distano dieci chilometri: per
   *  questo Roma, Pisa e Prato non hanno `acqua`, pur essendo tutte e tre nella testa di
   *  chiunque «vicine al mare». */
  acqua?: "mare" | "lago";
  /** La località è una STAZIONE SCIISTICA, cioè un posto in cui si va per la neve.
   *
   *  NON si deduce dal clima, e questa è la ragione per cui serve un campo a parte. Dal lato
   *  francese: Chamonix fa cercare «hauteur de neige» e «température au sommet», mentre
   *  Grenoble — stesso tipo climatico, montagna uguale — non mostra niente di simile.
   *  L'innesco è il luogo di villeggiatura, non il clima. Misurato in Italia il 07.10.2026 sui
   *  suggerimenti: «neve cortina» chiede oggi, CM e ALTEZZA; «bollettino neve ortisei» e
   *  «altezza neve courmayeur» esistono come domande; e su Google Trends «meteo neve» vale 12,5
   *  contro 8,5 di «neve oggi», 3,9 di «piste aperte», 2,5 di «bollettino neve» e 0,9 di
   *  «altezza neve» — la formula del mercato è «meteo neve».
   *
   *  Riempito A MANO e solo dove si scia davvero: Merano e Bolzano sono in montagna e NON sono
   *  stazioni sciistiche, Belluno nemmeno. Mettere il campo lì direbbe una cosa falsa su che
   *  cosa ci si va a fare. */
  sci?: true;
  /** La proposizione breve che nomina la regione, quando la forma di serie non va.
   *
   *  Di serie esce «si trova in Lombardia». Per un capoluogo di regione sarebbe una frase che
   *  nessun italiano scrive — Milano non si trova in Lombardia, ne è il capoluogo. Continua
   *  comunque a NOMINARE la regione, che è il punto di tutta la campagna. */
  posizione?: string;
  /** Il vento regionale con nome proprio, col suo articolo: «la bora», «lo scirocco».
   *  Assente dove non ce n'e uno — la regola corregge, non inventa.
   *
   *  Che sia una domanda vera e misurato: fra i suggerimenti di «vento trieste» c'e «vento
   *  trieste NOME». Si cerca come si chiama il vento del posto. E «bora» da sola vale 1,8 di
   *  media annua, più di «indice uv» (1,2) e di «pm10» (1,3).
   *
   *  Ognuno sta dove e documentato e in nessun altro posto: la BORA sul Carso e sull'alto
   *  Adriatico, il FOEHN allo sbocco delle valli alpine, lo SCIROCCO sui versanti esposti a
   *  sud-est, il LIBECCIO sul Tirreno settentrionale, il MAESTRALE in Sardegna, l'ORA DEL
   *  GARDA sul lago e su per la valle dell'Adige, la BREVA sul Lario. */
  vento?: string;
}

/**
 * Le località italiane servite da questo strato.
 *
 * LA CHIAVE E LO SLUG, NON IL NOME. Gli slug di questo sito sono gli ESONIMI INGLESI —
 * /weather/italy/rome, /milan, /florence, /genoa, /naples, /turin, /padua, /venice —, mentre
 * la pagina italiana scrive Roma, Milano, Firenze. Chiavare sul nome italiano avrebbe
 * prodotto una tabella che non raggiunge nessuna pagina, e il compilatore non avrebbe detto
 * niente: e la stessa classe di errore dei quattro casi francesi (Dunkirk per Dunkerque).
 * La verifica e nel guardiano, contro l'elenco degli slug della sitemap di produzione.
 */
export const IT_CITTA: Readonly<Record<string, ItCittaFatti>> = {
  // ── LAZIO ───────────────────────────────────────────────────────────────────────────────
  "it/rome": { regione: "Lazio", clima: "mediterraneo", vento: "il ponentino",
    posizione: "è la capitale e il capoluogo del Lazio",
    quadro: "nella campagna del Tevere, fra i colli e il litorale di Ostia" },
  "it/latina": { regione: "Lazio", clima: "mediterraneo",
    quadro: "nell'Agro Pontino bonificato, fra i monti Lepini e il mare" },
  "it/guidonia-montecelio": { regione: "Lazio", clima: "mediterraneo",
    quadro: "nella campagna fra l'Aniene e i monti Tiburtini" },
  "it/fiumicino": { regione: "Lazio", clima: "mediterraneo", acqua: "mare", vento: "il ponentino",
    quadro: "alla foce del Tevere, sulla costa aperta a ovest" },
  "it/civitavecchia": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sul porto tirrenico, sotto i monti della Tolfa" },
  "it/viterbo": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "nella Tuscia, fra i monti Cimini e il lago di Bolsena" },
  "it/frosinone": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sopra la valle del Sacco, fra i Lepini e gli Ernici" },
  "it/rieti": { regione: "Lazio", clima: "temperato-fresco",
    quadro: "nella conca piana che il Velino chiude sotto il Terminillo" },
  "it/aprilia": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sulla pianura bonificata a sud dei Castelli Romani" },
  "it/pomezia": { regione: "Lazio", clima: "mediterraneo",
    quadro: "fra i Castelli Romani e il litorale laziale" },
  "it/anzio": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sul capo che chiude a nord il golfo di Gaeta" },
  "it/nettuno": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla costa bassa a sud di Anzio" },
  "it/velletri": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul versante esterno dei Colli Albani, sopra la pianura" },
  "it/tivoli": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "dove l'Aniene precipita dai monti Tiburtini sulla campagna" },
  "it/terracina": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "ai piedi del monte Sant'Angelo, dove i Lepini toccano il mare" },
  "it/formia": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sul golfo di Gaeta, sotto i monti Aurunci" },
  "it/ciampino": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul bordo dei Colli Albani, alle porte di Roma" },
  "it/marino": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul labbro del cratere albano, sopra il lago" },
  "it/albano-laziale": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul ciglio del lago Albano, dentro i Castelli Romani" },
  "it/monterotondo": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sulle alture che dominano la valle del Tevere a nord di Roma" },
  "it/ladispoli": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sul litorale sabbioso a nord della foce del Tevere" },
  "it/fondi": { regione: "Lazio", clima: "mediterraneo",
    quadro: "nella piana fra il lago costiero e i monti Ausoni" },

  // ── LOMBARDIA ───────────────────────────────────────────────────────────────────────────
  "it/milan": { regione: "Lombardia", clima: "temperato-subcontinentale", vento: "il foehn",
    posizione: "è il capoluogo della Lombardia",
    quadro: "al centro della pianura padana, fra il Ticino e l'Adda" },
  "it/brescia": { regione: "Lombardia", clima: "temperato-subcontinentale", vento: "il foehn",
    quadro: "ai piedi delle Prealpi, fra la Franciacorta e la pianura" },
  "it/monza": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Lambro, alle porte della Brianza" },
  "it/bergamo": { regione: "Lombardia", clima: "temperato-subcontinentale", vento: "il foehn",
    quadro: "dove le valli orobiche sboccano nella pianura" },
  "it/como": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "la breva",
    quadro: "in fondo al ramo occidentale del lago, chiusa dalle montagne" },
  "it/varese": { regione: "Lombardia", clima: "temperato-sublitoraneo",
    quadro: "fra i laghi prealpini, sotto il Campo dei Fiori" },
  "it/busto-arsizio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'alta pianura, sulla brughiera a nord di Milano" },
  "it/sesto-san-giovanni": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Lambro settentrionale, dove Milano finisce" },
  "it/cinisello-balsamo": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella cintura densa a nord di Milano" },
  "it/pavia": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "dove il Ticino raggiunge il Po, in fondo alla pianura irrigua" },
  "it/cremona": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulla riva sinistra del Po, nella bassa delle nebbie" },
  "it/mantua": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "circondata dai laghi del Mincio, nella bassa pianura" },
  "it/lecco": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "la breva",
    quadro: "dove l'Adda esce dal lago, sotto le pareti delle Grigne" },
  "it/lodi": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sull'Adda, in mezzo alla pianura irrigua del latte" },
  "it/legnano": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sull'Olona, nell'alta pianura a nord-ovest di Milano" },
  "it/rho": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sull'Olona, alle porte nord-occidentali di Milano" },
  "it/paderno-dugnano": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella cintura settentrionale, lungo il canale Villoresi" },
  "it/cologno-monzese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Lambro, nella cintura orientale di Milano" },
  "it/seregno": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nel cuore della Brianza, fra Milano e i laghi" },
  "it/desio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella Brianza fitta, a nord di Monza" },
  "it/gallarate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulla brughiera dell'alto Milanese, presso il Ticino" },
  "it/vigevano": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella Lomellina delle risaie, sulla riva del Ticino" },
  "it/desenzano-del-garda": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago",
    vento: "l'ora del Garda",
    quadro: "sulla sponda bassa e aperta del lago di Garda" },

  // ── CAMPANIA ────────────────────────────────────────────────────────────────────────────
  "it/naples": { regione: "Campania", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    posizione: "è il capoluogo della Campania",
    quadro: "sul golfo, fra il Vesuvio e i Campi Flegrei" },
  "it/salerno": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "fra i monti Lattari e il golfo, dove comincia la costiera" },
  "it/giugliano-in-campania": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana a nord di Napoli, fra gli orti e il litorale" },
  "it/torre-del-greco": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sulle falde del Vesuvio, a filo del mare" },
  "it/pozzuoli": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "nei Campi Flegrei, sul golfo che respira col suolo" },
  "it/casoria": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana densa a nord-est di Napoli" },
  "it/caserta": { regione: "Campania", clima: "mediterraneo",
    quadro: "ai piedi dei monti Tifatini, davanti alla piana campana" },
  "it/castellammare-di-stabia": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "in fondo al golfo, sotto il monte Faito" },
  "it/afragola": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana a nord di Napoli, sul terreno vulcanico" },
  "it/ercolano": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "fra il cono del Vesuvio e la riva" },
  "it/portici": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla striscia fra il Vesuvio e il mare" },
  "it/cava-de-tirreni": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella conca verde fra i Lattari e i monti Picentini" },
  "it/benevento": { regione: "Campania", clima: "temperato-sublitoraneo",
    quadro: "dove il Sabato confluisce nel Calore, nel cuore del Sannio" },
  "it/avellino": { regione: "Campania", clima: "temperato-fresco",
    quadro: "nella conca dell'Irpinia, sotto il massiccio del Partenio" },
  "it/aversa": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana fertile fra Napoli e il Volturno" },
  "it/scafati": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul Sarno, nella piana fra il Vesuvio e i Lattari" },
  "it/acerra": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana del Clanio, a nord-est del Vesuvio" },
  "it/nocera-inferiore": { regione: "Campania", clima: "mediterraneo",
    quadro: "nell'Agro nocerino, in fondo alla valle del Sarno" },
  "it/battipaglia": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana del Sele, fra i Picentini e il golfo" },
  "it/pompei": { regione: "Campania", clima: "mediterraneo",
    quadro: "ai piedi del Vesuvio, sulla piana del Sarno" },

  // ── PIEMONTE E VALLE D'AOSTA ────────────────────────────────────────────────────────────
  "it/turin": { regione: "Piemonte", clima: "temperato-subcontinentale", vento: "il foehn",
    posizione: "è il capoluogo del Piemonte",
    quadro: "allo sbocco della val di Susa, dove il Po lascia le Alpi" },
  "it/novara": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella pianura delle risaie, fra il Ticino e la Sesia" },
  "it/alessandria": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella piana dove il Tanaro raccoglie la Bormida" },
  "it/asti": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "fra le colline del Monferrato, sulla valle del Tanaro" },
  "it/cuneo": { regione: "Piemonte", clima: "temperato-fresco", vento: "il foehn",
    quadro: "sull'altopiano fra Stura e Gesso, davanti alle Alpi Marittime" },
  "it/moncalieri": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla riva del Po, dove la collina torinese comincia" },
  "it/rivoli": { regione: "Piemonte", clima: "temperato-subcontinentale", vento: "il foehn",
    quadro: "allo sbocco della val di Susa, sulla soglia morenica" },
  "it/nichelino": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella piana a sud di Torino, lungo il Sangone" },
  "it/collegno": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla Dora Riparia, alle porte occidentali di Torino" },
  "it/settimo-torinese": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla riva del Po a valle di Torino, in piena pianura" },
  "it/biella": { regione: "Piemonte", clima: "temperato-fresco", vento: "il foehn",
    quadro: "ai piedi delle Alpi Biellesi, dove le valli si aprono" },
  "it/vercelli": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nel mezzo delle risaie, sulla Sesia" },
  "it/aosta": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    posizione: "è il capoluogo della Valle d'Aosta",
    quadro: "nella conca dove la Dora Baltea raccoglie le valli del Monte Bianco e del Cervino" },

  // ── VENETO ──────────────────────────────────────────────────────────────────────────────
  "it/venice": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "mare", vento: "lo scirocco",
    posizione: "è il capoluogo del Veneto",
    quadro: "dentro la laguna, fra la gronda e il cordone dei lidi" },
  "it/verona": { regione: "Veneto", clima: "temperato-subcontinentale", vento: "l'ora del Garda",
    quadro: "dove l'Adige esce dalla valle e la pianura comincia" },
  "it/padua": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "nella bassa pianura veneta, lungo il Bacchiglione" },
  "it/vicenza": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "fra i Berici e i Lessini, dove le valli si aprono" },
  "it/treviso": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "fra le risorgive del Sile e la pianura asciutta" },
  "it/rovigo": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "in Polesine, nella striscia bassa fra l'Adige e il Po" },
  "it/belluno": { regione: "Veneto", clima: "alpino", vento: "il foehn",
    quadro: "nella conca del Piave, sotto le Dolomiti" },
  "it/chioggia": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "mare", vento: "la bora",
    quadro: "all'estremita meridionale della laguna, sul porto di pesca" },
  "it/bassano-del-grappa": { regione: "Veneto", clima: "temperato-sublitoraneo",
    quadro: "dove il Brenta esce dal canale di Valsugana, sotto il Grappa" },
  "it/castelfranco-veneto": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "nella pianura asciutta fra il Brenta e il Piave" },
  "it/conegliano": { regione: "Veneto", clima: "temperato-sublitoraneo",
    quadro: "sulle colline del Prosecco, davanti alla pianura" },
  "it/montebelluna": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "ai piedi del Montello, sulla linea delle risorgive" },
  "it/mogliano-veneto": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "nella pianura fra Treviso e il bordo della laguna" },
  "it/spinea-orgnano": { regione: "Veneto", clima: "temperato-sublitoraneo",
    quadro: "nella pianura a ridosso della gronda lagunare" },
  "it/vittorio-veneto": { regione: "Veneto", clima: "temperato-sublitoraneo",
    quadro: "all'imbocco della valle del Meschio, sotto il Cansiglio" },
  "it/schio": { regione: "Veneto", clima: "temperato-sublitoraneo",
    quadro: "ai piedi del Pasubio, dove l'alta pianura finisce" },
  "it/valdagno": { regione: "Veneto", clima: "temperato-fresco",
    quadro: "nella valle dell'Agno, chiusa fra le Prealpi vicentine" },

  // ── EMILIA-ROMAGNA ──────────────────────────────────────────────────────────────────────
  "it/bologna": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    posizione: "è il capoluogo dell'Emilia-Romagna",
    quadro: "ai piedi dell'Appennino, dove la via Emilia incontra i colli" },
  "it/parma": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, dove i torrenti scendono dall'Appennino" },
  "it/modena": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa, fra il Secchia e il Panaro" },
  "it/reggio-nellemilia": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, fra il Crostolo e la bassa delle nebbie" },
  "it/ravenna": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo",
    quadro: "fra le pinete e le valli salmastre, poco dentro la costa" },
  "it/rimini": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla riviera, dove la pianura incontra l'Adriatico" },
  "it/ferrara": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa del Po, fra gli argini e le valli" },
  "it/forli": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, fra il Montone e il Ronco" },
  "it/piacenza": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "dove la via Emilia comincia, sulla riva destra del Po" },
  "it/cesena": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "dove il Savio esce dall'Appennino verso la riviera" },
  "it/imola": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Santerno, dove la via Emilia lascia il bolognese" },
  "it/carpi": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa modenese, in piena pianura della nebbia" },
  "it/faenza": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Lamone, dove i calanchi si fanno pianura" },
  "it/riccione": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla riviera, fra il litorale e le prime colline" },
  "it/cervia": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "fra la pineta, le saline e la spiaggia bassa" },
  "it/casalecchio-di-reno": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "dove il Reno esce dall'Appennino alle porte di Bologna" },
  "it/sassuolo": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Secchia, dove la collina modenese tocca la pianura" },
  "it/fidenza": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, nella bassa parmense" },

  // ── TOSCANA ─────────────────────────────────────────────────────────────────────────────
  "it/florence": { regione: "Toscana", clima: "temperato-sublitoraneo",
    posizione: "è il capoluogo della Toscana",
    quadro: "nella conca dell'Arno, chiusa dai colli su ogni lato" },
  "it/prato": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana del Bisenzio, sotto la Calvana" },
  "it/livorno": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sul mare aperto, davanti all'arcipelago toscano" },
  "it/pisa": { regione: "Toscana", clima: "mediterraneo", vento: "il libeccio",
    quadro: "nella pianura dell'Arno, a pochi chilometri dalla foce" },
  "it/arezzo": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "allo snodo di quattro valli, sopra la Valdichiana" },
  "it/lucca": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana del Serchio, dentro la cerchia delle mura" },
  "it/pistoia": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "ai piedi dell'Appennino, sulla piana dei vivai" },
  "it/siena": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sui tre colli fra le Crete e la Montagnola" },
  "it/grosseto": { regione: "Toscana", clima: "mediterraneo",
    quadro: "nella Maremma bonificata, sulla piana dell'Ombrone" },
  "it/massa": { regione: "Toscana", clima: "mediterraneo", vento: "il libeccio",
    quadro: "fra le Apuane e la costa stretta della Versilia" },
  "it/carrara": { regione: "Toscana", clima: "mediterraneo", vento: "il libeccio",
    quadro: "sotto le cave bianche delle Apuane, poco dentro la costa" },
  "it/viareggio": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla spiaggia lunga della Versilia, davanti alle Apuane" },
  "it/empoli": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nel valdarno inferiore, dove la piana si allarga" },
  "it/scandicci": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sulla piana dell'Arno, subito a ovest di Firenze" },
  "it/sesto-fiorentino": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "fra la piana di Firenze e il piede di Monte Morello" },
  "it/campi-bisenzio": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana umida fra il Bisenzio e l'Arno" },
  "it/cecina": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla costa degli Etruschi, alla foce del fiume" },
  "it/piombino": { regione: "Toscana", clima: "mediterraneo", acqua: "mare",
    quadro: "sul promontorio davanti all'isola d'Elba" },
  "it/cascina": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana pisana, lungo la riva dell'Arno" },
  "it/camaiore": { regione: "Toscana", clima: "mediterraneo", vento: "il libeccio",
    quadro: "fra la Versilia e le prime pendici delle Apuane" },

  // ── SICILIA ─────────────────────────────────────────────────────────────────────────────
  "it/palermo": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    posizione: "è il capoluogo della Sicilia",
    quadro: "nella Conca d'Oro, fra il monte Pellegrino e il mare" },
  "it/catania": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "fra l'Etna e la piana, sulla costa ionica" },
  "it/messina": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sullo Stretto, fra i Peloritani e la costa calabrese" },
  "it/siracusa": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla punta sud-orientale, fra Ortigia e gli Iblei" },
  "it/marsala": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla punta occidentale, davanti alle saline dello Stagnone" },
  "it/gela": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla piana che scende al canale di Sicilia" },
  "it/ragusa": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sull'altopiano ibleo, spaccata in due dalla cava" },
  "it/trapani": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla falce di terra fra le saline e il mare" },
  "it/agrigento": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulla collina sopra la valle dei Templi, davanti al mare" },
  "it/caltanissetta": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "al centro dell'isola, sugli altipiani dello zolfo" },
  "it/enna": { regione: "Sicilia", clima: "temperato-fresco",
    quadro: "sulla rocca più alta dell'interno, sopra il lago di Pergusa" },
  "it/modica": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "incassata nelle cave degli Iblei, a gradoni" },
  "it/acireale": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla timpa lavica, fra l'Etna e lo Ionio" },
  "it/bagheria": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulla piana delle ville, fra Palermo e capo Zafferano" },
  "it/mazara-del-vallo": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "alla foce del Mazaro, sul canale di Sicilia" },
  "it/vittoria": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulla piana delle serre, dietro il litorale ibleo" },
  "it/castelvetrano": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "fra il Belice e la costa di Selinunte" },
  "it/misterbianco": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle colate laviche a ovest di Catania" },
  "it/alcamo": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sul versante del monte Bonifato, sopra il golfo di Castellammare" },
  "it/termini-imerese": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul golfo, dove le Madonie scendono alla costa" },
  "it/milazzo": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul capo che punta verso le Eolie" },
  "it/sciacca": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sul terrazzo che domina il porto peschereccio" },

  // ── PUGLIA ──────────────────────────────────────────────────────────────────────────────
  "it/bari": { regione: "Puglia", clima: "mediterraneo", acqua: "mare", vento: "la tramontana",
    posizione: "è il capoluogo della Puglia",
    quadro: "sul basso Adriatico, al margine delle Murge" },
  "it/taranto": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "fra il Mar Grande e il Mar Piccolo, su due mari interni" },
  "it/foggia": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nel mezzo del Tavoliere, la piana più larga del Sud" },
  "it/andria": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sull'altopiano delle Murge, sopra la piana degli uliveti" },
  "it/lecce": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nel cuore del Salento, a mezza strada fra due mari" },
  "it/barletta": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla costa bassa, presso la foce dell'Ofanto" },
  "it/brindisi": { regione: "Puglia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sul porto naturale a forma di corna, aperto a oriente" },
  "it/molfetta": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul litorale roccioso a nord di Bari" },
  "it/bitonto": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia degli uliveti, poco dentro la costa" },
  "it/cerignola": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul Tavoliere, fra l'Ofanto e le terre a grano" },
  "it/trani": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul porto aperto, dove la cattedrale tocca l'acqua" },
  "it/bisceglie": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla costa bassa fra Trani e Molfetta" },
  "it/manfredonia": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "in fondo al golfo, sotto il promontorio del Gargano" },
  "it/san-severo": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sull'alto Tavoliere, davanti alle pendici del Gargano" },
  "it/monopoli": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulle lame che incidono la murgia fino al mare" },
  "it/martina-franca": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia dei trulli, nella valle d'Itria" },
  "it/altamura": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sull'alta murgia, sopra i seicento metri del pane e della pietra" },
  "it/gravina-in-puglia": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul bordo del burrone che taglia l'alta murgia" },
  "it/corato": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia degli uliveti, sopra la piana costiera" },
  "it/ostuni": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "bianca sul colle, davanti alla piana degli ulivi e al mare" },
  "it/fasano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul gradino della murgia che guarda la costa" },
  "it/mesagne": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana del Salento settentrionale, dietro Brindisi" },

  // ── SARDEGNA ────────────────────────────────────────────────────────────────────────────
  "it/cagliari": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    posizione: "è il capoluogo della Sardegna",
    quadro: "fra gli stagni e il golfo degli Angeli" },
  "it/sassari": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sull'altopiano calcareo che scende verso la Nurra" },
  "it/olbia": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "in fondo al golfo riparato, davanti alla Gallura" },
  "it/alghero": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sulla rada aperta a ponente, sotto Capo Caccia" },
  "it/quartu-santelena": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "fra lo stagno di Molentargius e la spiaggia del Poetto" },
  "it/nuoro": { regione: "Sardegna", clima: "temperato-fresco",
    quadro: "sotto il monte Ortobene, nel cuore della Barbagia" },
  "it/oristano": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "nella piana del Campidano, presso gli stagni di Cabras" },
  "it/iglesias": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella conca mineraria dell'Iglesiente, fra i monti e il mare" },
  "it/selargius": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sulla piana alle spalle degli stagni cagliaritani" },
  "it/assemini": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sul bordo della laguna di Santa Gilla, nel basso Campidano" },

  // ── LIGURIA ─────────────────────────────────────────────────────────────────────────────
  "it/genoa": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    posizione: "è il capoluogo della Liguria",
    quadro: "stretta fra l'Appennino e il mare, in fondo al golfo" },
  "it/la-spezia": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", art: "la", vento: "il libeccio",
    quadro: "in fondo al golfo chiuso, fra le colline e l'arsenale" },
  "it/savona": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla riviera di ponente, dove le valli scendono ripide" },
  "it/sanremo": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sull'anfiteatro di colline che ripara la riviera dei fiori" },
  "it/imperia": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulle due rive del Prino, fra gli uliveti e il mare" },
  "it/chiavari": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nel golfo del Tigullio, alla foce dell'Entella" },
  "it/rapallo": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "nel golfo del Tigullio, riparata dal promontorio di Portofino" },
  "it/ventimiglia": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "alla foce del Roia, sull'ultimo tratto di riviera prima del confine" },

  // ── MARCHE, UMBRIA, ABRUZZO, MOLISE ─────────────────────────────────────────────────────
  "it/ancona": { regione: "Marche", clima: "mediterraneo", acqua: "mare",
    posizione: "è il capoluogo delle Marche",
    quadro: "sul gomito del Conero, l'unica piega dell'Adriatico" },
  "it/pesaro": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "fra il colle San Bartolo e la foce del Foglia" },
  "it/ascoli-piceno": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "dove il Castellano entra nel Tronto, sotto i Sibillini" },
  "it/macerata": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra il Potenza e il Chienti, davanti ai monti" },
  "it/fano": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "alla foce del Metauro, sulla costa bassa" },
  "it/civitanova-marche": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "alla foce del Chienti, sul litorale sabbioso" },
  "it/san-benedetto-del-tronto": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla riviera delle palme, all'estremita meridionale della regione" },
  "it/jesi": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sulla valle dell'Esino, fra i colli e l'entroterra" },
  "it/senigallia": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla spiaggia di velluto, alla foce del Misa" },
  "it/fabriano": { regione: "Marche", clima: "temperato-fresco",
    quadro: "nella conca appenninica dove nasce la carta" },
  "it/falconara-marittima": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla costa a nord di Ancona, davanti al porto industriale" },
  "it/perugia": { regione: "Umbria", clima: "temperato-sublitoraneo",
    posizione: "è il capoluogo dell'Umbria",
    quadro: "su un colle che domina la valle del Tevere" },
  "it/terni": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nella conca del Nera, chiusa dai monti su tre lati" },
  "it/foligno": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nel mezzo della valle umbra, ai piedi dell'Appennino" },
  "it/citta-di-castello": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nell'alta valle del Tevere, fra l'Appennino e i colli" },
  "it/pescara": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "alla foce del fiume, con la Maiella alle spalle" },
  "it/laquila": { regione: "Abruzzo", clima: "temperato-fresco", art: "l'",
    posizione: "è il capoluogo dell'Abruzzo",
    quadro: "nella conca dell'Aterno, sotto la parete del Gran Sasso" },
  "it/montesilvano": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla spiaggia lunga subito a nord di Pescara" },
  "it/chieti": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Pescara e l'Alento, davanti alla Maiella" },
  "it/teramo": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "fra il Tordino e il Vezzola, sotto i Monti della Laga" },
  "it/avezzano": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella piana del Fucino prosciugato, circondata dai monti" },
  "it/vasto": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "sul terrazzo che guarda il golfo, a picco sulla costa dei trabocchi" },
  "it/lanciano": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli frentani, fra la Maiella e l'Adriatico" },
  "it/campobasso": { regione: "Molise", clima: "temperato-fresco",
    posizione: "è il capoluogo del Molise",
    quadro: "sui colli del Sannio, sopra la valle del Biferno" },
  "it/termoli": { regione: "Molise", clima: "mediterraneo", acqua: "mare",
    quadro: "sul promontorio davanti alle isole Tremiti" },

  // ── CALABRIA E BASILICATA ───────────────────────────────────────────────────────────────
  "it/reggio-calabria": { regione: "Calabria", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sullo Stretto, ai piedi dell'Aspromonte" },
  "it/catanzaro": { regione: "Calabria", clima: "mediterraneo",
    posizione: "è il capoluogo della Calabria",
    quadro: "sull'istmo più stretto d'Italia, fra due mari" },
  "it/cosenza": { regione: "Calabria", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Crati, fra la Sila e la catena costiera" },
  "it/lamezia-terme": { regione: "Calabria", clima: "mediterraneo",
    quadro: "nella piana di Sant'Eufemia, sul lato tirrenico dell'istmo" },
  "it/crotone": { regione: "Calabria", clima: "mediterraneo", acqua: "mare",
    quadro: "sul promontorio ionico, davanti al marchesato" },
  "it/potenza": { regione: "Basilicata", clima: "temperato-fresco",
    posizione: "è il capoluogo della Basilicata",
    quadro: "sulla dorsale appenninica, sopra la valle del Basento" },
  "it/matera": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "sul ciglio della gravina, davanti all'altopiano murgico" },

  // ── FRIULI-VENEZIA GIULIA E TRENTINO-ALTO ADIGE ─────────────────────────────────────────
  "it/trieste": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", acqua: "mare",
    vento: "la bora",
    posizione: "è il capoluogo del Friuli-Venezia Giulia",
    quadro: "sul ciglione del Carso, a picco sul golfo" },
  "it/udine": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura friulana, davanti alle Prealpi Giulie" },
  "it/pordenone": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sul Noncello, nella pianura fra il Tagliamento e il Livenza" },
  "it/gorizia": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", vento: "la bora",
    quadro: "nella conca dell'Isonzo, riparata dal Collio" },
  "it/monfalcone": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", acqua: "mare",
    vento: "la bora",
    quadro: "fra la foce dell'Isonzo e il primo gradino del Carso" },
  "it/trento": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "l'ora del Garda",
    quadro: "nella valle dell'Adige, stretta fra il Bondone e la Marzola" },
  "it/bolzano": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "nella conca dove l'Isarco entra nell'Adige, chiusa dai monti" },
  "it/merano": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "all'imbocco della val Venosta e della val Passiria, riparata a nord" },
  "it/rovereto": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "l'ora del Garda",
    quadro: "nella bassa valle dell'Adige, dove sale l'aria del lago" },

  // ── CHARGE 2: LA CINTURA DI NAPOLI E LA PIANA CAMPANA ───────────────────────────────────
  //
  // Ventisette comuni che condividono regione, clima e spesso anche il vulcano: qui
  // l'inquadramento e l'UNICA cosa che li distingue, ed e la ragione per cui il guardiano lo
  // pretende in ogni gabarito. Nessuno porta `acqua` se non sta davvero sulla riva — Casalnuovo
  // e San Giorgio a Cremano sono a pochi chilometri dal golfo e non lo toccano.
  "it/casalnuovo-di-napoli": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana densa fra Napoli e il Vesuvio" },
  "it/marano-di-napoli": { regione: "Campania", clima: "mediterraneo",
    quadro: "sulla collina dei Camaldoli, a nord del capoluogo" },
  "it/san-giorgio-a-cremano": { regione: "Campania", clima: "mediterraneo",
    quadro: "fra le falde del Vesuvio e la cintura orientale di Napoli" },
  "it/torre-annunziata": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "ai piedi del Vesuvio, accanto al porto e agli scavi di Oplontis" },
  "it/somma-vesuviana": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul versante settentrionale del monte Somma" },
  "it/nola": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana nolana, fra il Vesuvio e il Partenio" },
  "it/boscoreale": { regione: "Campania", clima: "mediterraneo",
    quadro: "sulle pendici meridionali del Vesuvio, sopra gli scavi" },
  "it/pagani": { regione: "Campania", clima: "mediterraneo",
    quadro: "nell'Agro nocerino, ai piedi dei monti Lattari" },
  "it/sarno": { regione: "Campania", clima: "mediterraneo",
    quadro: "alla sorgente del fiume, sotto i monti di Sarno" },
  "it/angri": { regione: "Campania", clima: "mediterraneo",
    quadro: "fra i Lattari e la piana del Sarno" },
  "it/gragnano": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella valle dei mulini, dove il vento asciuga la pasta" },
  "it/mugnano-di-napoli": { regione: "Campania", clima: "mediterraneo",
    quadro: "sotto la collina dei Camaldoli, nella piana settentrionale" },
  "it/villaricca": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana flegrea, fra gli orti a nord del capoluogo" },
  "it/qualiano": { regione: "Campania", clima: "mediterraneo",
    quadro: "fra i Campi Flegrei e la piana del Volturno" },
  "it/caivano": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana del Clanio, sopra i Regi Lagni" },
  "it/cardito": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana atellana, fitta di case e di orti" },
  "it/frattamaggiore": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana a nord del capoluogo, sul terreno vulcanico" },
  "it/arzano": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella cintura immediata a nord di Napoli" },
  "it/melito-di-napoli": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana che scende verso i Regi Lagni" },
  "it/volla": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana orientale, fra il capoluogo e il vulcano" },
  "it/san-sebastiano": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul versante occidentale del Vesuvio, a mezza costa" },
  "it/san-giuseppe-vesuviano": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul versante orientale del vulcano, sopra la piana nolana" },
  "it/ottaviano": { regione: "Campania", clima: "mediterraneo",
    quadro: "alle falde nord-orientali del Vesuvio" },
  "it/marigliano": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana nolana, lungo il corso dei Regi Lagni" },
  "it/bacoli": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla punta flegrea, fra il lago Fusaro e il mare aperto" },
  "it/mondragone": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sotto il monte Massico, all'inizio del golfo di Gaeta" },
  "it/castel-volturno": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "alla foce del Volturno, sul litorale domizio" },
  "it/santa-maria-capua-vetere": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana del Volturno, sull'antica via Appia" },
  "it/marcianise": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana fra Caserta e il Volturno" },
  "it/maddaloni": { regione: "Campania", clima: "mediterraneo",
    quadro: "allo sbocco della valle di Suessola, sotto i Tifatini" },
  "it/nocera-superiore": { regione: "Campania", clima: "mediterraneo",
    quadro: "all'imbocco della valle del Sarno, sotto i Lattari" },
  "it/eboli": { regione: "Campania", clima: "mediterraneo",
    quadro: "sulla collina che domina la piana del Sele" },
  "it/orta-di-atella": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana atellana, fra Napoli e Caserta" },
  "it/quarto": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella conca flegrea chiusa dietro Pozzuoli" },

  // ── CHARGE 2: LA CINTURA DI MILANO, LA BRIANZA E LA BASSA ───────────────────────────────
  //
  // Stessa ragione, altro ammasso: trentadue comuni con la stessa regione, lo stesso clima
  // temperato subcontinentale e, nella maggior parte dei casi, nessun vento con nome proprio.
  // Il foehn entra soltanto dove arriva davvero, cioe all'imbocco delle valli prealpine.
  "it/bollate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "lungo il canale Villoresi, a nord-ovest del capoluogo" },
  "it/bresso": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul bordo settentrionale della citta, accanto al vecchio campo di volo" },
  "it/brugherio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "fra il Lambro e la tangenziale est, alle porte di Monza" },
  "it/cernusco-sul-naviglio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "lungo il Naviglio della Martesana, a est del capoluogo" },
  "it/cesano-boscone": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella cintura occidentale, verso il parco del Ticino" },
  "it/cesano-maderno": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Seveso, nella Brianza occidentale" },
  "it/corsico": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Naviglio Grande, al margine sud-occidentale della citta" },
  "it/crema": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Serio, in mezzo alla pianura irrigua cremasca" },
  "it/dalmine": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Brembo, nella pianura industriale a sud di Bergamo" },
  "it/garbagnate-milanese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'alta pianura asciutta, fra il Villoresi e la brughiera" },
  "it/giussano": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella Brianza collinare, fra il Lambro e il Seveso" },
  "it/lainate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'alta pianura a nord-ovest, lungo il Villoresi" },
  "it/limbiate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul terrazzo fra il Seveso e il parco delle Groane" },
  "it/lissone": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nel cuore della Brianza del mobile, a nord di Monza" },
  "it/lumezzane": { regione: "Lombardia", clima: "temperato-fresco",
    quadro: "in una valle chiusa delle Prealpi bresciane" },
  "it/magenta": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul terrazzo sopra il Ticino, al confine col Piemonte" },
  "it/mariano-comense": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulle colline moreniche fra Como e la Brianza" },
  "it/meda": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella Brianza occidentale, lungo la valle del Seveso" },
  "it/muggio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "fra Monza e il confine settentrionale del capoluogo" },
  "it/nova-milanese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul pianalto fra Monza e Desio" },
  "it/parabiago": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sull'Olona, nell'alta pianura della calzatura" },
  "it/pioltello": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella cintura orientale, fra la Martesana e la tangenziale" },
  "it/rozzano": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nel parco agricolo a sud della citta, fra i fontanili" },
  "it/san-donato-milanese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Lambro meridionale, dove la citta incontra la bassa" },
  "it/san-giuliano-milanese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella pianura dei fontanili, a sud-est del capoluogo" },
  "it/saronno": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sull'Olona, sul confine fra il Varesotto e la Brianza" },
  "it/segrate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella pianura a est della citta, accanto all'idroscalo" },
  "it/seriate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Serio, dove la valle sbocca nella pianura bergamasca" },
  "it/seveso": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "lungo il torrente omonimo, al margine delle Groane" },
  "it/treviglio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella bassa bergamasca, sulla linea dei fontanili" },
  "it/vimercate": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Molgora, nella Brianza orientale" },
  "it/abbiategrasso": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "fra il Naviglio Grande e la riva del Ticino" },
  "it/voghera": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'Oltrepo, dove la pianura incontra i primi colli" },

  // ── CHARGE 3: SICILIA, L'ETNA E LA COSTA ────────────────────────────────────────────────
  //
  // Nove comuni stanno sul CONO DELL'ETNA e condividono tutto tranne il versante: e il caso
  // estremo per cui {quadro} e obbligatorio, e per questo ognuno nomina il proprio lato della
  // montagna invece di dire «sull'Etna».
  "it/aci-catena": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle colate laviche del versante orientale dell'Etna" },
  "it/adrano": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sul fianco sud-occidentale dell'Etna, sopra la valle del Simeto" },
  "it/biancavilla": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "fra gli agrumeti del versante sud-occidentale del vulcano" },
  "it/gravina-di-catania": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle pendici meridionali dell'Etna, alle porte del capoluogo" },
  "it/mascalucia": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "a mezza costa sul fianco meridionale della montagna" },
  "it/san-giovanni-la-punta": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sul terrazzo lavico fra Catania e i paesi etnei" },
  "it/giarre": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla riviera ionica, dove l'Etna scende al mare" },
  "it/paterno": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulla rupe basaltica che domina la piana del Simeto" },
  "it/lentini": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "al bordo della piana di Catania, presso il lago" },
  "it/augusta": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sull'isolotto che chiude la rada megarese" },
  "it/avola": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "fra gli Iblei e il mare, sulla piana dei mandorli" },
  "it/barcellona-pozzo-di-gotto": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "nella piana tirrenica ai piedi dei Peloritani" },
  "it/caltagirone": { regione: "Sicilia", clima: "temperato-fresco",
    quadro: "sulle alture degli Erei, sopra la piana di Catania" },
  "it/canicatti": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle colline del vigneto agrigentino" },
  "it/carini": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sul golfo a ovest di Palermo, sotto la Montagna Longa" },
  "it/comiso": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sull'altopiano ibleo, allo sbocco della cava" },
  "it/favara": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle colline dello zolfo, a est di Agrigento" },
  "it/floridia": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "nella piana dell'Anapo, dietro Siracusa" },
  "it/licata": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "alla foce del Salso, dove la piana tocca il canale di Sicilia" },
  "it/monreale": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sul fianco del monte Caputo, sopra la Conca d'Oro" },
  "it/niscemi": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle alture che chiudono a nord la piana di Gela" },
  "it/palma-di-montechiaro": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul terrazzo che scende ripido alla costa agrigentina" },
  "it/partinico": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "nella piana dello Jato, dietro il golfo di Castellammare" },
  "it/san-cataldo": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle alture nissene, nel mezzo esatto dell'isola" },

  // ── CHARGE 3: LA MURGIA, IL TAVOLIERE E IL SALENTO ──────────────────────────────────────
  "it/canosa-di-puglia": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul terrazzo che domina la valle dell'Ofanto" },
  "it/conversano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulle colline murgiane che guardano l'Adriatico" },
  "it/copertino": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nella piana salentina dei vigneti" },
  "it/francavilla-fontana": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sull'altopiano fra le Murge e il Salento" },
  "it/gioia-del-colle": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla sella piu alta delle Murge, a mezza via fra due mari" },
  "it/grottaglie": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul gradino murgiano sopra la piana di Taranto" },
  "it/lucera": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul colle isolato che domina il Tavoliere" },
  "it/manduria": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nella piana dei vigneti, dietro il litorale ionico" },
  "it/massafra": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul bordo della gravina, ai piedi delle Murge" },
  "it/modugno": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana retrostante Bari, al limite della murgia" },
  "it/mola-di-bari": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul litorale roccioso a sud-est del capoluogo" },
  "it/noicattaro": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia bassa dell'uva, fra Bari e la costa" },
  "it/putignano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia dei trulli, sopra le grotte carsiche" },
  "it/ruvo-di-puglia": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul gradino murgiano a monte della piana costiera" },
  "it/santeramo-in-colle": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul punto piu alto dell'alta murgia barese" },
  "it/terlizzi": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia bassa dei fiori, dietro Molfetta" },
  "it/triggiano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella cintura immediata a sud-est di Bari" },
  "it/san-giovanni-rotondo": { regione: "Puglia", clima: "temperato-fresco",
    quadro: "sul Gargano, nella conca sotto il monte Calvo" },

  // ── CHARGE 3: IL PIEMONTE DELLE COLLINE E DELLO SBOCCO DELLE VALLI ──────────────────────
  "it/alba": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "fra le Langhe e il Roero, sulla riva del Tanaro" },
  "it/bra": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sul terrazzo fra il Tanaro e le prime Langhe" },
  "it/carmagnola": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella pianura del Po a sud del capoluogo" },
  "it/casale-monferrato": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla riva del Po, dove il Monferrato finisce" },
  "it/chieri": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella conca collinare a sud-est di Torino" },
  "it/chivasso": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "dove la Dora Baltea raggiunge il Po" },
  "it/grugliasco": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sul terrazzo della cintura occidentale di Torino" },
  "it/ivrea": { regione: "Piemonte", clima: "temperato-fresco", vento: "il foehn",
    quadro: "allo sbocco della valle d'Aosta, sull'anfiteatro morenico" },
  "it/novi-ligure": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella piana dello Scrivia, davanti all'Oltregiogo" },
  "it/pinerolo": { regione: "Piemonte", clima: "temperato-fresco", vento: "il foehn",
    quadro: "allo sbocco delle valli valdesi, sul Chisone" },
  "it/tortona": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sullo Scrivia, dove la pianura incontra i colli tortonesi" },
  "it/venaria-reale": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sul Ceronda, alle porte nord-occidentali di Torino" },
  "it/mondovi": { regione: "Piemonte", clima: "temperato-fresco",
    quadro: "su due piani, fra la pianura cuneese e le prime Langhe" },
  "it/verbania": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sulla sponda occidentale del lago Maggiore, davanti alle isole Borromee" },

  // ── CHARGE 3: IL RESTO DELLA LISTA ──────────────────────────────────────────────────────
  "it/cantu": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulle colline della Brianza comasca, fra i due laghi" },
  "it/capannori": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana del Serchio, a oriente di Lucca" },
  "it/massarosa": { regione: "Toscana", clima: "mediterraneo",
    quadro: "fra il lago di Massaciuccoli e le colline versiliesi" },
  "it/formigine": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla pianura modenese, al piede della collina" },
  "it/scandiano": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulle prime colline reggiane, a monte della via Emilia" },
  "it/vignola": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Panaro, dove la collina modenese dei ciliegi finisce" },
  "it/san-lazzaro": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, dove Bologna finisce verso oriente" },
  "it/cisterna-di-latina": { regione: "Lazio", clima: "mediterraneo",
    quadro: "fra i Colli Albani e il margine della piana pontina" },
  "it/sora": { regione: "Lazio", clima: "temperato-fresco",
    quadro: "nella valle del Liri, fra i Simbruini e le Mainarde" },
  "it/san-dona-di-piave": { regione: "Veneto", clima: "temperato-subcontinentale",
    quadro: "sulla riva del Piave, nella bassa pianura bonificata" },
  "it/porto-santelpidio": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sul litorale fra la foce del Chienti e quella del Tenna" },
  "it/pomigliano-darco": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana a nord-est del Vesuvio, fra gli stabilimenti" },
  "it/santantimo": { regione: "Campania", clima: "mediterraneo",
    quadro: "nella piana fitta fra Aversa e il capoluogo" },
  // Nardo era l'UNICO comune vero rimasto nella lista, e l'ho trovato soltanto confrontando le
  // chiavi con gli slug della sitemap — leggendo l'elenco mi era sfuggito fra i settantadue
  // quartieri. E la ragione per cui quel confronto va rifatto a ogni lotto.
  "it/nardo": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nella piana salentina, a poca distanza dallo Ionio" },
  // ══ CHARGE 9 ═══════════════════════════════════════════════════════════════════════════════
  //
  // La fonte di questo lotto non e una raccolta nuova: sono i 413 slug rimasti dalla raccolta
  // degli hub dopo otto lotti. Li avevo scartati in blocco come frazioni, e sbagliavo — dentro
  // c'era l'intera Valle d'Aosta (43 comuni su 74) e mezza Basilicata. Lo scarto in blocco e
  // stato l'errore piu costoso di questo incarico: ha tenuto fuori 117 comuni per otto lotti.
  //
  // Prima di questo ho provato la strada dei collegamenti «nelle vicinanze», per riempire Veneto,
  // Calabria, Molise e Valle d'Aosta, che non hanno un hub regionale. Risultato: 52 slug raccolti,
  // zero nuovi. Quei collegamenti puntano alle citta GRANDI piu vicine, che erano gia tutte in
  // tabella — e Veneto, Calabria e Molise restano quindi scoperti, perche in questi 413 slug non
  // c'e un solo comune di quelle tre regioni.
  //
  // Verificato ogni luogo sulla pagina viva come nei lotti precedenti: 122 confermati su 180,
  // 62 respinti, 1 non misurato (francavilla-in-sinni, 503 tre volte — resta fuori ma NON e
  // respinto). Fra i respinti due categorie nette:
  //   · i doppi slug bilingui (casarsa-della-delizia-cjasarsa, kastelruth-ciastel-castelrotto,
  //     castheddu-castelsardo e altri 40) sono tutti noindex: sono gemelli delle chiavi che
  //     questa tabella ha gia, e li avevo lasciati fuori per non dare due descrizioni diverse
  //     allo stesso comune. La sonda lo conferma per conto suo.
  //   · sei comuni sotto la soglia di popolazione (porto-venere 3.400, cavriglia, monti,
  //     tornimparte, torricella-sicura, torrevecchia-teatina) e breuil-cervinia: noindex. Non
  //     sono frazioni e non sono errori, semplicemente non entrano nell'insieme indicizzabile.
  // Fuori anche oppido-lucano: il canonical porta a `potenza`, quindi quello slug non serve
  // Oppido Lucano affatto — e la ricaduta sul geocode, non una pagina del comune.
  //
  // ── CHARGE 9: VALLE D'AOSTA ─────────────────────────
  "it/arnad": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sul fondovalle della bassa valle, fra i vigneti e le cantine di stagionatura" },
  "it/arvier": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sul conoide dell'Enfer, dove la valle si stringe verso la Valdigne" },
  "it/aymavilles": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "all'imbocco della valle di Cogne, sopra i vigneti del Torrette" },
  "it/chambave": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "fra i vigneti del Moscato, sulla destra della Dora Baltea" },
  "it/charvensod": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sul versante soleggiato subito sopra Aosta" },
  "it/chatillon": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "allo sbocco della Valtournenche, sulla Dora Baltea" },
  "it/donnas": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "all'ingresso della valle, dove la strada romana taglia la roccia" },
  "it/fenis": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sotto il castello dai ballatoi di legno, sulla sinistra della Dora" },
  "it/gressan": { regione: "Valle d'Aosta", clima: "temperato-fresco", sci: true,
    quadro: "sul versante al sole di fronte ad Aosta, sotto i prati di Pila" },
  "it/hone": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sulla sinistra della Dora, di fronte al forte di Bard" },
  "it/issogne": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sulla destra della Dora, intorno al castello dal melograno" },
  "it/jovencan": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sui terrazzi al sole alla destra della Dora, vicino ad Aosta" },
  "it/montjovet": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "nella stretta della Dora fra Saint-Vincent e Verrès" },
  "it/nus": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "allo sbocco della valle di Saint-Barthélemy, sulla Dora Baltea" },
  "it/pollein": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sulla piana della Dora subito a valle di Aosta" },
  "it/pont-saint-martin": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "al ponte romano che apre la valle, allo sbocco della valle del Lys" },
  "it/pontey": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sul fondovalle fra Châtillon e Chambave" },
  "it/quart": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sui terrazzi a oriente di Aosta, alti sopra la Dora" },
  "it/saint-christophe": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sul ripiano dell'aeroporto, appena fuori Aosta" },
  "it/saint-marcel": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "dove il vallone delle vecchie miniere di rame scende sulla Dora" },
  "it/saint-pierre": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "fra i due castelli che guardano la piana di Aosta" },
  "it/saint-vincent": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sul versante al sole sopra la Dora, accanto alle terme" },
  "it/verres": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "allo sbocco della Val d'Ayas, sotto la rocca e la collegiata" },
  "it/villeneuve": { regione: "Valle d'Aosta", clima: "temperato-fresco",
    quadro: "sotto le rovine di Châtel-Argent, dove la valle si apre" },
  "it/antey-saint-andre": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "all'imbocco della Valtournenche, con il Cervino in fondo alla valle" },
  "it/ayas": { regione: "Valle d'Aosta", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "nella Val d'Ayas, sotto il versante italiano del Monte Rosa" },
  "it/brusson": { regione: "Valle d'Aosta", clima: "alpino", acqua: "lago", sci: true, vento: "il foehn",
    quadro: "nella conca della Val d'Ayas, intorno al lago di Brusson" },
  "it/challand-saint-anselme": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "nella bassa Val d'Ayas, sui terrazzi sopra l'Evançon" },
  "it/challand-saint-victor": { regione: "Valle d'Aosta", clima: "alpino", acqua: "lago", vento: "il foehn",
    quadro: "nella bassa Val d'Ayas, poco sopra il lago di Villa" },
  "it/champorcher": { regione: "Valle d'Aosta", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "in fondo al vallone di Champorcher, sotto la finestra di Dondena" },
  "it/cogne": { regione: "Valle d'Aosta", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "nella conca ai piedi del Gran Paradiso, davanti al prato di Sant'Orso" },
  "it/etroubles": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "sulla strada del Gran San Bernardo, nel vallone del Buthier" },
  "it/gaby": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "nella valle del Lys, fra i castagni e le prime abetaie" },
  "it/gignod": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "sulla salita del Gran San Bernardo, in vista della conca di Aosta" },
  "it/introd": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "dove si dividono le valli di Rhêmes e Valsavarenche" },
  "it/la-salle": { regione: "Valle d'Aosta", clima: "alpino", artEstero: true, vento: "il foehn",
    quadro: "sui terrazzi della Valdigne, in vista del Monte Bianco" },
  "it/lillianes": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "nella bassa valle del Lys, fra i terrazzamenti e i boschi" },
  "it/morgex": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "nella Valdigne, sotto i vigneti più alti d'Europa" },
  "it/pre-saint-didier": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "alle terme in fondo alla gola dell'Orrido, sotto il Monte Bianco" },
  "it/saint-nicolas": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "su un ripiano di prati alto sulla destra della valle" },
  "it/torgnon": { regione: "Valle d'Aosta", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "su un balcone di prati sopra la Valtournenche" },
  "it/valpelline": { regione: "Valle d'Aosta", clima: "alpino", vento: "il foehn",
    quadro: "all'imbocco della Valpelline, dove il Buthier scende verso Aosta" },
  "it/valtournenche": { regione: "Valle d'Aosta", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "nella valle che sale al Cervino, sopra la stretta di Châtillon" },

  // ── CHARGE 9: BASILICATA ─────────────────────────
  "it/atella": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "ai piedi del Vulture, dove nasce la fiumara di Atella" },
  "it/balvano": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "dove il Platano entra nelle gole, sotto l'Appennino lucano" },
  "it/banzi": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sull'altopiano fra il Bradano e il Basentello" },
  "it/bella": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulle colline fra il Melandro e l'Ofanto" },
  "it/brienza": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "intorno al castello che domina la valle del Pergola" },
  "it/calvello": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "ai piedi del Volturino, all'ingresso della val d'Agri" },
  "it/cancellara": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sui calanchi a settentrione di Potenza" },
  "it/castelluccio-inferiore": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "nella valle del Mercure, ai margini del Pollino" },
  "it/corleto-perticara": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sui crinali sopra la valle del Sauro" },
  "it/forenza": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulle colline del Vulture, in vista della fossa bradanica" },
  "it/grottole": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "fra i calanchi della collina materana" },
  "it/laurenzana": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sopra la gola del Serrapotamo, ai margini delle Dolomiti lucane" },
  "it/maratea": { regione: "Basilicata", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sotto il Redentore di San Biagio, sull'unico tratto tirrenico della regione" },
  "it/maschito": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulle colline del Vulture, in vista del Bradano" },
  "it/miglionico": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sul colle del castello del Malconsiglio, sopra il Bradano" },
  "it/montemilone": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "all'estremità settentrionale della regione, verso l'Ofanto" },
  "it/palazzo-san-gervasio": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sul confine pugliese, fra il Bradano e le murge" },
  "it/pescopagano": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale verso l'Irpinia, in alto sull'Ofanto" },
  "it/pietragalla": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale dei palmenti scavati nel tufo, a nord di Potenza" },
  "it/pignola": { regione: "Basilicata", clima: "temperato-fresco", acqua: "lago",
    quadro: "accanto al Pantano, sotto il monte Li Foi" },
  "it/pomarico": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "su un balcone di argilla sopra il Basento" },
  "it/ripacandida": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulle colline del Vulture, sopra la fiumara di Atella" },
  "it/rotondella": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "su un colle tondo che guarda la piana ionica" },
  "it/ruoti": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulle alture fra Avigliano e il Marmo Platano" },
  "it/salandra": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sul costone fra il Basento e la Salandrella" },
  "it/san-chirico-nuovo": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulle colline fra Tricarico e la fossa bradanica" },
  "it/san-mauro-forte": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale sopra la Salandrella, intorno alla torre normanna" },
  "it/satriano-di-lucania": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "ai piedi del monte Carmine, nella valle del Melandro" },
  "it/scanzano-jonico": { regione: "Basilicata", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "nella piana ionica, dietro il cordone di dune" },
  "it/senise": { regione: "Basilicata", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sopra l'invaso di Monte Cotugno, dove il Sinni è stato sbarrato" },
  "it/spinoso": { regione: "Basilicata", clima: "temperato-fresco", acqua: "lago",
    quadro: "sopra il lago del Pertusillo, in val d'Agri" },
  "it/stigliano": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "in alto sui calanchi fra il Sauro e il Cavone" },
  "it/tolve": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sui crinali ventosi a oriente di Potenza" },
  "it/tramutola": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "fra le sorgenti della val d'Agri, sotto il monte Castello" },
  "it/trecchina": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "nella conca fra Maratea e il Lagonegrese" },
  "it/vaglio-basilicata": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sull'altopiano di Serra, alto sopra la valle del Basento" },
  "it/valsinni": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sulla rupe del castello di Isabella Morra, sopra il Sinni" },
  "it/vietri-di-potenza": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "all'imbocco della valle del Platano, verso la Campania" },

  // ── CHARGE 9: LIGURIA ─────────────────────────
  "it/albisola-superiore": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "dove il Sansobbia arriva al mare, fra le fornaci di ceramica" },
  "it/albissola-marina": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla passeggiata degli artisti, a ponente di Savona" },
  "it/arcola": { regione: "Liguria", clima: "temperato-sublitoraneo",
    quadro: "su un colle della val di Magra, sopra la piana di Sarzana" },
  "it/camporosso": { regione: "Liguria", clima: "mediterraneo", vento: "il libeccio",
    quadro: "nella valle del Nervia, alle spalle di Ventimiglia" },
  "it/casella": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "nella valle Scrivia, al capolinea del trenino di Casella" },
  "it/ceranesi": { regione: "Liguria", clima: "temperato-sublitoraneo",
    quadro: "sui crinali sopra Genova, sotto il santuario della Guardia" },

  // ── CHARGE 9: UMBRIA ─────────────────────────
  "it/arrone": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "sulla rupe della Valnerina, a monte della cascata delle Marmore" },
  "it/attigliano": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulla riva del Tevere, al confine con il Lazio" },
  "it/avigliano-umbro": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulle colline fra Amelia e Todi, accanto alla foresta fossile" },
  "it/campello-sul-clitunno": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "accanto alle fonti del Clitunno, sotto il monte Serano" },
  "it/castel-giorgio": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "sull'altopiano dell'Alfina, a ponente di Orvieto" },
  "it/giano-dellumbria": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul fianco dei monti Martani, fra gli oliveti" },
  "it/marsciano": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Nestore, a mezza strada fra Perugia e Todi" },
  "it/porano": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul tufo a mezzogiorno di Orvieto" },
  "it/san-giustino": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nell'alta valle del Tevere, al confine toscano" },
  "it/stroncone": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "sul colle fortificato a mezzogiorno di Terni" },

  // ── CHARGE 9: ABRUZZO ─────────────────────────
  "it/balsorano": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella valle del Liri, dove l'Abruzzo tocca il Lazio" },
  "it/cepagatti": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sulle colline fra Chieti e la valle del Pescara" },
  "it/santegidio-alla-vibrata": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "nella valle della Vibrata, sul confine con le Marche" },

  // ── CHARGE 9: TOSCANA ─────────────────────────
  "it/castelfranco-di-sotto": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana dell'Arno, nel distretto delle concerie" },
  "it/lastra-a-signa": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sull'Arno subito a ponente di Firenze" },
  "it/monte-argentario": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sul promontorio legato alla terraferma dai tomboli" },
  "it/vaiano": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella val di Bisenzio, a monte di Prato" },

  // ── CHARGE 9: LAZIO ─────────────────────────
  "it/artena": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sul fianco dei monti Lepini, sopra la valle del Sacco" },

  // ── CHARGE 9: MARCHE ─────────────────────────
  "it/camerino": { regione: "Marche", clima: "temperato-fresco",
    quadro: "sul crinale alto fra il Chienti e il Potenza" },
  "it/gabicce-mare": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "dove il colle di San Bartolo cade sull'Adriatico" },

  // ── CHARGE 9: SICILIA ─────────────────────────
  "it/capo-dorlando": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sul capo che sporge nel Tirreno, sotto i Nebrodi" },
  "it/porto-empedocle": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "al porto sotto Agrigento, in vista della Scala dei Turchi" },

  // ── CHARGE 9: CAMPANIA ─────────────────────────
  "it/san-nicola-la-strada": { regione: "Campania", clima: "mediterraneo",
    quadro: "sulla piana casertana, ai margini del parco della Reggia" },
  "it/santanastasia": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul versante settentrionale del Vesuvio, sotto il monte Somma" },

  // ── CHARGE 9: PUGLIA ─────────────────────────
  "it/valenzano": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulla prima murgia alle spalle di Bari" },

  // ── CHARGE 9: PIEMONTE ─────────────────────────
  "it/saluzzo": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "ai piedi del Monviso, dove la pianura incontra le valli del Po" },

  // ── CHARGE 9: EMILIA-ROMAGNA ─────────────────────────
  "it/novellara": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa reggiana, intorno alla rocca dei Gonzaga" },

  // ── CHARGE 9: TRENTINO-ALTO ADIGE ─────────────────────────
  "it/lagundo": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "alla confluenza dell'Adige e del Passirio, a ponente di Merano" },
  "it/ora": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "nella Bassa Atesina, sulla destra dell'Adige" },
  "it/renon": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "sull'altopiano sopra la conca di Bolzano, fra le piramidi di terra" },
  // ── CHARGE 8: FRIULI-VENEZIA GIULIA ─────────────────────────────────────────────
  "it/aviano": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "ai piedi del Cansiglio, dove la pianura friulana comincia" },
  "it/azzano-decimo": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella bassa pianura pordenonese, fra i magredi e le risorgive" },
  "it/brugnera": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura del Livenza, nel distretto del mobile" },
  "it/buia": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sulle collinette moreniche a nord di Udine" },
  "it/caneva": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sotto il gradino del Cansiglio, al confine veneto" },
  "it/casarsa-della-delizia": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sui magredi del Tagliamento, nella pianura pordenonese" },
  "it/cervignano-del-friuli": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "nella bassa friulana, fra le risorgive e la laguna" },
  "it/cividale-del-friuli": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "dove il Natisone esce dalle valli, sotto il Collio" },
  "it/codroipo": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura fra il Tagliamento e lo Stella" },
  "it/cordenons": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sui magredi del Noncello, alle porte di Pordenone" },
  "it/cormons": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", vento: "la bora",
    quadro: "ai piedi del monte Quarin, nel Collio dei vigneti" },
  "it/fagagna": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sulle colline moreniche a ponente di Udine" },
  "it/fiume-veneto": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura delle risorgive, a sud di Pordenone" },
  "it/gemona": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "allo sbocco del Tagliamento dalla Carnia" },
  "it/gradisca-disonzo": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", vento: "la bora",
    quadro: "dentro le mura sulla riva destra dell'Isonzo" },
  "it/grado": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", acqua: "mare", vento: "la bora",
    quadro: "sull'isola in fondo alla laguna, fra il mare e i canali" },
  "it/latisana": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sul basso Tagliamento, a monte della laguna" },
  "it/majano": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sulle colline moreniche del medio Friuli" },
  "it/maniago": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "ai piedi delle Prealpi Carniche, allo sbocco della val Colvera" },
  "it/manzano": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sul Natisone, nel distretto della sedia" },
  "it/martignacco": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura a ponente di Udine" },
  "it/mortegliano": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella bassa pianura friulana, sotto il campanile più alto" },
  "it/muggia": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", acqua: "mare", vento: "la bora",
    quadro: "sull'ultima baia italiana prima dell'Istria" },
  "it/pagnacco": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sulle colline a nord di Udine" },
  "it/pasian-di-prato": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura immediatamente a ponente di Udine" },
  "it/porcia": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura del Noncello, a ponente di Pordenone" },
  "it/prata-di-pordenone": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura del Livenza, al confine veneto" },
  "it/reana-del-rojale": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sul Torre, dove la pianura incontra le Prealpi Giulie" },
  "it/remanzacco": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura fra Udine e il Natisone" },
  "it/ronchi-dei-legionari": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", vento: "la bora",
    quadro: "nella piana fra il Carso e la foce dell'Isonzo" },
  "it/roveredo-in-piano": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sui magredi a nord di Pordenone" },
  "it/sacile": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sulle due rive del Livenza, al confine col Veneto" },
  "it/san-daniele-del-friuli": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sul colle morenico sopra il Tagliamento, dove il prosciutto asciuga" },
  "it/san-giorgio-di-nogaro": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "nella bassa friulana, sul canale che porta alla laguna" },
  "it/san-vito-al-tagliamento": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sulla riva destra del Tagliamento, nella bassa pordenonese" },
  "it/spilimbergo": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "sul terrazzo che domina i magredi del Tagliamento" },
  "it/staranzano": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", vento: "la bora",
    quadro: "fra la foce dell'Isonzo e il golfo di Panzano" },
  "it/talmassons": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella bassa friulana, sulla linea delle risorgive" },
  "it/tarcento": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "allo sbocco della valle del Torre, sotto le Prealpi" },
  "it/tavagnacco": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura subito a nord di Udine" },
  "it/tolmezzo": { regione: "Friuli-Venezia Giulia", clima: "alpino",
    quadro: "nel cuore della Carnia, dove il But incontra il Tagliamento" },
  "it/tricesimo": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "sulla soglia morenica a nord di Udine" },
  "it/basiliano": { regione: "Friuli-Venezia Giulia", clima: "temperato-subcontinentale",
    quadro: "nella pianura asciutta del medio Friuli" },
  "it/montereale-valcellina": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo",
    quadro: "dove il Cellina esce dalla sua forra" },
  "it/lignano-sabbiadoro": { regione: "Friuli-Venezia Giulia", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla penisola di sabbia fra la laguna e il mare" },

  // ── CHARGE 8: TRENTINO-ALTO ADIGE ─────────────────────────────────────────────
  "it/ala": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "l'ora del Garda",
    quadro: "nella valle dell'Adige, sotto le pareti del Baldo" },
  "it/aldeno": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "sulla destra Adige, fra Trento e Rovereto" },
  "it/arco": { regione: "Trentino-Alto Adige", clima: "temperato-sublitoraneo", vento: "l'ora del Garda",
    quadro: "nella valle del Sarca, a poca distanza dal Garda" },
  "it/baselga-di-pine": { regione: "Trentino-Alto Adige", clima: "alpino", acqua: "lago",
    quadro: "sull'altopiano di Pine, intorno al lago di Serraia" },
  "it/borgo-valsugana": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "nella Valsugana, sulla riva del Brenta" },
  "it/bressanone": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "dove la Rienza confluisce nell'Isarco" },
  "it/caldonazzo": { regione: "Trentino-Alto Adige", clima: "alpino", acqua: "lago",
    quadro: "all'estremita del lago omonimo, in Valsugana" },
  "it/cles": { regione: "Trentino-Alto Adige", clima: "alpino", acqua: "lago",
    quadro: "sul terrazzo sopra il lago di Santa Giustina, in val di Non" },
  "it/egna": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "nella bassa atesina, sulla via del vino" },
  "it/laives": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "nella conca a sud di Bolzano, fra l'Adige e il Monte" },
  "it/lana": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "sul conoide ai piedi del Monte San Vigilio, presso Merano" },
  "it/lavis": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "dove l'Avisio entra nell'Adige, a nord di Trento" },
  "it/levico-terme": { regione: "Trentino-Alto Adige", clima: "alpino", acqua: "lago",
    quadro: "sulla sponda del lago omonimo, in Valsugana" },
  "it/mezzocorona": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "ai piedi della Rocca, nella piana rotaliana" },
  "it/mezzolombardo": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "nella piana rotaliana, dove il Noce entra nell'Adige" },
  "it/mori": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "l'ora del Garda",
    quadro: "nella valle del Cameras, fra l'Adige e il Garda" },
  "it/pergine-valsugana": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "sulla soglia fra la valle dell'Adige e la Valsugana" },
  "it/predazzo": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "dove il Travignolo entra nell'Avisio, in val di Fiemme" },
  "it/silandro": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "nella val Venosta, la valle più asciutta delle Alpi italiane" },
  "it/tione-di-trento": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "nelle Giudicarie, dove il Sarca raccoglie la val Rendena" },
  "it/volano": { regione: "Trentino-Alto Adige", clima: "alpino",
    quadro: "sulla destra Adige, ai piedi del Becco di Filadonna" },
  "it/naturno": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "all'imbocco della val Senales, in bassa Venosta" },

  // ── CHARGE 8: SARDEGNA ─────────────────────────────────────────────
  "it/arbus": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sul versante interno della Costa Verde, sotto il Linas" },
  "it/cabras": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sullo stagno omonimo, nel Sinis" },
  "it/capoterra": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "fra i monti di Santa Barbara e la laguna di Santa Gilla" },
  "it/carloforte": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sull'isola di San Pietro, nel Sulcis" },
  "it/decimomannu": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "nella piana del Campidano, sul Rio Mannu" },
  "it/dolianova": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nel Parteolla, fra i colli e la piana" },
  "it/domusnovas": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "ai piedi del Marganai, nell'Iglesiente" },
  "it/dorgali": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "fra il Supramonte e il golfo di Orosei" },
  "it/elmas": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sulla sponda settentrionale dello stagno di Santa Gilla" },
  "it/gonnosfanadiga": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "ai piedi del monte Linas, nel Medio Campidano" },
  "it/guspini": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "fra il Linas e la piana del Campidano" },
  "it/ittiri": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sull'altopiano del Logudoro, a sud di Sassari" },
  "it/macomer": { regione: "Sardegna", clima: "temperato-fresco", vento: "il maestrale",
    quadro: "sull'altopiano di Campeda, al centro dell'isola" },
  "it/maracalagonis": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "fra i monti dei Sette Fratelli e la piana cagliaritana" },
  "it/monserrato": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana immediatamente a nord di Cagliari" },
  "it/oliena": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "ai piedi della parete del Corrasi, in Barbagia" },
  "it/ossi": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "nella valle del Logudoro, a sud di Sassari" },
  "it/ozieri": { regione: "Sardegna", clima: "temperato-fresco",
    quadro: "nella conca del Logudoro, sotto il monte Acuto" },
  "it/porto-torres": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "in fondo al golfo dell'Asinara, alla foce del Rio Mannu" },
  "it/quartucciu": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "fra lo stagno di Molentargius e la piana" },
  "it/samassi": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana del Campidano, sul Flumini Mannu" },
  "it/san-gavino-monreale": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nel Campidano meridionale, fra le miniere e i campi" },
  "it/san-sperate": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana del Campidano, fra i murales e gli orti" },
  "it/sanluri": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nel Campidano, intorno al castello di Eleonora" },
  "it/santantioco": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sull'isola collegata da un istmo, nel Sulcis" },
  "it/sennori": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sul versante della Romangia che guarda il golfo dell'Asinara" },
  "it/serramanna": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nel Campidano centrale, in mezzo ai campi di grano" },
  "it/sestu": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana a nord di Cagliari, fra gli orti" },
  "it/settimo-san-pietro": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nel Parteolla, ai piedi dei colli" },
  "it/siniscola": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "fra il monte Albo e il litorale della Caletta" },
  "it/sinnai": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "ai piedi dei monti dei Sette Fratelli" },
  "it/sorso": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "sulla Romangia, fra Sassari e il golfo dell'Asinara" },
  "it/terralba": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "nella piana bonificata di Arborea, dietro il golfo di Oristano" },
  "it/tortoli": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana dell'Ogliastra, dietro il porto di Arbatax" },
  "it/uta": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana del Cixerri, a ponente della laguna" },
  "it/villacidro": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "ai piedi del Linas, dove le cascate scendono al Campidano" },
  "it/villasor": { regione: "Sardegna", clima: "mediterraneo",
    quadro: "nella piana del Campidano, intorno al castello Siviller" },

  // ── CHARGE 8: SICILIA ─────────────────────────────────────────────
  "it/aci-castello": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla rupe basaltica a picco sullo Ionio" },
  "it/barrafranca": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle alture degli Erei, nel centro dell'isola" },
  "it/belpasso": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sul versante sud-occidentale dell'Etna, sopra la piana" },
  "it/bronte": { regione: "Sicilia", clima: "temperato-fresco",
    quadro: "sul fianco occidentale dell'Etna, fra i pistacchi e la lava" },
  "it/carlentini": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sul terrazzo sopra la piana di Catania, presso Leontinoi" },
  "it/francofonte": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "nella conca degli agrumi, fra gli Erei e la piana" },
  "it/grammichele": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sull'altopiano ibleo, nella pianta esagonale del Settecento" },
  "it/ispica": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sul ciglio della cava, nell'estremo sud ibleo" },
  "it/leonforte": { regione: "Sicilia", clima: "temperato-fresco",
    quadro: "sul crinale degli Erei, sopra la valle del Dittaino" },
  "it/menfi": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulle colline dei vigneti, dietro la costa di Porto Palo" },
  "it/misilmeri": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "nella valle dell'Eleuterio, dietro la Conca d'Oro" },
  "it/pachino": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulla punta sud-orientale dell'isola, fra le serre" },
  "it/palagonia": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "nella piana degli agrumi, ai piedi degli Erei" },
  "it/pedara": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "a mezza costa sul fianco meridionale dell'Etna" },
  "it/piazza-armerina": { regione: "Sicilia", clima: "temperato-fresco",
    quadro: "sulle alture degli Erei, sopra la villa del Casale" },
  "it/raffadali": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulle colline a ponente di Agrigento" },
  "it/ravanusa": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulle alture fra il Salso e il Gela" },
  "it/ribera": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulla piana degli aranci, fra il Verdura e il Platani" },
  "it/rosolini": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sull'altopiano ibleo meridionale, fra le cave" },
  "it/scordia": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "nella piana del Catanese, fra gli agrumeti" },
  "it/tremestieri-etneo": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulla colata lavica fra Catania e Mascalucia" },
  "it/villabate": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sulla piana a oriente di Palermo" },

  // ── CHARGE 8: PUGLIA ─────────────────────────────────────────────
  "it/acquaviva-delle-fonti": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia delle doline, sopra la piana barese" },
  "it/adelfia": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia bassa, fra Bari e Casamassima" },
  "it/capurso": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella cintura immediata a sud di Bari" },
  "it/carovigno": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sul gradino murgiano sopra la costa di Torre Guaceto" },
  "it/casamassima": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia a sud di Bari, fra i muri tinti di azzurro" },
  "it/casarano": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nel Salento meridionale, fra le serre e lo Ionio" },
  "it/castellana": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul gradino murgiano, sopra le grotte" },
  "it/castellaneta": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul bordo della gravina, fra la murgia e lo Ionio" },
  "it/ceglie-messapica": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulle serre della murgia salentina" },
  "it/galatina": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nel cuore del Salento, fra i due mari" },
  "it/galatone": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nel Salento occidentale, dietro il golfo di Gallipoli" },
  "it/ginosa": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul ciglio della gravina, sopra la piana ionica" },
  "it/giovinazzo": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul porto naturale fra Bari e Molfetta" },
  "it/laterza": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul bordo della gravina più profonda della murgia" },
  "it/latiano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana del Salento settentrionale" },
  "it/maglie": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nel mezzo del Salento, sullo snodo delle strade" },
  "it/oria": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul colle che domina la piana messapica" },
  "it/orta-nova": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul Tavoliere, fra i campi di grano" },
  "it/palagiano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana degli agrumi fra Taranto e la murgia" },
  "it/palo-del-colle": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia bassa, a monte di Bari" },
  "it/rutigliano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia dell'uva da tavola, dietro il litorale" },
  "it/san-ferdinando-di-puglia": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul Tavoliere, fra l'Ofanto e il litorale" },
  "it/san-giorgio-ionico": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla piana a oriente di Taranto" },
  "it/san-nicandro-garganico": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul gradino del Gargano, sopra i laghi costieri" },
  "it/san-vito-dei-normanni": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla piana fra la murgia e il litorale brindisino" },
  "it/sava": { regione: "Puglia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "nella piana del primitivo, fra Manduria e Francavilla" },
  "it/squinzano": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana a nord di Lecce, fra i vigneti" },
  "it/statte": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul bordo delle gravine, a monte di Taranto" },
  "it/torremaggiore": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sull'alto Tavoliere, fra il Fortore e il Candelaro" },
  "it/trepuzzi": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana a nord di Lecce" },
  "it/trinitapoli": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul Tavoliere, presso le saline di Margherita" },
  "it/veglie": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella piana del Salento settentrionale, fra i vigneti" },
  "it/noci": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sulla murgia dei trulli, fra le querce" },

  // ── CHARGE 8: BASILICATA ─────────────────────────────────────────────
  "it/melfi": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "ai piedi del monte Vulture, sul suo versante settentrionale" },
  "it/venosa": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sull'altopiano fra il Vulture e la fossa bradanica" },
  "it/rionero-in-vulture": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul fianco del Vulture, sopra i laghi di Monticchio" },
  "it/rapolla": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul versante orientale del Vulture, fra le terme" },
  "it/barile": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul fianco del Vulture, fra i vigneti dell'Aglianico" },
  "it/lavello": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "nella valle dell'Ofanto, al confine con la Puglia" },
  "it/avigliano": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale fra il Basento e il Vulture" },
  "it/bernalda": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "sul terrazzo sopra la piana metapontina" },
  "it/policoro": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "nella piana del Sinni, dietro il litorale ionico" },
  "it/pisticci": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "sui calanchi argillosi sopra la valle del Basento" },
  "it/ferrandina": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sul crinale che domina la valle del Basento" },
  "it/montalbano-jonico": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "sul ciglio dei calanchi, sopra la valle dell'Agri" },
  "it/montescaglioso": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "sul colle fra la Murgia materana e il Bradano" },
  "it/irsina": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sul colle che domina la fossa bradanica" },
  "it/tricarico": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale fra il Basento e il Bradano" },
  "it/grassano": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sul colle sopra la valle del Basento" },
  "it/lagonegro": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "ai piedi del monte Sirino, sulla sella appenninica" },
  "it/lauria": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "nella valle del Noce, fra il Sirino e il Pollino" },
  "it/latronico": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul versante lucano del Pollino, fra le terme" },
  "it/rotonda": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "nella valle del Mercure, dentro il massiccio del Pollino" },
  "it/tursi": { regione: "Basilicata", clima: "mediterraneo",
    quadro: "sui calanchi fra l'Agri e il Sinni" },
  "it/moliterno": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale fra la val d'Agri e il Sauro" },
  "it/viggiano": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul fianco del monte di Viggiano, sopra la val d'Agri" },
  "it/marsico-nuovo": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "all'imbocco della val d'Agri, sotto il Volturino" },
  "it/picerno": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul crinale fra il Melandro e il Basento" },
  "it/tito": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "nella conca a ponente di Potenza" },
  "it/muro-lucano": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sul fianco scosceso sopra la gola incisa dal torrente" },
  "it/genzano-di-lucania": { regione: "Basilicata", clima: "temperato-sublitoraneo",
    quadro: "sull'altopiano della fossa bradanica" },
  "it/accettura": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "nel bosco di Montepiano, fra il Basento e il Sauro" },
  "it/acerenza": { regione: "Basilicata", clima: "temperato-fresco",
    quadro: "sulla rupe che domina la valle del Bradano" },

  // ── CHARGE 8: CALABRIA ─────────────────────────────────────────────
  "it/filadelfia": { regione: "Calabria", clima: "temperato-sublitoraneo",
    quadro: "sul terrazzo che guarda il golfo di Sant'Eufemia" },
  // ── CHARGE 7: MARCHE ─────────────────────────────────────────────
  "it/agugliano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sulle colline a monte di Ancona" },
  "it/appignano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sui colli maceratesi, fra il Potenza e il Fiastra" },
  "it/cagli": { regione: "Marche", clima: "temperato-fresco",
    quadro: "nella conca fra il Catria e il Nerone" },
  "it/camerano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle alle spalle del Conero, sopra le grotte" },
  "it/castel-di-lama": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Tronto, a monte di Ascoli" },
  "it/castelfidardo": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra il Musone e l'Aspio, sopra la piana di Osimo" },
  "it/castelraimondo": { regione: "Marche", clima: "temperato-fresco",
    quadro: "dove il Potenza esce dalla gola appenninica" },
  "it/chiaravalle": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "nella piana dell'Esino, a monte della foce" },
  "it/cingoli": { regione: "Marche", clima: "temperato-fresco",
    quadro: "sul balcone che guarda dai Sibillini all'Adriatico" },
  "it/corridonia": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Chienti e il Fiastra" },
  "it/cupra-marittima": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla costa fra il borgo alto e la spiaggia" },
  "it/cupramontana": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sui colli del Verdicchio, sopra la valle dell'Esino" },
  "it/fermignano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul Metauro, a valle di Urbino" },
  "it/filottrano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra la valle del Musone e quella dell'Esino" },
  "it/fossombrone": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "dove il Metauro taglia la gola del Furlo" },
  "it/martinsicuro": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla riva destra del Tronto, al confine con l'Abruzzo" },
  "it/matelica": { regione: "Marche", clima: "temperato-fresco",
    quadro: "nella conca alta dell'Esino, fra due dorsali appenniniche" },
  "it/mogliano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra il Fiastra e l'Ete Morto" },
  "it/mondolfo": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Cesano e il litorale" },
  "it/monte-san-giusto": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra il Chienti e l'Asola" },
  "it/monte-urano": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Tenna e l'Ete, nel distretto della calzatura" },
  "it/montegranaro": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sui colli fra il Tenna e l'Ete Vivo" },
  "it/osimo": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Musone e l'Aspio, dietro il Conero" },
  "it/ostra": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle sopra la valle del Misa" },
  "it/pergola": { regione: "Marche", clima: "temperato-fresco",
    quadro: "nella valle del Cesano, sotto il monte Catria" },
  "it/polverigi": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sui colli fra Ancona e la valle dell'Esino" },
  "it/porto-san-giorgio": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sul litorale fra il Tenna e l'Ete, davanti al porto" },
  "it/potenza-picena": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle a monte della foce del Potenza" },
  "it/san-severino-marche": { regione: "Marche", clima: "temperato-fresco",
    quadro: "nella valle del Potenza, sotto i monti di San Vicino" },
  "it/santa-maria-nuova": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra l'Esino e il Musone" },
  "it/santangelo-in-vado": { regione: "Marche", clima: "temperato-fresco",
    quadro: "nell'alta valle del Metauro, sotto l'Alpe della Luna" },
  "it/santelpidio-a-mare": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle che guarda la foce del Tenna" },
  "it/sassoferrato": { regione: "Marche", clima: "temperato-fresco",
    quadro: "dove il Sentino incontra il Marecchia appenninico, sotto il Catria" },
  "it/tolentino": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul Chienti, a mezza strada fra i Sibillini e il mare" },
  "it/urbania": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "nell'alta valle del Metauro, dentro l'ansa del fiume" },

  // ── CHARGE 7: ABRUZZO ─────────────────────────────────────────────
  "it/alba-adriatica": { regione: "Abruzzo", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulla spiaggia fra il Vibrata e il Salinello" },
  "it/atessa": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra il Sangro e l'Osento" },
  "it/atri": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sul colle sopra i calanchi, in vista del Gran Sasso e del mare" },
  "it/capistrello": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "dove il Liri esce dalla conca del Fucino" },
  "it/cappelle-sul-tavo": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sulla riva del Tavo, nei colli vestini" },
  "it/carsoli": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella piana del Turano, sotto i monti Carseolani" },
  "it/castel-di-sangro": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nell'alta valle del Sangro, fra la Maiella e le Mainarde" },
  "it/castel-frentano": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli frentani, fra il Sangro e l'Aventino" },
  "it/celano": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "sul colle che domina la piana del Fucino" },
  "it/civitella-roveto": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella valle Roveto, lungo il corso del Liri" },
  "it/corropoli": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Vibrata, a monte della costa" },
  "it/cupello": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli del Vastese, a monte del litorale" },
  "it/fossacesia": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "sul promontorio della costa dei trabocchi" },
  "it/francavilla-al-mare": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla spiaggia a sud della foce del Pescara" },
  "it/giulianova": { regione: "Abruzzo", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "fra il borgo alto e il lungomare, alla foce del Tordino" },
  "it/guardiagrele": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "sul fianco orientale della Maiella" },
  "it/lettomanoppello": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "sulle pendici settentrionali della Maiella" },
  "it/loreto-aprutino": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli dell'olio, fra il Tavo e il Fino" },
  "it/luco-dei-marsi": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "sul bordo meridionale del Fucino prosciugato" },
  "it/montorio-al-vomano": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "dove il Vomano esce dal Gran Sasso" },
  "it/mosciano-santangelo": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli fra il Tordino e il Salinello" },
  "it/nereto": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Vibrata, al confine marchigiano" },
  "it/notaresco": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra il Vomano e il Tordino" },
  "it/orsogna": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli fra il Moro e l'Alento, davanti alla Maiella" },
  "it/paglieta": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sul colle sopra la foce del Sangro" },
  "it/penne": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli del Fino, davanti al Gran Sasso" },
  "it/pescina": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "all'imbocco della valle del Giovenco, sul Fucino" },
  "it/pianella": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli vestini, fra il Tavo e il Nora" },
  "it/pineto": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla spiaggia della pineta, davanti alla torre di Cerrano" },
  "it/pizzoli": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella valle dell'Aterno, sotto i monti della Laga" },
  "it/popoli": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "dove le sorgenti del Pescara escono dalla montagna" },
  "it/pratola-peligna": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella conca peligna, fra la Maiella e il Morrone" },
  "it/raiano": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "all'imbocco delle gole del Sagittario" },
  "it/roseto-degli-abruzzi": { regione: "Abruzzo", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sul litorale alla foce del Vomano" },
  "it/san-salvo": { regione: "Abruzzo", clima: "mediterraneo",
    quadro: "sul terrazzo sopra il litorale, al confine col Molise" },
  "it/scerni": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli fra il Sinello e l'Osento" },
  "it/silvi": { regione: "Abruzzo", clima: "mediterraneo", acqua: "mare",
    quadro: "fra il borgo alto e la spiaggia, sotto il colle" },
  "it/spoltore": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli a monte di Pescara" },
  "it/sulmona": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella conca peligna, chiusa dalla Maiella e dal Morrone" },
  "it/tagliacozzo": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "all'imbocco della valle del Imele, sotto i monti Carseolani" },
  "it/tollo": { regione: "Abruzzo", clima: "temperato-sublitoraneo",
    quadro: "sui colli dei vigneti teatini" },
  "it/torino-di-sangro": { regione: "Abruzzo", clima: "mediterraneo",
    quadro: "sul terrazzo che scende alla costa dei trabocchi" },
  "it/torre-de-passeri": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "nella valle del Pescara, sotto il Morrone" },
  "it/trasacco": { regione: "Abruzzo", clima: "temperato-fresco",
    quadro: "sulla sponda meridionale del Fucino prosciugato" },

  // ── CHARGE 7: EMILIA-ROMAGNA ─────────────────────────────────────────────
  "it/alfonsine": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa romagnola, fra il Senio e il Reno" },
  "it/anzola-dellemilia": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, a ponente di Bologna" },
  "it/bagnacavallo": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa fra il Senio e il Lamone" },
  "it/bellaria-igea-marina": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sulle due rive dell'Uso, sulla riviera" },
  "it/budrio": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura a nord-est di Bologna, sull'Idice" },
  "it/castel-maggiore": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Navile, alle porte settentrionali di Bologna" },
  "it/castel-san-giovanni": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura piacentina, fra il Po e i colli" },
  "it/castel-san-pietro-terme": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, dove il Sillaro lascia i colli" },
  "it/castelfranco-emilia": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, fra Modena e Bologna" },
  "it/castellarano": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Secchia, dove la collina reggiana si apre" },
  "it/castelnovo-nemonti": { regione: "Emilia-Romagna", clima: "temperato-fresco",
    quadro: "sotto la pietra di Bismantova, nell'Appennino reggiano" },
  "it/castelnuovo-rangone": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura modenese, sul Guerro" },
  "it/castenaso": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sull'Idice, nella pianura a est di Bologna" },
  "it/cattolica": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sull'ultimo tratto di riviera prima delle Marche" },
  "it/cavriago": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura reggiana, a ponente del Crostolo" },
  "it/cento": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Reno, nella bassa fra Ferrara e Modena" },
  "it/cesenatico": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "intorno al porto canale, sulla riviera" },
  "it/comacchio": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "fra i ponti e le valli salmastre del delta" },
  "it/copparo": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa ferrarese, fra il Po e il Volano" },
  "it/correggio": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura reggiana, a nord della via Emilia" },
  "it/crevalcore": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa bolognese, verso il Panaro" },
  "it/finale-emilia": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Panaro, all'estremita della bassa modenese" },
  "it/fiorano": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Secchia, nel distretto della ceramica" },
  "it/fiorenzuola-darda": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, nella pianura piacentina" },
  "it/forlimpopoli": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, fra Forli e Cesena" },
  "it/gambettola": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura fra il Rubicone e il Pisciatello" },
  "it/guastalla": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla riva destra del Po, nella bassa reggiana" },
  "it/lugo": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa romagnola, fra il Senio e il Santerno" },
  "it/maranello": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "ai piedi della collina modenese, sul Tiepido" },
  "it/massa-lombarda": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa fra il Sillaro e il Santerno" },
  "it/mirandola": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nel mezzo della bassa modenese, lontano da ogni collina" },
  "it/molinella": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa bolognese, fra l'Idice e il Reno" },
  "it/montecchio-emilia": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sull'Enza, nella pianura reggiana" },
  "it/noceto": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura parmense, a ponente della città" },
  "it/nonantola": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura modenese, intorno all'abbazia" },
  "it/ozzano-dellemilia": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, dove i colli bolognesi finiscono" },
  "it/pavullo-nel-frignano": { regione: "Emilia-Romagna", clima: "temperato-fresco",
    quadro: "sull'altopiano del Frignano, nell'Appennino modenese" },
  "it/pianoro": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella valle dello Savena, sotto i colli bolognesi" },
  "it/rubiera": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sulla via Emilia, dove il Secchia la attraversa" },
  "it/salsomaggiore-terme": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella valle del Ghiara, ai piedi della collina parmense" },
  "it/san-giovanni-in-persiceto": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura a nord-ovest di Bologna" },
  "it/san-mauro-pascoli": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Rubicone, nel distretto della calzatura" },
  "it/san-pietro-in-casale": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella bassa a nord di Bologna, verso il Reno" },
  "it/santarcangelo": { regione: "Emilia-Romagna", clima: "temperato-sublitoraneo",
    quadro: "sul colle Giove, sopra la pianura di Rimini" },
  "it/santilario-denza": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sull'Enza, al confine fra il reggiano e il parmense" },
  "it/savignano-sul-rubicone": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "dove la via Emilia scavalca il Rubicone" },
  "it/soliera": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "nella pianura a nord di Modena, sul Secchia" },
  "it/spilamberto": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "sul Panaro, dove la pianura modenese comincia" },
  "it/zola-predosa": { regione: "Emilia-Romagna", clima: "temperato-subcontinentale",
    quadro: "allo sbocco della valle del Lavino, a ponente di Bologna" },

  // ── CHARGE 7: PIEMONTE ─────────────────────────────────────────────
  "it/alpignano": { regione: "Piemonte", clima: "temperato-subcontinentale", vento: "il foehn",
    quadro: "sulla Dora Riparia, allo sbocco della valle" },
  "it/san-mauro-torinese": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla riva del Po a valle di Torino, sotto la collina" },

  // ── CHARGE 7: LOMBARDIA ─────────────────────────────────────────────
  "it/arese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'alta pianura a nord-ovest, accanto al Villoresi" },
  "it/cassano-dadda": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "dove l'Adda esce dal Lario verso la pianura" },
  "it/cassano-magnago": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'alta pianura varesina, sulla brughiera" },
  "it/castiglione-delle-stiviere": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulle colline moreniche a sud del Garda" },
  "it/cormano": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella cintura settentrionale, lungo il Seveso" },
  "it/cornaredo": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nell'alta pianura a ponente di Milano" },
  "it/gorgonzola": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulla Martesana, nella pianura a oriente di Milano" },
  "it/melzo": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella pianura irrigua fra il Lambro e l'Adda" },
  "it/novate-milanese": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "fra il Villoresi e il confine nord di Milano" },
  "it/palazzolo-sulloglio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sull'Oglio, al confine fra il bresciano e il bergamasco" },
  "it/romano-di-lombardia": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "nella bassa bergamasca, intorno alla rocca viscontea" },
  "it/senago": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul pianalto fra il Seveso e le Groane" },
  "it/trezzano-sul-naviglio": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sul Naviglio Grande, a sud-ovest della città" },
  "it/viadana": { regione: "Lombardia", clima: "temperato-subcontinentale",
    quadro: "sulla riva sinistra del Po, nella bassa mantovana" },
  // ── CHARGE 6: LAZIO ─────────────────────────────────────────────
  "it/gaeta": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sul promontorio che chiude a sud il golfo omonimo" },
  "it/minturno": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul colle sopra la foce del Garigliano" },
  "it/sabaudia": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "fra il lago costiero e la duna del Circeo" },
  "it/santa-marinella": { regione: "Lazio", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla costa rocciosa a nord di Civitavecchia" },
  "it/frascati": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul versante dei Colli Albani che guarda Roma" },
  "it/grottaferrata": { regione: "Lazio", clima: "mediterraneo",
    quadro: "nel bosco dei Castelli, fra Frascati e il lago" },
  "it/ariccia": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul ponte che scavalca il vallone albano" },
  "it/genzano-di-roma": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul labbro del cratere di Nemi" },
  "it/rocca-di-papa": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul fianco del monte Cavo, il più alto dei Castelli" },
  "it/lariano": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul versante esterno dei Colli Albani, verso i Lepini" },
  "it/palestrina": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "a terrazze sul fianco del monte Ginestro" },
  "it/zagarolo": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sullo sperone di tufo fra due valloni" },
  "it/valmontone": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sulla soglia fra la valle del Sacco e i Castelli" },
  "it/colleferro": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Sacco, sotto i monti Lepini" },
  "it/ferentino": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sull'acropoli che domina la valle del Sacco" },
  "it/ceccano": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sul Sacco, fra i Lepini e gli Ernici" },
  "it/isola-del-liri": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "dove il Liri si divide in due cascate dentro il paese" },
  "it/cassino": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "ai piedi di Montecassino, sulla valle del Rapido" },
  "it/cerveteri": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul pianoro di tufo fra i torrenti e il litorale" },
  "it/bracciano": { regione: "Lazio", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sulla sponda del lago, dentro il cratere sabatino" },
  "it/anguillara-sabazia": { regione: "Lazio", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sul promontorio che entra nel lago di Bracciano" },
  "it/tarquinia": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul colle della Civita, davanti alla Maremma laziale" },
  "it/vetralla": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sulla via Cassia, fra i Cimini e la Tuscia" },
  "it/civita-castellana": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sulla rupe fra le forre del Treia" },
  "it/fiano-romano": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sul terrazzo che guarda la valle del Tevere" },
  "it/mentana": { regione: "Lazio", clima: "temperato-sublitoraneo",
    quadro: "sui colli fra l'Aniene e il Tevere" },
  "it/ardea": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sulla pianura costiera a sud di Pomezia" },
  "it/sezze": { regione: "Lazio", clima: "mediterraneo",
    quadro: "sul fianco dei Lepini, sopra la pianura bonificata" },

  // ── CHARGE 6: UMBRIA ─────────────────────────────────────────────
  "it/narni": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulla rupe che chiude la gola del Nera" },
  "it/amelia": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Tevere e il Nera, dentro le mura poligonali" },
  "it/umbertide": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul Tevere, nell'alta valle fra Perugia e Citta di Castello" },
  "it/gualdo-tadino": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "ai piedi del monte Serra Santa, sull'Appennino umbro-marchigiano" },
  "it/nocera-umbra": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "sul colle fra il Topino e la dorsale appenninica" },
  "it/bastia-umbra": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nella piana del Chiascio, sotto Assisi" },
  "it/magione": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulle colline fra il Trasimeno e Perugia" },
  "it/castiglione-del-lago": { regione: "Umbria", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sul promontorio che entra nel Trasimeno" },
  "it/passignano-sul-trasimeno": { regione: "Umbria", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sulla sponda settentrionale del Trasimeno" },
  "it/tuoro-sul-trasimeno": { regione: "Umbria", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sulla piana fra il Trasimeno e i colli del Cortonese" },
  "it/citta-della-pieve": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra la Valdichiana e la valle del Nestore" },
  "it/deruta": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul poggio che domina la riva sinistra del Tevere" },
  "it/torgiano": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul colle dei vigneti, dove il Chiascio entra nel Tevere" },
  "it/trevi": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "a cono sul fianco del monte Serano, sopra gli uliveti" },
  "it/cannara": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nella piana del Topino, fra Assisi e Bevagna" },
  "it/acquasparta": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulla soglia fra la valle del Naia e la conca ternana" },
  "it/san-gemini": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulle pendici dei Martani, sopra la conca di Terni" },
  "it/montecastrilli": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sull'altopiano fra il Tevere e i monti Martani" },
  "it/valfabbrica": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nella valle del Chiascio, fra Perugia e Gubbio" },
  "it/sigillo": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "ai piedi del monte Cucco, sulla via Flaminia" },

  // ── CHARGE 6: TOSCANA ─────────────────────────────────────────────
  "it/montecatini-terme": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella Valdinievole, fra il padule di Fucecchio e i colli" },
  "it/monsummano-terme": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "ai piedi del monte di Montevettolini, nella Valdinievole" },
  "it/pescia": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "dove il torrente omonimo esce dalla Svizzera pesciatina" },
  "it/pieve-a-nievole": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sulla piana della Valdinievole, accanto al padule" },
  "it/altopascio": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sulla via Francigena, al margine del padule" },
  "it/porcari": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "fra la piana di Lucca e il padule di Fucecchio" },
  "it/pontedera": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "dove l'Era confluisce nell'Arno" },
  "it/ponsacco": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella valle dell'Era, fra Pontedera e le colline pisane" },
  "it/fucecchio": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul poggio che domina il padule omonimo" },
  "it/santa-croce-sullarno": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sull'ansa dell'Arno, nel distretto delle concerie" },
  "it/san-miniato": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra l'Arno e l'Elsa, in vista di tre valli" },
  "it/castelfiorentino": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella valle dell'Elsa, fra le crete e i colli" },
  "it/certaldo": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "a due piani sul fianco di un colle della Valdelsa" },
  "it/poggibonsi": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "dove la Staggia entra nell'Elsa, sotto la Rocca" },
  "it/colle-di-val-delsa": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "su due terrazze sopra la valle dell'Elsa" },
  "it/montelupo-fiorentino": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "dove la Pesa confluisce nell'Arno" },
  "it/signa": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "dove il Bisenzio entra nell'Arno, sulla piana" },
  "it/pontassieve": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "dove la Sieve raggiunge l'Arno, all'imbocco del Valdarno" },
  "it/borgo-san-lorenzo": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nel mezzo del Mugello, sulla Sieve" },
  "it/san-giovanni-valdarno": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sulla piana dell'Arno, fra il Pratomagno e il Chianti" },
  "it/montevarchi": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nel Valdarno superiore, ai piedi del Pratomagno" },
  "it/figline-valdarno": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sulla piana del Valdarno, fra le balze e il fiume" },
  "it/sansepolcro": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "nella piana dell'alta valle del Tevere, sotto l'Alpe della Luna" },
  "it/castiglion-fiorentino": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul poggio che domina la Valdichiana" },
  "it/quarrata": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "fra il Montalbano e la piana di Pistoia" },
  "it/agliana": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sulla piana fra Pistoia e Prato" },
  "it/montemurlo": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "fra la Calvana e la piana di Prato" },
  "it/montignoso": { regione: "Toscana", clima: "mediterraneo", vento: "il libeccio",
    quadro: "fra il lago di Porta e le prime pendici apuane" },
  "it/pietrasanta": { regione: "Toscana", clima: "mediterraneo", vento: "il libeccio",
    quadro: "nella piana della Versilia, sotto le cave del marmo" },
  "it/calenzano": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "allo sbocco della valle del Marina, sotto la Calvana" },

  // ── CHARGE 6: LIGURIA ─────────────────────────────────────────────
  "it/albenga": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "nella piana alluvionale del Centa, la più larga della riviera" },
  "it/andora": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "alla foce del Merula, fra due capi" },
  "it/loano": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla spiaggia fra capo Mele e capo Noli" },
  "it/pietra-ligure": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "ai piedi del monte Trabocchetto, sulla riviera di ponente" },
  "it/ceriale": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla piana costiera a nord di Albenga" },
  "it/spotorno": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "nella baia fra capo Noli e Bergeggi" },
  "it/celle-ligure": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla riviera, fra i due promontori di Celle" },
  "it/varazze": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla costa sotto il Beigua, davanti al porto turistico" },
  "it/cogoleto": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "fra il Beigua e la riva, all'imbocco del ponente genovese" },
  "it/arenzano": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla conca aperta a mezzogiorno, sotto il parco del Beigua" },
  "it/camogli": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sul versante occidentale del promontorio di Portofino" },
  "it/recco": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "in fondo al golfo Paradiso, alla foce del torrente" },
  "it/bogliasco": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "in una cala del golfo Paradiso, a levante di Genova" },
  "it/sori": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "alla foce del torrente omonimo, sul golfo Paradiso" },
  "it/lavagna": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla spiaggia del Tigullio, alla foce dell'Entella" },
  "it/casarza-ligure": { regione: "Liguria", clima: "mediterraneo",
    quadro: "nella valle del Petronio, dietro Sestri Levante" },
  "it/sarzana": { regione: "Liguria", clima: "mediterraneo", vento: "il libeccio",
    quadro: "nella piana del Magra, davanti alle Apuane" },
  "it/santo-stefano-di-magra": { regione: "Liguria", clima: "mediterraneo",
    quadro: "sulla riva del Magra, all'imbocco della Lunigiana" },
  "it/taggia": { regione: "Liguria", clima: "mediterraneo",
    quadro: "nella valle Argentina, dietro la riviera dei fiori" },
  "it/ospedaletti": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla costa riparata fra Sanremo e Bordighera" },
  "it/vallecrosia": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "alla foce del Verbone, fra Bordighera e Ventimiglia" },
  "it/vado-ligure": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla rada industriale a ponente di Savona" },
  "it/quiliano": { regione: "Liguria", clima: "mediterraneo",
    quadro: "nella valle alle spalle della rada di Vado" },
  "it/cairo-montenotte": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "nell'alta valle Bormida, oltre il displuvio appenninico" },
  "it/carcare": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "nella conca della Bormida, fra Cairo e Millesimo" },
  "it/millesimo": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "sull'alta Bormida, al confine col Piemonte" },
  "it/busalla": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "nella valle Scrivia, sotto il passo dei Giovi" },
  "it/ronco-scrivia": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "nella valle Scrivia, oltre il crinale appenninico" },
  "it/serra-ricco": { regione: "Liguria", clima: "temperato-sublitoraneo",
    quadro: "nella valle Polcevera, alle spalle di Genova" },
  "it/campomorone": { regione: "Liguria", clima: "temperato-sublitoraneo",
    quadro: "in alta valle Polcevera, sotto i forti" },
  "it/campo-ligure": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "nella valle Stura, nel versante padano dell'Appennino" },
  "it/masone": { regione: "Liguria", clima: "temperato-fresco",
    quadro: "in valle Stura, sotto il passo del Turchino" },
  "it/borghetto-santo-spirito": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla spiaggia fra Loano e Ceriale" },
  "it/san-bartolomeo-al-mare": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "nella piana del Steria, sul golfo dianese" },

  // ── CHARGE 6: LOMBARDIA ─────────────────────────────────────────────
  "it/sondrio": { regione: "Lombardia", clima: "alpino", vento: "il foehn",
    quadro: "dove il Mallero entra nell'Adda, nel mezzo della Valtellina" },

  // ── CHARGE 6: MARCHE ─────────────────────────────────────────────
  "it/fermo": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle Sabulo, in vista dell'Adriatico e dei Sibillini" },

  // ── CHARGE 6: SARDEGNA ─────────────────────────────────────────────
  "it/carbonia": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "nella conca mineraria del Sulcis, sotto il Sirai" },

  // ── CHARGE 6: PIEMONTE ─────────────────────────────────────────────
  "it/domodossola": { regione: "Piemonte", clima: "alpino", vento: "il foehn",
    quadro: "nella conca dove le valli dell'Ossola si riuniscono" },
  "it/savigliano": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella pianura fra Cuneo e Torino, sul Maira" },
  "it/fossano": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sul terrazzo sopra la valle dello Stura di Demonte" },
  "it/borgomanero": { regione: "Piemonte", clima: "temperato-sublitoraneo",
    quadro: "fra il lago d'Orta e la pianura novarese" },
  "it/omegna": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "dove il Nigoglia esce dal lago d'Orta" },
  "it/valenza": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla riva sinistra del Po, davanti ad Alessandria" },
  "it/cirie": { regione: "Piemonte", clima: "temperato-subcontinentale", vento: "il foehn",
    quadro: "allo sbocco delle valli di Lanzo, a nord di Torino" },
  "it/orbassano": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla piana a sud-ovest di Torino" },
  "it/volpiano": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella pianura del Canavese, a nord di Torino" },
  "it/leini": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "fra la Stura di Lanzo e la pianura canavesana" },
  "it/piossasco": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "ai piedi del monte San Giorgio, sulla pianura" },
  "it/trecate": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella pianura fra il Ticino e Novara" },
  "it/galliate": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "sulla riva destra del Ticino, davanti alla Lombardia" },
  "it/cossato": { regione: "Piemonte", clima: "temperato-fresco",
    quadro: "nella valle del Cervo, sotto il Biellese" },
  "it/acqui-terme": { regione: "Piemonte", clima: "temperato-subcontinentale",
    quadro: "nella conca della Bormida, fra il Monferrato e l'Appennino" },

  // ── CHARGE 5: I LITORALI ───────────────────────────────────────
  "it/alassio": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla baia sabbiosa riparata da capo Mele" },
  "it/amalfi": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "in fondo alla gola che scende al mare, fra le pareti della costiera" },
  "it/bordighera": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "sul capo delle palme, all'estremo ponente della riviera" },
  "it/bosa": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sul Temo, l'unico fiume navigabile dell'isola" },
  "it/capri": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sull'isola calcarea che chiude il golfo a occidente" },
  "it/castellammare-del-golfo": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sul golfo, fra il porto e le pareti del monte Inici" },
  "it/castelsardo": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sulla rocca trachitica che domina il golfo dell'Asinara" },
  "it/castiglione-della-pescaia": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "fra la pineta della Maremma e il porto canale" },
  "it/cefalu": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare",
    quadro: "ai piedi della rocca, dove le Madonie toccano il Tirreno" },
  "it/diano-marina": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "nel golfo degli ulivi, sotto le colline di Diano" },
  "it/finale-ligure": { regione: "Liguria", clima: "mediterraneo", acqua: "mare",
    quadro: "fra le pareti calcaree dell'entroterra e la spiaggia di ponente" },
  "it/follonica": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "in fondo al golfo, davanti all'isola d'Elba" },
  "it/forio": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sul versante occidentale dell'isola d'Ischia, aperto al tramonto" },
  "it/forte-dei-marmi": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla spiaggia della Versilia, con le Apuane alle spalle" },
  "it/gallipoli": { regione: "Puglia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sull'isola che chiude il porto, sullo Ionio salentino" },
  "it/giardini-naxos": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla baia sabbiosa ai piedi del monte Tauro" },
  "it/grottammare": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "fra il borgo alto e il lungomare delle palme" },
  "it/ischia": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sull'isola vulcanica dei Campi Flegrei, sotto l'Epomeo" },
  "it/la-maddalena": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", art: "la", vento: "il maestrale",
    quadro: "sull'isola maggiore dell'arcipelago, nelle Bocche" },
  "it/lerici": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla sponda orientale del golfo dei Poeti" },
  "it/levanto": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nella baia che apre la riviera delle Cinque Terre" },
  "it/lipari": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sull'isola maggiore delle Eolie, fra i crateri spenti" },
  "it/monterosso-al-mare": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla spiaggia più larga delle Cinque Terre, fra i terrazzamenti" },
  "it/numana": { regione: "Marche", clima: "mediterraneo", acqua: "mare",
    quadro: "sotto la parete meridionale del Conero" },
  "it/orbetello": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla lingua di terra in mezzo alla laguna" },
  "it/orosei": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "nella piana del Cedrino, dietro il litorale del golfo" },
  "it/otranto": { regione: "Puglia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sul punto più orientale d'Italia, davanti al canale" },
  "it/palau": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "davanti all'arcipelago della Maddalena" },
  "it/peschici": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sul terrazzo garganico che domina la baia" },
  "it/polignano-a-mare": { regione: "Puglia", clima: "mediterraneo", acqua: "mare",
    quadro: "sulle falesie calcaree incise dalle lame" },
  "it/porto-recanati": { regione: "Marche", clima: "temperato-sublitoraneo", acqua: "mare",
    quadro: "sul litorale a sud della foce del Potenza" },
  "it/portoferraio": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nella rada fortificata dell'isola d'Elba" },
  "it/portofino": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nella cala riparata dal promontorio omonimo" },
  "it/portovenere": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla punta che chiude il golfo davanti alla Palmaria" },
  "it/positano": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "a gradoni su una parete che cade dritta nel mare" },
  "it/procida": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sull'isola bassa fra Ischia e i Campi Flegrei" },
  "it/pula": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sulla piana costiera davanti a Nora" },
  "it/riomaggiore": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nel vallone che scende a picco sul mare" },
  "it/san-teodoro": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "fra lo stagno e la spiaggia della Cinta" },
  "it/san-vincenzo": { regione: "Toscana", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sulla costa degli Etruschi, davanti alla pineta" },
  "it/san-vito-lo-capo": { regione: "Sicilia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla punta fra il monte Monaco e la riserva dello Zingaro" },
  "it/santa-margherita-ligure": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nel golfo del Tigullio, al riparo del promontorio" },
  "it/santa-teresa-gallura": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sulla punta che guarda le Bocche di Bonifacio" },
  "it/scilla": { regione: "Calabria", clima: "mediterraneo", acqua: "mare",
    quadro: "sulla rocca che chiude lo Stretto a settentrione" },
  "it/sestri-levante": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "sull'istmo fra due baie, in fondo al Tigullio" },
  "it/sirolo": { regione: "Marche", clima: "mediterraneo", acqua: "mare",
    quadro: "sul terrazzo del Conero, sopra le spiagge di ghiaia" },
  "it/sorrento": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "sul terrazzo di tufo che chiude il golfo a meridione" },
  "it/stintino": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sulla striscia fra il golfo dell'Asinara e il mare aperto" },
  "it/tropea": { regione: "Calabria", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla rupe a picco sopra la costa degli dei" },
  "it/vernazza": { regione: "Liguria", clima: "mediterraneo", acqua: "mare", vento: "il libeccio",
    quadro: "nel porticciolo incassato fra le vigne a terrazze" },
  "it/vieste": { regione: "Puglia", clima: "mediterraneo", acqua: "mare", vento: "lo scirocco",
    quadro: "sulla punta orientale del Gargano, fra due spiagge" },
  "it/vietri-sul-mare": { regione: "Campania", clima: "mediterraneo", acqua: "mare",
    quadro: "dove la costiera amalfitana comincia, sopra il golfo di Salerno" },
  "it/villasimius": { regione: "Sardegna", clima: "mediterraneo", acqua: "mare", vento: "il maestrale",
    quadro: "sulla punta sud-orientale, fra capo Carbonara e gli stagni" },

  // ── CHARGE 5: LE STAZIONI SCIISTICHE ───────────────────────────────────────
  "it/alagna-valsesia": { regione: "Piemonte", clima: "alpino", sci: true,
    quadro: "in fondo alla Valsesia, sotto la parete sud del Rosa" },
  "it/alleghe": { regione: "Veneto", clima: "alpino", acqua: "lago", sci: true,
    quadro: "sulla sponda del lago, sotto il Civetta" },
  "it/andalo": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "sulla sella fra la Paganella e il Brenta" },
  "it/aprica": { regione: "Lombardia", clima: "alpino", sci: true,
    quadro: "sul passo fra la Valtellina e la val Camonica" },
  "it/bardonecchia": { regione: "Piemonte", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "in testa alla val di Susa, sotto i colli di confine" },
  "it/bormio": { regione: "Lombardia", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "dove quattro valli dell'alta Valtellina si incontrano" },
  "it/canazei": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "in fondo alla val di Fassa, davanti al Sella" },
  "it/cavalese": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "sul terrazzo della val di Fiemme, sotto il Cermis" },
  "it/cortina-dampezzo": { regione: "Veneto", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "nella conca dolomitica chiusa da Tofane, Cristallo e Sorapiss" },
  "it/corvara-in-badia": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "in alta val Badia, sotto il Sassongher" },
  "it/courmayeur": { regione: "Valle d'Aosta", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "ai piedi del versante italiano del Monte Bianco" },
  "it/dobbiaco": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "in val Pusteria, all'imbocco della valle di Landro" },
  "it/folgaria": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "sull'altopiano fra la valle dell'Adige e gli Altipiani" },
  "it/gressoney-saint-jean": { regione: "Valle d'Aosta", clima: "alpino", sci: true,
    quadro: "nella valle del Lys, sotto il versante sud del Rosa" },
  "it/la-thuile": { regione: "Valle d'Aosta", clima: "alpino", sci: true, artEstero: true, vento: "il foehn",
    quadro: "in fondo alla valle del Piccolo San Bernardo" },
  "it/limone-piemonte": { regione: "Piemonte", clima: "alpino", sci: true,
    quadro: "sull'ultimo versante delle Alpi Marittime prima del mare" },
  "it/livigno": { regione: "Lombardia", clima: "alpino", sci: true,
    quadro: "nell'alta valle chiusa oltre il passo, a milleottocento metri" },
  "it/macugnaga": { regione: "Piemonte", clima: "alpino", sci: true,
    quadro: "in fondo all'Anzasca, sotto la parete est del Rosa" },
  "it/moena": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "dove la val di Fassa incontra la val di Fiemme" },
  "it/ortisei": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "in fondo alla val Gardena, sotto il Sassolungo" },
  "it/pinzolo": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "in val Rendena, ai piedi del gruppo di Brenta" },
  "it/san-candido": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "alla testata della val Pusteria, sul displuvio dei due mari" },
  "it/sestriere": { regione: "Piemonte", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "sul colle fra la val Chisone e la val di Susa" },
  "it/vipiteno": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true, vento: "il foehn",
    quadro: "in fondo alla valle dell'Isarco, sotto il Brennero" },
  "it/castelrotto": { regione: "Trentino-Alto Adige", clima: "alpino", sci: true,
    quadro: "sul terrazzo sotto lo Sciliar, davanti all'Alpe di Siusi" },

  // ── CHARGE 5: I LAGHI ───────────────────────────────────────
  "it/sirmione": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "sulla penisola che entra per quattro chilometri nel Garda" },
  "it/salo": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "nel golfo più chiuso della sponda bresciana" },
  "it/gardone-riviera": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "sulla riviera degli ulivi, fra il lago e il monte Lavino" },
  "it/limone-sul-garda": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "sulla strettoia fra la parete rocciosa e l'acqua" },
  "it/malcesine": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "ai piedi del Baldo, sulla sponda veronese" },
  "it/torri-del-benaco": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "sul promontorio dove il lago e più profondo" },
  "it/bardolino": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "sulle colline moreniche della sponda orientale" },
  "it/lazise": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "dentro le mura scaligere sulla riva bassa" },
  "it/peschiera-del-garda": { regione: "Veneto", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "dove il Mincio esce dal lago, dentro la fortezza" },
  "it/riva-del-garda": { regione: "Trentino-Alto Adige", clima: "temperato-sublitoraneo", acqua: "lago", vento: "l'ora del Garda",
    quadro: "in fondo al lago, sotto le pareti del Rocchetta" },
  "it/bellagio": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "la breva",
    quadro: "sulla punta che divide i due rami del Lario" },
  "it/varenna": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "la breva",
    quadro: "sulla sponda orientale, a picco sotto il Grigne" },
  "it/menaggio": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "la breva",
    quadro: "sulla sponda occidentale, davanti alla punta di Bellagio" },
  "it/tremezzo": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago", vento: "la breva",
    quadro: "sul tratto di sponda riparato detto Tremezzina" },
  "it/stresa": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sul golfo Borromeo, davanti alle isole" },
  "it/baveno": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sotto il granito del Mottarone, sul golfo" },
  "it/cannobio": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "all'estremita settentrionale del Verbano, alla foce del torrente" },
  "it/luino": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sulla sponda lombarda del Verbano, al confine" },
  "it/arona": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "dove il Verbano si restringe verso il Ticino" },
  "it/iseo": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sul lago omonimo, davanti a Monte Isola" },
  "it/sarnico": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "dove l'Oglio esce dal Sebino" },
  "it/lovere": { regione: "Lombardia", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "all'estremita settentrionale del Sebino, fra le pareti" },
  "it/orta-san-giulio": { regione: "Piemonte", clima: "temperato-sublitoraneo", acqua: "lago",
    quadro: "sulla sponda del Cusio, davanti all'isola" },

  // ── CHARGE 5: LE CITTA D'ARTE E I BORGHI ALTI ───────────────────────────────────────
  "it/alberobello": { regione: "Puglia", clima: "mediterraneo",
    quadro: "nella valle d'Itria, fra i trulli e la murgia" },
  "it/anacapri": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul pianoro alto dell'isola, sotto il monte Solaro" },
  "it/arzachena": { regione: "Sardegna", clima: "mediterraneo", vento: "il maestrale",
    quadro: "nell'entroterra granitico dietro la costa Smeralda" },
  "it/erice": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "sulla cima isolata che domina Trapani e le saline" },
  "it/locorotondo": { regione: "Puglia", clima: "mediterraneo",
    quadro: "sul colle rotondo che guarda la valle d'Itria" },
  "it/noto": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sul versante ibleo che guarda la piana e il mare" },
  "it/ravello": { regione: "Campania", clima: "mediterraneo",
    quadro: "sul terrazzo alto sopra la costiera, fra i monti Lattari e il golfo" },
  "it/scicli": { regione: "Sicilia", clima: "mediterraneo",
    quadro: "dove tre cave degli Iblei si incontrano" },
  "it/taormina": { regione: "Sicilia", clima: "mediterraneo", vento: "lo scirocco",
    quadro: "sul terrazzo del monte Tauro, fra l'Etna e lo Ionio" },
  "it/brunico": { regione: "Trentino-Alto Adige", clima: "alpino", vento: "il foehn",
    quadro: "dove la Rienza raccoglie le valli della Pusteria" },
  "it/assisi": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul fianco del Subasio, sopra la valle umbra" },
  "it/orvieto": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulla rupe di tufo che domina la valle del Paglia" },
  "it/gubbio": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "sul fianco del monte Ingino, davanti alla piana" },
  "it/todi": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul colle fra il Tevere e il Naia" },
  "it/spello": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sulle pendici del Subasio, sopra la via Flaminia" },
  "it/bevagna": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "nella valle umbra, lungo il corso del Clitunno" },
  "it/montefalco": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul colle che domina da sopra la valle umbra" },
  "it/norcia": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "nella piana di Santa Scolastica, sotto i Sibillini" },
  "it/cascia": { regione: "Umbria", clima: "temperato-fresco",
    quadro: "nella conca fra il Corno e i monti di Cascia" },
  "it/spoleto": { regione: "Umbria", clima: "temperato-sublitoraneo",
    quadro: "sul colle Sant'Elia, dove la valle umbra si chiude" },
  "it/urbino": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sui due colli del Montefeltro, fra Metauro e Foglia" },
  "it/recanati": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul crinale che guarda dal Conero ai Sibillini" },
  "it/loreto": { regione: "Marche", clima: "temperato-sublitoraneo",
    quadro: "sul colle che domina la valle del Musone" },
  "it/volterra": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sull'altura fra la val di Cecina e le balze" },
  "it/san-gimignano": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul crinale della val d'Elsa, fra le torri" },
  "it/montepulciano": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul crinale fra la Valdichiana e la val d'Orcia" },
  "it/pienza": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul poggio che guarda l'Amiata e la val d'Orcia" },
  "it/cortona": { regione: "Toscana", clima: "temperato-sublitoraneo",
    quadro: "sul fianco dell'Alta Sant'Egidio, sopra la Valdichiana" },
};

// ── I SETTANTADUE SLUG DELLA SITEMAP CHE QUESTO STRATO NON SERVE, E PERCHE ─────────────────
//
// La sitemap di produzione porta 445 URL /weather/italy/<slug>. Questa tabella ne serve 373.
// I settantadue che restano NON sono una dimenticanza: sono quartieri, frazioni e
// circoscrizioni, cioe luoghi che non hanno una regione propria da nominare e per i quali
// l'intera premessa di questo strato non vale. Elencati qui uno per uno perche «il resto sono
// quartieri» e un'affermazione, e un elenco e una prova.
//
// SI RICONOSCONO SOLO A MANO. L'archivio dei luoghi non porta il codice di tipo, e dal nome non
// si distinguono da una cittadina: «Quarto Oggiaro» ha 182.118 abitanti — piu di Padova — ed e
// un quartiere di Milano. Lo stesso vale per «Mestre» (147.662), che e la terraferma di Venezia.
//
//   ROMA (8)      acilia-castel-fusano-ostia-antica · casal-de-pazzi · casal-palocco ·
//                 infernetto · lido-di-ostia · san-lorenzo · spinaceto · tor-marancia
//   NAPOLI (21)   arenella · avvocata · bagnoli · barra · chiaia · chiaiano · fuorigrotta ·
//                 miano · montecalvario · pianura · piscinola · poggioreale · ponticelli ·
//                 posillipo · san-carlo-allarena · san-giovanni-a-teduccio · scampia ·
//                 secondigliano · soccavo · stella · vomero
//   TORINO (16)   barriera-di-lanzo · barriera-di-milano · borgo-san-paolo · cenisia ·
//                 don-bosco · lingotto · lucento · mirafiori-nord · mirafiori-sud ·
//                 nizza-millefonti · pozzo-strada · san-donato · san-paolo · san-salvario ·
//                 santa-rita · vanchiglia
//   FIRENZE (9)   campo-di-marte · circoiscrizione-i fino a circoiscrizione-viii — le otto
//                 circoscrizioni, col refuso dell'archivio compreso («circoiscrizione»)
//   MILANO (3)    municipio-8-di-milano · quarto-oggiaro · chinatown
//   ALTRI (15)    arcella (Padova) · carbonara-di-bari (Bari) · monte-rosello (Sassari) ·
//                 marghera e mestre (Venezia) · marina-di-carrara (Carrara) ·
//                 pallanza-intra-suna (Verbania) · casa-santa (Erice) · quattromiglia (Rende) ·
//                 nicastro (Lamezia Terme) · monterusciello (Pozzuoli) ·
//                 rossano-stazione (Corigliano-Rossano) · mira-taglio (Mira) ·
//                 san-miniato-basso (San Miniato) · romano-banco (Buccinasco)
//
// DUE CASI AMBIGUI, decisi e non indovinati:
//   `san-donato` e `san-paolo` esistono anche come comuni (San Donato Milanese ha il suo slug
//   proprio in questa tabella, San Paolo e un piccolo comune bresciano), ma sul pool dei luoghi
//   lo slug nudo appartiene ai quartieri TORINESI, che sono molto piu grandi. Stessa regola per
//   `stella`: quartiere di Napoli, non il comune savonese.
//
// LA PROVA DI CHIUSURA non e «tutti i lotti fatti», e questa sottrazione:
//   slug della sitemap 445 | serviti 373 | slug senza chiave 72
//
// A questi si aggiungono ora 129 LOCALITA TURISTICHE che NON stanno nella sitemap e sono
// comunque indicizzabili, perche primaryCityRobots applica l'esenzione del capoluogo
// amministrativo (robots.ts) e `/weather` tiene percio il suo pavimento basso. Ognuna e
// stata verificata sulla pagina VIVA: </html> presente, nessun noindex, canonical con lo
// stesso slug. Per loro la sottrazione contro la sitemap non vale, ed e giusto cosi: la
// sitemap non e l'insieme indicizzabile, ne e un sottoinsieme.
// cioe esattamente i settantadue elencati qui sopra. Nessuna chiave morta, nessun luogo
// dimenticato in silenzio.

/** Gli slug della sitemap che questo strato NON serve, con il motivo nel commento qui sopra.
 *
 *  Sta qui come costante e non solo come commento perche il guardiano la legge: nessuna chiave
 *  della tabella puo essere uno di questi, e un lotto futuro che aggiungesse Mestre o Quarto
 *  Oggiaro — i due che per abitanti sembrano citta — fallirebbe subito invece di scrivere la
 *  regione di Venezia o di Milano sopra un quartiere. */
export const IT_NON_SERVITI: readonly string[] = [
  // Roma
  "acilia-castel-fusano-ostia-antica", "casal-de-pazzi", "casal-palocco", "infernetto",
  "lido-di-ostia", "san-lorenzo", "spinaceto", "tor-marancia",
  // Napoli
  "arenella", "avvocata", "bagnoli", "barra", "chiaia", "chiaiano", "fuorigrotta", "miano",
  "montecalvario", "pianura", "piscinola", "poggioreale", "ponticelli", "posillipo",
  "san-carlo-allarena", "san-giovanni-a-teduccio", "scampia", "secondigliano", "soccavo",
  "stella", "vomero",
  // Torino
  "barriera-di-lanzo", "barriera-di-milano", "borgo-san-paolo", "cenisia", "don-bosco",
  "lingotto", "lucento", "mirafiori-nord", "mirafiori-sud", "nizza-millefonti", "pozzo-strada",
  "san-donato", "san-paolo", "san-salvario", "santa-rita", "vanchiglia",
  // Firenze — le otto circoscrizioni, col refuso dell'archivio
  "campo-di-marte", "circoiscrizione-i", "circoiscrizione-ii", "circoiscrizione-iii",
  "circoiscrizione-iv", "circoiscrizione-v", "circoiscrizione-vi", "circoiscrizione-vii",
  "circoiscrizione-viii",
  // Milano
  "municipio-8-di-milano", "quarto-oggiaro", "chinatown",
  // frazioni e quartieri sparsi
  "arcella", "carbonara-di-bari", "monte-rosello", "marghera", "mestre", "marina-di-carrara",
  "pallanza-intra-suna", "casa-santa", "quattromiglia", "nicastro", "monterusciello",
  "rossano-stazione", "mira-taglio", "san-miniato-basso", "romano-banco",
];

/** Gli alias: una chiave scritta altrimenti che porta alla stessa riga. Vuoto finche non
 *  serve — una riga qui dentro non deve MAI nascere da un'ipotesi, ma da uno slug visto
 *  davvero nella sitemap di produzione. */
export const IT_ALIAS: Readonly<Record<string, string>> = {
};

/** Il nome del clima, pronto a stare dietro «un»: «un clima mediterraneo». */
export const CLIMA_NOME: Readonly<Record<Clima, string>> = {
  "mediterraneo": "clima mediterraneo",
  "temperato-sublitoraneo": "clima temperato sublitoraneo",
  "temperato-subcontinentale": "clima temperato subcontinentale",
  "temperato-fresco": "clima temperato fresco",
  "alpino": "clima alpino",
};

/** La meccanica del clima, scritta come proposizione SUBORDINATA: entra sempre dietro
 *  «dove», «in cui» o «nel quale». Mai da sola, perché un periodo già chiuso non si lascia
 *  più incastrare, ed e l'errore che il lato tedesco ha pagato per primo. */
export const CLIMA_MECCANICA: Readonly<Record<Clima, string>> = {
  "mediterraneo":
    "l'anticiclone subtropicale asciuga l'estate per settimane intere e la pioggia si raccoglie quasi tutta fra l'autunno e l'inverno",
  // NON dire «il mare»: questo tipo copre sia Rimini e Pesaro, che il mare lo hanno davanti,
  // sia Perugia, Arezzo e Como, che stanno a cento chilometri da qualunque costa. La prima
  // stesura diceva «il mare smussa gli estremi» ed è uscita, parola per parola, sulla pagina
  // di Como — che è un lago prealpino. La meccanica di un tipo deve essere vera per OGNI
  // località che lo porta, altrimenti il tipo è sbagliato o la frase lo è.
  "temperato-sublitoraneo":
    "gli estremi restano più contenuti che nell'interno continentale e le piogge si spartiscono fra la primavera e l'autunno invece di concentrarsi in una sola stagione",
  "temperato-subcontinentale":
    "l'aria resta ferma per giorni sotto l'alta pressione invernale, la nebbia si forma dal basso e l'estate diventa afosa",
  "temperato-fresco":
    "la quota toglie gradi a ogni centinaio di metri e il cielo si scarica di preferenza nei temporali del pomeriggio",
  "alpino":
    "il fondovalle si raffredda di notte più dei versanti sopra di esso e il gelo si raccoglie dove l'aria non riesce a defluire",
};

/** La seconda tabella per la stessa proposizione. Due, non una, e per un motivo misurato in
 *  Francia: la stessa località compare in diciannove viste, e con una sola tabella chiudeva
 *  sei paragrafi su sei con la stessa frase. L'alternanza pende dall'ORDINE DELLA VISTA e non
 *  da un hash: con l'hash erano ancora quattro su cinque. */
export const CLIMA_MECCANICA_2: Readonly<Record<Clima, string>> = {
  "mediterraneo":
    "la stagione secca è lunga, e quando l'acqua torna arriva in rovesci brevi e pesanti invece che in giornate di pioggia continua",
  // Stessa cautela della prima tabella: nessuna brezza di mare, perché metà delle località di
  // questo tipo non ne ha una.
  "temperato-sublitoraneo":
    "l'inverno resta più mite di quanto la latitudine lascerebbe pensare e il caldo d'estate cede qualcosa nelle ore notturne",
  "temperato-subcontinentale":
    "l'escursione fra il giorno e la notte è larga, le gelate tardive restano possibili e l'afa d'estate non se ne va col tramonto",
  "temperato-fresco":
    "la neve regge più a lungo che a poca distanza di qui e la primavera arriva con settimane di ritardo sulla pianura",
  // «e quello», con la CONGIUNZIONE e non il verbo. Lo script che ha aggiunto gli accenti alla
  // prima stesura di questo file ha trasformato questa `e` in `è` e ha rotto la frase: «il
  // versante al sole è quello all'ombra vivono due giornate diverse» è uscito su ogni località
  // alpina — Trento, Bolzano, Merano, Aosta, Belluno, Rovereto — dalla v1.38.51 in poi, e
  // nessun guardiano l'ha visto. L'ha trovato la rilettura delle frasi disegnate.
  //
  // In italiano `e` e `è` sono due parole, e una sostituzione automatica non puo distinguerle:
  // qui il soggetto è doppio («il versante al sole E quello all'ombra») e il verbo è «vivono».
  "alpino":
    "il versante al sole e quello all'ombra vivono due giornate diverse, e la differenza si misura in gradi e non in sfumature",
};

/** Il riferimento che un chiamante passa: quanto basta per decidere, nulla di più. */
export interface ItCittaRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Un omonimo coperto dentro lo stesso paese non può ereditare la scheda del luogo
   *  principale — stessa regola di city-desc-overrides, e per la stessa ragione. */
  shadowed?: boolean;
}

/** Le chiavi con cui si cerca un luogo: lo slug che arriva dal chiamante e, in seconda
 *  battuta, lo slug del nome. Riscritto qui invece che importato da city-desc-overrides,
 *  perché quel modulo si trascina dietro i ritratti e non ne serve niente per leggere una
 *  chiave. */
function itChiavi(name: string, slug?: string): string[] {
  const chiavi: string[] = [];
  if (slug) chiavi.push(`it/${slug.toLowerCase()}`);
  const daNome = `it/${slugify(name)}`;
  if (!chiavi.includes(daNome)) chiavi.push(daNome);
  return chiavi;
}

/** La scheda italiana di un luogo, o undefined. Risponde solo per l'Italia: il guardiano
 *  della LINGUA sta nel chiamante, perché solo lui sa in che lingua la pagina si disegna. */
export function itCittaFatti(place: ItCittaRef): ItCittaFatti | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !IT_CC.has(cc.toUpperCase())) return undefined;
  for (const chiave of itChiavi(place.name, place.slug)) {
    const riga = IT_CITTA[IT_ALIAS[chiave] ?? chiave];
    if (riga) return riga;
  }
  return undefined;
}

/** Vero quando questa pagina deve leggere lo strato italiano: la lingua E l'italiano E il
 *  luogo sta in Italia. Le due condizioni insieme, mai una sola — e questo che tiene la
 *  campagna dentro i limiti che le sono stati dati.
 *
 *  Il caso pericoloso e il vicino DI LINGUA ITALIANA: il Canton Ticino, San Marino, la Città
 *  del Vaticano. Dire «si trova in Lombardia» di Lugano sarebbè un'affermazione falsa, non
 *  una sgrammaticatura; e Mendrisio, Chiasso e Locarno leggono in italiano come Como e
 *  Varese. Il guardiano prova i casi NEGATIVI. */
export function ePaginaItIt(lang: string, countryCode?: string): boolean {
  return lang === "it" && !!countryCode && IT_CC.has(countryCode.toUpperCase());
}

// ── «NEL LAZIO», NON «IN LAZIO»; «NELLE MARCHE», NON «IN MARCHE» ───────────────────────────
//
// Il nome di una regione italiana può reggere la preposizione nuda o volere l'articolo, e la
// grafia non lo dice: Lombardia e Lazio si somigliano sulla pagina e si comportano in modo
// opposto nella frase. Sono venti righe in tutto, per questo stanno qui una per una invece di
// essere indovinate.
//
// Una riga mancante non inventa niente: regioneIn() restituisce undefined e i gabariti che ne
// avevano bisogno escono dal sorteggio. La regola corregge, non indovina.
const REGIONE_IN: Readonly<Record<Regione, string>> = {
  "Abruzzo": "in Abruzzo",
  "Basilicata": "in Basilicata",
  "Calabria": "in Calabria",
  "Campania": "in Campania",
  "Emilia-Romagna": "in Emilia-Romagna",
  "Friuli-Venezia Giulia": "in Friuli-Venezia Giulia",
  "Lazio": "nel Lazio",
  "Liguria": "in Liguria",
  "Lombardia": "in Lombardia",
  "Marche": "nelle Marche",
  "Molise": "in Molise",
  "Piemonte": "in Piemonte",
  "Puglia": "in Puglia",
  "Sardegna": "in Sardegna",
  "Sicilia": "in Sicilia",
  "Toscana": "in Toscana",
  "Trentino-Alto Adige": "in Trentino-Alto Adige",
  "Umbria": "in Umbria",
  "Valle d'Aosta": "in Valle d'Aosta",
  "Veneto": "in Veneto",
};

/** La forma con «di», che la contrazione cambia ancora altrimenti: «della Lombardia» ma «del
 *  Lazio», «delle Marche», «dell'Abruzzo», «dell'Umbria», «dell'Emilia-Romagna». Serve a
 *  nominare la regione dentro un complemento di specificazione, dove la forma con «in» non
 *  entra: «la stagione della Lombardia». */
const REGIONE_DI: Readonly<Record<Regione, string>> = {
  "Abruzzo": "dell'Abruzzo",
  "Basilicata": "della Basilicata",
  "Calabria": "della Calabria",
  "Campania": "della Campania",
  "Emilia-Romagna": "dell'Emilia-Romagna",
  "Friuli-Venezia Giulia": "del Friuli-Venezia Giulia",
  "Lazio": "del Lazio",
  "Liguria": "della Liguria",
  "Lombardia": "della Lombardia",
  "Marche": "delle Marche",
  "Molise": "del Molise",
  "Piemonte": "del Piemonte",
  "Puglia": "della Puglia",
  "Sardegna": "della Sardegna",
  "Sicilia": "della Sicilia",
  "Toscana": "della Toscana",
  "Trentino-Alto Adige": "del Trentino-Alto Adige",
  "Umbria": "dell'Umbria",
  "Valle d'Aosta": "della Valle d'Aosta",
  "Veneto": "del Veneto",
};

export function regioneIn(regione: Regione): string | undefined {
  return REGIONE_IN[regione];
}

export function regioneDi(regione: Regione): string | undefined {
  return REGIONE_DI[regione];
}

/** Per il guardiano: le chiavi delle due tabelle, così che possa provarle contro il tipo. */
export const REGIONE_CHIAVI: readonly Regione[] = Object.keys(REGIONE_IN) as Regione[];

// ── «AD ANCONA», «ALL'AQUILA», «ALLA SPEZIA» ───────────────────────────────────────────────
//
// Tre regole, e nessuna si vede dalla grafia del nome.
//
//  1. La D EUFONICA. Davanti a un nome che comincia per a- la preposizione diventa «ad»:
//     ad Ancona, ad Agrigento, ad Avellino, ad Asti, ad Alessandria, ad Aosta, ad Arezzo.
//     Davanti alle altre vocali l'uso moderno tiene «a»: a Imperia, a Enna, a Udine. Questa
//     è la forma che insegna l'Accademia della Crusca, ed è quella che il corpus italiano di
//     questo repository già scrive.
//  2. L'ARTICOLO NEL NOME. L'Aquila e La Spezia se lo portano dietro, e la preposizione ci si
//     fonde: all'Aquila, alla Spezia; dell'Aquila, della Spezia. «a La Spezia» e «di L'Aquila»
//     sono esattamente cio che scrive una vista tradotta a macchina.
//  3. L'APOSTROFO E QUELLO ASCII. Misurato sul corpus di questo repository: 3.795 apostrofi
//     dritti contro 12 tipografici nelle stringhe italiane. Il guardiano della tipografia
//     vieta il ricciuto per l'italiano, ma solo dentro city-desc-overrides — questo file non
//     lo vedrebbe, è per questo la regola e ripetuta nel guardiano di questo strato.
const VOCALE_A = /^[Aa]/;

/** «a Roma», «ad Ancona», «all'Aquila», «alla Spezia». */
export function aCitta(nome: string, art?: ItCittaFatti["art"]): string {
  if (art === "l'") return `all'${nome.replace(/^[Ll]'/, "")}`;
  if (art === "la") return `alla ${nome.replace(/^[Ll]a\s+/, "")}`;
  return `${VOCALE_A.test(nome) ? "ad" : "a"} ${nome}`;
}

/** «di Roma», «dell'Aquila», «della Spezia». */
export function diCitta(nome: string, art?: ItCittaFatti["art"]): string {
  if (art === "l'") return `dell'${nome.replace(/^[Ll]'/, "")}`;
  if (art === "la") return `della ${nome.replace(/^[Ll]a\s+/, "")}`;
  return `di ${nome}`;
}

/** Il nome come SOGGETTO, con l'articolo che gli spetta: «L'Aquila», «La Spezia», «Roma».
 *  `iniziale` decide la maiuscola dell'articolo, che a inizio frase e obbligatoria. */
export function conArticolo(nome: string, art: ItCittaFatti["art"], iniziale: boolean): string {
  if (!art) return nome;
  if (art === "l'") {
    const nudo = nome.replace(/^[Ll]'/, "");
    return iniziale ? `L'${nudo}` : `l'${nudo}`;
  }
  const nudo = nome.replace(/^[Ll]a\s+/, "");
  return iniziale ? `La ${nudo}` : `la ${nudo}`;
}
