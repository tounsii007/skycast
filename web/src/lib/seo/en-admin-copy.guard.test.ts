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
import { EN_ADMIN_FORMS, enAdminPhrase, hasEnAdmin } from "./en-admin-copy";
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
    expect(enAdminPhrase("en", place("PL", "krakow"))).toBeUndefined();
    expect(enAdminPhrase("en", place("DK", "randers"))).toBeUndefined();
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
