// IL GUARDIANO DELLO STRATO ITALIANO.
//
// Prova i casi NEGATIVI, non quelli positivi: che il paragrafo NON compaia in un'altra lingua,
// che NON compaia fuori dall'Italia, che una preposizione NON stia davanti a un nome. Un test
// che dimostra solo che la cosa funziona dove deve funzionare non impedisce nessuno dei guai
// che questo file ha gia pagato.
//
// TRE COSE CHE QUESTO GUARDIANO NON PUO VEDERE, e che sono state misurate a mano il
// 06.10.2026. Stanno scritte qui perche chi aggiunge una riga sappia che cosa gli manca:
//
//  1. SE LA CHIAVE RAGGIUNGE UNA PAGINA. Le chiavi sono gli slug della sitemap di produzione
//     (/weather/italy/<slug>, 445 URL). Una chiave scritta col nome italiano — «it/roma»
//     invece di «it/rome» — compila, passa tutti i test e non raggiunge niente. Il controllo e
//     il confronto con l'elenco degli slug della sitemap: fatto il 06.10.2026, 236 chiavi su
//     236 trovate, zero chiavi morte. Da rifare a ogni lotto nuovo.
//  2. SE LA LOCALITA E UN COMUNE O UN QUARTIERE. Il pool dei luoghi non porta il codice di
//     tipo: «Quarto Oggiaro» (182.118) e un quartiere di Milano, «Circoiscrizione II»
//     (141.344) e una circoscrizione di Firenze — col refuso dell'archivio —, e nessuno dei
//     due si distingue da una cittadina guardando il nome. Si setaccia a mano.
//  3. SE IL NOME CHE LA PAGINA SCRIVE E ITALIANO. L'archivio dei luoghi porta esonimi inglesi
//     per alcune citta italiane, e senza una riga in place-i18n la pagina ITALIANA scriveva
//     «Padua» invece di «Padova». Misurato in lib/outlook-cities: ["Padua","IT",…].
import { describe, expect, it } from "vitest";
import { localizedCity } from "@/lib/place-i18n";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";
import { cityDescOverride } from "./city-desc-overrides";
import { composeMetaDesc } from "./meta-description";
import {
  CLIMA_MECCANICA,
  CLIMA_MECCANICA_2,
  CLIMA_NOME,
  IT_ALIAS,
  IT_CITTA,
  IT_NON_SERVITI,
  REGIONE_CHIAVI,
  aCitta,
  conArticolo,
  diCitta,
  itCittaFatti,
  regioneDi,
  regioneIn,
  type Regione,
} from "./it-city-facts";
import {
  IT_CITY_GABARITI,
  IT_CITY_VIEWS,
  IT_VISTA_TITOLI,
  itCityCopy,
  itCityFaq,
  itCityTitle,
  itGabarito,
  itViewTitle,
} from "./it-city-copy";

const CHIAVI = Object.keys(IT_CITTA);
/** Tutti i gabariti in chiaro, con la vista da cui vengono. */
const TUTTI: Array<[string, string]> = IT_CITY_VIEWS.flatMap((v) => [
  ...IT_CITY_GABARITI[v].base.map((t) => [v, t] as [string, string]),
  ...(IT_CITY_GABARITI[v].vento ?? []).map((t) => [v, t] as [string, string]),
  // Il pool `sci` entra QUI, altrimenti le righe delle stazioni sciistiche si sottraggono a
  // ogni regola di questo file — {quadro} obbligatorio, il nome nel primo periodo, la
  // subordinante davanti a {meccanica}. Una vorlage che nessun guardiano legge è una vorlage
  // senza regole.
  ...(IT_CITY_GABARITI[v].sci ?? []).map((t) => [v, t] as [string, string]),
]);

/** Il nome che la pagina scriverebbe: lo stesso cammino che fa lo strato. L'archivio porta
 *  l'esonimo inglese per alcune citta, quindi il nome NON e ricavabile dallo slug. */
const NOMI: Record<string, string> = {
  rome: "Rome", milan: "Milan", naples: "Naples", turin: "Turin", padua: "Padua",
  mantua: "Mantua", florence: "Florence", venice: "Venice", genoa: "Genoa",
  laquila: "L'Aquila", "la-spezia": "La Spezia", forli: "Forlì",
  "reggio-nellemilia": "Reggio nell'Emilia", "cava-de-tirreni": "Cava De' Tirreni",
  "quartu-santelena": "Quartu Sant'Elena",
  // Charge 14: l'archivio porta l'accento e lo slug no — provato sull'h1 della pagina viva.
  codogne: "Codognè",
};
const nomeDi = (slug: string) =>
  NOMI[slug] ?? slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const luogo = (slug: string) => ({ countryCode: "IT", name: nomeDi(slug), slug });
const etichetta = (slug: string) => localizedCity(nomeDi(slug), "it", "IT");

/** Le preposizioni italiane, semplici e articolate, con cui un inquadramento puo aprire —
 *  piu i quattro PARTICIPI che alcune righe usano al posto della preposizione.
 *
 *  I participi concordano col nome della citta, e in italiano un nome di citta e FEMMINILE
 *  SINGOLARE: «Genova, stretta fra l'Appennino e il mare», «Modica, incassata nelle cave».
 *  Per questo sono ammessi solo nella forma in -a; un «-o» o un plurale qui vorrebbe dire che
 *  chi ha scritto la riga ha concordato con un'altra parola. La stessa cautela per cui il lato
 *  scandinavo tiene una nota a parte sul predicativo attaccato al nome del luogo. */
/** Le sequenze preposizione + articolo che in italiano NON esistono, perche quelle cinque
 *  preposizioni si fondono per forza: «di il» e sempre «del». `con` e `per` restano fuori
 *  perche non si fondono. */
