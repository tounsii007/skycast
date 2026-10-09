// WÄCHTER für die niederländische Ortsschicht (Kampagne 06.10.2026: niederländische Texte für
// niederländische Orte, und nur dafür). Schwester von fr-city-copy.test.ts und
// de-city-copy.test.ts, und sie erbt deren Befunde statt sie noch einmal zu bezahlen.
//
// DER UMFANG. Die Schicht darf ausschliesslich bei lang="nl" UND einem Ort in den Niederlanden
// greifen. Die gefaehrlichsten Negativfaelle sind hier die NIEDERLAENDISCHSPRACHIGEN NACHBARN:
// `lang-country.ts` fuehrt unter `nl` auch BE, SR, AW, CW und SX. Flandern spricht dieselbe
// Sprache und teilt Ortsnamen (Bergen liegt in Noord-Holland UND im Hennegau, Oosterhout und
// Hoogstraten gibt es beiderseits der Grenze), hat aber andere Provinzen und einen anderen
// Wetterdienst. Suriname und die ABC-Inseln liegen in den Tropen — kein Satz dieser Tabelle
// ueber Nachtfrost oder das Fruehjahr trifft dort zu. Dass es Utrecht auf Niederlaendisch gibt,
// sieht man beim Lesen; dass es Antwerpen auf Niederlaendisch NICHT gibt, sieht man nur so.
//
// DIE SPRACHE. Das Niederlaendische hat genau eine Falle, die das Franzoesische nicht hat, und
// sie ist dieselbe wie im Deutschen: im NEBENSATZ steht die Personalform am ENDE. `{mechaniek}`
// ist ein fertiger HAUPTSATZ; stuende er hinter „waar", „doordat", „omdat" oder „zodat", waere
// die Wortstellung falsch und beim Lesen des Sjabloons faellt das nicht auf. Die deutsche
// Kampagne ist genau hier hineingelaufen („weil {zweitens}" → „weil in der Flussniederung
// haelt sich der Nebel"). Der Waechter prueft darum, dass {mechaniek} IMMER satzinitial steht.
//
// DIE EINDEUTIGKEIT. Die franzoesische Schicht renderte in ihrer ersten Fassung 841 von 3.003
// Absaetzen woertlich gleich, weil 33 Gemeinden Departement, Region UND Klimatyp teilten. In
// den Niederlanden ist dieses Risiko GROESSER, nicht kleiner: ein Klima, sieben Streken, zwoelf
// Provinzen. Die eigene `ligging` ist das Einzige, was zwei Orte trennt — deshalb ist sie in
// JEDEM Sjabloon Pflicht, und das ist eine strukturelle Zusage, keine Ratsche.
//
// Die Pruefungen lesen die SJABLONEN und nicht nur die Ausgabe: ein Fehler, der nur bei dem
// einen Ort auftritt, der gerade auf dieses Sjabloon gehasht wird, waere sonst eine Frage des
// Zufalls statt eine Frage des Waechters.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { NL_SEAT_SLUGS, NL_SITEMAP_SLUGS } from "./nl-sitemap-slugs";
import { localizedCity } from "@/lib/place-i18n";
import {
  NL_CC,
  NL_STEDEN,
  NL_STEDEN_KEYS,
  STREEK_MECHANIEK,
  STREEK_MECHANIEK_2,
  STREEK_NAAM,
  isNlPagina,
  nlStadFeiten,
} from "./nl-city-facts";
import {
  NL_CITY_SJABLONEN,
  NL_CITY_VIEWS,
  NL_VIEW_TITELS,
  nlCityCopy,
  nlCityFaq,
  nlCityProfile,
  nlCityTitle,
  nlSjabloon,
  nlVerticalLead,
  nlViewTitle,
} from "./nl-city-copy";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

const FACTS_SRC = readFileSync(join(process.cwd(), "src/lib/seo/nl-city-facts.ts"), "utf8");
const COPY_SRC = readFileSync(join(process.cwd(), "src/lib/seo/nl-city-copy.ts"), "utf8");

/** Ein Ort, wie ihn die Aufrufer durchreichen. */
const plaats = (slug: string, name: string, cc = "NL") => ({ slug, name, countryCode: cc });
const UTRECHT = plaats("utrecht", "Utrecht");

/** Alle Zeilen der Tabelle als (Schluessel, Slug, Fakten). */
const RIJEN = Object.entries(NL_STEDEN).map(([key, f]) => ({ key, slug: key.slice("nl/".length), f }));

/** Slug → der Name, den der ORTSSPEICHER schreibt. Nicht abgeleitet, sondern aus
 *  OUTLOOK_CITIES gelesen: der Speicher fuehrt Den Haag als „The Hague" und Almere als
 *  „Almere Stad", und genau solche Abweichungen haben die franzoesische Kampagne vier
 *  Schluessel gekostet, die ins Leere zeigten. */
const NAMEN: Readonly<Record<string, string>> = Object.fromEntries(
  OUTLOOK_CITIES.filter((c) => c.countryCode === "NL").map((c) => [slugify(c.name), c.name]),
);

/** Nur die Zeichenketten, die wirklich ausgeliefert werden — Kommentare traegt die Datei
 *  reichlich, und in einem Kommentar darf ein Gedankenstrich stehen. */
