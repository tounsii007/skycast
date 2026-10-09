// WÄCHTER für die polnische Ortsschicht (Kampagne 09.10.2026: polnische Texte für polnische
// Orte, und nur dafür). Schwester von nl-city-copy.test.ts, fr-city-copy.test.ts und
// de-city-copy.test.ts, und sie erbt deren Befunde statt sie noch einmal zu bezahlen.
//
// DER UMFANG. Die Schicht darf ausschliesslich bei lang="pl" UND einem Ort in Polen greifen.
// Anders als im Niederlaendischen gibt es hier keine gleichsprachigen Nachbarn — `lang-country`
// fuehrt unter `pl` genau ["PL"] —, aber die gefaehrlichen Negativfaelle sind trotzdem real:
// Polnisch ist in Litauen, Belarus, Tschechien und Ukraine Minderheitensprache, und ein Satz
// ueber die Woiwodschaft Masowien wuerde ueber Vilnius oder Ostrava einfach nicht stimmen.
// Der Waechter prueft darum die NEGATIVFAELLE, nicht die positiven.
//
// DIE SPRACHE, UND SIE IST DER GRUND, WARUM ES DIESE SCHICHT GIBT. Polnisch hat sieben Fälle,
// und ein Ortsname wird mitdekliniert. Am 09.10.2026 steht auf der Produktion in der H1 JEDER
// polnischen Ortsseite ein Grammatikfehler:
//
//     <h1>Pogoda w Zakopane, Polska</h1>      richtig: w Zakopanem
//     <h1>Pogoda w Kluczbork, Polska</h1>     richtig: w Kluczborku
//     <h1>Pogoda w Koło, Polska</h1>          richtig: w Kole
//
// Keine Regel leitet „na Woli” aus „Wola” und „w Zakopanem” aus „Zakopane” ab — nicht einmal
// die PRÄPOSITION ist vorhersagbar („w Radomiu”, aber „we Wrocławiu”, aber „na Mokotowie”).
// Die Fiche traegt darum die ganze Praepositionalgruppe, und der Waechter prueft, dass jede
// Zeile eine hat und dass keine Vorlage versucht, sie selbst zu bauen. Das ist genau die
// Falle, an der die franzoesische Kampagne „à Le Kram” statt „au Kram” produziert hat, nur
// eine Sprachstufe tiefer.
//
// DIE EINDEUTIGKEIT. Die franzoesische Schicht renderte in ihrer ersten Fassung 841 von 3.003
// Absaetzen woertlich gleich, weil 33 Gemeinden Departement, Region UND Klimatyp teilten. In
// Polen ist das Risiko zweimal konzentriert: FÜNFZEHN Städte des oberschlesischen
// Ballungsraums teilen Woiwodschaft UND Zone, und DREIZEHN Warschauer Bezirke teilen
// zusaetzlich noch die uebergeordnete Stadt. Die eigene `polozenie` ist das Einzige, was sie
// trennt — deshalb ist sie in JEDER Vorlage Pflicht.
//
// Die Pruefungen lesen die VORLAGEN und nicht nur die Ausgabe: ein Fehler, der nur bei dem
// einen Ort auftritt, der gerade auf diese Vorlage gehasht wird, waere sonst eine Frage des
// Zufalls statt eine Frage des Waechters. Genau das ist die Lehre aus
// „vorlagenfehler-versteckt-sich-hinter-der-verlosung”.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { PL_SITEMAP_PL_ALT, PL_SITEMAP_SLUGS } from "./pl-sitemap-slugs";
import {
  PL_CC,
  PL_MIASTA,
  PL_MIASTA_KEYS,
  STREFA_MECHANIKA,
  STREFA_MECHANIKA_2,
  STREFA_NAZWA,
  isPlStrona,
  plMiastoFakty,
} from "./pl-city-facts";
import {
  PL_CITY_SZABLONY,
  PL_CITY_VIEWS,
  PL_VIEW_TITLES,
  plCityCopy,
  plCityFaq,
  plCityH1,
  plCityProfile,
  plCityTitle,
  plSzablon,
  plVerticalLead,
  plViewTitle,
  wybor,
} from "./pl-city-copy";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

const FACTS_SRC = readFileSync(join(process.cwd(), "src/lib/seo/pl-city-facts.ts"), "utf8");
const COPY_SRC = readFileSync(join(process.cwd(), "src/lib/seo/pl-city-copy.ts"), "utf8");

/** Ein Ort, wie ihn die Aufrufer durchreichen. */
const ort = (slug: string, name: string, cc = "PL") => ({ slug, name, countryCode: cc });
const RADOM = ort("radom", "Radom");

/** Alle Zeilen der Tabelle als (Schluessel, Slug, Fakten). */
const ZEILEN = Object.entries(PL_MIASTA).map(([key, f]) => ({ key, slug: key.slice("pl/".length), f }));

/** Der Name, den die Schicht WIRKLICH ausliefert: die Korrektur aus der Fiche, sonst der
 *  Speichername. Nicht abgeleitet — der Speicher fuehrt Warschau als „Warsaw”, Bielsko-Biała
 *  ohne Ogonek und Białołęka ohne ę, und genau solche Abweichungen haben die franzoesische
 *  Kampagne vier ins Leere zeigende Schluessel gekostet. */
const SPEICHER_NAMEN: Readonly<Record<string, string>> = Object.fromEntries(
  OUTLOOK_CITIES.filter((c) => c.countryCode === "PL").map((c) => [slugify(c.name), c.name]),
);
const nameOf = (z: { slug: string; f: { nazwa?: string } }) =>
  z.f.nazwa ?? (z.slug === "warsaw" ? "Warszawa" : SPEICHER_NAMEN[z.slug] ?? z.slug);

/** Nur die Zeichenketten, die wirklich ausgeliefert werden — Kommentare traegt die Datei
 *  reichlich, und in einem Kommentar darf ein Gedankenstrich stehen. */