const NON_FUSA = /\b(di|a|da|in|su)\s+(il|lo|la|i|gli|le|l')\s/;

/*  Due forme, e la differenza conta: una preposizione articolata ELISA sta attaccata alla
 *  parola che segue — «nell'Agro Pontino», «sull'Olona», «all'imbocco» — mentre tutte le altre
 *  vogliono uno spazio. La prima stesura pretendeva lo spazio da entrambe e ha bocciato
 *  diciotto inquadramenti corretti: l'apostrofo E il confine, e cercarne un altro dopo di lui
 *  significa non trovare mai niente. */
const PREPOSIZIONI = new RegExp(
  "^(?:" +
    "(?:a|accanto|ad|ai|al|alla|alle|allo|agli|coi|col|con|da|dai|dal|dalla|dalle|dallo|dagli" +
    "|davanti" +
    "|degli|dei|del|della|delle|dello|dentro|di|dietro|dove|fino|fra|in|intorno|lungo|negli" +
    "|nei|nel|nella|nelle|nello|oltre|per|presso|sopra|sotto|su|sugli|sui|sul|sulla|sulle" +
    "|sullo|tra|verso|bianca|circondata|incassata|stretta)\\s" +
    "|(?:all|coll|dall|dell|nell|sull)'\\p{L}" +
  ")",
  "u",
);

// ── LA PORTA ───────────────────────────────────────────────────────────────────────────────
describe("it-city-copy: la porta", () => {
  it("non scatta in nessun'altra lingua che l'italiano", () => {
    for (const lang of ["de", "en", "fr", "es", "pt", "nl", "ca", "ro", "ar", "ja"]) {
      expect(itCityCopy("weather", lang, luogo("rome"))).toBeUndefined();
      expect(itCityTitle("Roma", lang, luogo("rome"))).toBeUndefined();
      expect(itViewTitle("pollen", "Roma", lang, luogo("rome"))).toBeUndefined();
      expect(itCityFaq(lang, luogo("rome"))).toEqual([]);
    }
  });

  it("non scatta fuori dall'Italia, nemmeno in italiano", () => {
    // I VICINI DI LINGUA ITALIANA sono il caso pericoloso: dire «si trova in Lombardia» di
    // Lugano sarebbe falso, non sgraziato. E Chiasso, Mendrisio e Locarno leggono in italiano
    // esattamente come Como e Varese, che stanno a venti chilometri.
    const fuori = [
      { countryCode: "CH", name: "Lugano", slug: "lugano" },
      { countryCode: "CH", name: "Locarno", slug: "locarno" },
      { countryCode: "CH", name: "Bellinzona", slug: "bellinzona" },
      { countryCode: "SM", name: "San Marino", slug: "san-marino" },
      { countryCode: "VA", name: "Vatican City", slug: "vatican-city" },
      { countryCode: "HR", name: "Rovinj", slug: "rovinj" },
      { countryCode: "DE", name: "Berlin", slug: "berlin" },
      // E un omonimo vero: Verona esiste anche negli Stati Uniti (Wisconsin, New Jersey).
      { countryCode: "US", name: "Verona", slug: "verona" },
      { countryCode: "FR", name: "Nice", slug: "nice" },
    ];
    for (const p of fuori) {
      expect(itCityCopy("weather", "it", p), `${p.name}/${p.countryCode}`).toBeUndefined();
      expect(itCityTitle(p.name, "it", p), `${p.name}/${p.countryCode}`).toBeUndefined();
      expect(itCityFaq("it", p)).toEqual([]);
    }
  });

  it("serve il caso positivo, altrimenti i test di sopra non provano niente", () => {
    // Una porta che dice sempre no passa ogni prova negativa. Questo e il contro-test.
    expect(itCityCopy("weather", "it", luogo("rome"))).toContain("Roma");
    expect(itCityTitle("Roma", "it", luogo("rome"))).toContain("domani");
    expect(itCityFaq("it", luogo("rome")).length).toBeGreaterThan(0);
  });

  it("non serve un omonimo coperto", () => {
    expect(itCityCopy("weather", "it", { ...luogo("rome"), shadowed: true })).toBeUndefined();
  });

  it("non serve nessuno dei settantadue quartieri della lista di esclusione", () => {
    // Dal nome un quartiere non si distingue da una cittadina, e i due piu grandi hanno piu
    // abitanti di una provincia: Quarto Oggiaro 182.118 (quartiere di Milano) e Mestre 147.662
    // (terraferma di Venezia). Scriverci sopra «si trova in Lombardia» o «è il capoluogo del
    // Veneto» sarebbe un'affermazione falsa, non una sgrammaticatura — e nessun test di corpus
    // la vedrebbe. Questo si.
    expect(IT_NON_SERVITI.length).toBe(72);
    const serviti = new Set(CHIAVI.map((k) => k.slice(3)));
    const male = IT_NON_SERVITI.filter((slug) => serviti.has(slug));
    expect(male, "un quartiere e entrato nella tabella").toEqual([]);
    // E la lista non ha doppioni, altrimenti il conto di chiusura non tornerebbe.
    expect(new Set(IT_NON_SERVITI).size).toBe(IT_NON_SERVITI.length);
  });

  it("risolve le chiavi alias sulla stessa riga", () => {
    for (const [alias, vero] of Object.entries(IT_ALIAS)) {
      expect(IT_CITTA[vero], `alias ${alias} -> ${vero}`).toBeDefined();
      expect(alias.startsWith("it/")).toBe(true);
    }
  });
});

// ── LA TABELLA DEI FATTI ───────────────────────────────────────────────────────────────────
describe("it-city-facts: la tabella", () => {
  it("porta ogni chiave come it/<slug> in minuscolo", () => {
    const male = CHIAVI.filter((k) => !/^it\/[a-z0-9-]+$/.test(k));
    expect(male).toEqual([]);
  });

  it("non ha una chiave che la FONTE conta diversamente dall'esecuzione", () => {
    // La trappola francese: davanti ai due punti di una chiave stava uno SPAZIO INDIVISIBILE
    // (U+00A0). TypeScript lo accetta come spazio, tsc passava, tutti i test restavano verdi —
    // e la riga diventava invisibile solo per gli STRUMENTI, perche la regex delle chiavi non
    // la prendeva piu. Questo test confronta quante chiavi scrive la fonte e quante ne conosce
    // l'esecuzione.
    const src = readSorgente("it-city-facts.ts");
    const nellaFonte = [...src.matchAll(/^ {2}"(it\/[^"]+)":/gm)].map((m) => m[1]);
    expect(nellaFonte.length).toBe(CHIAVI.length);
    expect([...nellaFonte].sort()).toEqual([...CHIAVI].sort());
    // E nessuno spazio indivisibile nella SINTASSI (nella prosa italiana non serve mai).
    expect(src.includes(" ")).toBe(false);
  });

  it("da a ogni riga una regione che le due tabelle delle preposizioni conoscono", () => {
    const male: string[] = [];
    for (const [k, f] of Object.entries(IT_CITTA)) {
      if (!REGIONE_CHIAVI.includes(f.regione)) male.push(`${k}: regione ignota ${f.regione}`);
      if (!regioneIn(f.regione)) male.push(`${k}: nessun «in ${f.regione}»`);
      if (!regioneDi(f.regione)) male.push(`${k}: nessun «di ${f.regione}»`);
    }
    expect(male).toEqual([]);
  });

  it("scrive un inquadramento che e un GRUPPO PREPOSIZIONALE e non una frase", () => {
    const male: string[] = [];
    for (const [k, f] of Object.entries(IT_CITTA)) {
      if (!f.quadro) male.push(`${k}: quadro vuoto`);
      // Nessuna punteggiatura di fine frase: entra dopo una virgola, dentro il periodo altrui.
      if (/[.!?;]/.test(f.quadro)) male.push(`${k}: quadro con punteggiatura di frase`);
      // Minuscolo all'inizio: non e mai l'inizio di una frase.
      if (/^[A-ZÀÈÉÌÒÙ]/.test(f.quadro)) male.push(`${k}: quadro con la maiuscola`);
      // E deve cominciare con una PREPOSIZIONE, semplice o articolata, altrimenti non si
      // incastra dopo la virgola. L'elenco e scritto per intero: la prima stesura di questo
      // test ne aveva dimenticate due — `sotto` e `sullo` — e ha segnalato come difettosi
      // quattro inquadramenti perfetti (Carrara, Messina, Nuoro, Reggio Calabria). Poi
      // mancava `accanto`, e la lista ha accusato Pignola e Campello sul Clitunno. Un
      // guardiano con l'elenco incompleto accusa il corpus di un errore proprio.
      if (!PREPOSIZIONI.test(f.quadro)) {
        male.push(`${k}: quadro non comincia con una preposizione — «${f.quadro.slice(0, 40)}»`);
      }
      // Nessun verbo il cui SOGGETTO sia la citta: quello lo porta gia {posizione}, e due verbi
      // per un soggetto fanno una frase sgrammaticata. Una relativa col proprio soggetto —
      // «dove il Po lascia le Alpi» — va benissimo, ed e per questo che la regola guarda
      // l'INIZIO e non tutto il gruppo.
      if (/^(si trova|è|sorge|si estende|si affaccia|dista)\b/.test(f.quadro)) {
        male.push(`${k}: quadro comincia con un verbo che ha la citta per soggetto`);
      }
      // E nessun EVENTO al passato remoto. La stessa riga compare in diciannove viste, quindi
      // deve essere un tratto permanente: «ai piedi del Vesuvio, dove la lava raggiunse il
      // porto» era vero e fuori posto sulla pagina della qualita dell'aria. Il controllo e
      // un'euristica sulle desinenze del passato remoto, non un'analisi — ed e bastata.
      // SOLO parole minuscole, perché «Brennero» finisce in -ennero e non è un verbo: la prima
      // stesura di questa euristica bocciava Vipiteno per il nome del suo passo. Un guardiano che
      // accusa il corpus di una desinenza che appartiene a un nome proprio.
      if (/\b[a-zàèéìòù]+(?:arono|erono|irono|ettero|ennero)\b|\b(?:fu|furono|nacque|sorse|giunse|raggiunse|distrusse|seppellì)\b/.test(f.quadro)) {
        male.push(`${k}: quadro racconta un evento passato — «${f.quadro.slice(0, 50)}»`);
      }
      // E il quadro non PUÒ collocare il luogo dentro se stesso. «Maniago si trova in Friuli, ai
      // piedi delle Prealpi Carniche, nella città dei coltelli»: la città dei coltelli È Maniago,
      // e come terzo membro di un elenco di luoghi la frase dice che Maniago si trova in Maniago.
      // Come apposizione sarebbe giusta — «Maniago, la città dei coltelli» — ma qui il quadro
      // entra sempre dopo una virgola in una catena locativa, quindi la perifrasi non ci sta.
      // Trovato leggendo la charge 9 (sei righe nuove) e misurato poi su tutta la tabella: ce
      // n'erano altre quattro gia pubblicate, Maniago, Casamassima, Barile e Castelfidardo.
      // `\b` finale NO: «città» termina in à, e in JavaScript \b è ASCII — dopo una lettera
      // accentata non c'è alcun confine, quindi `città\b` non ha mai corrisposto e la prima
      // stesura di questo guardiano è passata VERDE con Camerino difettoso sotto gli occhi.
      // È la seconda volta nello stesso file (prima era `/^(è|si trova)\b/`): la coda va scritta
      // come un lookahead Unicode.
      if (/\b(?:nel|nella|in un|in una)\s+(?:paese|città|patria|capitale|borgo)(?!\p{L})/u.test(f.quadro)) {
        male.push(`${k}: quadro colloca il luogo dentro se stesso — «${f.quadro.slice(-40)}»`);
      }
      // E non ripete la REGIONE, che la frase ha già detto due parole prima: «Balsorano si
      // trova in Abruzzo, nella valle del Liri, dove l'Abruzzo tocca il Lazio». Trovato
      // leggendo la charge 10; c'era anche Rende, con «in Calabria … dell'università della
      // Calabria».
      //
      // TRE ESENZIONI PER NOME, e sono nomi propri, non ripetizioni: il «canale di Sicilia» è
      // un braccio di mare che si chiama così, e Gela, Mazara del Vallo e Licata ci stanno
      // davvero sopra. Un guardiano senza queste tre righe accuserebbe tre inquadramenti
      // corretti — lo stesso errore dell'elenco incompleto delle preposizioni, già fatto due
      // volte in questo file.
      const ESENTI = new Set(["it/gela", "it/mazara-del-vallo", "it/licata"]);
      if (!ESENTI.has(k) && new RegExp(`\\b${f.regione}(?!\\p{L})`, "u").test(f.quadro)) {
        male.push(`${k}: quadro ripete la regione ${f.regione} — «${f.quadro}»`);
      }
    }
    expect(male).toEqual([]);
  });

  // La risposta del lago vale per QUARANTADUE luoghi in nove regioni: Garda e Lario, ma anche i
  // tre invasi lucani, Bracciano dentro il suo cratere e il Trasimeno. Diceva «un lago
  // prealpino», e per otto di quei quarantadue era falso — lo stesso errore della meccanica
  // sublitoranea che parlava del mare e finiva su Perugia. Una frase condivisa da tutto il
  // corpus non puo portare un aggettivo che ne descrive una parte.
  it("non lega la risposta del lago a una sola geografia", () => {
    const LEGAMI = /\b(prealpin|alpin|padan|lombard|ventin|mediterrane|del Garda|insubric)/i;
    const male: string[] = [];
    for (const k of ["it/riva-del-garda", "it/pignola", "it/bracciano", "it/spinoso"]) {
      const f = IT_CITTA[k];
      expect(f?.acqua, `${k} deve avere acqua: "lago" perche questo test lo usi`).toBe("lago");
      const risposta = itCityFaq("it", { slug: k.slice(3), countryCode: "IT", name: "X" })
        .find((q) => q.q.includes("lago"))?.a;
      expect(risposta, `${k}: manca la domanda del lago`).toBeTruthy();
      // Il quadro del luogo puo nominare la sua geografia; la parte CONDIVISA no.
      const condivisa = risposta!.split(" X ")[0];
      if (LEGAMI.test(condivisa)) {
        male.push(`${k}: la parte condivisa lega il lago a una geografia — «${condivisa.slice(0, 60)}»`);
      }
    }
    expect(male).toEqual([]);
  });

  it("da al vento il suo articolo e alla posizione il suo verbo", () => {
    const male: string[] = [];
    for (const [k, f] of Object.entries(IT_CITTA)) {
      // {vento} entra in apposizione e non vuole mai una preposizione davanti: l'articolo
      // deve stare dentro il valore.
      if (f.vento && !/^(il|lo|la|l')\s?/.test(f.vento)) male.push(`${k}: vento senza articolo — «${f.vento}»`);
      // La posizione porta il verbo con se, perche i gabariti la posano dopo il nome.
      // `\s` e non `\b`: in JavaScript `\b` e definito sui caratteri di parola ASCII, quindi
      // fra «è» e lo spazio che segue NON c'e nessun confine e la prima stesura di questo test
      // bocciava tutti e diciannove i capoluoghi. Stessa classe di errore del guardiano tedesco
      // che leggeva male le maiuscole.
      if (f.posizione && !/^(è|si trova|dà|fa)\s/.test(f.posizione)) {
        male.push(`${k}: posizione senza verbo in testa — «${f.posizione}»`);
      }
      // «è» con l'accento e non «e»: in italiano sono due parole diverse, e «Milano e il
      // capoluogo» non e una frase. E l'errore che la prima stesura di questo file conteneva
      // diciannove volte.
      if (f.posizione && /^e\s/.test(f.posizione)) male.push(`${k}: posizione comincia con «e» invece che «è»`);
    }
    expect(male).toEqual([]);
  });

  it("non da a due localita lo stesso inquadramento", () => {
    // E la ragione per cui {quadro} e obbligatorio: regione, clima e vento sono identici per
    // le citta della cintura milanese, e solo questo campo le distingue.
    const visti = new Map<string, string>();
    const male: string[] = [];
    for (const [k, f] of Object.entries(IT_CITTA)) {
      const gia = visti.get(f.quadro);
      if (gia) male.push(`${k} ha lo stesso quadro di ${gia}`);
      else visti.set(f.quadro, k);
    }
    expect(male).toEqual([]);
  });

  it("tiene le due tabelle del clima complete e diverse fra loro", () => {
    for (const c of Object.keys(CLIMA_NOME) as Array<keyof typeof CLIMA_NOME>) {
      expect(CLIMA_MECCANICA[c], `meccanica ${c}`).toBeTruthy();
      expect(CLIMA_MECCANICA_2[c], `meccanica2 ${c}`).toBeTruthy();
      expect(CLIMA_MECCANICA[c]).not.toBe(CLIMA_MECCANICA_2[c]);
      // Entrambe entrano dietro «dove»/«in cui»: minuscole e senza punto finale.
      for (const m of [CLIMA_MECCANICA[c], CLIMA_MECCANICA_2[c]]) {
        expect(/^[a-zàèéìòù]/.test(m), `${c}: la meccanica comincia con la maiuscola`).toBe(true);
        expect(/[.!?]$/.test(m), `${c}: la meccanica finisce con un punto`).toBe(false);
        // UN `è` SEGUITO DA UN VERBO PLURALE è il segno che una CONGIUNZIONE `e` ha preso un
        // accento che non le spetta. È esattamente quello che è accaduto qui: «il versante al
        // sole E quello all'ombra VIVONO due giornate diverse» — soggetto doppio, verbo plurale
        // — è diventato «il versante al sole È quello all'ombra vivono», e la frase è uscita
        // rotta su ogni località alpina dalla v1.38.51 alla v1.38.60. Nessun test la vedeva:
        // il periodo si disegnava, le fughe si chiudevano, la tipografia era giusta.
        //
        // L'euristica è grossolana di proposito — un `è` e un plurale a meno di sessanta
        // caratteri — perché il caso che deve impedire è grossolano.
        const sospetto = /\bè\b.{0,60}?\b\w+(?:ano|ono|anno)\b/.exec(m);
        expect(sospetto, `${c}: «è» seguito da un verbo plurale — una congiunzione accentata per sbaglio? «${m.slice(0, 90)}»`).toBeNull();
      }
    }
  });

  it("non fa dire «il mare» a un clima che porta anche localita dell'interno", () => {
    // Misurato il 06.10.2026: la prima stesura di `temperato-sublitoraneo` diceva «il mare
    // smussa gli estremi», ed e uscita parola per parola sulla pagina di Como — che sta su un
    // lago prealpino — e su quella di Perugia, a cento chilometri da qualunque costa. La
    // meccanica di un tipo deve essere vera per OGNI localita che lo porta.
    const conMare = (Object.keys(CLIMA_NOME) as Array<keyof typeof CLIMA_NOME>).filter(
      (c) => /\bmare\b|brezza di mare/.test(CLIMA_MECCANICA[c] + " " + CLIMA_MECCANICA_2[c]),
    );
    const interni = new Set(
      Object.values(IT_CITTA).filter((f) => !f.acqua).map((f) => f.clima),
    );
    const male = conMare.filter((c) => interni.has(c));
    expect(male, "un clima nomina il mare ma porta anche localita senza acqua").toEqual([]);
  });
});

// ── LE FUSIONI: «ad Ancona», «all'Aquila», «alla Spezia», «nel Lazio» ──────────────────────
describe("it-city-facts: le fusioni della preposizione", () => {
  it("usa la d eufonica davanti ai nomi che cominciano per a-", () => {
    expect(aCitta("Ancona")).toBe("ad Ancona");
    expect(aCitta("Agrigento")).toBe("ad Agrigento");
    expect(aCitta("Asti")).toBe("ad Asti");
    expect(aCitta("Avellino")).toBe("ad Avellino");
    // Davanti alle altre vocali l'uso moderno tiene «a».
    expect(aCitta("Imperia")).toBe("a Imperia");
    expect(aCitta("Enna")).toBe("a Enna");
    expect(aCitta("Udine")).toBe("a Udine");
    expect(aCitta("Roma")).toBe("a Roma");
  });

  it("fonde la preposizione con l'articolo che sta nel nome", () => {
    expect(aCitta("L'Aquila", "l'")).toBe("all'Aquila");
    expect(diCitta("L'Aquila", "l'")).toBe("dell'Aquila");
    expect(aCitta("La Spezia", "la")).toBe("alla Spezia");
    expect(diCitta("La Spezia", "la")).toBe("della Spezia");
    // E il nome come soggetto tiene il suo articolo, maiuscolo a inizio frase.
    expect(conArticolo("L'Aquila", "l'", true)).toBe("L'Aquila");
    expect(conArticolo("L'Aquila", "l'", false)).toBe("l'Aquila");
    expect(conArticolo("La Spezia", "la", true)).toBe("La Spezia");
    expect(conArticolo("Roma", undefined, true)).toBe("Roma");
    // Idempotente anche se l'archivio scrivesse il nome nudo.
    expect(conArticolo("Aquila", "l'", true)).toBe("L'Aquila");
    expect(aCitta("Spezia", "la")).toBe("alla Spezia");
  });

  it("scrive «nel Lazio» e «nelle Marche», mai «in Lazio»", () => {
    expect(regioneIn("Lazio")).toBe("nel Lazio");
    expect(regioneIn("Marche")).toBe("nelle Marche");
    expect(regioneIn("Lombardia")).toBe("in Lombardia");
    expect(regioneDi("Lazio")).toBe("del Lazio");
    expect(regioneDi("Marche")).toBe("delle Marche");
    expect(regioneDi("Abruzzo")).toBe("dell'Abruzzo");
    expect(regioneDi("Emilia-Romagna")).toBe("dell'Emilia-Romagna");
    expect(regioneDi("Umbria")).toBe("dell'Umbria");
  });

  it("copre tutte e venti le regioni in entrambe le tabelle", () => {
    expect(REGIONE_CHIAVI.length).toBe(20);
    for (const r of REGIONE_CHIAVI) {
      expect(regioneIn(r as Regione), `in ${r}`).toBeTruthy();
      expect(regioneDi(r as Regione), `di ${r}`).toBeTruthy();
    }
  });
});

// ── LE TRAPPOLE DI LINGUA, LETTE SUI GABARITI ──────────────────────────────────────────────
describe("it-city-copy: le trappole di lingua", () => {
  it("legge davvero dei gabariti", () => {
    // Una sonda che non trova niente passa ogni test qui sotto.
    expect(TUTTI.length).toBeGreaterThanOrEqual(19 * 3);
  });

  it("non mette mai una preposizione davanti al nome", () => {
    // «a Roma» si scrive {aCitta}, non «a {laCitta}»: altrimenti esce «a La Spezia».
    // SOLO le cinque che si contraggono con l'articolo — a, da, di, in, su. `sopra`, `sotto`,
    // `tra`, `per`, `con` non si contraggono, quindi «sopra la Spezia» e «sopra Amalfi» sono
    // corretti e {laCittaL} è proprio la forma che vogliono. La prima stesura elencava tutte le
    // preposizioni e bocciava i due gabariti di montagna — lo stesso errore che questo file ha
    // già fatto una volta con `con le`, e la stessa correzione: la regola segue la grammatica
    // italiana, non l'elenco delle preposizioni.
    const PREP = /\b(a|ad|da|di|in|su)\s\{(laCitta|laCittaL|city)\}/;
    const male = TUTTI.filter(([, t]) => PREP.test(t)).map(([v, t]) => `${v}: ${t.slice(0, 90)}`);
    expect(male).toEqual([]);
  });

  it("non usa mai il nome nudo", () => {
    // {city} non porta l'articolo: su L'Aquila e La Spezia darebbe una frase sbagliata.
    const male = TUTTI.filter(([, t]) => /\{city\}/.test(t)).map(([v, t]) => `${v}: ${t.slice(0, 90)}`);
    expect(male).toEqual([]);
  });

  it("mette {meccanica} SEMPRE dietro una subordinante", () => {
    const male: string[] = [];
    for (const [v, t] of TUTTI) {
      if (!t.includes("{meccanica}")) {
        male.push(`${v}: nessuna {meccanica}`);
        continue;
      }
      if (!/\b(dove|in cui|nel quale|perché|quello in cui)\s\{meccanica\}/.test(t)) {
        male.push(`${v}: {meccanica} senza subordinante — ${t.slice(0, 90)}`);
      }
      // E CHIUDE LA FRASE, perche la fuga porta una PROPOSIZIONE e non un gruppo nominale:
      // tutto cio che si scrive dopo di essa resta senza soggetto. Il controllo di sopra vede
      // la subordinante DAVANTI e non vede che la frase continua DIETRO, e il 09.10.2026 due
      // gabariti nuovi - tomorrow e weekend - sono passati verdi dicendo «... in cui gli
      // estremi restano piu contenuti ... sposta l'ora in cui la giornata cambia », che in
      // italiano non vuol dire niente. Misurato sull'intera tabella: su 86 gabariti con
      // {meccanica} ottantaquattro chiudono li, e i due che proseguono lo fanno DOPO IL PUNTO,
      // cioe in una frase nuova. L'invariante e quindi il punto, non la fine della stringa.
      const dietro = t.slice(t.indexOf("{meccanica}") + "{meccanica}".length);
      if (dietro.trim() !== "" && !/^[\s]*[.!?]/.test(dietro)) {
        male.push(`${v}: la frase continua dopo {meccanica} - "${dietro.slice(0, 60)}"`);
      }
    }
    expect(male).toEqual([]);
  });

  it("mette {vento} solo in apposizione fra lineette e mai a inizio di gabarito", () => {
    const male: string[] = [];
    for (const [v, t] of TUTTI) {
      if (!t.includes("{vento}")) continue;
      if (!/—\s\{vento\}\s—/.test(t)) male.push(`${v}: {vento} fuori apposizione — ${t.slice(0, 90)}`);
      if (/^\{vento\}/.test(t)) male.push(`${v}: {vento} a inizio frase, l'articolo resterebbe minuscolo`);
      // E mai un verbo subito dopo: «la bora» e singolare, «le brezze» plurale.
      if (/\{vento\}\s+(soffia|arriva|si|porta|entra)/.test(t)) male.push(`${v}: un verbo segue {vento}`);
    }
    expect(male).toEqual([]);
  });

  it("tiene {vento} solo nel pool vento, mai in quello base", () => {
    const male: string[] = [];
    for (const v of IT_CITY_VIEWS) {
      for (const t of IT_CITY_GABARITI[v].base) {
        if (t.includes("{vento}")) male.push(`${v}: {vento} nel pool base`);
      }
      for (const t of IT_CITY_GABARITI[v].sci ?? []) {
        // Una stazione sciistica non ha per forza un vento con nome: {vento} nel pool `sci`
        // uscirebbe come fuga aperta su quelle senza.
        if (t.includes("{vento}")) male.push(`${v}: {vento} nel pool sci`);
      }
    }
    expect(male).toEqual([]);
  });

  it("porta {quadro} in OGNI gabarito", () => {
    const male = TUTTI.filter(([, t]) => !t.includes("{quadro}")).map(([v, t]) => `${v}: ${t.slice(0, 70)}`);
    expect(male).toEqual([]);
  });

  it("nomina la regione in ogni gabarito", () => {
    // E lo scopo dichiarato di questo strato: la regione e l'entita con cui il mercato
    // italiano ordina i luoghi, e prima non compariva in nessuna vista.
    const male = TUTTI.filter(([, t]) => !/\{(posizione|regioneIn|regioneDi)\}/.test(t))
      .map(([v, t]) => `${v}: ${t.slice(0, 70)}`);
    expect(male).toEqual([]);
  });

  it("non comincia nessun gabarito con una fuga che arriva minuscola", () => {
    const MINUSCOLE = /^\{(aCitta|diCitta|laCittaL|posizione|clima|meccanica|quadro|vento|regioneIn|regioneDi)\}/;
    const male = TUTTI.filter(([, t]) => MINUSCOLE.test(t)).map(([v, t]) => `${v}: ${t.slice(0, 60)}`);
    expect(male).toEqual([]);
  });

  it("porta il nome del luogo nel PRIMO periodo di ogni gabarito", () => {
    // LA REGOLA DELLO SNIPPET, e costa piu di quanto sembri. composeMetaDesc prende questo
    // paragrafo come ATTACCO della meta description e taglia alla prima frontiera di frase
    // utile: quello che resta e cio che Google mostra sotto il titolo. Nella prima stesura la
    // terza vorlage di OGNI vista — diciassette su sessanta — apriva con una frase generica, e
    // lo snippet sarebbe stato identico su tutte e 236 le citta. E lo stesso difetto misurato
    // dal lato tedesco, dove 43 snippet su 124 non contenevano il nome della citta.
    //
    // E il nome deve stare PRESTO: il taglio cade a una frontiera dentro il budget, non per
    // forza a fine periodo. Da qui il limite sui caratteri.
    const male: string[] = [];
    for (const [v, t] of TUTTI) {
      const primo = t.split(/(?<=[.?!])\s/)[0];
      if (!/\{(laCitta|laCittaL|aCitta|diCitta)\}/.test(primo)) {
        male.push(`${v}: primo periodo senza nome — «${primo.slice(0, 80)}»`);
        continue;
      }
      const dove = primo.search(/\{(laCitta|laCittaL|aCitta|diCitta)\}/);
      if (dove > 60) male.push(`${v}: nome al carattere ${dove}, troppo tardi per lo snippet`);
    }
    expect(male).toEqual([]);
  });

  it("scrive l'apostrofo ASCII e nessuno spazio indivisibile", () => {
    // Misurato sul corpus di questo repository: 3.795 apostrofi dritti contro 12 ricciuti nelle
    // stringhe italiane. Il guardiano della tipografia vieta il ricciuto per l'italiano ma solo
    // dentro city-desc-overrides, e questo file non lo vedrebbe — da qui la regola ripetuta.
    for (const f of ["it-city-copy.ts", "it-city-facts.ts"]) {
      const src = readSorgente(f);
      expect(src.includes("’"), `${f}: apostrofo ricciuto`).toBe(false);
      expect(src.includes(" "), `${f}: spazio indivisibile`).toBe(false);
    }
  });
});

// ── IL PERIODO DISEGNATO ───────────────────────────────────────────────────────────────────
describe("it-city-copy: il periodo disegnato", () => {
  const resa: Array<[string, string, string]> = [];
  for (const k of CHIAVI) {
    const slug = k.slice(3);
    for (const v of IT_CITY_VIEWS) {
      const s = itCityCopy(v, "it", luogo(slug));
      if (s) resa.push([slug, v, s]);
    }
  }

  it("disegna ogni vista per ogni localita, tranne il surf nell'interno", () => {
    // `surf` e la PRIMA vista condizionata di questo strato: itCityCopy la nega dove la scheda
    // non porta `acqua: "mare"`. Il conto va quindi scritto cosi, e non con un numero fisso —
    // un conto che non distingue i due casi accuserebbe lo strato di un buco che e una regola.
    const costiere = CHIAVI.filter((k) => IT_CITTA[k].acqua === "mare").length;
    expect(resa.length).toBe(CHIAVI.length * (IT_CITY_VIEWS.length - 1) + costiere);
    const vuoti = CHIAVI.flatMap((k) =>
      IT_CITY_VIEWS.filter((v) => !itGabarito(v, "Roma", IT_CITTA[k], `${k}|${v}`)).map((v) => `${k}/${v}`),
    );
    // itGabarito non conosce il cancello — quello sta in itCityCopy — quindi qui i gabariti
    // devono esserci TUTTI, surf compreso: la vista esiste, e solo la chiamata a decidere.
    expect(vuoti).toEqual([]);
  });

  // ── Il cancello del surf ──────────────────────────────────────────────────────────────
  //
  // Senza questo test il cancello si potrebbe togliere senza che niente diventi rosso: il
  // gabarito esiste comunque e il conto qui sopra tornerebbe a sommare tutto. Le due direzioni
  // vanno provate entrambe — nega nell'interno, concede sulla costa.
  it("nega il paragrafo surf dove non c'e il mare e lo concede dove c'e", () => {
    const interno = CHIAVI.filter((k) => IT_CITTA[k].acqua !== "mare");
    const costa = CHIAVI.filter((k) => IT_CITTA[k].acqua === "mare");
    expect(interno.length, "nessuna localita interna: il test non proverebbe niente").toBeGreaterThan(100);
    expect(costa.length, "nessuna localita costiera: il test non proverebbe niente").toBeGreaterThan(50);
    const sbagliati = interno.filter((k) => itCityCopy("surf", "it", luogo(k.slice(3))));
    expect(sbagliati.slice(0, 8), "paragrafo surf su una localita senza mare").toEqual([]);
    const mancanti = costa.filter((k) => !itCityCopy("surf", "it", luogo(k.slice(3))));
    expect(mancanti.slice(0, 8), "manca il paragrafo surf su una localita di mare").toEqual([]);
  });

  it("non lascia nessuna fuga aperta e resta un paragrafo solo", () => {
    const male: string[] = [];
    for (const [k, v, s] of resa) {
      if (/\{\w+\}/.test(s)) male.push(`${k}/${v}: fuga aperta — ${s.slice(0, 80)}`);
      if (/\n/.test(s)) male.push(`${k}/${v}: piu di un paragrafo`);
      if (!/[.!?]$/.test(s)) male.push(`${k}/${v}: non finisce con un punto`);
    }
    expect(male.slice(0, 10)).toEqual([]);
  });

  it("scrive tipografia italiana e nessun articolo doppio", () => {
    const male: string[] = [];
    for (const [k, v, s] of resa) {
      // «di il», «a il», «in la»: la preposizione non si e fusa.
      //
      // SOLO CINQUE preposizioni si fondono con l'articolo in italiano — a, da, di, in, su. La
      // prima stesura di questo test ci aveva messo anche `con`, e ha segnalato come difettoso
      // «con le stesse auto in strada», che e italiano corretto: `con` e `per` non si fondono
      // (e «col» è una forma viva ma facoltativa). Dieci paragrafi accusati per una regola
      // inventata dal guardiano.
      if (NON_FUSA.test(s)) {
        male.push(`${k}/${v}: preposizione non fusa — ${estratto(s, NON_FUSA)}`);
      }
      // «sopra di Amalfi», «sopra della Maddalena»: `sopra` non vuole `di` davanti a un nome di
      // luogo. Usciva da un gabarito che scriveva `sopra {diCitta}`, e con un nome che porta
      // l'articolo diventava «sopra della». Trovato rileggendo le frasi, non dal guardiano.
      if (/\bsopra\s+(di\s+[A-ZÀ]|del|dell'|della|dei|delle|dello)\b/.test(s)) {
        male.push(`${k}/${v}: «sopra» con una preposizione — ${estratto(s, /\bsopra\s+\S+/)}`);
      }
      // «a Ancona» invece di «ad Ancona».
      if (/\ba\s+[AÀ]/.test(s)) male.push(`${k}/${v}: manca la d eufonica — ${estratto(s, /\ba\s+[AÀ]/)}`);
      // «a La Spezia», «di L'Aquila»: l'articolo del nome non si e fuso.
      // L'eccezione sta nei FATTI e non qui: un toponimo straniero porta il suo articolo senza
      // contrarlo — «a La Thuile», «di La Thuile», mai «alla Thuile» — e la scheda lo dichiara
      // con `artEstero`. Chi aggiunge un valdostano francoprovenzale deve dichiararlo, non
      // allargare questa regex.
      if (!IT_CITTA[`it/${k}`]?.artEstero && /\b(a|di|da|in|su)\s+(La|L')[A-ZÀ ]/.test(s)) {
        male.push(`${k}/${v}: articolo del nome non fuso`);
      }
      // Spazio prima della punteggiatura (e francese, non italiano).
      if (/\s[,.;:!?]/.test(s)) male.push(`${k}/${v}: spazio prima della punteggiatura`);
      // Doppio spazio.
      if (/ {2}/.test(s)) male.push(`${k}/${v}: spazio doppio`);
      // L'apostrofo ricciuto non entra dalla tabella dei nomi.
      if (s.includes("’")) male.push(`${k}/${v}: apostrofo ricciuto`);
    }
    expect(male.slice(0, 10)).toEqual([]);
  });

  it("non da a due localita lo stesso periodo nella stessa vista", () => {
    const visti = new Map<string, string>();
    const male: string[] = [];
    for (const [k, v, s] of resa) {
      const chiave = `${v}|${s}`;
      const gia = visti.get(chiave);
      if (gia) male.push(`${v}: ${k} identico a ${gia}`);
      else visti.set(chiave, k);
    }
    expect(male.slice(0, 10)).toEqual([]);
  });

  it("non da alla stessa localita lo stesso periodo in due viste", () => {
    const perLuogo = new Map<string, Set<string>>();
    const male: string[] = [];
    for (const [k, v, s] of resa) {
      const set = perLuogo.get(k) ?? new Set<string>();
      if (set.has(s)) male.push(`${k}: periodo ripetuto alla vista ${v}`);
      set.add(s);
      perLuogo.set(k, set);
    }
    expect(male.slice(0, 10)).toEqual([]);
  });

  it("alterna la proposizione del clima fra le viste di una stessa localita", () => {
    // Senza alternanza la stessa localita chiudeva sei paragrafi su sei con la stessa frase
    // (misurato dal lato francese). L'alternanza pende dall'ORDINE della vista, non da un hash.
    const male: string[] = [];
    for (const k of CHIAVI) {
      const f = IT_CITTA[k];
      const uno = IT_CITY_VIEWS.filter((v) => (itCityCopy(v, "it", luogo(k.slice(3))) ?? "").includes(CLIMA_MECCANICA[f.clima])).length;
      const due = IT_CITY_VIEWS.filter((v) => (itCityCopy(v, "it", luogo(k.slice(3))) ?? "").includes(CLIMA_MECCANICA_2[f.clima])).length;
      if (uno === 0 || due === 0) male.push(`${k}: ${uno}/${due} — una sola tabella del clima su 19 viste`);
    }
    expect(male.slice(0, 10)).toEqual([]);
  });

  it("nomina la regione in ogni paragrafo disegnato", () => {
    const male: string[] = [];
    for (const [k, v, s] of resa) {
      const f = IT_CITTA[`it/${k}`];
      if (!s.includes(f.regione) && !s.includes(f.regione.replace("-", "-"))) {
        male.push(`${k}/${v}: la regione ${f.regione} non compare`);
      }
    }
    expect(male.slice(0, 10)).toEqual([]);
  });
});

// ── IL TITOLO ──────────────────────────────────────────────────────────────────────────────
describe("it-city-copy: il titolo", () => {
  it("porta le parole che la misura nomina e nessuna formula che non si cerca", () => {
    const t = itCityTitle("Roma", "it", luogo("rome"))!;
    expect(t).toContain("Meteo Roma");
    expect(t).toContain("oggi");
    // «meteo domani» vale 63,7 di media annua e NON compariva nel titolo comune.
    expect(t).toContain("domani");
    // «meteo 15 giorni» 2,5 contro «meteo 16 giorni» 0,0 — e «16 giorni» non compare in
    // nessuno dei dieci titoli concorrenti misurati su «meteo roma».
    expect(t).toContain("15 giorni");
    expect(t).not.toContain("16 giorni");
    // «meteo ora per ora» vale 0,3 e occupava il posto della parola piu cercata.
    expect(t).not.toContain("ora per ora");
  });

  it("non raddoppia l'articolo dei due nomi che ne portano uno", () => {
    expect(itCityTitle("L'Aquila", "it", luogo("laquila"))).toBe("Meteo L'Aquila oggi e domani — 15 giorni");
    expect(itCityTitle("La Spezia", "it", luogo("la-spezia"))).toBe("Meteo La Spezia oggi e domani — 15 giorni");
  });

  it("tiene «oggi e domani» anche quando il nome e lungo", () => {
    // Il corpo del titolo ha 49 unita di budget. La lineetta sta PRIMA dell'orizzonte proprio
    // perche un nome lungo perda «15 giorni» e non «domani»: clampTitle taglia all'ultimo
    // separatore che ci sta. Qui si misura solo che l'ordine sia quello.
    const t = itCityTitle("San Benedetto del Tronto", "it", luogo("san-benedetto-del-tronto"))!;
    expect(t.indexOf("domani")).toBeLessThan(t.indexOf("—"));
    expect(t.indexOf("15 giorni")).toBeGreaterThan(t.indexOf("—"));
  });

  it("i titoli delle viste secondarie portano le parole misurate", () => {
    // pollen: le specie dei bollettini ITALIANI. Il gabarito comune elencava betulla e
    // ambrosia, che nei bollettini italiani non comandano.
    expect(IT_VISTA_TITOLI.pollen).toContain("graminacee");
    expect(IT_VISTA_TITOLI.pollen).toContain("parietaria");
    expect(IT_VISTA_TITOLI.pollen).not.toContain("betulla");
    expect(IT_VISTA_TITOLI.pollen).not.toContain("ambrosia");
    // climate: il titolo spedito diceva «medie mensili», che vale 0,3; «temperature medie» 58,9.
    expect(IT_VISTA_TITOLI.climate).toContain("temperature medie");
    expect(IT_VISTA_TITOLI.climate).not.toContain("medie mensili");
    expect(IT_VISTA_TITOLI.climate).not.toContain("medie climatiche");
    // history: «meteo ieri» 54,9 contro «storico meteo» 29,4 — tiene entrambe, «ieri» davanti.
    expect(IT_VISTA_TITOLI.history).toContain("ieri");
    expect(IT_VISTA_TITOLI.history).toContain("storico");
    expect(IT_VISTA_TITOLI.history.indexOf("ieri")).toBeLessThan(IT_VISTA_TITOLI.history.indexOf("—"));

    // Il nome entra NUDO — è la forma in cui la domanda si scrive («meteo roma» 41,7 contro
    // «previsioni roma» 2,2) e non ha problemi di fusione.
    expect(itViewTitle("pollen", "L'Aquila", "it", luogo("laquila"))).toBe("Pollini L'Aquila oggi — graminacee e parietaria");
    // «La Spezia» col gabarito intero fa 50 unità contro 49, quindi dal 09.10.2026 — da quando
    // il clamp sta DENTRO la funzione — questo titolo arriva tagliato alla virgola. È il
    // comportamento voluto: la parola misurata resta, la frase cade. Il valore atteso è
    // l'uscita della funzione, non il gabarito.
    expect(itViewTitle("climate", "La Spezia", "it", luogo("la-spezia"))).toBe("Clima La Spezia — temperature medie");
    expect(itViewTitle("history", "Ancona", "it", luogo("ancona"))).toBe("Meteo Ancona ieri — storico e ultimi 12 mesi");
    // E nessuno dei tre supera le 49 unità di budget su un nome di lunghezza normale.
    for (const v of ["pollen", "climate", "history"] as const) {
      expect(itViewTitle(v, "Roma", "it", luogo("rome"))!.length, v).toBeLessThanOrEqual(49);
    }

    // ── LE DIECI AGGIUNTE DEL 10.10.2026 ───────────────────────────────────────────────────
    //
    // La regola di questo blocco: ogni vista porta la parola MISURATA e NON porta la formula
    // che la sonda ha trovato vuota su venti città su venti. Le formule vuote erano, parola per
    // parola, quelle dei titoli spediti, e sono elencate qui perché un titolo futuro non le
    // rimetta dentro per intuizione.
    const MORTE: Record<string, string[]> = {
      nowcast: ["Nowcast", "nowcast", "radar", "Radar"],
      heat: ["Stress da caldo", "stress"],
      solar: ["Previsione solare", "resa FV", "irradianza", "irraggiamento"],
      climaterisk: ["Rischio climatico", "rischio climatico"],
      surf: ["Condizioni surf", "condizioni surf"],
      air: ["AQI", "PM2.5", "pollini"],
      flood: ["allerta", "Allerta", "portata"],
      fire: ["bollettino", "pericolo incendi"],
      besttime: ["Miglior periodo", "miglior periodo"],
      uv: ["protezione solare", "ora per ora"],
    };
    for (const [vista, parole] of Object.entries(MORTE)) {
      for (const p of parole) {
        expect(IT_VISTA_TITOLI[vista as keyof typeof IT_VISTA_TITOLI], `${vista}: ${p}`).not.toContain(p);
      }
    }
    // Il radar NON si nomina, e non è una questione di gusto: coverage.ts porta DWD, FMI, NOAA e
    // MSC, l'Italia non sta in nessuno dei quattro, e `nowcastRadarProvider` torna null anche a
    // Bolzano. È la stessa cautela della mappa delle piene sul lato inglese.
    expect(IT_VISTA_TITOLI.nowcast).toContain("temporali");
    expect(IT_VISTA_TITOLI.nowcast).toContain("oggi");
    // «smog» vale 2,4 su Trends contro 1,6 di «qualità dell'aria», e in Italia la polvere che si
    // misura è il PM10 (`pm2.5` vuota su 11 città su 20, `pm10` su 4).
    expect(IT_VISTA_TITOLI.air.startsWith("Smog ")).toBe(true);
    expect(IT_VISTA_TITOLI.air).toContain("PM10");
    expect(IT_VISTA_TITOLI.air).toContain("qualità dell'aria");
    expect(IT_VISTA_TITOLI.uv).toContain("Indice UV");
    // La frase misurata per intero, non la sua abbreviazione: vedi la misura sulla funzione.
    expect(IT_VISTA_TITOLI.heat).toContain("temperatura percepita");
    expect(IT_VISTA_TITOLI.heat).toContain("afa");
    // `alluvione` è viva su 20 città su 20, `portata` è vuota su 15.
    expect(IT_VISTA_TITOLI.flood).toContain("alluvione");
    // `periodo migliore per visitare` 17/20 contro `miglior periodo per visitare` vuota su 6/20:
    // qui l'ordine delle parole È il risultato.
    expect(IT_VISTA_TITOLI.besttime).toContain("periodo migliore");
    // Il mese NON ci sta: «Quando andare a Mede — periodo migliore, mese per mese» fa 54 unità
    // contro 49, e Mede è fra i nomi più corti della tabella. Vedi la nota sul gabarito.
    expect(IT_VISTA_TITOLI.besttime).not.toContain("mese per mese");
    expect(IT_VISTA_TITOLI.surf).toContain("Meteo mare");
    expect(IT_VISTA_TITOLI.climaterisk).toContain("2050");
    expect(IT_VISTA_TITOLI.fire).toContain("Siccità");
    expect(IT_VISTA_TITOLI.solar).toContain("Ore di sole");

    // LA PREPOSIZIONE SI FONDE ANCHE NEL TITOLO. `besttime` è l'unico gabarito che porta una
    // FRASE invece di un'etichetta, quindi l'unico con `{aC}`: «Quando andare a La Spezia» è
    // esattamente ciò che scrive una vista tradotta a macchina.
    expect(itViewTitle("besttime", "L'Aquila", "it", luogo("laquila"))).toBe("Quando andare all'Aquila — periodo migliore");
    expect(itViewTitle("besttime", "La Spezia", "it", luogo("la-spezia"))).toBe("Quando andare alla Spezia — periodo migliore");
    // La d eufonica: ad Ancona, non a Ancona.
    expect(itViewTitle("besttime", "Ancona", "it", luogo("ancona"))).toContain("Quando andare ad Ancona");
    expect(itViewTitle("besttime", "Roma", "it", luogo("rome"))).toBe("Quando andare a Roma — periodo migliore");

    // IL SURF HA UN CANCELLO PROPRIO, come il paragrafo: «Meteo mare Isernia» sarebbe falso, e
    // il noindex della pagina lo renderebbe invisibile, non vero. Due casi positivi e due
    // negativi, perché il cancello va provato dalla parte in cui può cedere.
    for (const slug of ["rimini", "viareggio"]) {
      expect(IT_CITTA[`it/${slug}`]?.acqua, slug).toBe("mare");
      expect(itViewTitle("surf", etichetta(slug), "it", luogo(slug)), slug).toContain("Meteo mare");
    }
    for (const slug of ["rome", "potenza"]) {
      expect(IT_CITTA[`it/${slug}`]?.acqua, slug).not.toBe("mare");
      expect(itViewTitle("surf", etichetta(slug), "it", luogo(slug)), slug).toBeUndefined();
    }
    // E le altre viste NON hanno quel cancello: una vista che tornasse undefined per tutti
    // passerebbe ogni altra riga di questo file senza che nessuno se ne accorga.
    for (const v of Object.keys(IT_VISTA_TITOLI) as (keyof typeof IT_VISTA_TITOLI)[]) {
      if (v === "surf") continue;
      expect(itViewTitle(v, "Potenza", "it", luogo("potenza")), v).toBeTruthy();
    }
    // Una località italiana SENZA scheda non prende questi titoli: nominare le graminacee e la
    // parietaria è un'affermazione di fatto, non un abbellimento.
    expect(itViewTitle("pollen", "Qualcosa", "it", { countryCode: "IT", name: "Qualcosa", slug: "qualcosa" })).toBeUndefined();
  });

  // ── E QUESTO MISURA IL RISULTATO, NON IL GABARITO ─────────────────────────────────────────
  //
  // Il test qui sopra legge il titolo di «Roma» — quattro lettere — e per questo è rimasto
  // verde mentre `itViewTitle` NON passava da nessun clamp: la rotta scrive
  // `itViewTitle(…) ?? ps(…)` e solo il ramo `ps()` passa per `maybeClampTitle`. Il commento
  // sulla funzione affermava il contrario, e così nessuno l'ha visto.
  //
  // Dal 09.10.2026 il clamp sta dentro la funzione, e un clamp messo su un gabarito non
  // misurato PEGGIORA il titolo: «Clima {c} — temperature medie mese per mese» è una frase
  // senza interruzioni di lista, quindi veniva buttata intera e «temperature medie» (58,9 su
  // Trends) spariva da 647 località su 1.521. Con la virgola arriva al 99 %.
  //
  // Tre promesse, due delle quali sono zeri:
  //   (a) nessun titolo oltre le 49 unità del budget del corpo,
  //   (b) nessuno senza il proprio nome — altrimenti due comuni condividono un titolo,
  //   (c) la parola di TESTA, quella misurata, su OGNI località.
  // La quarta è una cricca: quante volte la coda cade del tutto. I numeri sono la misura del
  // 09.10.2026 sui 1.521 nomi e possono scendere, non salire.
  it("tiene budget, nome e parola di testa su TUTTE le 1.570 località della tabella", () => {
    const TESTA: Record<string, string> = {
      pollen: "Pollini", climate: "Clima", history: "Meteo",
      nowcast: "Pioggia", air: "Smog", uv: "Indice UV", heat: "Caldo",
      flood: "Rischio alluvione", besttime: "Quando andare", surf: "Meteo mare",
      climaterisk: "2050", fire: "Siccità", solar: "Ore di sole",
    };
    /** Quante volte la coda cade del tutto. Misurato il 10.10.2026 sui 1.570 nomi (surf sui 230
     *  che hanno il mare). Può scendere, non salire — e se una charge nuova la fa salire, la
     *  risposta è una coda con una virgola in più, non un numero più grande qui. */
    const SENZA_CODA: Record<string, number> = {
      pollen: 14, climate: 14, history: 0,
      nowcast: 9, air: 95, uv: 14, heat: 325,
      flood: 33, besttime: 328, surf: 0, climaterisk: 2, fire: 14, solar: 0,
    };
    // Le tre tabelle devono nominare le STESSE viste: una vista aggiunta ai gabariti e
    // dimenticata qui non verrebbe misurata da nessuna riga di questo file.
    expect(Object.keys(IT_VISTA_TITOLI).slice().sort()).toEqual(Object.keys(TESTA).sort());
    expect(Object.keys(SENZA_CODA).slice().sort()).toEqual(Object.keys(TESTA).sort());

    const oltre: string[] = [];
    const senzaNome: string[] = [];
    const senzaTesta: string[] = [];
    for (const vista of Object.keys(IT_VISTA_TITOLI) as (keyof typeof IT_VISTA_TITOLI)[]) {
      let senzaCoda = 0;
      let visti = 0;
      for (const chiave of CHIAVI) {
        const slug = chiave.slice(3);
        const nome = etichetta(slug);
        const t = itViewTitle(vista, nome, "it", luogo(slug));
        // Il surf ha un cancello proprio: senza mare non c'è titolo, e non è una lacuna.
        if (!t) {
          expect(vista, `${vista}/${chiave}: nessun gabarito`).toBe("surf");
          expect(IT_CITTA[chiave].acqua, chiave).not.toBe("mare");
          continue;
        }
        visti++;
        if (titleWidth(t) > TITLE_BODY_BUDGET) oltre.push(`${vista}/${chiave}: ${titleWidth(t)} — ${t}`);
        // Il nome come il titolo lo porta: fuso con la preposizione dove il gabarito la ha.
        const fuso = IT_VISTA_TITOLI[vista].includes("{aC}") ? aCitta(nome, IT_CITTA[chiave].art) : nome;
        if (!t.includes(fuso)) senzaNome.push(`${vista}/${chiave}: ${t}`);
        if (!t.includes(TESTA[vista])) senzaTesta.push(`${vista}/${chiave}: ${t}`);
        if (!t.includes(" — ")) senzaCoda++;
      }
      expect(visti, `${vista}: la sonda non ha visto nomi`).toBeGreaterThan(200);
      expect(
        senzaCoda,
        `${vista}: la coda cade del tutto su ${senzaCoda} di ${visti} nomi (misurati ${SENZA_CODA[vista]})`,
      ).toBeLessThanOrEqual(SENZA_CODA[vista]);
    }
    expect(CHIAVI.length, "la sonda non ha visto nomi").toBeGreaterThan(1500);
    expect(oltre.slice(0, 8).join("\n"), `${oltre.length} titoli oltre il budget`).toBe("");
    expect(senzaNome.slice(0, 8).join("\n"), `${senzaNome.length} titoli senza nome`).toBe("");
    expect(senzaTesta.slice(0, 8).join("\n"), `${senzaTesta.length} titoli senza parola di testa`).toBe("");
  });

  // La controprova al miraggio: un gabarito SENZA lineetta non offre al clamp nessun punto di
  // taglio, torna intero (title-clamp.ts) e lascia tagliare Google. E la TESTA fino alla
  // lineetta deve stare nel budget col nome più largo della tabella, altrimenti una località
  // non perde la coda ma il proprio nome.
  it("porta una lineetta su cui il clamp possa tagliare, e una testa che entra sempre", () => {
    const piuLargo = CHIAVI.map((k) => etichetta(k.slice(3)))
      .reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    for (const [vista, gabarito] of Object.entries(IT_VISTA_TITOLI)) {
      expect(gabarito, vista).toContain(" — ");
      // `{aC}` va sostituita come la sostituisce la funzione, altrimenti la testa misurata
      // conterrebbe la fuga in chiaro e il test misurerebbe una stringa che non esiste.
      const testa = gabarito.slice(0, gabarito.indexOf(" — "))
        .replace("{aC}", aCitta(piuLargo, undefined))
        .replace("{c}", piuLargo);
      expect(testa, `${vista}: fuga non sostituita`).not.toContain("{");
      expect(titleWidth(testa), `${vista}: testa ${titleWidth(testa)} con «${piuLargo}»`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

// ── LE DOMANDE ─────────────────────────────────────────────────────────────────────────────
describe("it-city-copy: le domande di «Altre domande»", () => {
  it("chiede sempre del clima e nomina la localita", () => {
    for (const slug of ["rome", "laquila", "la-spezia", "como", "padua"]) {
      const faq = itCityFaq("it", luogo(slug));
      expect(faq.length, slug).toBeGreaterThan(0);
      expect(faq[0].q, slug).toContain("Che clima c'è");
      const nome = etichetta(slug).replace(/^(L'|La )/, "");
      for (const { q, a } of faq) {
        expect(q + a, `${slug}: la domanda non nomina il luogo`).toContain(nome);
      }
    }
  });

  it("da al lago una risposta PROPRIA e non quella del mare", () => {
    // «meteo mare» e non «temperatura del mare»: misurato il 07.10.2026, 30,3 contro 2,3 di
    // media annua su Google Trends Italia. La prima stesura di questo test cercava la formula
    // piccola e si e accorta del cambio.
    const mare = itCityFaq("it", luogo("la-spezia")).find((f) => f.q.includes("meteo mare"));
    const lago = itCityFaq("it", luogo("como")).find((f) => f.q.includes("del lago"));
    expect(mare).toBeDefined();
    expect(lago).toBeDefined();
    expect(lago!.a).not.toBe(mare!.a);
    // Un lago prealpino si scalda in SETTIMANE, il mare in mesi: dargli la risposta del mare
    // direbbe il contrario del vero.
    expect(lago!.a).toContain("settimane");
    expect(mare!.a).toContain("mesi");
    // E nessuna delle due cita un numero, perche un numero cambia da un passaggio all'altro.
    for (const f of [mare!, lago!]) expect(/\d+\s*°/.test(f.a)).toBe(false);
  });

  it("chiede del vento solo dove la scheda ne porta uno", () => {
    const conVento = itCityFaq("it", luogo("trieste"));
    expect(conVento.some((f) => f.q.includes("vento"))).toBe(true);
    expect(conVento.find((f) => f.q.includes("vento"))!.a).toContain("la bora");
    // Padova non ha un vento con nome proprio nella scheda.
    expect(itCityFaq("it", luogo("padua")).some((f) => f.q.includes("vento"))).toBe(false);
  });

  it("nomina l'autorita che la ricerca italiana nomina", () => {
    // «aeronautica» compare in 14 liste di suggerimenti su 15; «arpa» vale 11,1 di media annua
    // e i suggerimenti la chiamano per nome («meteo genova arpal», «meteo venezia arpav»).
    const a = itCityFaq("it", luogo("rome"))[0].a;
    expect(a).toContain("Aeronautica Militare");
    expect(a).toContain("ARPA");
    expect(a).toContain("allerta");
  });
});

// ── LO SNIPPET DELLE PAGINE /weather ITALIANE ──────────────────────────────────────────────
describe("i ritratti italiani nello snippet", () => {
  it("apre con il nome della citta, perche composeMetaDesc taglia alla prima frontiera", () => {
    // MISURATO il 06.10.2026 e non supposto: 13 dei 57 ritratti italiani entravano nella SERP
    // SENZA il nome della citta. L'italiano, come il tedesco, antepone volentieri un gruppo
    // locativo — «Dove l'Appennino incontra la Pianura Padana, Bologna ha un clima…» — e
    // composeMetaDesc taglia alla prima virgola utile, cioe PRIMA del nome. Tredici snippet
    // cominciavano quindi con una frase che non diceva di quale citta si parlasse, e su
    // Piacenza e Forli il primo nome proprio che il lettore incontrava era «Via Emilia».
    //
    // Tutti e tredici riscritti: il nome sta al carattere zero e il suo periodo non contiene
    // virgole, perche la virgola E il punto di taglio. Dal lato tedesco la stessa correzione
    // era stata fatta a mano su 64 ritratti e non era mai stata chiusa da un guardiano: il
    // corpus dei snippet copre spiagge, vette, surf e sci, NON il bacino delle citta.
    //
    // Qui il controllo vale per le localita ITALIANE, che e il perimetro di questo incarico.
    const senzaNome: string[] = [];
    let conRitratto = 0;
    for (const k of CHIAVI) {
      const slug = k.slice(3);
      const place = { name: nomeDi(slug), slug, countryCode: "IT", lat: 42, lon: 12 } as never;
      const ritratto = cityDescOverride(place, "it", etichetta(slug));
      if (!ritratto) continue;
      conRitratto++;
      const composto = composeMetaDesc(ritratto, `Meteo ${etichetta(slug)} — previsioni.`);
      const attacco = composto.split(" — ")[0];
      // Il confronto usa la prima parola del nome: «Reggio nell'Emilia» puo essere tagliato
      // dopo «Reggio», e quello basta perche il lettore sappia di dove si parla.
      const primaParola = etichetta(slug).split(/[\s'’]/)[0];
      if (!attacco.includes(primaParola)) senzaNome.push(`${slug}: ${attacco.slice(0, 100)}`);
    }
    // La sonda deve aver trovato dei ritratti, altrimenti non prova nulla.
    expect(conRitratto).toBeGreaterThan(40);
    expect(senzaNome).toEqual([]);
  });
});

// ── IL SORTEGGIO DEL GABARITO ──────────────────────────────────────────────────────────────
describe("it-city-copy: il sorteggio non degenera", () => {
  it("nessuna coppia di localita pesca lo stesso scheletro su quasi tutte le viste", () => {
    // `stable-hash.ts` calcola h = h*31 + charCode, e 31 ≡ 1 (mod 3): usato nudo con un modulo
    // che divide 30 — e questo strato usa 3, 4 e 2 — non e un hash ma la somma dei codici dei
    // caratteri. Due localita congrue modulo 3 non sono due estrazioni, sono una sola scritta
    // due volte.
    //
    // E IL DIFETTO NON SI VEDE NELLA MEDIA, che e il motivo per cui questo test guarda il
    // PEGGIORE e non il promedio. Misurato il 07.10.2026 su 46.056 coppie senza vento:
    //
    //                      media    peggiore   coppie con >= 16 viste uguali
    //   stableHash nudo     6,31       18/19              134
    //   con lowbias32       6,32       15/19                0
    //
    // La media era giusta in entrambi i casi (atteso 6,33) e la distribuzione per vista
    // uniforme in entrambi: era la CODA a essere sbagliata. Una percentuale e un allarme, non
    // una diagnosi.
    //
    // La soglia sta a 17 e non a 15: aggiungere località fa crescere le coppie, e il massimo
    // di una distribuzione binomiale sale lentamente con esse. A 17 il test resta verde sotto
    // la crescita normale e diventa rosso se la degenerazione torna, che dava 18.
    // Confrontare solo località con lo STESSO numero di gabariti: con `vento` o `sci` il pool
    // cresce e due pool diversi non sono due estrazioni comparabili.
    const senzaVento = CHIAVI.map((k) => ({ slug: k.slice(3), f: IT_CITTA[k] })).filter((o) => !o.f.vento && !o.f.sci);
    expect(senzaVento.length, "la sonda non ha trovato localita senza vento").toBeGreaterThan(50);

    const scelte = new Map<string, number[]>();
    for (const o of senzaVento) {
      scelte.set(o.slug, IT_CITY_VIEWS.map((v) => {
        const testo = itGabarito(v, "Prova", o.f, `${o.slug}|${v}`)!;
        // Quale gabarito e stato pescato? Si riconosce dal suo inizio, prima della prima fuga.
        // RICONOSCERE il gabarito pescato dal suo INIZIO non funziona: molti cominciano con
        // {laCitta}, quindi il prefisso letterale e vuoto e `startsWith("")` e sempre vero —
        // tutti cadrebbero sul primo indice e la media saliva a 10,92 invece di 6,32. Il test
        // accusava il corpus di un difetto proprio. Si riconosce invece dal PEZZO LETTERALE
        // PIU LUNGO, che fra tre frasi diverse e unico.
        return IT_CITY_GABARITI[v].base.findIndex((t) => testo.includes(pezzoPiuLungo(t)));
      }));
    }
    let peggiore = { a: "", b: "", n: -1 };
    let somma = 0, coppie = 0;
    const slugs = [...scelte.keys()];
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) {
        const x = scelte.get(slugs[i])!, y = scelte.get(slugs[j])!;
        let uguali = 0;
        for (let v = 0; v < x.length; v++) if (x[v] === y[v]) uguali++;
        somma += uguali; coppie++;
        if (uguali > peggiore.n) peggiore = { a: slugs[i], b: slugs[j], n: uguali };
      }
    }
    const media = somma / coppie;
    // La media va controllata PERCHE un sorteggio rotto in un altro modo — sempre lo stesso
    // gabarito — darebbe un massimo basso e una media altissima.
    expect(media, `media ${media.toFixed(2)}`).toBeGreaterThan(IT_CITY_VIEWS.length / 3 - 1.5);
    expect(media, `media ${media.toFixed(2)}`).toBeLessThan(IT_CITY_VIEWS.length / 3 + 1.5);
    // LA SOGLIA NON E PIU UN NUMERO SCRITTO A MANO, e il motivo e questo: stava a 17 perche le
    // viste erano 19. L'08.10.2026 ne sono arrivate tre (river, surf, climaterisk) e il test e
    // diventato rosso con un peggiore di 19 su 22 — che in proporzione e MIGLIORE di 17 su 19.
    // Alzare il 17 a mano avrebbe reso verde il test senza sapere se il corpus fosse sano: e il
    // guardiano che fissa da se il valore che dovrebbe controllare.
    //
    // La soglia si ricava invece dal CASO. Ogni vista pesca 1 di 3 indipendentemente, quindi le
    // viste uguali di una coppia seguono una binomiale(n, 1/3). La soglia e il piu piccolo `s`
    // per cui il numero ATTESO di coppie a quel livello scende sotto 0,5: una coppia lassu e
    // normale, due sono un segnale. Il valore si muove da solo quando si aggiunge una vista o
    // una localita, e non va ritoccato.
    //
    // Misurato: a 22 viste e 452.676 coppie la soglia viene 19, e la distribuzione e quella del
    // caso — media 7,338 contro 7,333 attesi, e la coda scende 317, 53, 9, 1, 1. La
    // degenerazione dello stableHash nudo era un'altra cosa: a 19 viste la soglia viene 16, e
    // quel corpus aveva il peggiore a 18 con 134 coppie sopra il 16. Il criterio quindi la
    // prende, e questo e il controllo che conta piu del numero.
    const soglia = sogliaDalCaso(IT_CITY_VIEWS.length, coppie);
    expect(sogliaDalCaso(19, 46056), "il criterio non riproduce piu la soglia storica").toBe(16);
    expect(peggiore.n, `peggiore: ${peggiore.a} ~ ${peggiore.b} su ${IT_CITY_VIEWS.length} viste (soglia dal caso: ${soglia})`)
      .toBeLessThanOrEqual(soglia);
  });
});

/** La probabilita binomiale esatta di `k` successi su `n` con p = 1/3. `n` qui sta sotto 30,
 *  quindi il coefficiente entra in un double senza logaritmi. */
function pmfBinomiale(n: number, k: number, p = 1 / 3): number {
  let c = 1;
  for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
  return c * p ** k * (1 - p) ** (n - k);
}

/** Il piu piccolo numero di viste uguali per cui il numero atteso di coppie scende sotto 0,5.
 *  E la soglia oltre la quale una coincidenza non e piu spiegabile col caso. */
function sogliaDalCaso(viste: number, coppie: number): number {
  for (let s = viste; s >= 1; s--) {
    let coda = 0;
    for (let k = s; k <= viste; k++) coda += pmfBinomiale(viste, k);
    if (coppie * coda >= 0.5) return s + 1;
  }
  return 1;
}

/** Il pezzo letterale piu lungo di un gabarito, cioe la sua impronta: fra le tre frasi di una
 *  vista e unico, mentre l'inizio puo essere una fuga e quindi vuoto. */
function pezzoPiuLungo(gabarito: string): string {
  return gabarito.split(/\{\w+\}/).reduce((a, b) => (b.length > a.length ? b : a), "");
}

/** Legge il sorgente di un file di questo strato — per le regole che vanno provate sulla
 *  FONTE e non su cio che il riassunto ha toccato. */
function readSorgente(nome: string): string {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { readFileSync } = require("node:fs") as typeof import("node:fs");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { join, dirname } = require("node:path") as typeof import("node:path");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { fileURLToPath } = require("node:url") as typeof import("node:url");
  return readFileSync(join(dirname(fileURLToPath(import.meta.url)), nome), "utf8");
}

function estratto(s: string, re: RegExp): string {
  const m = re.exec(s);
  return m ? s.slice(Math.max(0, m.index - 25), m.index + 35) : "";
}

// ── /flood-risk e /river-weather non possono portare lo stesso paragrafo ───────────────────
//
// `RiverFlood` rende DUE pagine indicizzate e riceve per questo un prop `variant`. La chiamata
// italiana lo ignorava: misurato l'08.10.2026, i due paragrafi erano identici carattere per
// carattere su 1.083 coppie di pagine. Questo guardiano prova le due cose che servono, e la
// seconda e quella che conta: un test sul solo testo resterebbe VERDE anche se il componente
// tornasse a passare la costante, perche i due gabariti esistono comunque.
describe("flood e river sono due viste, non una", () => {
  it("rende due paragrafi diversi per ogni luogo", () => {
    const uguali: string[] = [];
    for (const k of CHIAVI) {
      const ref = { slug: k.slice(3), countryCode: "IT", name: "X" };
      const f = itCityCopy("flood", "it", ref);
      const r = itCityCopy("river", "it", ref);
      expect(f, `${k}: manca il paragrafo flood`).toBeTruthy();
      expect(r, `${k}: manca il paragrafo river`).toBeTruthy();
      if (f === r) uguali.push(k);
    }
    expect(uguali, "flood e river tornano la stessa frase").toEqual([]);
  });

  // `/climate-risk` ha DUE rami di render — la pagina con i dati di proiezione e quella senza —
  // e ognuno porta il suo `<ViewProse>`. Oggi lo spagnolo sta solo nel secondo e il greco solo
  // nel primo, quindi il paragrafo spagnolo non si vede su nessuna pagina che abbia davvero i
  // dati. L'italiano deve stare in TUTTI E DUE, e questo si prova sulla FONTE: un test sul
  // testo tornerebbe la frase anche con un ramo scoperto, perche la funzione non sa da quale
  // ramo e chiamata. Stessa lezione del titolo delle capitali, che stava su un solo ramo.
  it("aggancia climaterisk a TUTTI E DUE i rami del componente", () => {
    const src = readSorgente("../../components/seo/ClimateRiskProfile.tsx");
    const prose = src.match(/<ViewProse[^>]*paragraphs=\{\[[^\]]*\]\}/g) ?? [];
    expect(prose.length, "i rami di ViewProse non sono due").toBe(2);
    const senza = prose.filter((p) => !/itCityCopy\(\s*"climaterisk"/.test(p));
    expect(senza.map((p) => p.slice(0, 70)), "un ramo non porta l'italiano").toEqual([]);
  });

  it("aggancia il surf al componente del mare", () => {
    const src = readSorgente("../../components/seo/SurfWeather.tsx");
    expect(src, "SurfWeather non chiama lo strato italiano").toMatch(/itCityCopy\(\s*"surf"/);
    expect(src, "SurfWeather calcola itContext ma non lo rende").toMatch(/\{itContext && \(/);
  });

  // E le due pagine non devono APRIRE nello stesso modo. Con estrazioni indipendenti il caso
  // regala un terzo di collisioni, e misurato il 09.10.2026 erano 503 luoghi su 1.521 (33,1 %,
  // atteso 507). Un lettore che passa da /flood-risk a /river-weather rilegge allora la stessa
  // forma — e il paragrafo esiste proprio per non farglielo rileggere. Lo strato pesca `river`
  // SCALANDO di uno sull'estrazione di `flood`, quindi la differenza e garantita e non sperata:
  // questo test lo prova su OGNI chiave, perche una percentuale bassa non basterebbe.
  it("apre flood e river con gabariti diversi su OGNI luogo", () => {
    const impronta = (g: string) => g.split(/\{\w+\}/).reduce((a, b) => (b.length > a.length ? b : a), "");
    const indice = (vista: "flood" | "river", k: string) => {
      const testo = itGabarito(vista, "Prova", IT_CITTA[k], `${k.slice(3)}|${vista}`);
      if (!testo) return -1;
      return IT_CITY_GABARITI[vista].base.findIndex((t) => testo.includes(impronta(t)));
    };
    const uguali = CHIAVI.filter((k) => {
      const a = indice("flood", k);
      return a >= 0 && a === indice("river", k);
    });
    expect(uguali.slice(0, 10), `${uguali.length} luoghi aprono le due pagine allo stesso modo`)
      .toEqual([]);
  });

  it("il componente PASSA variant allo strato italiano", () => {
    const src = readSorgente("../../components/seo/RiverFlood.tsx");
    // La costante e il difetto; `variant` nell'argomento e la correzione.
    expect(src, "RiverFlood chiama ancora itCityCopy con la costante \"flood\"").not.toMatch(
      /itCityCopy\(\s*"flood"/,
    );
    expect(src, "RiverFlood non passa variant a itCityCopy").toMatch(
      /itCityCopy\(\s*variant === "river"/,
    );
  });
});