function stringsVan(src: string): string[] {
  const zonderBlok = src.replace(/\/\*[\s\S]*?\*\//g, "");
  const zonderRegel = zonderBlok
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("//"))
    .join("\n");
  return [...zonderRegel.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
}

describe("nl-city-facts: das Tor", () => {
  it("greift in keiner anderen Sprache als Niederlaendisch", () => {
    for (const lang of ["de", "en", "fr", "es", "da", "af"]) {
      expect(isNlPagina(lang, "NL"), lang).toBe(false);
      expect(nlCityCopy("weather", lang, UTRECHT), lang).toBeUndefined();
      expect(nlCityTitle("Utrecht", lang, UTRECHT), lang).toBeUndefined();
      expect(nlCityProfile(lang, UTRECHT), lang).toBeUndefined();
      expect(nlCityFaq(lang, UTRECHT), lang).toEqual([]);
    }
  });

  // DER wichtigste Test der Datei. `lang-country.ts` rechnet unter `nl` fuenf weitere Laender,
  // und in allen fuenf waere ein Satz dieser Tabelle falsch: Flandern hat andere Provinzen,
  // Suriname und die ABC-Inseln haben kein Fruehjahr mit Nachtfrost.
  it("greift ausserhalb der Niederlande nicht, auch nicht auf Niederlaendisch", () => {
    for (const cc of ["BE", "SR", "AW", "CW", "SX", "DE", "ZA"]) {
      expect(isNlPagina("nl", cc), cc).toBe(false);
      // Namensgleiche Orte: Bergen, Oosterhout und Hoogstraten gibt es auch in Belgien.
      for (const naam of ["Bergen", "Oosterhout", "Utrecht", "Breda"]) {
        expect(nlCityCopy("weather", "nl", plaats(naam.toLowerCase(), naam, cc)), `${cc}/${naam}`).toBeUndefined();
        expect(nlCityTitle(naam, "nl", plaats(naam.toLowerCase(), naam, cc)), `${cc}/${naam}`).toBeUndefined();
      }
    }
    expect(NL_CC.has("BE")).toBe(false);
    expect([...NL_CC]).toEqual(["NL"]);
  });

  it("bedient keinen verdeckten Namensvetter", () => {
    const schaduw = { ...UTRECHT, shadowed: true };
    expect(nlStadFeiten(schaduw)).toBeUndefined();
    expect(nlCityCopy("weather", "nl", schaduw)).toBeUndefined();
    expect(nlCityFaq("nl", schaduw)).toEqual([]);
  });

  it("antwortet ohne Laendercode gar nicht", () => {
    expect(isNlPagina("nl", undefined)).toBe(false);
    expect(nlCityCopy("weather", "nl", { slug: "utrecht", name: "Utrecht" })).toBeUndefined();
  });
});

describe("nl-city-facts: die Faktentabelle", () => {
  it("fuehrt jeden Schluessel als nl/<slug> in Kleinschreibung", () => {
    for (const { key } of RIJEN) {
      expect(key, key).toBe(key.toLowerCase());
      expect(key.startsWith("nl/"), key).toBe(true);
      expect(key.slice(3), key).toMatch(/^[a-z0-9-]+$/);
    }
  });

  // Die franzoesische Tabelle trug vor einem Doppelpunkt ein GESCHUETZTES Leerzeichen
  // ("fr/saint-leu" :). TypeScript nimmt U+00A0 als Whitespace hin, tsc lief durch und alle
  // Tests blieben gruen — unsichtbar wurde die Zeile nur fuer die WERKZEUGE. Deshalb wird
  // gezaehlt, was der QUELLTEXT schreibt, und mit dem verglichen, was die LAUFZEIT kennt.
  it("hat keinen Schluessel, den der Quelltext anders zaehlt als die Laufzeit", () => {
    const imQuelltext = [...FACTS_SRC.matchAll(/^\s*"(nl\/[a-z0-9-]+)":\s*\{/gm)].map((m) => m[1]);
    expect(new Set(imQuelltext).size).toBe(imQuelltext.length);
    expect(imQuelltext.sort()).toEqual([...NL_STEDEN_KEYS].sort());
  });

  it("traegt in keiner Quelldatei ein geschuetztes Leerzeichen", () => {
    for (const [naam, src] of [["nl-city-facts.ts", FACTS_SRC], ["nl-city-copy.ts", COPY_SRC]] as const) {
      expect(src.includes(" "), naam).toBe(false);
    }
  });

  it("gibt jeder Zeile eine Streek, deren beide Mechaniktabellen sie kennen", () => {
    for (const { key, f } of RIJEN) {
      expect(STREEK_NAAM[f.streek], key).toBeTruthy();
      expect(STREEK_MECHANIEK[f.streek], key).toBeTruthy();
      expect(STREEK_MECHANIEK_2[f.streek], key).toBeTruthy();
    }
  });

  // Fuenfmal fand der deutsche Waechter eine zu knappe `lage` — jedes Mal derselbe Fehler: eine
  // richtige Landschaft ohne Bezugspunkt. „in het Groene Hart" beantwortet nicht, WO der Ort
  // liegt, und im fertigen Absatz steht die Angabe direkt hinter dem Namen.
  it("gibt jeder Zeile eine Ligging, die den Ort wirklich verortet", () => {
    for (const { key, f } of RIJEN) {
      expect(f.ligging.length, `${key}: "${f.ligging}"`).toBeGreaterThanOrEqual(25);
      // Eine Voorzetselgroep, kein Satz: kein Punkt, kein Satzanfang in Grossschreibung.
      expect(f.ligging, key).not.toMatch(/\.$/);
      expect(f.ligging[0], key).toBe(f.ligging[0]?.toLowerCase());
    }
  });

  // WOERTLICHE GLEICHHEIT WAR ZU WENIG, und das ist gemessen. Der Waechter darunter prueft, ob
  // zwei Zeilen DENSELBEN eigenen Satz tragen. Elst und Lingewaard trugen
  //   „De plaats ligt tussen twee rivieren op nog geen tien kilometer van elkaar, en bij
  //    hoogwater stijgt het water aan beide kanten tegelijk"
  // gegen dasselbe mit „het peil" statt „het water" — EIN Wort Unterschied, und beide sind
  // Nachbarn in de Overbetuwe. Gleichheit sah das nicht, und der Tweelingwaechter auch nicht:
  // der misst ANTEILE je Seitenpaar, und ein einzelner geteilter Satz auf fuenfundtwintig
  // Ansichten bleibt unter seiner Schwelle.
  //
  // Gemessen wird darum wie dort — geteilte Sechs-Wort-Reihen — aber zwischen den eigenen
  // SAETZEN statt zwischen den fertigen Absaetzen. Stand bei der Einfuehrung: 69 Paare ueber 3,
  // Spitze 15 (Roermond ~ Echt-Susteren: „De Maas komt hier uit de Ardennen", woertlich bis auf
  // das Subjekt). Nach drei Durchgaengen ist die Spitze 4, und die drei Paare, die dort stehen,
  // liegen Provinzen auseinander.
  //
  // DIE REGEL, die dabei herauskam: der Satz bleibt, wo die Tatsache am STAERKSTEN gilt — die
  // Maas aus den Ardennen bei Maastricht, wo sie das Land betritt; die Glastuinbouw bei
  // Aalsmeer. Der Nachbarort bekommt nicht andere WORTE fuer dieselbe Aussage, sondern eine
  // andere Aussage. Dieselbe Lehre zog die deutsche Kampagne an vier Ems-Staedten.
  it("gibt zwei Orten nie fast denselben eigenen Satz, auch nicht ueber Kreuz", () => {
    const reihen = (t: string) => {
      const w = t.toLowerCase().replace(/[^a-zà-ÿ0-9' ]/g, " ").split(/\s+/).filter(Boolean);
      return new Set(Array.from({ length: Math.max(0, w.length - 5) }, (_, i) => w.slice(i, i + 6).join(" ")));
    };
    const alle = RIJEN.flatMap(({ key, f }) => [
      { key, bron: `${key}/eigen`, r: reihen(f.eigen) },
      { key, bron: `${key}/eigen2`, r: reihen(f.eigen2) },
    ]);
    let ergst = { n: 0, waar: "", reeks: "" };
    for (let i = 0; i < alle.length; i++) {
      for (let j = i + 1; j < alle.length; j++) {
        // eigen gegen eigen2 DERSELBEN Zeile prueft der Test "nie dasselbe" eine Etage hoeher.
        if (alle[i].key === alle[j].key) continue;
        const gedeeld = [...alle[i].r].filter((x) => alle[j].r.has(x));
        if (gedeeld.length > ergst.n) {
          ergst = { n: gedeeld.length, waar: `${alle[i].bron} ~ ${alle[j].bron}`, reeks: gedeeld[0] ?? "" };
        }
      }
    }
    expect(ergst.n, `${ergst.waar}: ${ergst.n} geteilte Reihen, u.a. "${ergst.reeks}"`).toBeLessThanOrEqual(4);
  });

  // Dieselbe Regel eine Etage tiefer: ein eigener Satz, der mit „De plaats ligt" anfaengt, steht
  // im fertigen Absatz direkt hinter dem gleichlautenden Vorlagensatz („De gemeente ligt rond
  // Burgum …. De gemeente ligt op de naad …"). Zehn Zeilen taten das.
  it("laesst keinen eigenen Satz mit der Ortsklasse beginnen, die die Vorlage schon setzt", () => {
    for (const { key, f } of RIJEN) {
      for (const [naam, zin] of [["eigen", f.eigen], ["eigen2", f.eigen2]] as const) {
        // „Het dorp ligt" ist dieselbe Doppelung eine Nummer kleiner, und genau die hatte ich
        // beim Nacharbeiten selbst geschrieben (epe).
        expect(/^(De|Het) (plaats|gemeente|stad|dorp|kern) ligt\b/.test(zin), `${key}/${naam}: ${zin.slice(0, 70)}`).toBe(false);
      }
    }
  });

  // DIE SOORT, und sie wird an der FORM der Ligging festgemacht, nicht am Gefuehl. Eine Zeile,
  // deren Lage mit „rond X en Y" beginnt, beschreibt kein Ortszentrum, sondern ein Gebilde, das
  // sich UM mehrere Kerne legt — und genau dort wird aus „de plaats ligt rond Burgum en
  // Hurdegaryp" eine Unwahrheit. Beide Richtungen werden geprueft: eine „rond"-Zeile ohne Feld
  // faellt auf, und ein Feld auf einer Zeile, die gar keine Gemeente beschreibt, ebenso. Ohne
  // die zweite Richtung wuerde das Feld mit der Zeit zu einem Etikett ohne Bedeutung.
  it("nennt jede Zeile eine Gemeente, die sich um mehrere Kerne legt — und nur die", () => {
    const omKernen = RIJEN.filter(({ f }) => f.ligging.startsWith("rond "));
    const gemerkt = RIJEN.filter(({ f }) => f.soort === "gemeente");
    expect(omKernen.length).toBeGreaterThanOrEqual(41);
    const vergeten = omKernen.filter(({ f }) => f.soort !== "gemeente").map((r) => r.key);
    expect(vergeten, `Ligging "rond …", aber ohne soort: ${vergeten.join(", ")}`).toEqual([]);
    const teveel = gemerkt.filter(({ f }) => !f.ligging.startsWith("rond ")).map((r) => r.key);
    expect(teveel, `soort: "gemeente", aber keine Lage um Kerne: ${teveel.join(", ")}`).toEqual([]);
  });

  // Der deutsche Waechter hatte seinen ersten echten Fall mit `maintal`: der Ort heisst wie sein
  // Tal, und der Satz begann mit „das Maintal ist die Achse". Hier ist der Kandidat Bergen op
  // Zoom an der Brabantse Wal oder Alphen aan den Rijn am Oude Rijn — ein Ortsname, der in der
  // eigenen Lagebeschreibung auftaucht, laesst den Satz sich selbst erklaeren.
  it("nennt in der Ligging nie den eigenen Ortsnamen", () => {
    for (const { key, slug, f } of RIJEN) {
      // Der Hauptbestandteil des Slugs, ohne die Praepositionen zusammengesetzter Namen.
      const kern = slug.split("-").filter((t) => t.length > 4 && !["aan", "den", "der", "het", "van", "stad"].includes(t))[0];
      if (!kern) continue;
      expect(new RegExp(`\\b${kern}`, "i").test(f.ligging), `${key}: "${f.ligging}"`).toBe(false);
    }
  });

  // DER TEST, DEN DIE FRANZOESISCHE KAMPAGNE VIER SCHLUESSEL GEKOSTET HAT. Dort zeigten
  // `fr/dunkerque`, `fr/evry-courcouronnes` und `fr/cherbourg-en-cotentin` ins Leere, weil der
  // Ortsspeicher „Dunkirk", „Évry" und „Cherbourg" schreibt — alle drei ueber 50.000, alle drei
  // haetten neunzehn Seiten ohne Absatz gelassen. Beim LESEN sahen die Zeilen tadellos aus.
  //
  // Hier ist der Kandidat Den Haag: der Speicher fuehrt ihn als „The Hague", also ist der Slug
  // `the-hague` und nicht `den-haag`.
  //
  // BELEGT GEGEN BEIDE OFFLINE-QUELLEN, und seit dem 07.10.2026 ist das noetig. Keine der
  // beiden allein deckt die Tabelle: OUTLOOK_CITIES ist die Top-200-je-Land-Teilmenge und endet
  // fuer die Niederlande bei 18.553 Einwohnern, kennt also die kleinen Gemeenten nicht; die
  // Sitemap-Momentaufnahme wiederum fuehrt zwoelf Orte NICHT, deren Seiten mit 200 und `index`
  // antworten. Mit nur einer der beiden erklaerte dieser Test die halbe Tabelle faelschlich
  // fuer tot — genau das tat er, als Charge 5 landete.
  it("hat keinen Schluessel, der keinen Ort erreicht", () => {
    const bekend = new Set([...Object.keys(NAMEN), ...NL_SITEMAP_SLUGS, ...NL_SEAT_SLUGS]);
    const dood = RIJEN.map((r) => r.slug).filter((s) => !bekend.has(s));
    expect(dood, `Schluessel ohne Ort: ${dood.join(", ")}`).toEqual([]);
  });

  // Die Gegenrichtung: welche Orte ueber der 50.000-Schwelle haben noch KEINE Zeile? Sie sind
  // kein Fehler, sondern der Arbeitsvorrat — aber eine Zahl, die unbemerkt waechst, ist keiner.
  // Oberhalb dieser Schwelle indexieren alle neunzehn Nebenansichten auf Niederlaendisch
  // (SECONDARY_CITY_MIN_POP ueber cityDataRobotsLang), also kostet jede Luecke dort neunzehn
  // Seiten.
  it("deckt die niederlaendischen Orte ab 50.000 vollstaendig ab", () => {
    // Stadtteile: der Pool fuehrt sie mit eigener Einwohnerzahl und am NAMEN sind sie nicht von
    // einer Kleinstadt zu unterscheiden — derselbe Befund wie Wandsbek und Neukoelln an
    // deutscher Seite. Von Hand gesiebt, weil der Pool den Merkmalscode nicht fuehrt.
    const STADSDEEL = new Set(["amsterdam-zuidoost", "hoofddorp", "zaandam", "velsen-zuid", "leidsche-rijn"]);
    const groot = OUTLOOK_CITIES.filter((c) => c.countryCode === "NL" && c.pop >= 50_000)
      .map((c) => slugify(c.name))
      .filter((s) => !STADSDEEL.has(s));
    const mist = groot.filter((s) => !NL_STEDEN[`nl/${s}`]);
    expect(mist, `ohne Zeile: ${mist.join(", ")}`).toEqual([]);
  });

  // ── DAS ABSCHLUSSKRITERIUM, UND ES MISST JETZT DIE RICHTIGE GRUNDGESAMTHEIT ─────────────
  //
  // "Alle Chargen durch" ist kein Abschluss. Der Abschluss ist: JEDE niederlaendische Ortsseite,
  // die Google angeboten wird, hat entweder eine Zeile oder einen benannten Grund.
  //
  // BIS ZUM 07.10.2026 MASS DIESER TEST GEGEN `OUTLOOK_CITIES`, UND DAS WAR FALSCH. Das ist die
  // im Repo liegende Top-200-je-Land-Teilmenge; fuer die Niederlande endet sie bei 18.553
  // Einwohnern, und sie ist NICHT das, was in der Sitemap steht. Die Sitemap fuehrt 229
  // Ortsseiten, die Tabelle hatte 174 Schluessel — 48 indexierbare Seiten blieben unsichtbar,
  // waehrend dieser Test gruen stand. Ein gruener Waechter, der die falsche Menge misst, misst
  // nichts. Gegenprobe gegen `NL_SITEMAP_SLUGS`, die datierte Momentaufnahme.
  //
  // Die Ausnahmen sind ausnahmslos STADTTEILE, jede mit ihrer Stadt dabei. Der Ortsspeicher
  // fuehrt sie mit eigener Einwohnerzahl und am Namen sind sie nicht von einer Kleinstadt zu
  // unterscheiden — die Falle, in die die deutsche Kampagne mit Wandsbek und Neukoelln lief.
  const WIJKEN: Readonly<Record<string, string>> = {
    "leidsche-rijn": "Utrecht", "de-meern": "Utrecht", hoogvliet: "Rotterdam",
    "groot-ijsselmonde": "Rotterdam", ommoord: "Rotterdam", ypenburg: "Den Haag",
    assendelft: "Zaanstad", hoensbroek: "Heerlen", "noordwijk-binnen": "Noordwijk",
    "amsterdam-zuidoost": "Amsterdam", "nieuw-west": "Amsterdam", "velsen-zuid": "Velsen",
    "maastricht-oost": "Maastricht", "maastricht-west": "Maastricht",
    centrum: "Rotterdam", noord: "Amsterdam", oost: "Amsterdam", west: "Amsterdam",
    zuid: "Amsterdam",
  };

  // DIE DRITTE BELEGQUELLE, und sie hat eine eigene Zusage. Ein Ort mit Sitz-featureCode ist
  // indexierbar, auch wenn er unter 20.000 liegt und die Sitemap ihn nicht bewirbt — am
  // 08.10.2026 waren das acht Orte, die diese Kampagne uebersehen hatte, weil sie nur gegen
  // Sitemap und outlook-cities mass. Alle acht live geprueft: 200, `index`, 572-580 KB.
  it("deckt jeden niederlaendischen Verwaltungssitz ab", () => {
    const mist = NL_SEAT_SLUGS.filter((s) => !NL_STEDEN[`nl/${s}`]);
    expect(mist, `Sitz ohne Zeile: ${mist.join(", ")}`).toEqual([]);
    expect(NL_SEAT_SLUGS.length, "Sitzliste leer oder nicht geladen").toBeGreaterThan(20);
  });

  it("deckt jede niederlaendische Sitemap-URL ab, oder nennt den Grund", () => {
    const offen = NL_SITEMAP_SLUGS.filter((s) => !NL_STEDEN[`nl/${s}`] && !(s in WIJKEN));
    expect(offen, `Sitemap-URL ohne Zeile und ohne Grund: ${offen.join(", ")}`).toEqual([]);

    // Und die Gegenrichtung: eine Ausnahme, fuer die inzwischen doch eine Zeile geschrieben
    // wurde, ist ein Widerspruch — dann stimmt die Liste nicht mehr.
    const doppelt = Object.keys(WIJKEN).filter((s) => NL_STEDEN[`nl/${s}`]);
    expect(doppelt, `als Ausnahme gefuehrt UND mit Zeile: ${doppelt.join(", ")}`).toEqual([]);

    // Und jede Ausnahme muss es ueberhaupt geben: ein Stadtteil, der aus der Sitemap
    // verschwindet, soll hier auffallen und nicht stillschweigend weitergefuehrt werden.
    const erfunden = Object.keys(WIJKEN).filter((s) => !NL_SITEMAP_SLUGS.includes(s));
    expect(erfunden, `Ausnahme ohne Sitemap-URL: ${erfunden.join(", ")}`).toEqual([]);
  });

  // Die zweite Richtung, und sie faengt etwas anderes: ein Ort, der GROSS genug ist, aber in der
  // Momentaufnahme fehlt, weil sie aelter ist als er. OUTLOOK_CITIES taugt dafuer — nicht als
  // Mass der Vollstaendigkeit, aber als Fruehwarnung, dass die Momentaufnahme nachgezogen
  // gehoert.
  it("hat keinen Ort ab 20.000, den weder die Sitemap noch die Tabelle kennt", () => {
    const neu = OUTLOOK_CITIES.filter((c) => c.countryCode === "NL" && c.pop >= 20_000)
      .map((c) => slugify(c.name))
      .filter((s) => !NL_STEDEN[`nl/${s}`] && !(s in WIJKEN) && !NL_SITEMAP_SLUGS.includes(s));
    expect(neu, `weder in Sitemap-Momentaufnahme noch in der Tabelle: ${neu.join(", ")}`).toEqual([]);
  });

  // DIE ZWOELF, DIE ES GIBT, DIE ABER NIEMAND ANGEBOTEN BEKOMMT. Sie stehen in der Tabelle und
  // nicht in der Sitemap. Tot sind sie nicht — am 07.10.2026 antworteten katwijk-aan-zee,
  // hoogezand und raalte mit HTTP 200, `robots=index` und richtigem h1. Das ist ein Loch in der
  // SITEMAP und nicht in dieser Schicht, und es betrifft fast sicher mehr als diese zwoelf.
  // Hier steht es, damit es nicht wieder vergessen wird; der Test faellt NICHT darueber.
  it("protokolliert die Schluessel, die keine Sitemap-URL haben", () => {
    const ohneUrl = Object.keys(NL_STEDEN)
      .map((k) => k.slice(3))
      .filter((s) => !NL_SITEMAP_SLUGS.includes(s))
      .sort();
    // Waechst die Zahl, hat jemand eine Zeile fuer einen Ort geschrieben, den die Sitemap gar
    // nicht fuehrt — dann ist zuerst zu pruefen, ob der Slug stimmt.
    // Die Sitz-Orte gehoeren NICHT in diese Zahl: sie sind indexierbar, obwohl die Sitemap sie
    // nach Einwohnerzahl nicht bewirbt, und das ist kein Mangel sondern der Mechanismus.
    const ohneGrund = ohneUrl.filter((s) => !NL_SEAT_SLUGS.includes(s));
    expect(ohneGrund.length, `Schluessel ohne Sitemap-URL und ohne Sitz-Code: ${ohneGrund.join(", ")}`).toBeLessThanOrEqual(12);
  });

  it("gibt keinen zwei Orten dieselbe Ligging", () => {
    const gezien = new Map<string, string>();
    for (const { key, f } of RIJEN) {
      const eerder = gezien.get(f.ligging);
      expect(eerder, `${key} === ${eerder}: "${f.ligging}"`).toBeUndefined();
      gezien.set(f.ligging, key);
    }
  });

  it("schreibt jede Mechanikzeile als Hauptsatz mit Grossbuchstaben und ohne Schlusspunkt", () => {
    for (const tabel of [STREEK_MECHANIEK, STREEK_MECHANIEK_2]) {
      for (const [streek, zin] of Object.entries(tabel)) {
        expect(zin[0], streek).toBe(zin[0]?.toUpperCase());
        expect(zin.endsWith("."), streek).toBe(false);
        expect(zin.length, streek).toBeGreaterThan(60);
      }
    }
  });

  // `eigen` traegt denselben Vertrag wie eine Mechanikzeile — fertiger Hauptsatz, gross,
  // ohne Punkt —, weil er an genau denselben Stellen steht.
  it("gibt jeder Zeile zwei eigene Saetze, die als Hauptsatz an die Stelle der Mechanik passen", () => {
    for (const { key, f } of RIJEN) {
      for (const [naam, zin] of [["eigen", f.eigen], ["eigen2", f.eigen2]] as const) {
        expect(zin[0], `${key}/${naam}`).toBe(zin[0]?.toUpperCase());
        expect(zin.endsWith("."), `${key}/${naam}`).toBe(false);
        expect(zin.length, `${key}/${naam}: "${zin}"`).toBeGreaterThan(60);
      }
      expect(f.eigen, key).not.toBe(f.eigen2);
    }
  });

  // Der ganze Zweck des Feldes. Zwei Orte, die hier dasselbe saegen, haben nichts gewonnen.
  it("gibt keinen zwei Orten denselben eigenen Satz, auch nicht ueber Kreuz", () => {
    const gezien = new Map<string, string>();
    for (const { key, f } of RIJEN) {
      for (const zin of [f.eigen, f.eigen2]) {
        const eerder = gezien.get(zin);
        expect(eerder, `${key} === ${eerder}: "${zin}"`).toBeUndefined();
        gezien.set(zin, key);
      }
    }
  });

  // Und es darf nie dasselbe sagen wie die Streek-Mechanik, sonst ist der Wechsel folgenlos.
  it("sagt in keinem eigenen Satz dasselbe wie die Streek-Mechanik", () => {
    for (const { key, f } of RIJEN) {
      for (const zin of [f.eigen, f.eigen2]) {
        expect(zin, key).not.toBe(STREEK_MECHANIEK[f.streek]);
        expect(zin, key).not.toBe(STREEK_MECHANIEK_2[f.streek]);
      }
    }
  });

  it("sagt in den beiden Mechaniktabellen nie dasselbe", () => {
    for (const streek of Object.keys(STREEK_MECHANIEK) as (keyof typeof STREEK_MECHANIEK)[]) {
      expect(STREEK_MECHANIEK[streek], streek).not.toBe(STREEK_MECHANIEK_2[streek]);
    }
  });
});

describe("nl-city-copy: die Sjablonen", () => {
  const alleSjablonen = NL_CITY_VIEWS.flatMap((v) => [
    ...NL_CITY_SJABLONEN[v].basis.map((t) => [v, "basis", t] as const),
    ...(NL_CITY_SJABLONEN[v].water ?? []).map((t) => [v, "water", t] as const),
  ]);

  it("liest ueberhaupt Sjablonen", () => {
    expect(NL_CITY_VIEWS.length).toBe(25);
    expect(alleSjablonen.length).toBeGreaterThan(55);
  });

  // Die strukturelle Zusage gegen die 841 gleichen Absaetze der franzoesischen Erstfassung.
  it("traegt {ligging} in JEDEM Sjabloon", () => {
    for (const [view, pool, t] of alleSjablonen) {
      expect(t.includes("{ligging}"), `${view}/${pool}: ${t}`).toBe(true);
    }
  });

  // DIE niederlaendische Grammatikfalle. {mechaniek} ist ein fertiger Hauptsatz; hinter einem
  // unterordnenden Voegwoord muesste die Personalform ans Ende, und das kann ein Sjabloon nicht
  // mehr nachholen. Also: immer satzinitial.
  it("stellt {mechaniek} immer an den Satzanfang, nie hinter ein Voegwoord", () => {
    for (const [view, pool, t] of alleSjablonen) {
      const i = t.indexOf("{mechaniek}");
      if (i < 0) continue;
      const ervoor = t.slice(0, i);
      expect(/(^|[.!?]) $/.test(ervoor) || ervoor === "", `${view}/${pool} vor {mechaniek}: "${ervoor.slice(-30)}"`).toBe(true);
    }
  });

  it("setzt {mechaniek} in jedes Sjabloon genau einmal", () => {
    for (const [view, pool, t] of alleSjablonen) {
      expect(t.split("{mechaniek}").length - 1, `${view}/${pool}`).toBe(1);
    }
  });

  it("stellt {water} nur in den water-Pool, nie in den basis-Pool", () => {
    for (const [view, pool, t] of alleSjablonen) {
      if (pool === "basis") expect(t.includes("{water}"), `${view}: ${t}`).toBe(false);
    }
    for (const view of NL_CITY_VIEWS) {
      for (const t of NL_CITY_SJABLONEN[view].water ?? []) {
        expect(t.includes("{water}"), `${view}/water: ${t}`).toBe(true);
      }
    }
  });

  // GEFUNDEN BEIM LESEN, nicht von einem Waechter: neunzehn Sjablonen sagten „De stad ligt
  // {ligging}". Ein Sjabloon gilt fuer ALLE 230 Zeilen, und darunter sind Sellingen (1.880
  // Einwohner), Schiermonnikoog (936), Grou (5.655) und die einundvierzig zusammengelegten
  // Gemeenten — „de stad Weststellingwerf" gibt es nicht. Umgekehrt waere `dorp` fuer Rotterdam
  // genauso falsch. Die Vorlage darf die Ortsklasse also GAR NICHT benennen; `plaats` stimmt
  // fuer Stadt, Dorf und Gemeente zugleich.
  //
  // Die Zeilen in nl-city-facts bleiben davon unberuehrt: die gehoeren je EINEM Ort, und dort
  // darf von der Stadt die Rede sein, wo es eine ist.
  it("nennt in keinem Sjabloon die Ortsklasse, denn sie gilt fuer Dorf und Stadt zugleich", () => {
    const klasse = /\b(stad|steden|stadje|stedelijk\w*|binnenstad|dorp\w*|gemeente\w*|metropool|agglomeratie)\b/i;
    for (const [view, pool, t] of alleSjablonen) {
      const m = t.match(klasse);
      expect(m, `${view}/${pool} nennt "${m?.[0]}": ${t.slice(0, 110)}`).toBeNull();
    }
  });

  // Die zweite Haelfte derselben Regel. Ohne sie bleibt „De plaats ligt" stehen, und das ist
  // fuer eine Gemeente, die sich um mehrere Kerne legt, genauso unwahr wie „De stad ligt" fuer
  // ein Dorf — nur leiser. Wer die Wendung braucht, nimmt die Fuge.
  it("schreibt die Ortsklasse nie aus, sondern zieht sie aus der Fiche", () => {
    for (const [view, pool, t] of alleSjablonen) {
      expect(/\b(plaats|gemeente|stad) ligt/i.test(t), `${view}/${pool}: ${t.slice(0, 110)}`).toBe(false);
    }
  });

  it("benutzt keine Gleuf, die es nicht gibt", () => {
    const bekend = new Set(["city", "provIn", "streek", "ligging", "water", "mechaniek", "soort"]);
    for (const [view, pool, t] of alleSjablonen) {
      for (const m of t.matchAll(/\{(\w+)\}/g)) {
        expect(bekend.has(m[1]), `${view}/${pool}: {${m[1]}}`).toBe(true);
      }
    }
  });
});

describe("nl-city-copy: der gerenderte Satz", () => {
  // `zin` kann fuer `surf` null sein, und das ist der Vertrag und kein Fehler: eine Zeile ueber
  // golven hoort alleen bij een kustplaats. Alles hieronder laat die nullen daarom weg en
  // prueft sie in einem EIGENEN Test, damit „fehlt ueberall" nicht als Erfolg durchgeht.
  const alles = RIJEN.flatMap(({ slug, f }) =>
    NL_CITY_VIEWS.map((view) => ({
      slug,
      view,
      zin: nlSjabloon(view, slug, f, `${slug}|${view}`),
    })),
  ).filter((a) => a.zin !== null);

  it("rendert jede Ansicht fuer jeden Ort, ausser surf im Binnenland", () => {
    const kust = RIJEN.filter((r) => r.f.streek === "kust" || r.f.streek === "wadden").length;
    expect(alles.length).toBe(RIJEN.length * 24 + kust);
    for (const { slug, view, zin } of alles) expect(zin, `${slug}/${view}`).toBeTruthy();
  });

  // Das Tor in beide Richtungen. Ein Tor, das ueberall schliesst, sieht aus wie ein Tor, das
  // wirkt — der zweite Teil ist der, der das ausschliesst.
  it("schreibt surf an der Kueste und nirgends sonst", () => {
    for (const { slug, f } of RIJEN) {
      const aanKust = f.streek === "kust" || f.streek === "wadden";
      const zin = nlSjabloon("surf", slug, f, `${slug}|surf`);
      expect(zin === null, `${slug} (${f.streek})`).toBe(!aanKust);
    }
    const kust = RIJEN.filter((r) => r.f.streek === "kust" || r.f.streek === "wadden");
    expect(kust.length, "zu wenige Kuestenorte, um das Tor zu pruefen").toBeGreaterThan(10);
  });

  it("laesst keine Fuge stehen und bleibt ein Absatz", () => {
    for (const { slug, view, zin } of alles) {
      expect(zin, `${slug}/${view}`).not.toMatch(/\{\w+\}/);
      expect(zin, `${slug}/${view}`).not.toMatch(/\n/);
      expect(zin, `${slug}/${view}`).not.toMatch(/ {2}/);
      expect(zin, `${slug}/${view}`).not.toMatch(/ [,.]/);
      expect(zin!.endsWith("."), `${slug}/${view}`).toBe(true);
    }
  });

  // Der Typografie-Waechter sieht diese Dateien NICHT als niederlaendisch: seine
  // Spracherkennung haengt an einem `nl: {`-Block oder an einem Dateinamen, der auf `nl.ts`
  // endet, und das ist keines von beidem. Also hier selbst.
  it("schreibt niederlaendische Typografie", () => {
    for (const { slug, view, zin } of alles) {
      expect(zin, `${slug}/${view}`).not.toMatch(/—/); // Gedankenstrich: nl nimmt den kurzen
      expect(zin, `${slug}/${view}`).not.toMatch(/’/); // Apostroph: nl schreibt ihn gerade
      expect(zin, `${slug}/${view}`).not.toMatch(/ /);
    }
    for (const s of [...stringsVan(FACTS_SRC), ...stringsVan(COPY_SRC)]) {
      expect(s, s).not.toMatch(/—/);
      expect(s, s).not.toMatch(/’/);
    }
  });

  // Die franzoesische Erstfassung renderte 841 von 3.003 Absaetzen woertlich gleich. Hier muss
  // die Zahl NULL sein, nicht „klein": {ligging} ist Pflicht und jede Ligging ist eindeutig,
  // also ist die Null strukturell und nicht statistisch.
  it("gibt keinen zwei Orten in derselben Ansicht denselben Satz", () => {
    for (const view of NL_CITY_VIEWS) {
      const gezien = new Map<string, string>();
      for (const { slug, zin } of alles.filter((a) => a.view === view)) {
        const eerder = gezien.get(zin!);
        expect(eerder, `${view}: ${slug} === ${eerder}`).toBeUndefined();
        gezien.set(zin!, slug);
      }
    }
  });

  it("gibt demselben Ort auf zwei Ansichten nie denselben Satz", () => {
    for (const { slug } of RIJEN) {
      const zinnen = alles.filter((a) => a.slug === slug).map((a) => a.zin!);
      expect(new Set(zinnen).size, slug).toBe(zinnen.length);
    }
  });

  // Die Alternanz haengt am RANG der Ansicht, nicht an einem Hash — sonst zog derselbe Ort
  // dieselbe 150-Zeichen-Mechanik viermal von fuenf. Drei Quellen, und `eigen` muss auf rund
  // der Haelfte der Ansichten stehen: das ist die Maßnahme gegen die Zwillinge, und sie wirkt
  // nur, wenn sie wirklich greift.
  it("wechselt zwischen den beiden eigenen Zeilen und traegt auf JEDER Ansicht eine", () => {
    for (const { slug, f } of RIJEN) {
      const mijn = alles.filter((a) => a.slug === slug);
      const een = mijn.filter((a) => a.zin!.includes(f.eigen)).length;
      const twee = mijn.filter((a) => a.zin!.includes(f.eigen2)).length;
      expect(een, `${slug}: eigen`).toBeGreaterThan(7);
      expect(twee, `${slug}: eigen2`).toBeGreaterThan(7);
      expect(een + twee, slug).toBe(mijn.length);
      // Und die Streek-Zeile steht hier NICHT mehr: sie ist je Landschaft woertlich gleich und
      // war damit der groesste Zwillingsbeitrag.
      for (const a of mijn) {
        expect(a.zin!.includes(STREEK_MECHANIEK[f.streek]), `${slug}/${a.view}`).toBe(false);
        expect(a.zin!.includes(STREEK_MECHANIEK_2[f.streek]), `${slug}/${a.view}`).toBe(false);
      }
    }
  });

  // ── DIE ZWILLINGSSCHRANKE ────────────────────────────────────────────────────────────────
  //
  // Woertlich gleiche Absaetze schliesst der Test darueber schon aus. Das reicht aber nicht:
  // zwei Orte koennen Satz fuer Satz verschieden sein und trotzdem denselben Text tragen, wenn
  // nur die eingesetzten Felder wechseln. Gemessen wird deshalb der ANTEIL geteilter
  // Sechs-Wort-Folgen je PAAR — nicht die Zahl der Treffer, denn ein geteiltes Idiom ist kein
  // Zwilling, ein geteiltes Drittel schon. Sechs-Wort-Folgen und nicht Jaccard, weil Jaccard
  // auf Fliesstext die Stoppwoerter misst.
  //
  // Der Weg hierher, jede Stufe gemessen statt geraten:
  //
  //     nur die zwei Streek-Tabellen                        54,8 %   (groningen ~ leeuwarden)
  //     + Hash-Mischung (stableHash % 3 war die Quersumme)  48,3 %
  //     + `eigen` auf der halben Ansichtsliste              41,6 %
  //     + `eigen2`, also auf JEDER Ansicht ein eigener Satz 34,0 %
  //     + vierte Vorlage je Ansicht                         29,5 %   (amsterdam ~ assen)
  //
  // Die Schwelle 33 % stammt aus der deutschen Kampagne. Der ABSTAND wird mitgeprueft, denn
  // ein gruener Schwellentest ist kein Befund: der deutsche Korpus war still von 27 auf 32 %
  // gewandert, ohne dass ein Test etwas sagte.
  it("haelt den Zwillingsanteil je Paar unter der Schwelle, mit Abstand", () => {
    const folgen = (s: string) => {
      const w = s.toLowerCase().replace(/[^a-zà-ÿ0-9 ]/g, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 6 <= w.length; i++) out.add(w.slice(i, i + 6).join(" "));
      return out;
    };
    const perStad = RIJEN.map(({ slug, f }) => ({
      slug,
      runs: folgen(NL_CITY_VIEWS.map((v) => nlSjabloon(v, slug, f, `${slug}|${v}`)).join(" ")),
    }));
    const aandelen: Array<[number, string]> = [];
    for (let i = 0; i < perStad.length; i++) {
      for (let j = i + 1; j < perStad.length; j++) {
        const a = perStad[i], b = perStad[j];
        let gedeeld = 0;
        for (const r of a.runs) if (b.runs.has(r)) gedeeld++;
        aandelen.push([gedeeld / Math.min(a.runs.size, b.runs.size), `${a.slug} ~ ${b.slug}`]);
      }
    }
    aandelen.sort((x, y) => y[0] - x[0]);
    const piek = aandelen[0];
    const mediaan = aandelen[Math.floor(aandelen.length / 2)][0];
    expect(piek[0], `Spitze ${(piek[0] * 100).toFixed(1)} % bei ${piek[1]}`).toBeLessThan(0.33);
    // Der Abstand. Steigt die Spitze ueber 31 %, ist der Korpus auf dem Weg zur Schwelle und
    // das soll auffallen, solange noch Luft ist — nicht erst, wenn sie weg ist.
    expect(piek[0], `Abstand verbraucht: Spitze ${(piek[0] * 100).toFixed(1)} % bei ${piek[1]}`).toBeLessThan(0.31);
    expect(mediaan, `Median ${(mediaan * 100).toFixed(1)} %`).toBeLessThan(0.2);
  });

  // DIE REGEL, DIE ERST DAS LESEN GEFUNDEN HAT. Utrecht und Groningen sind jeweils Stadt UND
  // Provinz, und die erste Fassung schrieb darum "Utrecht ligt waar de Kromme Rijn zich
  // splitst, …, in Utrecht" — ein Satz, der sich in den Schwanz beisst. Wortgleich derselbe
  // Fehler wie "Hamburg liegt in Hamburg" an deutscher Seite.
  //
  // Der Waechter sah ihn nicht: strukturell war alles in Ordnung, die Ligging stand drin, der
  // Satz war eindeutig. Darum steht er jetzt hier, und zwar fuer ALLE Orte und nicht nur fuer
  // die zwei — eine spaetere Charge kann Middelburg (Zeeland) richtig fuehren und bei einem
  // neuen Eintrag danebengreifen.
  it("setzt einen Ort nie in eine Provinz, die genauso heisst wie er", () => {
    for (const { slug, f } of RIJEN) {
      const naam = localizedCity(NAMEN[slug] ?? slug, "nl", "NL");
      if (f.prov !== naam) continue;
      const teksten = [
        nlCityProfile("nl", plaats(slug, NAMEN[slug] ?? slug))!,
        ...nlCityFaq("nl", plaats(slug, NAMEN[slug] ?? slug)).map((x) => x.a),
        ...NL_CITY_VIEWS.map((v) => nlSjabloon(v, naam, f, `${slug}|${v}`)).filter((z): z is string => z !== null),
      ];
      for (const t of teksten) {
        expect(t, `${slug}: "${t.slice(0, 120)}"`).not.toContain(`, in ${f.prov}`);
      }
    }
    // Und die Gegenprobe: wo Ort und Provinz VERSCHIEDEN heissen, muss die Angabe stehen —
    // sonst haette ein zu scharfes Mittel sie ueberall entfernt und der Test waere trotzdem
    // gruen. Eine Regel, die zu viel loescht, sieht wie eine Regel aus, die wirkt.
    const dh = nlCityProfile("nl", plaats("the-hague", NAMEN["the-hague"] ?? "The Hague"))!;
    expect(dh).toContain(", in Zuid-Holland");
  });

  it("nennt in jedem Satz den Ort und seine Ligging", () => {
    for (const { slug, view, zin } of alles) {
      const f = NL_STEDEN[`nl/${slug}`]!;
      expect(zin!.includes(f.ligging), `${slug}/${view}`).toBe(true);
    }
  });
});

describe("nl-city-copy: das Portraet der Hauptseite", () => {
  // Gegen den ECHTEN Anzeigenamen, nicht gegen den Slug. Die erste Fassung dieses Tests
  // verglich mit `slug` und fiel bei Rotterdam — nicht weil das Portraet den Namen verlor,
  // sondern weil `localizedCity` ihn grossschreibt und der Vergleich die Schreibung mitnahm.
  // Eine Sonde, die den Namen anders bildet als der Code, prueft ihre eigene Bildung.
  it("beginnt mit dem Ortsnamen, damit der Snippet-Schnitt ihn nicht verliert", () => {
    for (const { slug } of RIJEN) {
      const naam = localizedCity(NAMEN[slug] ?? slug, "nl", "NL");
      const p = nlCityProfile("nl", plaats(slug, NAMEN[slug] ?? slug))!;
      expect(p, slug).toBeTruthy();
      // Der Name steht VOR dem ersten Komma. 43 von 124 deutschen Snippets verloren ihn,
      // weil `composeMetaDesc` an der ersten Satzgrenze schneidet und das Deutsche gern eine
      // Ortsangabe voranstellt.
      expect(p.startsWith(`${naam} ligt `), `${slug}: ${p.slice(0, 60)}`).toBe(true);
      expect(p.slice(0, p.indexOf(",")), slug).toContain(naam);
    }
  });

  // Eine Nebenansicht traegt immer GENAU EINE der drei Zeilen. Das Portraet traegt zwei davon,
  // also kann keine einzelne Ansicht eine echte Teilmenge des Portraets sein — und umgekehrt
  // teilt das Portraet mit jeder Ansicht hoechstens die Haelfte.
  // Das Portraet traegt `eigen` plus die Streek-Zeile. Eine Nebenansicht traegt `eigen` ODER
  // `eigen2`, nie die Streek-Zeile — also kann keine Ansicht eine echte Teilmenge des
  // Portraets sein, und das Portraet teilt mit keiner Ansicht mehr als einen Satz.
  it("traegt eigen und die Streek-Zeile, damit keine Nebenansicht eine Teilmenge davon ist", () => {
    for (const { slug, f } of RIJEN) {
      const p = nlCityProfile("nl", plaats(slug, NAMEN[slug] ?? slug))!;
      expect(p.includes(f.eigen), slug).toBe(true);
      expect(p.includes(STREEK_MECHANIEK[f.streek]), slug).toBe(true);
      expect(p.includes(f.eigen2), slug).toBe(false);
    }
  });
});

describe("nl-city-copy: der Titel", () => {
  // Der ausgelieferte Titel „Weer {c} – vandaag, per uur en 16-daagse verwachting" passte bei
  // 0 von 56 Staedten ins Budget, und sein Schwanz trug das einzige Zeitfenster. Der neue muss
  // beides koennen: das gemessene Wort tragen UND es behalten.
  it("traegt das gemessene Horizontwort und keine Formel, die es im Niederlaendischen nicht gibt", () => {
    const t = nlCityTitle("Utrecht", "nl", UTRECHT)!;
    expect(t).toContain("14 dagen");
    expect(t).toContain("morgen");
    expect(t.startsWith("Weer ")).toBe(true);
    expect(t).not.toMatch(/16[- ]?(daagse|dagen)/);
    expect(t).not.toMatch(/10 dagen/);
  });

  // „14 dagen" steht VOR dem Trennzeichen, wo clampTitle nicht hinkommt. Damit kann kein
  // langer Ortsname das staerkste Zeichen der Sprache kosten — die Umkehrung des deutschen
  // Falls, wo der Deckel „stuendlich" behielt und „16-Tage" wegwarf.
  it("behaelt das Zeitfenster auch bei den laengsten Ortsnamen", () => {
    for (const { slug } of RIJEN) {
      const t = nlCityTitle(slug, "nl", plaats(slug, slug))!;
      const kop = t.slice(0, t.indexOf(" – "));
      expect(kop, slug).toContain("14 dagen");
      expect(titleWidth(kop), `${slug}: "${kop}"`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

describe("nl-city-copy: die Titel der Nebenansichten", () => {
  it("antwortet nur fuer niederlaendische Orte auf Niederlaendisch", () => {
    expect(nlViewTitle("air", "Utrecht", "nl", UTRECHT)).toBeTruthy();
    expect(nlViewTitle("air", "Utrecht", "de", UTRECHT)).toBeUndefined();
    expect(nlViewTitle("air", "Antwerpen", "nl", plaats("antwerpen", "Antwerpen", "BE"))).toBeUndefined();
  });

  it("ersetzt die Woerter, die die Messung als falsch ausweist", () => {
    const lucht = nlViewTitle("air", "Utrecht", "nl", UTRECHT)!;
    expect(lucht).not.toContain("AQI");
    expect(lucht).toContain("fijnstof");
    // „pollen" faellt weg: /pollen hat eine eigene Seite mit eigenem Titel, und beide stehen
    // zu lassen liess zwei Seiten derselben Domain auf dieselbe Anfrage antreten.
    expect(lucht).not.toContain("pollen");

    const radar = nlViewTitle("nowcast", "Utrecht", "nl", UTRECHT)!;
    expect(radar).toContain("buien");

    // ── Die sechs von 09.10.2026 ────────────────────────────────────────────────────────────
    // Jede Zeile haelt EINEN gemessenen Befund fest, damit eine spaetere Umformulierung nicht
    // unbemerkt dahin zurueckfaellt, wo die Messung „falsch" sagt.
    const t = (v: Parameters<typeof nlViewTitle>[0]) => nlViewTitle(v, "Utrecht", "nl", UTRECHT)!;

    // `uv index` 5,4 gegen `zonkracht` 1,1 — das amtliche RIVM-Wort ist das unauffindbare.
    expect(t("uv")).toContain("UV-index");
    expect(t("uv")).not.toContain("zonkracht");
    expect(t("uv")).toContain("vandaag");

    // `gevoelstemperatuur` MUSS vor dem Schnitt stehen; `hittestress` bleibt das Leitwort,
    // anders als im Franzoesischen, wo „stress thermique" auf Trends null war.
    expect(t("heat")).toContain("Hittestress");
    expect(t("heat")).toContain("gevoelstemperatuur");

    // Die Risicofase der Veiligheidsregio fuehren wir nicht — also darf der Titel sie nicht
    // versprechen, so stark die Nachfrage danach auch ist.
    expect(t("fire")).toContain("Natuurbrandrisico");
    expect(t("fire")).not.toMatch(/\bfase\b/i);

    // `bodemtemperatuur` ist die gefragte Messgroesse und stand hinter dem Schnitt.
    expect(t("farming")).toContain("Landbouwweer");
    expect(t("farming")).toContain("bodemtemperatuur");

    // Hier war das LEITWORT falsch: Vaktaal statt Marktsprache.
    expect(t("solar")).toContain("Opbrengst zonnepanelen");
    expect(t("solar")).not.toMatch(/PV-opbrengst|instraling|Zonne-energie/);

    // Und hier ebenso — dazu war dies mit 74 Einheiten der am schwersten abgeschnittene Titel.
    expect(t("surf")).toContain("Golfvoorspelling");
    expect(t("surf")).not.toMatch(/Surfcondities|deining|zeegang/);

    // Die siebte, aus einer anderen Tabelle: die MAAND ist hier das ganze Versprechen und lag
    // hinter dem Schnitt. „voor" und die Verdoppelung „maand per maand" sind weg.
    expect(t("besttime")).toContain("Beste reistijd");
    expect(t("besttime")).toContain("per maand");
    expect(t("besttime")).not.toContain("maand per maand");
  });

  // EIN TITEL, DEN KEINE ROUTE AUFRUFT, IST TOTER TEXT — und von aussen ist das nicht zu
  // sehen: die Funktion liefert brav eine Zeichenkette, der Waechter oben ist gruen, und die
  // Seite liefert weiter die gemeinsame Vorlage aus. Genau diese Falle hat in dieser Schicht
  // schon einmal zugeschlagen (city-vertical-context nennt die Radarseite `rain`, nicht
  // `nowcast`), darum liest dieser Test die ROUTEN und nicht die Tabelle.
  it("wird fuer jede Ansicht der Tabelle auch wirklich von einer Route aufgerufen", () => {
    // Pfade ab `src/`, denn NICHT jeder Titel haengt an einer Route: `besttime` wird in der
    // KOMPONENTE gesetzt (bestTimeMetadata), und wer hier nur unter app/ sucht, haelt eine
    // wirksame Verdrahtung fuer eine fehlende — oder umgekehrt.
    const ORT: Readonly<Record<keyof typeof NL_VIEW_TITELS, string>> = {
      air: "app/(intl)/[lang]/air-quality/[...slug]/page.tsx",
      nowcast: "app/(intl)/[lang]/rain-nowcast/[...slug]/page.tsx",
      pollen: "app/(intl)/[lang]/pollen/[...slug]/page.tsx",
      uv: "app/(intl)/[lang]/uv-index/[...slug]/page.tsx",
      heat: "app/(intl)/[lang]/heat-stress/[...slug]/page.tsx",
      fire: "app/(intl)/[lang]/fire-weather/[...slug]/page.tsx",
      farming: "app/(intl)/[lang]/farming-weather/[...slug]/page.tsx",
      solar: "app/(intl)/[lang]/solar-weather/[...slug]/page.tsx",
      surf: "app/(intl)/[lang]/surf-weather/[...slug]/page.tsx",
      besttime: "components/seo/BestTimeView.tsx",
    };
    for (const view of Object.keys(NL_VIEW_TITELS) as (keyof typeof NL_VIEW_TITELS)[]) {
      const ort = ORT[view];
      expect(ort, `${view}: kein Ort in dieser Liste`).toBeTruthy();
      const src = readFileSync(join(process.cwd(), "src", ort), "utf8");
      expect(src.includes(`nlViewTitle("${view}"`), `${ort} ruft nlViewTitle("${view}") nicht auf`).toBe(true);
    }
  });

  // ── DIESER WAECHTER PRUEFT DAS AUSGELIEFERTE ERGEBNIS, UEBER DIE GANZE TABELLE ───────────
  //
  // Die erste Fassung las den Titel beim LAENGSTEN SLUG und prüfte nur den Kopf. Beides war zu
  // wenig: der Slug ist nicht der Anzeigename (der Speicher führt „the-hague" und schreibt
  // „Den Haag"), und bis zum 09.10.2026 ging dieser Zweig durch GAR KEINEN Deckel — die Route
  // schreibt `nlViewTitle(…) ?? ps(…)`, und nur `ps()` geht durch `maybeClampTitle`. Der
  // Kommentar an der Funktion behauptete das Gegenteil, deshalb fiel es nicht auf.
  //
  // Drei Zusagen, alle drei Nullen:
  //   (a) kein Titel über dem Rumpfbudget von 49 Einheiten,
  //   (b) keiner ohne seinen Ortsnamen — sonst teilen sich zwei Orte einen Titel,
  //   (c) das Leitwort — das gemessene Suchwort der Ansicht — bei JEDEM Ort.
  // Die vierte ist eine Ratsche: wie oft der Schwanz GANZ wegfällt. Die Zahlen sind die
  // Messung vom 09.10.2026 über alle 230 Namen, nachdem vier Vorlagen gekürzt wurden (air,
  // nowcast, heat, solar — die Begründungen stehen an den Vorlagen selbst). Sie dürfen fallen,
  // nie steigen.
  it("haelt bei JEDEM der 230 Ortsnamen Budget, Ortsnamen und Leitwort — alle zehn Ansichten", () => {
    const LEITWORT: Readonly<Record<keyof typeof NL_VIEW_TITELS, string>> = {
      air: "Luchtkwaliteit", nowcast: "Buienradar", pollen: "Pollen", uv: "UV-index",
      heat: "Hittestress", fire: "Natuurbrandrisico", farming: "Landbouwweer",
      solar: "Opbrengst zonnepanelen", surf: "Golfvoorspelling", besttime: "Beste reistijd",
    };
    /** Wie oft der Schwanz am 09.10.2026 ganz wegfiel. Darf sinken, nicht steigen. */
    const OHNE_SCHWANZ: Readonly<Record<keyof typeof NL_VIEW_TITELS, number>> = {
      air: 0, nowcast: 0, pollen: 2, uv: 0, heat: 9,
      fire: 2, farming: 5, solar: 9, surf: 0, besttime: 5,
    };
    const ueber: string[] = [];
    const ohneNaam: string[] = [];
    const ohneLeitwort: string[] = [];
    for (const view of Object.keys(NL_VIEW_TITELS) as (keyof typeof NL_VIEW_TITELS)[]) {
      let ohneSchwanz = 0;
      for (const { slug } of RIJEN) {
        // Der Name, den der Ortsspeicher schreibt — nicht der Slug. Nur die Breite dieses
        // Namens entscheidet, wo der Deckel schneidet.
        const naam = localizedCity(NAMEN[slug] ?? slug, "nl", "NL");
        const t = nlViewTitle(view, naam, "nl", plaats(slug, naam))!;
        expect(t, `${view}/${slug}: keine Vorlage`).toBeTruthy();
        if (titleWidth(t) > TITLE_BODY_BUDGET) ueber.push(`${view}/${slug}: ${titleWidth(t)} – „${t}"`);
        if (!t.includes(naam)) ohneNaam.push(`${view}/${slug}: „${t}"`);
        if (!t.includes(LEITWORT[view])) ohneLeitwort.push(`${view}/${slug}: „${t}"`);
        if (!t.includes(" – ")) ohneSchwanz++;
      }
      expect(
        ohneSchwanz,
        `${view}: der Schwanz fällt bei ${ohneSchwanz} von ${RIJEN.length} Namen ganz weg (gemessen waren ${OHNE_SCHWANZ[view]})`,
      ).toBeLessThanOrEqual(OHNE_SCHWANZ[view]);
    }
    expect(RIJEN.length, "die Sonde sah keine Namen").toBeGreaterThan(200);
    expect(ueber.slice(0, 8).join("\n"), `${ueber.length} Titel ueber dem Budget`).toBe("");
    expect(ohneNaam.slice(0, 8).join("\n"), `${ohneNaam.length} Titel ohne Ortsnamen`).toBe("");
    expect(ohneLeitwort.slice(0, 8).join("\n"), `${ohneLeitwort.length} Titel ohne Leitwort`).toBe("");
  });

  // Die Gegenprobe zum Luftschloss: eine Vorlage OHNE Trennzeichen gibt dem Deckel keinen
  // Schnittpunkt, kommt ungeschnitten zurueck (title-clamp.ts) und laesst dann Google
  // schneiden. Und der KOPF bis zum Trennzeichen muss fuer den breitesten Namen der Tabelle
  // passen, sonst verliert ein Ort nicht den Schwanz, sondern seinen eigenen Namen.
  it("traegt ein Trennzeichen, und der Kopf passt fuer den breitesten Namen", () => {
    const breitester = RIJEN.map(({ slug }) => localizedCity(NAMEN[slug] ?? slug, "nl", "NL"))
      .reduce((a, b) => (titleWidth(b) > titleWidth(a) ? b : a));
    for (const [view, sjabloon] of Object.entries(NL_VIEW_TITELS)) {
      expect(sjabloon, view).toContain(" – ");
      const kop = sjabloon.slice(0, sjabloon.indexOf(" – ")).split("{city}").join(breitester);
      expect(titleWidth(kop), `${view}: Kopf ${titleWidth(kop)} bei „${breitester}"`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

describe("nl-city-copy: die FAQ", () => {
  it("antwortet nur fuer niederlaendische Orte auf Niederlaendisch", () => {
    expect(nlCityFaq("nl", UTRECHT).length).toBeGreaterThan(0);
    expect(nlCityFaq("de", UTRECHT)).toEqual([]);
    expect(nlCityFaq("nl", plaats("antwerpen", "Antwerpen", "BE"))).toEqual([]);
  });

  it("stellt die Wasserfrage nur, wo die Zeile ein Wasser traegt", () => {
    for (const { slug, f } of RIJEN) {
      const qs = nlCityFaq("nl", plaats(slug, slug)).map((x) => x.q);
      expect(qs.some((q) => q.startsWith("Hoe warm is het water")), slug).toBe(!!f.water);
      if (f.water) {
        const a = nlCityFaq("nl", plaats(slug, slug)).find((x) => x.q.startsWith("Hoe warm"))!.a;
        expect(a, slug).toContain(f.water);
      }
    }
  });

  // Ohne die `ligging` gaben in der franzoesischen Schicht vierzehn Gemeinden eine woertlich
  // gleiche Antwort. Hier waere es schlimmer: eine Streek teilen sich Dutzende Orte.
  it("gibt keinen zwei Orten dieselbe Antwort", () => {
    for (const idx of [0, 1]) {
      const gezien = new Map<string, string>();
      for (const { slug } of RIJEN) {
        const a = nlCityFaq("nl", plaats(slug, slug))[idx]?.a;
        if (!a) continue;
        const eerder = gezien.get(a);
        expect(eerder, `${slug} === ${eerder}`).toBeUndefined();
        gezien.set(a, slug);
      }
    }
  });

  // Die Seite wird gecachet und von Robots zu unvorhersehbaren Zeiten gelesen. Eine Zahl, die
  // heute stimmt, ist beim naechsten Abruf falsch.
  it("nennt in keiner Antwort einen Messwert", () => {
    for (const { slug } of RIJEN) {
      for (const { q, a } of nlCityFaq("nl", plaats(slug, slug))) {
        expect(a, `${slug}: ${q}`).not.toMatch(/\d+\s*(°C|graden Celsius|km\/h|%)/);
      }
    }
  });
});

describe("nl-city-copy: der Lead der Nebenansichten", () => {
  // DIE eine Zeile, die zwischen „funktioniert" und „funktioniert ueberall ausser dort" steht:
  // city-vertical-context nennt die Radarseite `rain`, diese Schicht `nowcast`. Ohne die
  // Umsetzung bliebe ausgerechnet die nachfragestaerkste Ansicht ohne Vorsatz.
  it("kennt den Namen, unter dem city-vertical-context die Radarseite fuehrt", () => {
    // Gegen den VERTRAG, nicht gegen eine einzelne Vorlage: welche der drei gezogen wird, haengt
    // am Hash, und ein Test, der auf eine bestimmte Formulierung zeigt, prueft den Zufall.
    // Die erste Fassung tat genau das und fiel, als die Hash-Mischung die Auswahl verschob.
    expect(nlVerticalLead("rain", "nl", UTRECHT)).toBe(nlCityCopy("nowcast", "nl", UTRECHT));
  });

  // Das gemessene Produktwort muss in JEDER Radarvorlage stehen, nicht nur in der, die der
  // Hash gerade zieht. `buienradar` ist mit 35 das groesste niederlaendische Wetterwort und
  // steht in 135 von 199 Vervollstaendigungslisten.
  it("traegt das Wort buien in jeder Vorlage der Radarseite", () => {
    for (const t of NL_CITY_SJABLONEN.nowcast.basis) {
      expect(t.toLowerCase(), t).toContain("bui");
    }
  });

  it("laesst jede andere Sprache und jedes andere Land unveraendert", () => {
    expect(nlVerticalLead("rain", "de", UTRECHT)).toBeUndefined();
    expect(nlVerticalLead("rain", "nl", plaats("antwerpen", "Antwerpen", "BE"))).toBeUndefined();
  });

  it("laesst die Ansichten ohne niederlaendisches Sjabloon unangetastet", () => {
    for (const view of ["tomorrow", "weekend", "ski", "beach", "surf", "faq"]) {
      expect(nlVerticalLead(view, "nl", UTRECHT), view).toBeUndefined();
    }
  });
});