function strings(src: string): string[] {
  const ohneBlock = src.replace(/\/\*[\s\S]*?\*\//g, "");
  const ohneZeile = ohneBlock
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("//"))
    .join("\n");
  return [...ohneZeile.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
}

/** Jede Vorlage der Tabelle, mit ihrer Herkunft — damit eine Meldung sagt, WO. */
const VORLAGEN = PL_CITY_VIEWS.flatMap((view) => [
  ...PL_CITY_SZABLONY[view].bazowe.map((t) => ({ view, pool: "bazowe", t })),
  ...(PL_CITY_SZABLONY[view].woda ?? []).map((t) => ({ view, pool: "woda", t })),
]);

describe("pl-city-facts: das Tor", () => {
  it("greift in keiner anderen Sprache als Polnisch", () => {
    for (const lang of ["de", "en", "fr", "es", "cs", "sk", "uk", "lt", "ru"]) {
      expect(isPlStrona(lang, "PL"), lang).toBe(false);
      expect(plCityCopy("weather", lang, RADOM), lang).toBeUndefined();
      expect(plCityTitle("Radom", lang, RADOM), lang).toBeUndefined();
      expect(plViewTitle("flood", "Radom", lang, RADOM), lang).toBeUndefined();
      expect(plCityProfile(lang, RADOM), lang).toBeUndefined();
      expect(plCityFaq(lang, RADOM), lang).toEqual([]);
    }
  });

  it("greift ausserhalb Polens nicht, auch nicht auf Polnisch", () => {
    // Die Nachbarn, in denen Polnisch Minderheitensprache ist, sind hier der Punkt: ein Satz
    // ueber eine polnische Woiwodschaft stimmt ueber Vilnius, Hrodna oder Ostrava nicht. Dass
    // `lang-country` unter `pl` nur ["PL"] fuehrt, macht den Test nicht ueberfluessig — es
    // macht ihn zu dem, der es festhaelt.
    for (const cc of ["CZ", "SK", "UA", "LT", "BY", "DE", "RU"]) {
      const fremd = ort("radom", "Radom", cc);
      expect(isPlStrona("pl", cc), cc).toBe(false);
      expect(plCityCopy("weather", "pl", fremd), cc).toBeUndefined();
      expect(plCityTitle("Radom", "pl", fremd), cc).toBeUndefined();
      expect(plCityProfile("pl", fremd), cc).toBeUndefined();
      expect(plCityFaq("pl", fremd), cc).toEqual([]);
    }
    expect([...PL_CC]).toEqual(["PL"]);
  });

  it("bedient keinen verdeckten Namensvetter", () => {
    // Polnisch ist hier besonders exponiert: Wola, Dąbrowa, Nowe Miasto, Kamieniec und Brzezie
    // gibt es in Polen je ein Dutzend Mal und sie teilen den Slug. Der Bezirk Wola von
    // Warschau darf seine Fiche nicht an ein Dorf gleichen Namens vererben.
    expect(plMiastoFakty({ ...ort("wola", "Wola"), shadowed: true })).toBeUndefined();
    expect(plCityCopy("weather", "pl", { ...ort("wola", "Wola"), shadowed: true })).toBeUndefined();
    expect(plCityProfile("pl", { ...ort("wola", "Wola"), shadowed: true })).toBeUndefined();
  });

  it("antwortet ohne Laendercode gar nicht", () => {
    expect(plMiastoFakty({ name: "Radom", slug: "radom" })).toBeUndefined();
    expect(isPlStrona("pl", undefined)).toBe(false);
  });
});

describe("pl-city-facts: die Faktentabelle", () => {
  it("fuehrt jeden Schluessel als pl/<slug> in Kleinschreibung", () => {
    for (const { key } of ZEILEN) {
      expect(key, key).toMatch(/^pl\/[a-z0-9-]+$/);
    }
  });

  it("hat keinen Schluessel, den der Quelltext anders zaehlt als die Laufzeit", () => {
    // Die franzoesische Tabelle trug vor einem Doppelpunkt ein geschuetztes Leerzeichen,
    // TypeScript nahm U+00A0 als Whitespace, tsc lief durch und alle Tests blieben gruen —
    // die Zeile war nur fuer die WERKZEUGE unsichtbar geworden.
    const imQuelltext = [...FACTS_SRC.matchAll(/^ {2}"(pl\/[a-z0-9-]+)":/gm)].map((m) => m[1]);
    expect(new Set(imQuelltext).size, "doppelte Schluessel im Quelltext").toBe(imQuelltext.length);
    expect(imQuelltext.length).toBe(PL_MIASTA_KEYS.length);
  });

  it("traegt in keiner der beiden Quelldateien ein geschuetztes Leerzeichen", () => {
    for (const [name, src] of [["pl-city-facts.ts", FACTS_SRC], ["pl-city-copy.ts", COPY_SRC]] as const) {
      expect(src.includes(" "), name).toBe(false);
      expect(src.includes(" "), name).toBe(false);
    }
  });

  it("gibt jeder Zeile eine Zone, die beide Mechaniktabellen kennen", () => {
    for (const { key, f } of ZEILEN) {
      expect(STREFA_NAZWA[f.strefa], key).toBeTruthy();
      expect(STREFA_MECHANIKA[f.strefa], key).toBeTruthy();
      expect(STREFA_MECHANIKA_2[f.strefa], key).toBeTruthy();
    }
  });

  // ── DIE POLNISCHE EIGENHEIT: DIE FÄLLE ───────────────────────────────────────────────────

  it("gibt jeder Zeile eine vollstaendige Praepositionalgruppe im Lokativ", () => {
    // MIT Praeposition, und zwar einer von genau drei. Ohne diesen Test waere „Radomiu” ein
    // gueltiger Eintrag, und die Vorlage schriebe „Pogoda Radomiu” — ein Fehler, den man beim
    // Lesen des Feldnamens nicht sieht.
    for (const { key, f } of ZEILEN) {
      expect(f.wLoc, key).toMatch(/^(w|we|na) [A-ZŻŹĆŃÓŁĘĄŚ]/);
      expect(f.wLoc, key).not.toMatch(/\bmieście\b/);
    }
  });

  it("schreibt den Lokativ nie gleich dem Nominativ", () => {
    // Die Probe auf die Deklination selbst: ein polnischer Ortsname IM LOKATIV ist fast nie
    // identisch mit dem Nominativ. Die Ausnahmen sind echt und daher hier aufgezaehlt statt
    // weggelassen — bei ihnen ist die Gleichheit die richtige Form, nicht eine vergessene.
    const GLEICH_IST_RICHTIG = new Set<string>([]);
    for (const z of ZEILEN) {
      const nominativ = nameOf(z);
      const ohnePraep = z.f.wLoc.replace(/^(we|w|na) /, "");
      if (GLEICH_IST_RICHTIG.has(z.slug)) continue;
      expect(ohnePraep, `${z.key}: Lokativ „${z.f.wLoc}” sieht undekliniert aus`).not.toBe(nominativ);
    }
  });

  it("gibt jeder Zeile einen Genitiv, der nicht der Nominativ ist", () => {
    for (const z of ZEILEN) {
      expect(z.f.gen, z.key).toMatch(/^[A-ZŻŹĆŃÓŁĘĄŚ]/);
      expect(z.f.gen, z.key).not.toMatch(/^(w|we|na) /);
      expect(z.f.gen, `${z.key}: Genitiv sieht undekliniert aus`).not.toBe(nameOf(z));
    }
  });

  it("gibt jeder Wasserzeile auch den Genitiv des Wassers, und umgekehrt", () => {
    for (const { key, f } of ZEILEN) {
      expect(Boolean(f.woda), `${key}: woda/wodaGen muessen zusammen auftreten`).toBe(Boolean(f.wodaGen));
      if (f.woda && f.wodaGen) {
        expect(f.wodaGen, key).not.toBe(f.woda);
      }
    }
  });

  it("nennt bei jedem Bezirk die uebergeordnete Stadt im Genitiv", () => {
    // Ohne dieses Feld sagt der Absatz ueber Mokotów nicht, wo Mokotów liegt — und das ist
    // das Einzige, was der Leser einer Bezirksseite wirklich wissen will. Fuenfzehn von
    // fuenfundachtzig Zeilen sind Bezirke, also eine von sechs.
    const bezirke = ZEILEN.filter((z) => z.f.rodzaj === "dzielnica");
    expect(bezirke.length, "Bezirke in der Tabelle").toBeGreaterThanOrEqual(15);
    for (const { key, f } of bezirke) {
      expect(f.wMiescie, key).toBeTruthy();
      // Genitiv, nicht Nominativ: „dzielnica Warszawy”, nicht „dzielnica Warszawa”.
      expect(f.wMiescie, key).toMatch(/(y|a|ia|u|ów|ia)$/);
    }
  });

  it("nennt keinen Ort einen Bezirk, der keiner ist", () => {
    for (const { key, f } of ZEILEN) {
      if (f.rodzaj === undefined) expect(f.wMiescie, key).toBeUndefined();
    }
  });

  // ── POSITION UND MECHANIK ────────────────────────────────────────────────────────────────

  it("gibt keinen zwei Orten dieselbe Position", () => {
    // Das ist die strukturelle Zusage dieser Schicht: bei fuenfzehn Staedten in der Zone
    // `slask` und dreizehn Warschauer Bezirken ist die eigene Position das Einzige, was sie
    // trennt.
    const gesehen = new Map<string, string>();
    for (const { key, f } of ZEILEN) {
      const vorher = gesehen.get(f.polozenie);
      expect(vorher, `${key} teilt die Position mit ${vorher}`).toBeUndefined();
      gesehen.set(f.polozenie, key);
    }
  });

  it("gibt jeder Position eine Form, die hinter ein Komma passt", () => {
    for (const { key, f } of ZEILEN) {
      // Praepositionalgruppe, kein Satz: kleiner Anfangsbuchstabe, kein Schlusspunkt.
      expect(f.polozenie[0], key).toBe(f.polozenie[0].toLowerCase());
      expect(f.polozenie, key).not.toMatch(/[.!?]$/);
      // „nad” verlangt den Instrumental. „nad Mlecznej” war der erste echte Kasusfehler
      // dieser Tabelle und stand in der Position von Radom; gefunden wurde er durch LESEN der
      // gerenderten FAQ, nicht durch einen Test — dieser Test ist die Konsequenz.
      const nadGenitiv = f.polozenie.match(/\bnad [A-ZŻŹĆŃÓŁĘĄŚ][a-zżźćńółęąś]*(ej|y)\b/);
      expect(nadGenitiv?.[0], `${key}: „nad” verlangt den Instrumental`).toBeUndefined();
    }
  });

  it("schreibt jede Mechanikzeile als Hauptsatz mit Grossbuchstaben und ohne Schlusspunkt", () => {
    // Polnisch hat die deutsche Nebensatzfalle nicht in dieser Form, aber das Feld muss an
    // jeder Stelle als eigener Satz stehen koennen — und das heisst: Grossbuchstabe am Anfang,
    // Punkt setzt die Vorlage.
    const alle = [
      ...Object.entries(STREFA_MECHANIKA).map(([k, v]) => [`STREFA_MECHANIKA.${k}`, v] as const),
      ...Object.entries(STREFA_MECHANIKA_2).map(([k, v]) => [`STREFA_MECHANIKA_2.${k}`, v] as const),
      ...ZEILEN.flatMap(({ key, f }) => [[`${key}.wlasne`, f.wlasne], [`${key}.wlasne2`, f.wlasne2]] as const),
    ];
    for (const [wo, satz] of alle) {
      expect(satz[0], wo).toBe(satz[0].toUpperCase());
      expect(satz, wo).not.toMatch(/[.!?]$/);
    }
  });

  it("gibt keinen zwei Orten denselben eigenen Satz, auch nicht ueber Kreuz", () => {
    const gesehen = new Map<string, string>();
    for (const { key, f } of ZEILEN) {
      for (const [feld, satz] of [["wlasne", f.wlasne], ["wlasne2", f.wlasne2]] as const) {
        const vorher = gesehen.get(satz);
        expect(vorher, `${key}.${feld} wiederholt ${vorher}`).toBeUndefined();
        gesehen.set(satz, `${key}.${feld}`);
      }
    }
  });

  it("sagt in keinem eigenen Satz dasselbe wie die Zonenmechanik", () => {
    const zonen = new Set([...Object.values(STREFA_MECHANIKA), ...Object.values(STREFA_MECHANIKA_2)]);
    for (const { key, f } of ZEILEN) {
      expect(zonen.has(f.wlasne), `${key}.wlasne`).toBe(false);
      expect(zonen.has(f.wlasne2), `${key}.wlasne2`).toBe(false);
    }
  });

  it("sagt in den beiden Zonentabellen nie dasselbe", () => {
    for (const z of Object.keys(STREFA_MECHANIKA) as Array<keyof typeof STREFA_MECHANIKA>) {
      expect(STREFA_MECHANIKA[z], z).not.toBe(STREFA_MECHANIKA_2[z]);
    }
  });

  it("gibt zwei Orten nie fast denselben eigenen Satz, auch nicht ueber Kreuz", () => {
    // Nicht Gleichheit, sondern NÄHE: die Zwillingssonde der niederlaendischen Kampagne hat
    // den Spitzenwert in gemeinsamen Sechs-Wort-Ketten gemessen, und die deutsche haelt 33 %
    // als Grenze. Hier gemessen auf den eigenen Saetzen, weil genau sie das Einzige sind, was
    // einen Ort vom Nachbarn in derselben Zone unterscheidet.
    const ketten = (t: string) => {
      const w = t.toLowerCase().replace(/[^a-zżźćńółęąś0-9 ]/g, " ").split(/\s+/).filter(Boolean);
      const s = new Set<string>();
      for (let i = 0; i + 6 <= w.length; i++) s.add(w.slice(i, i + 6).join(" "));
      return s;
    };
    const saetze = ZEILEN.flatMap(({ key, f }) => [
      { wo: `${key}.wlasne`, s: ketten(f.wlasne) },
      { wo: `${key}.wlasne2`, s: ketten(f.wlasne2) },
    ]);
    let spitze = 0;
    let wo = "";
    for (let i = 0; i < saetze.length; i++) {
      for (let j = i + 1; j < saetze.length; j++) {
        const a = saetze[i], b = saetze[j];
        if (a.s.size === 0 || b.s.size === 0) continue;
        let gleich = 0;
        for (const k of a.s) if (b.s.has(k)) gleich++;
        const anteil = gleich / Math.min(a.s.size, b.s.size);
        if (anteil > spitze) { spitze = anteil; wo = `${a.wo} ~ ${b.wo}`; }
      }
    }
    expect(spitze, `Spitze ${Math.round(spitze * 100)} % bei ${wo}`).toBeLessThan(0.33);
  });

  it("nennt in der Position nie den eigenen Ortsnamen", () => {
    // „Radom leży na Równinie Radomskiej” ist richtig und erwuenscht — das Adjektiv gehoert
    // zur Landschaft. Was nicht sein darf, ist der NOMINATIV des Ortes selbst in der Position,
    // denn dann steht er im Satz zweimal.
    // DIE EINE ECHTE AUSNAHME, und sie ist keine Nachlaessigkeit: der Fluss, an dem Elbląg
    // liegt, HEISST Elbląg. „nad rzeką Elbląg” nennt also nicht den Ort, sondern das Wasser,
    // und die Alternative waere, das Wasser nicht zu nennen — was der Position genau das
    // nimmt, wofuer sie da ist. Eine Liste mit einem Eintrag ist besser als eine Regel, die
    // den Fall nicht sehen kann.
    const NAME_IST_AUCH_DAS_WASSER = new Set(["elblag"]);
    for (const z of ZEILEN) {
      if (NAME_IST_AUCH_DAS_WASSER.has(z.slug)) continue;
      const nominativ = nameOf(z);
      expect(z.f.polozenie, `${z.key} nennt sich selbst`).not.toContain(` ${nominativ},`);
      expect(z.f.polozenie, `${z.key} nennt sich selbst`).not.toMatch(
        new RegExp(`(^|\\s)${nominativ.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")}(\\s|$)`),
      );
    }
  });
});

describe("pl-city-facts: die Abdeckung", () => {
  it("hat keinen Schluessel, der keine Sitemap-URL erreicht", () => {
    const sitemap = new Set(PL_SITEMAP_SLUGS);
    const verwaist = ZEILEN.filter((z) => !sitemap.has(z.slug)).map((z) => z.key);
    expect(verwaist, "Schluessel ohne Sitemap-URL").toEqual([]);
  });

  it("deckt die 85 Orte mit polnischem hreflang-Verweis vollstaendig ab", () => {
    // DAS IST DIE RICHTIGE GRUNDGESAMTHEIT FÜR DIE ERSTE CHARGE, und sie ist nicht die
    // groesste: die Sitemap fuehrt 249 polnische Ortsadressen, aber nur 85 tragen einen
    // hreflang-Verweis auf die polnische Fassung. Das ist die Menge, die bei Google wirklich
    // ankommt, und die erste Charge deckt genau sie. Die Lehre aus der niederlaendischen
    // Kampagne war, dass ein gruener Waechter, der die falsche Grundgesamtheit misst, nichts
    // misst — hier ist beides festgehalten, Soll (85) und Ganzes (249).
    const haben = new Set(ZEILEN.map((z) => z.slug));
    const fehlen = PL_SITEMAP_PL_ALT.filter((s) => !haben.has(s));
    expect(fehlen, "Orte mit pl-Alternate ohne Fiche").toEqual([]);
    expect(PL_SITEMAP_PL_ALT.length).toBe(85);
  });

  it("haelt fest, wie viel von der ganzen Sitemap noch fehlt", () => {
    // Keine Ratsche, ein PROTOKOLL: die zweite Charge schliesst den Rest, und solange sie
    // nicht da ist, soll die Zahl sichtbar sein statt vergessen. Scheitert dieser Test, weil
    // die Zahl GESUNKEN ist, dann ist das die gute Richtung und die Erwartung wird angepasst.
    const haben = new Set(ZEILEN.map((z) => z.slug));
    const offen = PL_SITEMAP_SLUGS.filter((s) => !haben.has(s));
    expect(PL_SITEMAP_SLUGS.length).toBe(249);
    expect(offen.length, `offen: ${offen.slice(0, 12).join(" ")} …`).toBe(164);
  });
});

describe("pl-city-copy: die Vorlagen", () => {
  it("liest ueberhaupt Vorlagen", () => {
    expect(PL_CITY_VIEWS.length).toBe(25);
    expect(VORLAGEN.length).toBeGreaterThanOrEqual(100);
  });

  it("gibt jedem Ansichtsnamen mindestens vier Grundvorlagen", () => {
    // Warum vier und nicht drei: mit drei fallen zwei Orte jedes dritte Mal auf dasselbe
    // Skelett. Die vierte bringt die Erwartung unter die Grenze von 33 %.
    for (const view of PL_CITY_VIEWS) {
      expect(PL_CITY_SZABLONY[view].bazowe.length, view).toBeGreaterThanOrEqual(4);
    }
  });

  it("traegt {polozenie} in JEDER Vorlage", () => {
    for (const { view, pool, t } of VORLAGEN) {
      expect(t, `${view}/${pool}`).toContain("{polozenie}");
    }
  });

  it("setzt {mechanika} in jede Vorlage genau einmal", () => {
    for (const { view, pool, t } of VORLAGEN) {
      expect(t.split("{mechanika}").length - 1, `${view}/${pool}`).toBe(1);
    }
  });

  it("BEENDET den Satz hinter {mechanika}, statt ihn fortzusetzen", () => {
    // DIESE PRÜFUNG IST AUS EINEM LESEDURCHGANG ENTSTANDEN, nicht aus einer Vermutung — und
    // sieben Vorlagen waren betroffen. `{mechanika}` ist ein FREMDER, fertiger Satz aus der
    // Fiche; was dahinter mit Komma weitergeht, bezieht sich grammatisch auf ihn und nicht auf
    // das, was die Vorlage meint. Gerendert fuer Radom sah das so aus:
    //
    //     „Mleczna jest małą rzeką o szybkiej reakcji: po gwałtownej ulewie przybiera w ciągu
    //      godzin, a nie dni, i to przesądza, ile godzin ze słońcem przypada tu na miesiąc.”
    //
    // Der Nachsatz sollte von der Tageslaenge sprechen und spricht jetzt vom Fluss. Kein
    // Verhaltenstest sieht das: die Ausgabe ist wohlgeformt, nur falsch. Die Regel dagegen ist
    // strukturell und billig — hinter {mechanika} steht ein Punkt, immer.
    for (const { view, pool, t } of VORLAGEN) {
      const rest = t.slice(t.indexOf("{mechanika}") + "{mechanika}".length);
      expect(rest.startsWith("."), `${view}/${pool}: hinter {mechanika} steht „${rest.slice(0, 24)}”`).toBe(true);
    }
  });

  it("stellt {wojW} unmittelbar hinter {polozenie}", () => {
    // Dieselbe Klasse Fehler eine Stufe kleiner, und auch sie kam aus dem Lesen: die Einschub-
    // gruppe „, w województwie mazowieckim” haengt an dem Satzglied, hinter dem sie STEHT.
    // Gerendert hing sie an der Niederschlagsrichtung:
    //
    //     „Radom leży na Równinie Radomskiej …, i to przesądza, którą stroną wchodzi tu opad,
    //      w województwie mazowieckim.”
    //
    // Die Woiwodschaft gehoert zum Ort, also direkt an die Position.
    for (const { view, pool, t } of VORLAGEN) {
      if (!t.includes("{wojW}")) continue;
      expect(t, `${view}/${pool}: {wojW} haengt am falschen Satzglied`).toContain("{polozenie}{wojW}");
    }
  });

  it("stellt {woda} und {wodaGen} nur in den woda-Pool, nie in den bazowe-Pool", () => {
    // Ein Ort ohne Wasser sieht den woda-Pool nie; stuende die Gleuf in `bazowe`, renderte
    // sie dort als „{woda}” im Klartext.
    for (const view of PL_CITY_VIEWS) {
      for (const t of PL_CITY_SZABLONY[view].bazowe) {
        expect(t, `${view}/bazowe`).not.toContain("{woda}");
        expect(t, `${view}/bazowe`).not.toContain("{wodaGen}");
      }
    }
  });

  it("benutzt keine Gleuf, die es nicht gibt", () => {
    // Die Tippfehler-Probe, und sie hat beim ersten Lauf wirklich etwas gefunden:
    // `{dzielnikaOf}` statt `{dzielnicaOf}` in der Solarvorlage. Ein unbekanntes Feld bleibt
    // im Text stehen, und nur dieser Test sieht es, bevor ein Leser es sieht.
    const ERLAUBT = new Set([
      "city", "wLoc", "gen", "wojW", "dzielnicaOf", "strefa", "polozenie", "woda", "wodaGen",
      "mechanika",
    ]);
    for (const { view, pool, t } of VORLAGEN) {
      for (const m of t.matchAll(/\{(\w+)\}/g)) {
        expect(ERLAUBT.has(m[1]), `${view}/${pool}: unbekannte Gleuf {${m[1]}}`).toBe(true);
      }
    }
  });

  it("behauptet in keiner Vorlage, der Ort sei eine Stadt", () => {
    // Die Lehre aus „vorlage-darf-die-ortsklasse-nicht-behaupten” (1.944 US-Orte, darunter
    // Doerfer) und „vorlage-nannte-jede-kleinstadt-die-stadt”, auf Polnisch. Fuenfzehn der
    // fuenfundachtzig Zeilen sind Bezirke; die zweite Charge bringt Gemeinden. „W mieście
    // Mokotów” ist zweimal unwahr.
    //
    // Was ERLAUBT ist: ein Vergleich im Plural („dwa miasta z tą samą emisją”, „w miastach”),
    // denn der sagt nichts ueber DIESEN Ort. Verboten ist der Selbstbezug.
    for (const { view, pool, t } of VORLAGEN) {
      expect(t, `${view}/${pool}`).not.toMatch(/\bw mie[sś]cie\b/i);
      expect(t, `${view}/${pool}`).not.toMatch(/\bmiasta \{city\}/i);
      expect(t, `${view}/${pool}`).not.toMatch(/(^|[.;:] )Miast[oau]\b/);
      expect(t, `${view}/${pool}`).not.toMatch(/\bdzielnica \{city\}/i);
    }
  });

  it("stellt in jeder Vorlage den Ortsnamen oder seinen Lokativ in den ersten Satz", () => {
    // Snippetregel: `composeMetaDesc` schneidet an der ersten Satzgrenze. Eine Vorlage, deren
    // erster Satz den Ort nicht nennt, verliert ihn im Snippet — im Deutschen fehlte der
    // Stadtname dadurch in 43 von 124 Snippets.
    for (const { view, pool, t } of VORLAGEN) {
      const ersterSatz = t.split(/(?<=\.)\s/)[0];
      const nennt = ersterSatz.includes("{city}") || ersterSatz.includes("{wLoc}") || ersterSatz.includes("{gen}");
      expect(nennt, `${view}/${pool}: erster Satz nennt den Ort nicht`).toBe(true);
    }
  });

  it("schreibt die Typografie mit der Hand richtig", () => {
    // typography.guard erkennt diese Datei NICHT als polnisch — seine Spracherkennung geht
    // auf einen `pl: {`-Block oder auf einen Dateinamen, der auf `pl.ts` endet, und dies ist
    // keines von beidem. Dieselbe Falle wie in der franzoesischen und niederlaendischen
    // Kampagne, also prueft es dieser Test.
    for (const [name, src] of [["pl-city-facts.ts", FACTS_SRC], ["pl-city-copy.ts", COPY_SRC]] as const) {
      for (const s of strings(src)) {
        expect(s, `${name}: Gedankenstrich statt Halbgeviertstrich in „${s.slice(0, 60)}”`).not.toContain("—");
      }
    }
  });

  it("laesst nach dem Fuellen keine Gleuf und keinen Satzzeichenrest stehen", () => {
    // Die Interpunktion gehoert ZUR Gleuf, nicht in die Vorlage — sonst bleibt bei leerer
    // Woiwodschaft ein Komma vor dem Punkt stehen. Hier gemessen auf ALLEN Zeilen und ALLEN
    // Ansichten, nicht auf der, die der Hash gerade zieht.
    let gerendert = 0;
    for (const { key, slug, f } of ZEILEN) {
      for (const view of PL_CITY_VIEWS) {
        const out = plSzablon(view, nameOf({ slug, f }), f, `${slug}|${view}`);
        if (out === null) continue;
        expect(out, `${key}/${view}`).not.toMatch(/\{\w+\}/);
        expect(out, `${key}/${view}`).not.toMatch(/\s,|,,|\.\.|,\.|\s\./);
        expect(out, `${key}/${view}`).not.toContain("—");
        expect(out, `${key}/${view}`).toMatch(/[.!?]$/);
        gerendert++;
      }
    }
    expect(gerendert, "gerenderte Absaetze").toBeGreaterThan(2000);
  });

  it("schreibt den Meeres-Absatz nur an der Ostsee", () => {
    // Ein Satz ueber Wellen unter einem Ort auf der Łódź-Hochflaeche waere Unsinn, und die
    // Vorlage sieht den Unterschied nicht — die Fiche sieht ihn.
    for (const { key, slug, f } of ZEILEN) {
      const out = plSzablon("surf", nameOf({ slug, f }), f, `${slug}|surf`);
      if (f.strefa === "baltyk") expect(out, key).toBeTruthy();
      else expect(out, key).toBeNull();
    }
  });

  it("gibt derselben Stadt auf zwei Ansichten nie denselben Absatz", () => {
    // Wer vom Radar auf das Pollen klickt, darf nicht denselben Satz zweimal lesen.
    for (const { key, slug, f } of ZEILEN) {
      const gesehen = new Map<string, string>();
      for (const view of PL_CITY_VIEWS) {
        const out = plSzablon(view, nameOf({ slug, f }), f, `${slug}|${view}`);
        if (out === null) continue;
        const vorher = gesehen.get(out);
        expect(vorher, `${key}: ${view} gleich wie ${vorher}`).toBeUndefined();
        gesehen.set(out, view);
      }
    }
  });
});

describe("pl-city-copy: die Woiwodschaft im Lokativ", () => {
  it("deklaiert alle sechzehn Woiwodschaften richtig", () => {
    // Das ist die EINZIGE Deklination, die diese Schicht per Regel macht statt per Fiche, und
    // sie macht sie deshalb, weil die Regel hier WIRKLICH greift: alle sechzehn polnischen
    // Woiwodschaftsnamen sind Adjektive im Neutrum auf „-ie”, und der Lokativ Neutrum endet
    // auf „-im”. Bei Ortsnamen gilt nichts Vergleichbares, darum stehen die in der Fiche.
    const ALLE: Array<[string, string]> = [
      ["dolnośląskie", "dolnośląskim"],
      ["kujawsko-pomorskie", "kujawsko-pomorskim"],
      ["lubelskie", "lubelskim"],
      ["lubuskie", "lubuskim"],
      ["łódzkie", "łódzkim"],
      ["małopolskie", "małopolskim"],
      ["mazowieckie", "mazowieckim"],
      ["opolskie", "opolskim"],
      ["podkarpackie", "podkarpackim"],
      ["podlaskie", "podlaskim"],
      ["pomorskie", "pomorskim"],
      ["śląskie", "śląskim"],
      ["świętokrzyskie", "świętokrzyskim"],
      ["warmińsko-mazurskie", "warmińsko-mazurskim"],
      ["wielkopolskie", "wielkopolskim"],
      ["zachodniopomorskie", "zachodniopomorskim"],
    ];
    const bekannt = new Map(ALLE);
    for (const { key, f } of ZEILEN) {
      const erwartet = bekannt.get(f.woj);
      expect(erwartet, `${key}: unbekannte Woiwodschaft „${f.woj}”`).toBeTruthy();
      const profil = plCityProfile("pl", ort(key.slice(3), nameOf({ slug: key.slice(3), f })))!;
      expect(profil, key).toContain(`w województwie ${erwartet}`);
    }
    // Jede der sechzehn kommt in der Tabelle wirklich vor? Nein — und das ist in Ordnung,
    // die erste Charge deckt nicht jede Woiwodschaft gleich stark. Festgehalten wird, wie
    // viele es sind, damit die zweite Charge es sehen kann.
    const vertreten = new Set(ZEILEN.map((z) => z.f.woj));
    expect(vertreten.size, [...vertreten].sort().join(" ")).toBeGreaterThanOrEqual(14);
  });
});

describe("pl-city-copy: der Titel", () => {
  it("liefert jedem der 85 Orte das gemessene Prognosefenster", () => {
    // DIE BEFUNDZAHL DIESER KAMPAGNE. Die gemeinsame Vorlage lautete „{c}: pogoda – dziś,
    // godzinowa i 16-dniowa prognoza” und lieferte „16-dniowa” an NULL von 85 Orten aus, weil
    // es hinter der Kappe stand. Hier steht „jutro” VOR dem Trennzeichen, wo clampTitle nicht
    // hinkommt, und „16 dni” direkt dahinter.
    let mitJutro = 0, mit16 = 0, mitGodzinowa = 0;
    for (const z of ZEILEN) {
      const name = nameOf(z);
      const t = plCityTitle(name, "pl", ort(z.slug, name))!;
      expect(t, z.key).toBeTruthy();
      expect(titleWidth(t), `${z.key}: „${t}”`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      // Der Ortsname muss ÜBERALL ueberleben — er ist die eine Sache, die der Titel nicht
      // verlieren darf, und `keep` sorgt dafuer.
      expect(t, z.key).toContain(name);
      expect(t.startsWith("Pogoda "), z.key).toBe(true);
      if (t.includes("jutro")) mitJutro++;
      if (t.includes("16 dni")) mit16++;
      if (t.includes("godzinowa")) mitGodzinowa++;
    }
    expect(mitJutro, "jutro").toBe(ZEILEN.length);
    expect(mit16, "16 dni").toBe(ZEILEN.length);
    // 93 % gemessen; der Rest verliert nur den Schwanz, nie den Kopf.
    expect(mitGodzinowa / ZEILEN.length, "godzinowa").toBeGreaterThan(0.9);
  });

  it("sagt nie „14 dni”, denn das ist die niederlaendische Zahl", () => {
    // Der umgekehrte Befund, und er ist viermal unabhaengig gemessen (Trends 4,5 zu 1,1;
    // direkt gefragt Medianrang 1 zu 2; in einer Prefixraum 16/22 auf Rang 4 zu 14/22 auf
    // Rang 7; in der SERP zwei Titel mit 16 und null mit 14). Dieser Test haelt fest, dass
    // niemand die niederlaendische Lehre versehentlich hierher kopiert.
    expect(PL_CITY_SZABLONY, "Vorlagen").toBeTruthy();
    for (const s of strings(COPY_SRC)) {
      expect(s, `„${s.slice(0, 60)}”`).not.toMatch(/\b14 dni\b/);
    }
  });

  it("haelt jeden Ansichtstitel im Budget und behaelt das Leitwort", () => {
    // EINE KAPPE IST HIER DRIN, und bis 09.10.2026 war sie in dieser Route nirgends: die
    // Route schreibt `plViewTitle(…) ?? ps(…)`, und nur der `ps()`-Zweig laeuft durch
    // `maybeClampTitle`.
    const LEITWORT: Record<string, string> = {
      nowcast: "Radar opadów",
      air: "Jakość powietrza",
      pollen: "Pylenie",
      uv: "Indeks UV",
      heat: "Temperatura odczuwalna",
      climate: "Pogoda miesięczna",
      flood: "Stan wody",
      farming: "Temperatura gleby",
    };
    for (const view of Object.keys(PL_VIEW_TITLES) as Array<keyof typeof PL_VIEW_TITLES>) {
      for (const z of ZEILEN) {
        const name = nameOf(z);
        const t = plViewTitle(view, name, "pl", ort(z.slug, name))!;
        expect(titleWidth(t), `${view}/${z.key}: „${t}”`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        expect(t, `${view}/${z.key}`).toContain(name);
        expect(t, `${view}/${z.key}: Leitwort verloren`).toContain(LEITWORT[view]);
        // Kein haengendes „i” am Ende, und das ist ein gemessener Befund von clampTitle:
        // „Temperatura odczuwalna {c} dzisiaj i jutro” wurde zu „… dzisiaj i”.
        expect(t, `${view}/${z.key}: haengende Konjunktion`).not.toMatch(/\s(i|a|oraz|lub)$/);
        expect(t, `${view}/${z.key}`).not.toMatch(/[,–]$/);
      }
    }
  });

  it("nennt in keinem Ansichtstitel ein Wort, das die Messung verworfen hat", () => {
    // Was gemessen NICHT traegt und deshalb nirgends im Titel stehen darf: „AQI” (null
    // polnische Autocomplete-Listen), „oliwka” (waechst in Polen nicht), „stres cieplny”
    // (Übersetzung statt Suchwort), „klimat {miasto}” (ist Klimaanlage), „ryzyko powodzi”
    // (keine Autocomplete-Form), „pyły zawieszone” (Trends 0,0).
    const alleTitel = Object.values(PL_VIEW_TITLES).join(" | ");
    for (const verworfen of ["AQI", "oliwk", "stres cieplny", "Klimat", "ryzyko powodzi", "pyły zawieszone", "prognoza pyłkowa", "dla miasta", "fotowoltaik"]) {
      expect(alleTitel, `verworfenes Wort „${verworfen}” steht im Titel`).not.toContain(verworfen);
    }
  });

  it("deckt mit Ansichtstiteln nur indexierbare Ansichten", () => {
    // Sieben Ansichten antworten auf den polnischen Seiten mit `noindex, follow` (surf, wind,
    // soaring, outdoor, confidence, history, mountain) und `longrange` mit 404. Ein
    // optimierter Titel ist dort weggeworfene Arbeit — die Lehre aus
    // „indexboden-entscheidet-wer-text-bekommt”.
    const NOINDEX = ["surf", "wind", "soaring", "outdoor", "confidence", "history", "mountain", "longrange"];
    for (const view of NOINDEX) {
      expect(Object.keys(PL_VIEW_TITLES), view).not.toContain(view);
    }
    // Aber einen ABSATZ haben sie alle, denn der Leser ist ja schon da.
    for (const view of NOINDEX) {
      expect(PL_CITY_VIEWS, view).toContain(view);
    }
  });
});

describe("pl-city-copy: Profil, FAQ und der vertikale Vorsatz", () => {
  it("schreibt jedes Profil mit dem Ortsnamen im NOMINATIV als erstem Wort", () => {
    // Zwei Gruende, und der zweite ist der polnische: erstens schneidet composeMetaDesc an der
    // ersten Satzgrenze, zweitens ist der Nominativ die Form, die der Suchende eintippt.
    for (const z of ZEILEN) {
      const name = nameOf(z);
      const p = plCityProfile("pl", ort(z.slug, name))!;
      expect(p, z.key).toBeTruthy();
      expect(p.startsWith(name), `${z.key}: „${p.slice(0, 40)}”`).toBe(true);
      expect(p, z.key).toMatch(/\.$/);
      expect(p, z.key).not.toMatch(/\{\w+\}/);
      expect(p, z.key).not.toMatch(/\s,|,,|\.\./);
    }
  });

  it("nennt im Profil jedes Bezirks die uebergeordnete Stadt", () => {
    for (const z of ZEILEN.filter((x) => x.f.rodzaj === "dzielnica")) {
      const p = plCityProfile("pl", ort(z.slug, nameOf(z)))!;
      expect(p, z.key).toContain(`dzielnica ${z.f.wMiescie}`);
    }
  });

  it("gibt keinen zwei Orten dasselbe Profil", () => {
    const gesehen = new Map<string, string>();
    for (const z of ZEILEN) {
      const p = plCityProfile("pl", ort(z.slug, nameOf(z)))!;
      const vorher = gesehen.get(p);
      expect(vorher, `${z.key} gleich wie ${vorher}`).toBeUndefined();
      gesehen.set(p, z.key);
    }
  });

  it("stellt jedem Ort die Frage nach der Langfristprognose, und zwar mit Lokativ", () => {
    for (const z of ZEILEN) {
      const faq = plCityFaq("pl", ort(z.slug, nameOf(z)));
      expect(faq.length, z.key).toBeGreaterThanOrEqual(1);
      expect(faq[0].q, z.key).toContain("długoterminowa");
      expect(faq[0].q, z.key).toContain(z.f.wLoc);
      for (const { q, a } of faq) {
        expect(a, `${z.key}: „${q}”`).not.toMatch(/\{\w+\}/);
        // KEINE ZAHLEN in den Antworten: diese Seiten werden gecachet und von Robots zu
        // unvorhersehbaren Zeiten gelesen; eine Antwort mit einer Temperatur darin waere bei
        // der Haelfte der Besuche unwahr. Die Ordnungszahl „jednego do dwóch” ist
        // ausgeschrieben, genau deshalb.
        expect(a, `${z.key}: Messwert in der Antwort`).not.toMatch(/\d+\s*(°|%|mm|km\/h)/);
      }
    }
  });

  it("fragt nach der Wassertemperatur nur dort, wo das Wasser eine hat", () => {
    // Die Korrektur, die durch LESEN des Ergebnisses kam und nicht durch einen Test: Radom
    // traegt die Mleczna, und „Jaka jest temperatura wody Mlecznej?” ist eine Frage ueber
    // einen Bach von wenigen Metern Breite. Gemessen traegt „temperatura wody <miasto>” nur
    // dort, wo es ein echtes Gewaesser gibt (13 von 22 Listen leer).
    const mitFrage = ZEILEN.filter((z) => plCityFaq("pl", ort(z.slug, nameOf(z))).length > 1);
    for (const z of mitFrage) {
      expect(z.f.woda, z.key).toBeTruthy();
      const faq = plCityFaq("pl", ort(z.slug, nameOf(z)));
      expect(faq[1].q, z.key).toContain(z.f.wodaGen!);
    }
    // Radom NICHT: kleiner Bach.
    expect(plCityFaq("pl", RADOM).length, "Radom").toBe(1);
    // Gdańsk DOCH: die Bucht.
    expect(plCityFaq("pl", ort("gdansk", "Gdańsk")).length, "Gdańsk").toBe(2);
    expect(mitFrage.length, "Orte mit Wassertemperaturfrage").toBeGreaterThan(10);
  });

  it("dekliniert die H1 jedes Orts und behaelt den Namensvetter-Zusatz", () => {
    // Die gemeinsame Reihe schrieb „Pogoda w <Nominativ>, Polska” — auf der Produktion
    // nachgesehen: „Pogoda w Zakopane”, „Pogoda w Kluczbork”, „Pogoda w Koło”. Hier steht
    // stattdessen die Praepositionalgruppe aus der Fiche, und der Test prueft genau die zwei
    // Dinge, die dabei schiefgehen koennen: die Deklination selbst, und der Klammerzusatz,
    // der bei Namensvettern die einzige Unterscheidung zweier Seiten ist.
    for (const z of ZEILEN) {
      const name = nameOf(z);
      const h1 = plCityH1(name, name, "Polska", "pl", ort(z.slug, name));
      expect(h1, z.key).toBe(`Pogoda ${z.f.wLoc}, Polska`);
      // Nominativ darf in der H1 NICHT mehr vorkommen, sonst ist die Deklination ausgefallen.
      // Ausgenommen die Faelle, in denen Lokativ und Nominativ einen gemeinsamen Stamm haben —
      // geprueft wird darum auf die exakte falsche Form „w <Nominativ>,”.
      expect(h1, `${z.key}: undeklinierte Form`).not.toContain(`w ${name},`);
      // Mit Qualifikator: er haengt an die deklinierte Form, unveraendert.
      const mitRegion = plCityH1(`${name} (mazowieckie)`, name, "Polska", "pl", ort(z.slug, name));
      expect(mitRegion, z.key).toBe(`Pogoda ${z.f.wLoc} (mazowieckie), Polska`);
    }
    // Fuenf der 85 Orte sind laut generated/ambiguous-slugs Namensvettern, also ist der
    // Qualifikatorpfad kein Randfall: er betrifft einen von siebzehn.
    for (const slug of ["leszno", "olsztyn", "siedlce", "srodmiescie", "wola"]) {
      expect(PL_MIASTA[`pl/${slug}`], slug).toBeTruthy();
    }
    // Und ausserhalb der Pforte gar nichts.
    expect(plCityH1("Radom", "Radom", "Polska", "de", RADOM)).toBeUndefined();
    expect(plCityH1("Radom", "Radom", "Polska", "pl", { ...RADOM, countryCode: "CZ" })).toBeUndefined();
    // Passt die Etikette nicht zum Namen, schweigt die Funktion statt zu raten.
    expect(plCityH1("Etwas anderes", "Radom", "Polska", "pl", RADOM)).toBeUndefined();
  });

  it("uebersetzt den Radar-Ansichtsnamen, den city-vertical-context anders nennt", () => {
    // DIESE EINE ZEILE: city-vertical-context nennt die Radarseite `rain`, diese Schicht
    // nennt sie `nowcast`. Ohne die Übersetzung bliebe ausgerechnet die Ansicht mit der
    // groessten Nachfrage als einzige ohne Vorsatz. In der deutschen Schicht stand genau
    // diese Zeile zwischen „funktioniert” und „funktioniert ueberall ausser dort”.
    const vorsatz = plVerticalLead("rain", "pl", RADOM);
    expect(vorsatz, "rain -> nowcast").toBeTruthy();
    expect(vorsatz).toBe(plCityCopy("nowcast", "pl", RADOM));
    expect(plVerticalLead("rain", "de", RADOM)).toBeUndefined();
    expect(plVerticalLead("gibtsnicht", "pl", RADOM)).toBeUndefined();
  });
});

describe("pl-city-copy: die Verlosung", () => {
  it("entartet nicht bei kleinem Modulus", () => {
    // `stableHash` summiert Zeichencodes; bei kleinem Modulus ist das Ergebnis praktisch die
    // Ziffernsumme und kein Hash — in der italienischen Kampagne zogen zwei Nachbarstaedte so
    // auf allen Ansichten dieselbe Variante. Die Probe: ueber die 85 Slugs muss jede der
    // Varianten wirklich vorkommen.
    for (const n of [2, 3, 4, 6, 7]) {
      const treffer = new Set(ZEILEN.map((z) => wybor(z.slug, n)));
      expect(treffer.size, `Modulus ${n}: nur ${[...treffer].join(",")}`).toBe(n);
    }
  });

  it("gibt nie einen Index ausserhalb der Reihe", () => {
    // `>>> 0` NACH dem letzten XOR, nicht davor: ein XOR liefert in JavaScript eine Zahl MIT
    // Vorzeichen, und ein negatives Modulo macht aus „waehle eine Variante” einen Index
    // ausserhalb der Reihe.
    for (const z of ZEILEN) {
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
        const i = wybor(`${z.slug}|x`, n);
        expect(i, `${z.slug}/${n}`).toBeGreaterThanOrEqual(0);
        expect(i, `${z.slug}/${n}`).toBeLessThan(n);
      }
    }
  });
});
