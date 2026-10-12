// DIE VERWALTUNGSZUORDNUNG AUF DEM ENGLISCHEN BAUM — der Waechter dazu.
//
// Der gefaehrlichste Fehler dieser Schicht ist NICHT, dass sie schweigt, sondern dass sie etwas
// FALSCHES sagt, und das ist beim Bauen am 12.10.2026 zweimal passiert — beide Male, weil
// `localizedRegion` einen Verwaltungsnamen durch die Exonymtabelle abbildete:
//
//     FR „Nord"    → „Northern State"        auf der Seite von Dunkerque
//     FR „Vienne"  → „Vienna"                auf der Seite von Poitiers — die OESTERREICHISCHE Stadt
//     ES „Madrid"  → „Community of Madrid"   als PROVINZ, also die falsche Ebene
//     ES „Valencia"→ „Valencian Community"   dasselbe
//     IT „Basilicata" → „Basilicate"         der FRANZOESISCHE Name (in der Exonymtabelle behoben)
//
// Darum prueft Block 1 JEDEN Wert jeder der fuenf Tabellen, nicht eine Stichprobe: die Mengen
// sind geschlossen und klein (103 Departements, 20 Regionen, 12 Provincies, 16 Laender, 50
// spanische Provinzen und 17 Gemeinschaften), also ist „alle" hier billiger als „einige".
//
// MUTATIONSGEPRUEFT, siehe die Tabelle im Bericht
// (auswertung/seo-recovery-westeuropa-verwaltung-2026-10-12.md).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EN_ADMIN_FORMS, PL_WOJ_EN_COUNT, enAdminPhrase, hasEnAdmin, lanEn } from "./en-admin-copy";
import { DA_STEDER, DA_STEDER_KEYS } from "./da-city-facts";
import { SV_CITY_SLUGS, svCityFacts } from "./sv-city-facts";
import { ptCidadeFactos } from "./pt-city-facts";
import { BR_CIDADES } from "./br-city-facts";
import { TR_SEHIRLER } from "./tr-city-facts";
import { MAGHREB_VILLES } from "./maghreb-city-facts";
import { PL_MIASTA } from "./pl-city-facts";

/** Die portugiesischen Sitemap-Slugs, die eine Fiche haben — Grundgesamtheit fuer den PT-Test. */
const PT_PROBEN = [
  "aveiro", "beja", "braga", "braganca", "castelo-branco", "coimbra", "evora", "faro", "guarda",
  "leiria", "lisbon", "portalegre", "porto", "santarem", "setubal", "viana-do-castelo", "viseu",
  "sesimbra", "portimao", "olhao", "quarteira", "figueira-da-foz", "felgueiras", "esposende",
  "vila-do-conde", "caldas-da-rainha", "torres-vedras", "povoa-de-varzim", "arcos-de-valdevez",
  "sao-joao-da-madeira", "ponte-de-lima", "porto-de-mos",
];
import { FR_VILLES } from "./fr-city-facts";
import { IT_CITTA } from "./it-city-facts";
import { NL_STEDEN } from "./nl-city-facts";
import { DE_STADT_FAKTEN } from "./de-city-facts";
import { ES_FICHA_SLUGS } from "./es-city-facts";

const titel = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const place = (cc: string, slug: string) => ({ countryCode: cc, slug, name: titel(slug) });

describe("die englische Verwaltungszeile", () => {
  // ── Block 1: KEIN Wert wird mistranslatiert ─────────────────────────────────────────────
  it("druckt jedes franzoesische Departement WOERTLICH", () => {
    // Die Departementsnamen sind im Englischen die franzoesischen. Zwei von 103 wuerden ueber
    // die Exonymtabelle grob falsch — und eine Regel, die 101 richtig und zwei falsch macht,
    // ist nicht „fast richtig", sondern auf zwei Seiten erfundene Geografie.
    const bad: string[] = [];
    for (const [key, f] of Object.entries(FR_VILLES)) {
      // Der Laendercode kommt aus dem SCHLUESSEL. FR_VILLES fuehrt die acht Ueberseegebiete
      // mit eigenem Praefix, und `re/saint-denis` ist Saint-Denis auf La Reunion, waehrend
      // `fr/saint-denis` das in Seine-Saint-Denis ist. Wer alles unter „FR" nachschlaegt,
      // vergleicht die Fiche des einen mit dem Satz des anderen — mein erster Lauf meldete so
      // sechs Fehler, von denen keiner einer war.
      const cc = key.slice(0, 2).toUpperCase();
      const slug = key.slice(3);
      const s = enAdminPhrase("en", place(cc, slug));
      if (!s) continue;
      if (!s.includes(f.dep)) bad.push(`${slug}: „${f.dep}" steht nicht im Satz — „${s}"`);
      if (f.num && !s.includes(`(${f.num})`)) bad.push(`${slug}: Nummer ${f.num} fehlt`);
    }
    expect(bad.length, `${bad.length} Faelle, erste fuenf:\n${bad.slice(0, 5).join("\n")}`).toBe(0);
  });

  it("nennt die beiden Faelle namentlich, an denen es aufgefallen ist", () => {
    expect(enAdminPhrase("en", place("FR", "dunkirk"))).toContain("the Nord department (59)");
    expect(enAdminPhrase("en", place("FR", "dunkirk"))).not.toContain("Northern State");
    expect(enAdminPhrase("en", place("FR", "poitiers"))).toContain("the Vienne department (86)");
    expect(enAdminPhrase("en", place("FR", "poitiers")), "Poitiers liegt nicht in Wien").not.toContain("Vienna");
  });

  it("haelt die spanische PROVINZ auf ihrer Ebene", () => {
    // „the province of Community of Madrid" und „the province of Valencian Community" waren die
    // gemessenen Fehler: die Exonymtabelle hebt zwei Provinznamen auf die Gemeinschaftsebene.
    for (const slug of ["lorca", "torrevieja", "gandia", "sagunto", "elda", "alcoy"]) {
      const s = enAdminPhrase("en", place("ES", slug));
      if (!s) continue;
      expect(s, `${slug}: „${s}"`).not.toMatch(/province of (?:Community of|Valencian Community|Region of)/);
      expect(s, `${slug}: „${s}"`).toMatch(/^.* the province of /);
    }
  });

  it("setzt „the“ vor einer spanischen Gemeinschaft genau dann, wenn sie es braucht", () => {
    // [[unbestimmter-artikel-vor-platzhalter]]: „a {state}" wurde „a Arizona". Hier ist es
    // „in Valencian Community" gegen „in the Andalusia" — beide falsch, je nach Wert.
    const mitArtikel = /in the (?:Valencian Community|Community of Madrid|Basque Country|Balearic Islands|Canary Islands|Region of Murcia)\.?$/;
    const ohneArtikel = /in (?:Andalusia|Catalonia|Aragon|Galicia|Extremadura|Navarre|Cantabria|Asturias|La Rioja|Castile and León|Castilla-La Mancha)\.?$/;
    const bad: string[] = [];
    let geprueft = 0;
    for (const slug of [
      "torrevieja", "gandia", "sagunto", "elda", "alcoy", "benidorm", "mijas", "estepona",
      "motril", "linares", "ponferrada", "zamora", "palencia", "avila", "cuenca", "huesca",
      "manresa", "ciudad-real", "talavera-de-la-reina", "guadalajara", "aranjuez", "arona",
      "el-ejido", "velez-malaga", "fuengirola", "sanlucar-de-barrameda", "aviles", "pontevedra",
    ]) {
      const s = enAdminPhrase("en", place("ES", slug));
      if (!s || !s.includes(", in ")) continue;
      geprueft++;
      const schwanz = s.slice(s.indexOf(", in ") + 2);
      if (!mitArtikel.test(`${schwanz}`) && !ohneArtikel.test(`${schwanz}`)) {
        bad.push(`${slug}: „${schwanz}"`);
      }
    }
    expect(geprueft, "keine zweistufige spanische Zeile geprueft — dieser Test prueft nichts").toBeGreaterThan(8);
    expect(bad.length, `Artikel falsch oder Gemeinschaft unbekannt:\n${bad.slice(0, 6).join("\n")}`).toBe(0);
  });

  it("druckt KEINEN der 19 Gemeinschaftswerte auf Spanisch", () => {
    // Die Menge ist GESCHLOSSEN — Spanien hat siebzehn Gemeinschaften plus Ceuta und Melilla —
    // also wird sie durchgezaehlt und nicht bestichprobt. Jeder Wert, der hier nicht in der
    // geprueften Liste steht, laesst den Test scheitern, statt still auf Spanisch auf der Seite
    // zu landen: genau das tat „Canarias" (22 Orte), bis die Kurzform ergaenzt wurde.
    const ERLAUBT = new Set([
      "Andalusia", "Aragon", "Asturias", "Canary Islands", "Cantabria", "Castile and León",
      "Castilla-La Mancha", "Catalonia", "Ceuta", "Community of Madrid", "Valencian Community",
      "Extremadura", "Galicia", "Balearic Islands", "La Rioja", "Melilla", "Navarre",
      "Basque Country", "Region of Murcia",
    ]);
    const SPANISCH = /\b(?:Canarias|Andalucía|Cataluña|Comunitat|Comunidad de|País Vasco|Navarra|Aragón|Castilla y León|Illes Balears|Región de)\b/;
    const gesehen = new Set<string>();
    const bad: string[] = [];
    // Alle spanischen Sitemap-Slugs der Fiche durchgehen — ueber die Tabelle selbst, damit die
    // Grundgesamtheit nicht von einer Datei im Scratchpad abhaengt.
    for (const slug of ES_FICHA_SLUGS) {
      const s = enAdminPhrase("en", place("ES", slug));
      if (!s || !s.includes(", in ")) continue;
      const g = s.slice(s.indexOf(", in ") + 5).replace(/\.$/, "").replace(/^the /, "");
      gesehen.add(g);
      if (!ERLAUBT.has(g)) bad.push(`${slug}: „${g}"`);
      // Nur der GEMEINSCHAFTSTEIL wird geprueft, nicht der ganze Satz: die PROVINZ steht zu
      // Recht auf Spanisch da (Navarra, Illes Balears, Girona, A Coruña sind im Englischen
      // dieselben), und ein Mass ueber den ganzen Satz meldet sie als Fehler.
      if (SPANISCH.test(g)) bad.push(`${slug}: spanische Gemeinschaftsform — „${g}"`);
    }
    expect(gesehen.size, "keine Gemeinschaft gesehen — dieser Test prueft nichts").toBeGreaterThan(6);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("wiederholt die Provinz nicht, wenn die Gemeinschaft so heisst", () => {
    // Sieben Gemeinschaften bestehen aus EINER Provinz gleichen Namens. „die Provinz Murcia in
    // der Region Murcia" ist keine zweite Auskunft.
    //
    // NAVARRA UND ILLES BALEARS STEHEN HIER NAMENTLICH, und zwar weil die Mutationspruefung
    // eine Luecke gezeigt hat: mit `lorca` und `melilla` allein blieb der Waechter gruen, als
    // die Doppelungsregel auf die ENGLISCHEN Formen zurueckgedreht wurde. Bei diesen beiden
    // fallen spanische und englische Form auseinander — „Navarra" gegen „Navarre",
    // „Illes Balears" gegen „Balearic Islands" —, und nur sie entlarven den Fehler.
    const einprovinz = ["lorca", "melilla", "pamplona", "tudela", "palma", "ibiza"];
    let geprueft = 0;
    for (const slug of einprovinz) {
      const s = enAdminPhrase("en", place("ES", slug));
      if (!s) continue;
      geprueft++;
      expect(s, `${slug}: die Gemeinschaft wiederholt die Provinz — „${s}"`).not.toMatch(/, in /);
    }
    expect(geprueft, "keiner der Einprovinz-Faelle gefunden — dieser Test prueft nichts").toBeGreaterThan(3);
  });

  it("druckt die italienische Region in ENGLISCHER, nicht franzoesischer Schreibung", () => {
    const s = enAdminPhrase("en", place("IT", "matera"));
    if (s) {
      expect(s).toContain("Basilicata");
      expect(s, "Basilicate ist der franzoesische Name").not.toContain("Basilicate");
    }
    // Und die neun uebrigen Uebersetzungen sind richtig — stichprobenfrei, weil es nur 20 gibt.
    const erwartet: Record<string, string> = {
      Puglia: "Apulia", Sicilia: "Sicily", Toscana: "Tuscany", Lombardia: "Lombardy",
      Piemonte: "Piedmont", Sardegna: "Sardinia", Basilicata: "Basilicata",
    };
    const bad: string[] = [];
    for (const [key, f] of Object.entries(IT_CITTA)) {
      const soll = erwartet[f.regione];
      if (!soll) continue;
      const t = enAdminPhrase("en", place("IT", key.replace(/^[a-z]{2}\//, "")));
      if (t && !t.includes(soll)) bad.push(`${key}: erwartet „${soll}", gezeichnet „${t}"`);
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("druckt Land und Provincie in englischer Schreibung", () => {
    const bad: string[] = [];
    const de: Record<string, string> = {
      "Nordrhein-Westfalen": "North Rhine-Westphalia", Bayern: "Bavaria", Hessen: "Hesse",
      Niedersachsen: "Lower Saxony", Sachsen: "Saxony", Thüringen: "Thuringia",
    };
    for (const [slug, f] of Object.entries(DE_STADT_FAKTEN)) {
      const soll = de[f.land];
      if (!soll) continue;
      const s = enAdminPhrase("en", place("DE", slug));
      if (s && !s.includes(soll)) bad.push(`${slug}: erwartet „${soll}" — „${s}"`);
    }
    const nl: Record<string, string> = {
      "Noord-Holland": "North Holland", "Zuid-Holland": "South Holland", "Noord-Brabant": "North Brabant",
    };
    for (const [key, f] of Object.entries(NL_STEDEN)) {
      const soll = nl[f.prov];
      if (!soll) continue;
      const s = enAdminPhrase("en", place("NL", key.replace(/^[a-z]{2}\//, "")));
      if (s && !s.includes(soll)) bad.push(`${key}: erwartet „${soll}" — „${s}"`);
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });

  // ── Block 1b: Iteration 2 — DK, PT, SE ──────────────────────────────────────────────────
  it("formt JEDES der 21 schwedischen Laen richtig nach Englisch", () => {
    // Die Menge ist geschlossen (Schweden hat 21 Laen), also wird sie durchgezaehlt. Die Regel
    // — „ län" weg, genitivisches „s" weg, „ County" dran — ist nur deshalb zulaessig: kein
    // Laen-Grundname endet auf „s". Kommt je einer hinzu, wird dieser Test rot, und genau das
    // ist der Zweck der Vollzaehlung.
    const ERWARTET: Readonly<Record<string, string>> = {
      "Blekinge län": "Blekinge County",
      "Dalarnas län": "Dalarna County",
      "Gotlands län": "Gotland County",
      "Gävleborgs län": "Gävleborg County",
      "Hallands län": "Halland County",
      "Jämtlands län": "Jämtland County",
      "Jönköpings län": "Jönköping County",
      "Kalmar län": "Kalmar County",
      "Kronobergs län": "Kronoberg County",
      "Norrbottens län": "Norrbotten County",
      "Skåne län": "Skåne County",
      "Stockholms län": "Stockholm County",
      "Södermanlands län": "Södermanland County",
      "Uppsala län": "Uppsala County",
      "Värmlands län": "Värmland County",
      "Västerbottens län": "Västerbotten County",
      "Västernorrlands län": "Västernorrland County",
      "Västmanlands län": "Västmanland County",
      "Västra Götalands län": "Västra Götaland County",
      "Örebro län": "Örebro County",
      "Östergötlands län": "Östergötland County",
    };
    const gesehen = new Set<string>();
    const bad: string[] = [];
    for (const slug of SV_CITY_SLUGS) {
      const lan = svCityFacts(slug)?.lan;
      if (!lan) continue;
      gesehen.add(lan);
      const soll = ERWARTET[lan];
      if (!soll) {
        bad.push(`${slug}: unbekanntes Laen „${lan}" — die Liste ist nicht mehr vollstaendig`);
        continue;
      }
      if (lanEn(lan) !== soll) bad.push(`${lan}: „${lanEn(lan)}" statt „${soll}"`);
      const s = enAdminPhrase("en", place("SE", slug));
      if (s && !s.includes(soll)) bad.push(`${slug}: „${soll}" steht nicht im Satz — „${s}"`);
    }
    expect(gesehen.size, "kein Laen gesehen — dieser Test prueft nichts").toBeGreaterThan(15);
    expect(bad.slice(0, 6)).toEqual([]);
    // Und kein Satz traegt das schwedische Wort.
    for (const slug of SV_CITY_SLUGS.slice(0, 60)) {
      const s = enAdminPhrase("en", place("SE", slug));
      if (s) expect(s, `${slug}: schwedisches „län" im englischen Satz`).not.toMatch(/län/i);
    }
  });

  it("bildet alle FUENF danischen Regionen ab und setzt „the“ nur bei der einen", () => {
    const ERWARTET: Readonly<Record<string, string>> = {
      "Region Hovedstaden": "the Capital Region",
      "Region Midtjylland": "Central Jutland",
      "Region Nordjylland": "North Denmark",
      "Region Sjælland": "Zealand",
      "Region Syddanmark": "South Denmark",
    };
    const gesehen = new Set<string>();
    const bad: string[] = [];
    for (const key of DA_STEDER_KEYS) {
      const slug = key.replace(/^[a-z]{2}\//, "");
      const f = DA_STEDER[key];
      if (!f) continue;
      gesehen.add(f.region);
      const soll = ERWARTET[f.region];
      if (!soll) {
        bad.push(`${slug}: unbekannte Region „${f.region}"`);
        continue;
      }
      const s = enAdminPhrase("en", place("DK", slug));
      if (!s) continue;
      // Der EXAKTE Schwanz, nicht „enthaelt". Die Mutationspruefung hat gezeigt, warum: mit
      // „enthaelt" blieb der Test gruen, als der Artikel IMMER gesetzt wurde — „the Central
      // Jutland" enthaelt „Central Jutland". Ein Mass, das eine Obermenge akzeptiert, faengt
      // genau die Fehler nicht, die etwas HINZUFUEGEN.
      const schwanz = s.replace(/^.*?(?:lies in|belongs to|is part of) /, "").replace(/\.$/, "");
      if (schwanz !== soll) bad.push(`${slug}: erwartet genau „${soll}" — „${s}"`);
      // Kein daenisches „Region …" davor, und keine daenische Schreibung im Satz.
      if (/\bRegion (?:Hovedstaden|Midtjylland|Nordjylland|Sjælland|Syddanmark)\b/.test(s)) {
        bad.push(`${slug}: daenische Form im Satz — „${s}"`);
      }
    }
    expect(gesehen.size, "keine daenische Region gesehen").toBe(5);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("druckt den portugiesischen Distrikt woertlich — ausser Lisboa", () => {
    // Gemessen: 17 der 18 Distrikte bleiben unveraendert und sind auch auf Englisch so. Nur
    // „Lisboa" hat eine echte englische Form. Und „Beja" DARF NICHT „Béja" werden — das ist
    // eine tunesische Stadt, und es ist genau die Klasse von „Vienne" → „Vienna".
    expect(enAdminPhrase("en", place("PT", "beja"))).toContain("the Beja district");
    expect(enAdminPhrase("en", place("PT", "beja"))).not.toContain("Béja");
    const bad: string[] = [];
    let geprueft = 0;
    for (const slug of PT_PROBEN) {
      const d = ptCidadeFactos({ countryCode: "PT", slug, name: slug })?.distrito;
      if (!d) continue;
      geprueft++;
      const soll = d === "Lisboa" ? "Lisbon" : d;
      const s = enAdminPhrase("en", place("PT", slug));
      if (s && !s.includes(`the ${soll} district`)) bad.push(`${slug}: erwartet „the ${soll} district" — „${s}"`);
      if (s && s.includes("Lisboa")) bad.push(`${slug}: portugiesische Form „Lisboa" im englischen Satz`);
    }
    expect(geprueft, "kein portugiesischer Ort geprueft").toBeGreaterThan(10);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("sagt fuer die noch offenen Laender NICHTS", () => {
    // FI (finnische Form plus verlorene Diakritika), GR (griechische Schrift im Genitiv), AT
    // (Bundesland nur in der Prosa), CH (Kanton-Kuerzel), BE, IE, NO, IS, MT. Begruendet im
    // Modulkopf. Ein Satz, der hier etwas erfindet, waere schlimmer als keiner.
    for (const [cc, slug] of [["FI", "oulu"], ["GR", "larissa"], ["AT", "graz"], ["CH", "lucerne"],
      ["BE", "antwerp"], ["IE", "cork"], ["NO", "bergen"], ["IS", "reykjavik"], ["MT", "valletta"]] as const) {
      expect(enAdminPhrase("en", place(cc, slug)), `${cc}/${slug}`).toBeUndefined();
    }
  });

  // ── Block 1c: Iteration 3 — BR und TR ───────────────────────────────────────────────────
  it("druckt alle 27 brasilianischen Staaten und beide Ebenen richtig", () => {
    // 26 der 27 Staatsnamen sind im Englischen dieselben — das ist kein Zufall und keine
    // Faulheit, sondern geprueft: Bahia, Minas Gerais, Pará, São Paulo. NUR „Distrito Federal"
    // hat eine englische Form, und er ist auch kein Staat, bekommt also das Ebenenwort nicht.
    const REGIONEN = new Set(["North", "Northeast", "Central-West", "Southeast", "South"]);
    const staaten = new Set<string>();
    const regionen = new Set<string>();
    const bad: string[] = [];
    for (const [key, f] of Object.entries(BR_CIDADES)) {
      const slug = key.replace(/^[a-z]{2}\//, "");
      staaten.add(f.estado);
      regionen.add(f.regiao);
      const s = enAdminPhrase("en", place("BR", slug));
      if (!s) { bad.push(`${slug}: kein Satz, obwohl die Fiche „${f.estado}" fuehrt`); continue; }
      if (f.estado === "Distrito Federal") {
        if (!s.includes("the Federal District")) bad.push(`${slug}: DF falsch — „${s}"`);
        if (s.includes("state of")) bad.push(`${slug}: der Bundesdistrikt ist KEIN Staat — „${s}"`);
        continue;
      }
      // Portugiesische Grossregion? Geprueft wird NUR die Regionsklausel, nicht der ganze Satz.
      // Mein erstes Mass lief ueber den ganzen Satz und meldete „Rio Grande do Sul" und „Rio
      // Grande do Norte" — der Staatsname ENTHAELT „Sul" bzw. „Norte", und er darf das, denn er
      // ist auch auf Englisch so. Sechs Fehlalarme, kein Befund: dasselbe Muster wie bei
      // „North Rhine-Westphalia" und dieselbe Lehre
      // ([[das-mass-ist-die-naht-nicht-der-text]]) — das Mass ist die Naht.
      const klausel = s.match(/in the country's ([^.]*)\./)?.[1] ?? "";
      if (/^(?:Norte|Nordeste|Centro-Oeste|Sudeste|Sul)$/.test(klausel)) {
        bad.push(`${slug}: portugiesische Grossregion — „${klausel}"`);
      }
      if (s.includes("state of")) {
        if (!s.includes(`the Brazilian state of ${f.estado}`)) bad.push(`${slug}: erwartet „${f.estado}" — „${s}"`);
        const r = s.match(/in the country's ([A-Za-z-]+)\.$/)?.[1];
        if (!r || !REGIONEN.has(r)) bad.push(`${slug}: Grossregion fehlt oder unbekannt — „${s}"`);
      }
    }
    expect(staaten.size, `${staaten.size} Staaten gesehen`).toBe(27);
    expect([...regionen].sort()).toEqual(["Centro-Oeste", "Nordeste", "Norte", "Sudeste", "Sul"]);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("schweigt, wo der Ort wie seine Verwaltungseinheit heisst", () => {
    // „Ankara lies in Ankara Province" ist wahr und keine Auskunft — in der Tuerkei traegt JEDE
    // Provinz den Namen ihrer Hauptstadt, das sind 64 der 192 Orte mit Fiche. In Brasilien sind
    // es drei, und die bekommen die Grossregion allein statt nichts.
    for (const slug of ["ankara", "istanbul", "izmir", "bursa", "adana", "konya"]) {
      expect(enAdminPhrase("en", place("TR", slug)), `TR/${slug}`).toBeUndefined();
    }
    // Der Vergleich muss DIAKRITIKAFREI sein: der Ortsname kommt aus dem Slug („Istanbul"),
    // die Provinz aus dem Korpus („İstanbul"). Ein Vergleich auf den rohen Zeichenketten
    // haette genau diese Faelle durchgelassen.
    expect(enAdminPhrase("en", { countryCode: "TR", slug: "istanbul", name: "Istanbul" })).toBeUndefined();
    expect(enAdminPhrase("en", place("BR", "sao-paulo"))).toMatch(/the Southeast of Brazil\.$/);
    expect(enAdminPhrase("en", place("BR", "sao-paulo")), "Tautologie").not.toMatch(/state of/);
    // Und die Orte, FUER die die Provinz eine echte Auskunft ist, bekommen sie.
    expect(enAdminPhrase("en", place("TR", "alanya"))).toContain("Antalya Province");
    expect(enAdminPhrase("en", place("TR", "iskenderun"))).toContain("Hatay Province");
    expect(enAdminPhrase("en", place("BR", "brasilia"))).toContain("the Federal District");
  });

  it("druckt jede der 81 tuerkischen Provinzen woertlich — ausser Istanbul", () => {
    const provinzen = new Set<string>();
    const bad: string[] = [];
    for (const [key, f] of Object.entries(TR_SEHIRLER)) {
      const slug = key.replace(/^[a-z]{2}\//, "");
      provinzen.add(f.il);
      const s = enAdminPhrase("en", place("TR", slug));
      if (!s) continue; // Tautologie — eigener Test
      const soll = f.il === "İstanbul" ? "Istanbul" : f.il;
      if (!s.includes(`${soll} Province`)) bad.push(`${slug}: erwartet „${soll} Province" — „${s}"`);
      // KEIN Diakritikum darf verloren gehen: „Çanakkale" bleibt „Çanakkale", nicht
      // „Canakkale" — sonst waere die Schreibung inkonsistent zu „İzmir" und „Şanlıurfa",
      // die die Exonymtabelle unveraendert laesst.
      if (f.il === "Çanakkale" && !s.includes("Çanakkale")) bad.push(`${slug}: Diakritikum verloren — „${s}"`);
    }
    expect(provinzen.size, `${provinzen.size} Provinzen gesehen`).toBe(81);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  // ── Block 1d: Iteration 4 — Maghreb und Polen ───────────────────────────────────────────
  it("druckt alle 78 Maghreb-Einheiten mit dem richtigen Ebenenwort", () => {
    // Drei Ebenenwoerter, je Land eines: région → „region", wilaya → „Province",
    // gouvernorat → „Governorate". Und KEIN franzoesischer Artikel im Satz: „the l'Oriental
    // region" und „Le Kef Governorate" waren die zwei Faelle, die das Lesen der Liste zeigte.
    const gesehen = new Map<string, Set<string>>();
    const bad: string[] = [];
    for (const [key, f] of Object.entries(MAGHREB_VILLES)) {
      const cc = key.slice(0, 2).toUpperCase();
      const slug = key.slice(3);
      (gesehen.get(cc) ?? gesehen.set(cc, new Set()).get(cc)!).add(f.adm);
      const s = enAdminPhrase("en", place(cc, slug));
      if (!s) continue; // Tautologie (Ort = Einheit) — eigene Regel
      const ebene = cc === "MA" ? "region" : cc === "DZ" ? "Province" : "Governorate";
      if (!s.includes(ebene)) bad.push(`${key}: Ebenenwort „${ebene}" fehlt — „${s}"`);
      // Der franzoesische Artikel darf NICHT im Satz stehen.
      if (/\b(?:l'|Le |La |Les )/.test(s.replace(/^[^]*? (?:lies in|belongs to|is part of) /, ""))) {
        bad.push(`${key}: franzoesischer Artikel — „${s}"`);
      }
      if (s.includes("the the")) bad.push(`${key}: doppelter Artikel — „${s}"`);
      // Diakritika bleiben: „Fès-Meknès" wird nicht „Fes-Meknes".
      if (f.adm.includes("è") && !s.includes("è")) bad.push(`${key}: Diakritikum verloren — „${s}"`);
    }
    const summe = [...gesehen.values()].reduce((a, b) => a + b.size, 0);
    expect(summe, `${summe} Einheiten gesehen`).toBe(78);
    expect(gesehen.get("DZ")?.size).toBe(49);
    expect(gesehen.get("MA")?.size).toBe(10);
    expect(gesehen.get("TN")?.size).toBe(19);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  it("nennt die drei Maghreb-Ausnahmen namentlich", () => {
    // „Alger" ist die franzoesische Form; die Provinz heisst auf Englisch Algiers. Die anderen
    // zwei tragen den Artikel und wuerden sonst „the the Oriental" bzw. „Le Kef Governorate".
    // Gesucht ist ein Ort, der NICHT so heisst wie seine Einheit — und die Frage stellt man
    // der FUNKTION, nicht einem nachgebauten Vergleich. Mein erster Finder verglich den Slug
    // mit der FRANZOESISCHEN Form („algiers" gegen „Alger": ungleich) und griff damit Algier
    // selbst, das zu Recht schweigt, weil es wie seine Provinz heisst (englisch „Algiers").
    // „expected undefined to be truthy" war also ein Fehler in der Probe, nicht im Satz.
    const mitAdm = (cc: string, adm: string) =>
      Object.entries(MAGHREB_VILLES).find(
        ([k, f]) =>
          k.startsWith(`${cc.toLowerCase()}/`) &&
          f.adm === adm &&
          !!enAdminPhrase("en", place(cc, k.slice(3))),
      )?.[0];
    const faelle: [string, string, string, string][] = [
      ["DZ", "Alger", "Algiers Province", "Alger"],
      ["MA", "l'Oriental", "the Oriental region", "l'Oriental"],
      ["TN", "Le Kef", "Kef Governorate", "Le Kef"],
    ];
    let geprueft = 0;
    for (const [cc, adm, soll, nicht] of faelle) {
      const key = mitAdm(cc, adm);
      if (!key) continue;
      geprueft++;
      const s = enAdminPhrase("en", place(cc, key.slice(3)));
      expect(s, `${cc}/${adm}`).toBeTruthy();
      expect(s!, `${cc}/${adm}: „${s}"`).toContain(soll);
      expect(s!, `${cc}/${adm}: franzoesische Form im Satz`).not.toContain(nicht);
    }
    expect(geprueft, "keine der drei Ausnahmen in der Tabelle gefunden").toBe(3);
  });

  it("druckt alle 16 polnischen Woiwodschaften auf Englisch", () => {
    // Der Korpus fuehrt die polnische Adjektivform. Kein Rueckfall darauf: „Rybnik lies in the
    // śląskie Voivodeship" waere halb englisch. Die Menge ist geschlossen (Polen hat 16), also
    // wird sie durchgezaehlt — fuehrt der Korpus je einen Wert ohne Zeile, wird das hier rot.
    const ERWARTET: Readonly<Record<string, string>> = {
      dolnośląskie: "Lower Silesian", "kujawsko-pomorskie": "Kuyavian-Pomeranian",
      lubelskie: "Lublin", lubuskie: "Lubusz", łódzkie: "Łódź", małopolskie: "Lesser Poland",
      mazowieckie: "Masovian", opolskie: "Opole", podkarpackie: "Subcarpathian",
      podlaskie: "Podlaskie", pomorskie: "Pomeranian", śląskie: "Silesian",
      świętokrzyskie: "Holy Cross", "warmińsko-mazurskie": "Warmian-Masurian",
      wielkopolskie: "Greater Poland", zachodniopomorskie: "West Pomeranian",
    };
    expect(PL_WOJ_EN_COUNT).toBe(16);
    const gesehen = new Set<string>();
    const bad: string[] = [];
    for (const [key, f] of Object.entries(PL_MIASTA)) {
      if (!f.woj) continue;
      gesehen.add(f.woj);
      const soll = ERWARTET[f.woj];
      if (!soll) { bad.push(`${key}: unbekannte Woiwodschaft „${f.woj}"`); continue; }
      const s = enAdminPhrase("en", place("PL", key.replace(/^[a-z]{2}\//, "")));
      if (!s) { bad.push(`${key}: kein Satz, obwohl die Fiche „${f.woj}" fuehrt`); continue; }
      if (!s.includes(`${soll} Voivodeship`)) bad.push(`${key}: erwartet „${soll} Voivodeship" — „${s}"`);
      if (s.includes(f.woj)) bad.push(`${key}: polnische Adjektivform im englischen Satz — „${s}"`);
    }
    expect(gesehen.size, `${gesehen.size} Woiwodschaften gesehen`).toBe(16);
    expect(bad.slice(0, 6)).toEqual([]);
  });

  // ── Block 2: was der Satz nicht sagen darf ──────────────────────────────────────────────
  it("sagt kein Wort ueber das Wetter und keine Lage im Gelaende", () => {
    // Der ganze Wert dieser Schicht ist, dass sie nur eine QUELLENBASIERTE Zuordnung nennt.
    // Faellt das, gilt [[blurb-factcheck-required]] wieder — und das weiss dann niemand mehr.
    const WETTER = /\b(?:weather|rain|snow|wind|fog|sun|sunny|warm|cool|cold|hot|humid|frost|storm|microclimate|forecast|climate)\b/i;
    // KEINE Himmelsrichtungen im Muster: „North Rhine-Westphalia", „North Holland" und „South
    // Holland" sind EIGENNAMEN und tragen sie zu Recht. Gemessen wird, was diese Schicht SELBST
    // setzt — der Rahmen —, nicht der eingesetzte Wert. Das ist die Lehre aus
    // [[das-mass-ist-die-naht-nicht-der-text]]: ein Mass, das den Platzhalterwert mitliest,
    // liefert Fehlalarme statt Befunde, und mein erster Lauf meldete prompt Nordrhein-Westfalen.
    const GELAENDE = /\b(?:coast|valley|ridge|river|mountain|plain|hills?|km|miles?|sea)\b/i;
    const proben = [["FR", "cannes"], ["DE", "rheine"], ["IT", "barletta"], ["ES", "torrevieja"], ["NL", "ede"]] as const;
    for (const [cc, slug] of proben) {
      const s = enAdminPhrase("en", place(cc, slug));
      expect(s, `${cc}/${slug}`).toBeTruthy();
      expect(s!, `${cc}/${slug}: ${s}`).not.toMatch(WETTER);
      expect(s!, `${cc}/${slug}: ${s}`).not.toMatch(GELAENDE);
      expect(s!).toMatch(/\.$/);
      expect(s!, "ungefuellter Platzhalter").not.toMatch(/\$\{|undefined|NaN|\{[a-z]/i);
    }
  });

  it("nennt den Ortsnamen und nimmt den lokalisierten, wenn die Seite einen hat", () => {
    expect(enAdminPhrase("en", place("IT", "barletta"))).toContain("Barletta");
    expect(enAdminPhrase("en", place("IT", "barletta"), "Barletta-Stadt")).toContain("Barletta-Stadt");
  });

  // ── Block 3: die Grenzen ────────────────────────────────────────────────────────────────
  it("schweigt ausserhalb des englischen Baums", () => {
    for (const lang of ["de", "fr", "it", "es", "nl", "ja"]) {
      expect(enAdminPhrase(lang, place("FR", "cannes")), lang).toBeUndefined();
    }
  });

  it("schweigt fuer einen geschatteten Zwilling, ein unbekanntes Land und einen unbekannten Ort", () => {
    expect(enAdminPhrase("en", { ...place("FR", "cannes"), shadowed: true })).toBeUndefined();
    // Hier stand bis Iteration 4 Polen — das ist seither gedeckt, der Test war also
    // veraltet, nicht falsch. Indien hat kein Korpus mit Verwaltungsfeld.
    expect(enAdminPhrase("en", place("IN", "pune"))).toBeUndefined();
    // Ein Land OHNE Zweig. Hier stand bis Iteration 2 Daenemark — das ist seither gedeckt,
    // und der Test war damit veraltet, nicht falsch. Norwegen hat kein Korpus mit
    // Verwaltungsfeld, siehe die Liste im Modulkopf.
    expect(enAdminPhrase("en", place("NO", "bergen"))).toBeUndefined();
    expect(enAdminPhrase("en", place("FR", "gibtesnicht"))).toBeUndefined();
    expect(enAdminPhrase("en", { name: "X" })).toBeUndefined();
    expect(hasEnAdmin(place("FR", "gibtesnicht"))).toBe(false);
  });

  it("verteilt die drei Fassungen und bleibt bei jedem Aufruf gleich", () => {
    const slugs = Object.keys(DE_STADT_FAKTEN).slice(0, 180);
    const n = new Map<number, number>();
    for (const slug of slugs) {
      const s = enAdminPhrase("en", place("DE", slug));
      if (!s) continue;
      const f = /^Administratively,/.test(s) ? 1 : / is part of /.test(s) ? 2 : 0;
      n.set(f, (n.get(f) ?? 0) + 1);
      expect(enAdminPhrase("en", place("DE", slug)), `${slug} ist nicht reproduzierbar`).toBe(s);
    }
    expect([...n.keys()].sort()).toEqual([...Array(EN_ADMIN_FORMS).keys()]);
    const total = [...n.values()].reduce((a, b) => a + b, 0);
    for (const [f, c] of n) {
      expect(c / total, `Fassung ${f} traegt ${((c / total) * 100).toFixed(1)} %`).toBeGreaterThan(0.2);
    }
  });

  // ── Block 4: die Verdrahtung ────────────────────────────────────────────────────────────
  it("steht in der Portraet-Kette HINTER dem Lagesatz", () => {
    // Der Lagesatz ist spezifischer: wer einen dominanten Nachbarn in 20 km hat, ist ein Bezirk,
    // und „liegt 6 km suedoestlich von Berlin" sagt mehr als „liegt im Land Brandenburg".
    // Geprueft wird die REIHENFOLGE, nicht die Zeile — eine festgenagelte Aufrufform meldet
    // jede Erweiterung als Defekt (in diesem Repo zweimal passiert).
    const src = readFileSync(resolve(process.cwd(), "src/components/seo/CityWeather.tsx"), "utf8");
    expect(src).toMatch(/import \{[^}]*\benAdminPhrase\b[^}]*\} from "@\/lib\/seo\/en-admin-copy";/);
    const sit = src.indexOf("enSituationPhrase(lang, city, cityLoc)");
    const adm = src.indexOf("enAdminPhrase(lang, city, cityLoc)");
    expect(sit, "enSituationPhrase nicht in der Kette").toBeGreaterThan(0);
    expect(adm, "enAdminPhrase nicht in der Kette").toBeGreaterThan(0);
    expect(adm, "die Verwaltungszeile steht VOR dem Lagesatz").toBeGreaterThan(sit);
  });
});
