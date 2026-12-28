// DER WAECHTER DER FINNISCHEN SCHICHT.
//
// Er prueft drei Arten von Dingen, und die Reihenfolge ist Absicht:
//
//   1. DIE NEGATIVEN FAELLE DES TORES. Nicht „erscheint der Absatz unter Tampere" — das ist
//      die leichte Haelfte —, sondern „erscheint er NICHT unter Stockholm, nicht auf
//      Schwedisch, nicht unter einem verdeckten Namensvetter". Jede bisherige Kampagne hat
//      ihren teuersten Fehler auf der negativen Seite gemacht.
//   2. DIE FORM DER TABELLE. Kasusformen vorhanden, Gewaesser paarweise, `oma` und `oma2` mit
//      verschiedenem Zugang, kein Ort, der mit seinem EIGENEN Namen verortet wird.
//   3. DIE GEMESSENEN WOERTER. Das Horizontwort, die Maakunta-Regel und die Typografie — und
//      zwar an der QUELLE, nicht nur an dem, was ein Hash zufaellig gezogen hat. Eine Vorlage,
//      die nie gezogen wird, ist trotzdem ausgeliefert.
import { describe, expect, it } from "vitest";
import {
  FI_CITY_MALLIT,
  FI_CITY_VIEWS,
  FI_POHJOISET_MALLIT,
  FI_VIEW_DESCS,
  FI_VIEW_TITLES,
  fiCityCopy,
  fiCityFaq,
  fiCityTitle,
  fiMalli,
  fiViewTitle,
  type FiCityView,
  type FiViewTitleView,
} from "./fi-city-copy";
import { FI_KAUPUNGIT, MAAKUNTA_LLA, fiKaupunkiFakta } from "./fi-city-facts";

const RIVIT = Object.entries(FI_KAUPUNGIT);
const paikka = (slug: string) => ({ name: slug.replace("fi/", ""), slug: slug.replace("fi/", ""), countryCode: "FI" });

/** Alle Vorlagen einer Ansicht, roh — damit der Waechter die QUELLE liest und nicht nur das,
 *  was das Hashen angefasst hat. */
function kaikkiMallit(view: FiCityView): string[] {
  return [
    ...FI_CITY_MALLIT[view].perus,
    ...(FI_CITY_MALLIT[view].vesi ?? []),
    ...(FI_POHJOISET_MALLIT[view] ?? []),
  ];
}
const KAIKKI_MALLIT = FI_CITY_VIEWS.flatMap(kaikkiMallit);

describe("das Tor — die negativen Faelle zuerst", () => {
  it("schweigt in jeder anderen Sprache, auch unter einem finnischen Ort", () => {
    for (const lang of ["en", "de", "sv", "et", "nl", "fr"]) {
      expect(fiCityCopy("weather", lang, paikka("fi/tampere"))).toBeUndefined();
      expect(fiViewTitle("air", "Tampere", lang, paikka("fi/tampere"))).toBeUndefined();
      expect(fiCityTitle("Tampere", lang, paikka("fi/tampere"))).toBeUndefined();
    }
  });

  it("schweigt in jedem anderen Land, auch auf Finnisch", () => {
    // Die Nachbarn, in denen Finnisch gesprochen wird — Schweden (Sverigefinnar, Meänkieli)
    // und Estland —, und der Fall, der am teuersten waere: ein gleichnamiger Ort anderswo.
    for (const cc of ["SE", "EE", "NO", "RU", "AX", "US"]) {
      expect(fiCityCopy("weather", "fi", { name: "Tampere", slug: "tampere", countryCode: cc })).toBeUndefined();
      expect(fiViewTitle("air", "Tampere", "fi", { name: "Tampere", slug: "tampere", countryCode: cc })).toBeUndefined();
    }
  });

  it("schweigt ohne Laendercode", () => {
    expect(fiCityCopy("weather", "fi", { name: "Tampere", slug: "tampere" })).toBeUndefined();
  });

  it("schweigt fuer einen verdeckten Namensvetter", () => {
    // Hollola und Sastamala kamen in der Ortsliste doppelt vor: der kleinere darf die Karte
    // des groesseren NIE erben.
    expect(fiCityCopy("weather", "fi", { ...paikka("fi/hollola"), shadowed: true })).toBeUndefined();
    expect(fiViewTitle("air", "Hollola", "fi", { ...paikka("fi/hollola"), shadowed: true })).toBeUndefined();
  });

  it("schweigt fuer einen finnischen Ort ohne Karteikarte", () => {
    expect(fiCityCopy("weather", "fi", { name: "Utsjoki", slug: "utsjoki", countryCode: "FI" })).toBeUndefined();
    // Und der Titel SCHWEIGT DORT EBENSO — sonst traegt ein Ort das gemessene Titelwort, ohne
    // dass der Text darunter es einloest.
    expect(fiViewTitle("air", "Utsjoki", "fi", { name: "Utsjoki", slug: "utsjoki", countryCode: "FI" })).toBeUndefined();
    expect(fiCityTitle("Utsjoki", "fi", { name: "Utsjoki", slug: "utsjoki", countryCode: "FI" })).toBeUndefined();
  });

  it("spricht fuer einen finnischen Ort auf Finnisch", () => {
    const s = fiCityCopy("weather", "fi", paikka("fi/tampere"));
    expect(s).toBeTruthy();
    expect(s).toContain("Tampere");
  });
});

describe("die Form der Tabelle", () => {
  it("jede Zeile traegt beide Kasusformen, und sie sind nicht der Nominativ", () => {
    for (const [key, f] of RIVIT) {
      expect(f.ssa, key).toMatch(/(ssa|ssä|lla|llä)$/);
      expect(f.n, key).toMatch(/n$/);
      // Der Genitiv ist nie gleich dem Inessiv, und beide sind nie leer.
      expect(f.ssa.length, key).toBeGreaterThan(3);
      expect(f.n.length, key).toBeGreaterThan(3);
    }
  });

  it("jede maakunta ist gebeugt bekannt", () => {
    for (const [key, f] of RIVIT) expect(MAAKUNTA_LLA[f.maakunta], `${key}: ${f.maakunta}`).toBeTruthy();
  });

  it("`sijainti` ist eine Lageangabe und kein Satz", () => {
    for (const [key, f] of RIVIT) {
      expect(f.sijainti.endsWith("."), key).toBe(false);
      // Kleingeschrieben, ausser wo ein Eigenname beginnt — der Test faengt den Satz, nicht
      // den Namen: ein Satz haette ein finites Verb am Anfang.
      expect(f.sijainti, key).not.toMatch(/^(On|Sijaitsee|Kaupunki)\b/);
    }
  });

  it("`oma` und `oma2` sind Hauptsaetze ohne Schlusspunkt und mit verschiedenem Zugang", () => {
    for (const [key, f] of RIVIT) {
      for (const [nimi, s] of [["oma", f.oma], ["oma2", f.oma2]] as const) {
        expect(s.endsWith("."), `${key}.${nimi}`).toBe(false);
        expect(s[0], `${key}.${nimi}`).toBe(s[0].toUpperCase());
        expect(s.length, `${key}.${nimi}`).toBeGreaterThan(40);
      }
      expect(f.oma, key).not.toBe(f.oma2);
      // Verschiedener ZUGANG, nicht nur andere Worte: die ersten drei Woerter duerfen sich
      // nicht decken. Das ist die Lehre aus den vier Ems-Staedten der deutschen Kampagne.
      const alku = (s: string) => s.split(/\s+/).slice(0, 3).join(" ").toLowerCase();
      expect(alku(f.oma), key).not.toBe(alku(f.oma2));
    }
  });

  it("Gewaesser und sein Genitiv stehen immer paarweise", () => {
    for (const [key, f] of RIVIT) expect(!!f.vesi, key).toBe(!!f.vedenN);
  });

  it("kein Ort wird mit seinem EIGENEN Namen verortet", () => {
    // Die Lehre aus `nl/amstelveen`: „in den Amstelveener Poldern" sagt nichts. Der
    // Ortsname — ohne die Endung, denn Finnisch beugt — darf in `sijainti` nicht vorkommen.
    //
    // DIE AUSNAHME IST DER GLEICHNAMIGE FLUSS, und es ist dieselbe, die die niederlaendische
    // Schicht fuer Amstelveen gemacht hat: diese fuenf Staedte sind NACH dem Fluss benannt,
    // nicht umgekehrt. „Vantaanjoen laaksossa" verortet Vantaa also an einem Gewaesser, das
    // der Leser auf der Karte findet — es ist Information, kein Zirkel. Die Ausnahme ist
    // namentlich und nicht als gelockerter Ausdruck geschrieben, damit ein spaeter
    // hinzukommender Ort nicht unbemerkt durchrutscht.
    const JOEN_MUKAAN = new Set(["fi/vantaa", "fi/seinajoki", "fi/kemi", "fi/tornio", "fi/porvoo", "fi/oulu"]);
    for (const [key, f] of RIVIT) {
      if (JOEN_MUKAAN.has(key)) {
        // Und die Ausnahme muss sich RECHTFERTIGEN: der Ortsname darf nur als Bestandteil
        // eines Gewaessernamens vorkommen, nie allein.
        expect(f.sijainti, key).toMatch(/jo(ki|en)|meri|meren|salmen/i);
        continue;
      }
      const nimi = key.replace("fi/", "").replace(/-/g, " ");
      const varsi = nimi.slice(0, Math.max(5, nimi.length - 2));
      expect(f.sijainti.toLowerCase(), key).not.toContain(varsi);
    }
  });
});

describe("die Vorlagen — an der QUELLE gelesen", () => {
  it("jede Zeile rendert jede Ansicht ohne uebrige Platzhalter", () => {
    for (const [key, f] of RIVIT) {
      for (const view of FI_CITY_VIEWS) {
        const s = fiMalli(view, "Testikaupunki", f, `${key}|${view}`);
        if (s === null) continue; // gegatet (surf, mountain) — das ist ein Ergebnis
        expect(s, `${key}/${view}`).not.toMatch(/\{\w+\}/);
        // DER ORT MUSS VORKOMMEN — aber nicht notwendig im Nominativ. Eine erste Fassung
        // dieses Tests verlangte den uebergebenen Namen woertlich und wurde rot: die
        // finnischen Vorlagen nennen den Ort zu Recht oft im Genitiv („Helsingin ennuste")
        // oder im Inessiv („Tampereella"), und beide Formen kommen aus der Karteikarte, nicht
        // aus dem uebergebenen Etikett. Das war ein Fehler des Masses, kein Fehler der Daten.
        const nimetty = s.includes("Testikaupunki") || s.includes(f.ssa) || s.includes(f.n);
        expect(nimetty, `${key}/${view} nennt den Ort nicht`).toBe(true);
      }
    }
  });

  it("surf schreibt nur am Wasser, mountain nur im Relief", () => {
    for (const [key, f] of RIVIT) {
      const rannalla = f.seutu === "rannikko" || f.seutu === "saaristo";
      const reliefi = f.seutu === "tunturi" || f.seutu === "vaara";
      expect(fiMalli("surf", "X", f, key) !== null, `${key}/surf`).toBe(rannalla);
      expect(fiMalli("mountain", "X", f, key) !== null, `${key}/mountain`).toBe(reliefi);
    }
  });

  it("Nordwoerter erscheinen nur im Norden", () => {
    // `revontulet`, `kaamos` und die Polarnacht sind unter Turku keine Nachfrage, sondern eine
    // Falschaussage. Gegenprobe ueber ALLE Zeilen und ALLE Ansichten.
    const POHJOISET_SANAT = /revontul|kaamos|yötön/i;
    const POHJOISET_MAAKUNNAT = new Set(["Lappi", "Kainuu", "Pohjois-Pohjanmaa", "Keski-Pohjanmaa", "Pohjois-Karjala"]);
    for (const [key, f] of RIVIT) {
      if (POHJOISET_MAAKUNNAT.has(f.maakunta)) continue;
      for (const view of FI_CITY_VIEWS) {
        const s = fiMalli(view, "X", f, `${key}|${view}`);
        if (s) expect(s, `${key}/${view}`).not.toMatch(POHJOISET_SANAT);
      }
    }
  });

  it("jede Ansicht hat mindestens vier Vorlagen", () => {
    // Weniger heisst: zwei beliebige Orte ziehen auf derselben Ansicht zu oft denselben Satz.
    for (const view of FI_CITY_VIEWS) expect(FI_CITY_MALLIT[view].perus.length, view).toBeGreaterThanOrEqual(4);
  });

  it("zwei Orte teilen auf keiner Ansicht eine lange woertliche Folge", () => {
    // Das Mass der deutschen Kampagne: geteilte Sechs-Wort-Folgen. Das Skelett der Vorlage
    // zaehlt mit, also ist die Schranke nicht null.
    //
    // DIE SCHRANKE KOMMT AUS DER MESSUNG UND NICHT AUS DER HAND. Gemessen am 09.10.2026 ueber
    // alle 67.604 Ortspaare mal fuenfundzwanzig Ansichten:
    //
    //     Median 0,0 %      P95 29,0 %      Spitze 50,0 %  (solar: fi/helsinki ~ fi/kirkkonummi)
    //
    // Die Spitze ist reines Vorlagenskelett: zwei Kuestenorte, dieselbe Vorlage, und was sie
    // teilen, ist der Satzbau. Vor dem Umbau (Landschaftssatz statt eigenem Satz) stand sie bei
    // 79 %. 0,55 laesst also rund fuenf Punkte Luft ueber dem gemessenen Wert — genug, damit
    // eine neue Zeile den Waechter nicht sofort rot macht, und zu wenig, als dass ein
    // zurueckkehrender Landschaftssatz unbemerkt durchginge.
    const kuusi = (s: string) => {
      const w = s.toLowerCase().replace(/[^\p{L}\s]/gu, " ").split(/\s+/).filter(Boolean);
      return new Set(w.slice(0, Math.max(0, w.length - 5)).map((_, i) => w.slice(i, i + 6).join(" ")));
    };
    let huippu = 0, missa = "";
    for (const view of FI_CITY_VIEWS) {
      const tekstit = RIVIT.map(([k, f]) => [k, fiMalli(view, "Kaupunki", f, `${k}|${view}`)] as const)
        .filter((x): x is readonly [string, string] => typeof x[1] === "string");
      for (let i = 0; i < tekstit.length; i++) {
        for (let j = i + 1; j < tekstit.length; j++) {
          const a = kuusi(tekstit[i][1]), b = kuusi(tekstit[j][1]);
          if (!a.size || !b.size) continue;
          const yhteiset = [...a].filter((x) => b.has(x)).length;
          const osuus = yhteiset / Math.min(a.size, b.size);
          if (osuus > huippu) { huippu = osuus; missa = `${view}: ${tekstit[i][0]} ~ ${tekstit[j][0]}`; }
        }
      }
    }
    expect(huippu, `Spitze bei ${missa}`).toBeLessThan(0.55);
  });
});

describe("die gemessenen Woerter", () => {
  it("nirgends das Horizontwort, das in NULL von 199 Listen vorkam", () => {
    // „16 päivän" ist die deutsche Gewohnheit, die unuebersetzt mitgewandert ist. Auch „14
    // vrk" gehoert nicht hierher: es traegt 3 von 57 im eigenen Praefixraum, gegen 39 fuer
    // 10 vrk. Gegenprobe ueber Vorlagen, Titel UND Beschreibungen.
    const kaikki = [...KAIKKI_MALLIT, ...Object.values(FI_VIEW_TITLES), ...Object.values(FI_VIEW_DESCS)];
    for (const s of kaikki) {
      expect(s).not.toMatch(/16\s*(päivä|vrk|vuorokau)/i);
      expect(s).not.toMatch(/\b14\s*vrk\b/i);
    }
  });

  it("die Hauptseiten-Vorlagen nennen den gemessenen Horizont", () => {
    const weather = kaikkiMallit("weather");
    const kantaa = weather.filter((s) => /\b(10|15)\s*vrk/.test(s)).length;
    // Nicht jede Vorlage muss ihn tragen — aber die Mehrheit, sonst ist das gemessene Wort
    // Glueckssache des Hashes.
    expect(kantaa / weather.length).toBeGreaterThan(0.5);
  });

  it("kein Titel nennt die maakunta", () => {
    // Acht von neun finnischen Wettbewerbern nennen sie nicht; der einzige, der sie traegt,
    // ist MSN mit einer weltweit gleichen Vorlage.
    for (const [view, malli] of Object.entries(FI_VIEW_TITLES)) {
      for (const maakunta of Object.keys(MAAKUNTA_LLA)) {
        expect(malli, `${view} nennt ${maakunta}`).not.toContain(maakunta);
      }
    }
  });

  it("jeder Titel traegt sein Leitwort noch, nachdem die Kappung zugeschlagen hat", () => {
    // Der laengste Name der Tabelle entscheidet. Gemessen wird nicht die Laenge, sondern ob
    // das erste Wort — das gemessene Suchwort — den Schnitt ueberlebt.
    const pisin = RIVIT.map(([k]) => k.replace("fi/", "")).sort((a, b) => b.length - a.length)[0];
    const nimi = pisin.charAt(0).toUpperCase() + pisin.slice(1);
    for (const view of Object.keys(FI_VIEW_TITLES) as FiViewTitleView[]) {
      const johtosana = FI_VIEW_TITLES[view].split(" ")[0];
      const t = fiViewTitle(view, nimi, "fi", paikka("fi/lansi-turunmaa"));
      expect(t, view).toBeTruthy();
      expect(t, `${view} verliert ${johtosana}`).toContain(johtosana);
    }
  });

  it("die Hauptseite traegt 10 vrk im Titel, fuer jeden Ort der Tabelle", () => {
    for (const [key] of RIVIT) {
      const nimi = key.replace("fi/", "");
      const t = fiCityTitle(nimi.charAt(0).toUpperCase() + nimi.slice(1), "fi", paikka(key));
      expect(t, key).toBeTruthy();
      expect(t, key).toContain("10 vrk");
    }
  });

  it("die Radaransicht fuehrt sadetutka und ihren EIGENEN Horizont", () => {
    expect(FI_VIEW_TITLES.nowcast).toMatch(/^Sadetutka/);
    expect(FI_VIEW_TITLES.nowcast).toContain("3 vrk");
    expect(FI_VIEW_DESCS.nowcast).toContain("sadetutka".replace("s", "S"));
  });

  it("die Windansicht schreibt tuulen nopeus in ZWEI Woertern", () => {
    // Der schaerfste Einzelbefund: in einem Wort 3 von 30, in zwei Woertern 25 von 30.
    expect(FI_VIEW_TITLES.wind).toContain("Tuulen nopeus");
    for (const s of [...KAIKKI_MALLIT, ...Object.values(FI_VIEW_TITLES)]) {
      expect(s).not.toMatch(/tuulennopeus/i);
    }
  });

  it("nirgends `ilmasto <kaupunki>` als Suchwendung, auch nicht im Klimatitel", () => {
    // In Finnland ist das POLITIK: ilmasto-ohjelma, ilmasto ja ympäristöpolitiikka.
    expect(FI_VIEW_TITLES.besttime).not.toMatch(/\bilmasto\b/i);
    expect(FI_VIEW_TITLES.besttime).toMatch(/kuukau/i);
  });

  it("die Pollenansicht nennt die finnischen Leitpflanzen und nicht die mitteleuropaeischen", () => {
    expect(FI_VIEW_TITLES.pollen).toMatch(/koivu/i);
    expect(FI_VIEW_TITLES.pollen).toMatch(/mänty/i);
    // Ambrosia ist in Finnland eine Randerscheinung und gehoert in keine finnische Vorlage.
    for (const s of KAIKKI_MALLIT) expect(s).not.toMatch(/ambrosia|tuoksukki/i);
  });
});

describe("Typografie — der gemeinsame Waechter sieht diese Datei nicht", () => {
  it("Gedankenstrich mit Leerzeichen, nie der Geviertstrich", () => {
    for (const s of [...KAIKKI_MALLIT, ...Object.values(FI_VIEW_TITLES), ...Object.values(FI_VIEW_DESCS)]) {
      expect(s, s.slice(0, 48)).not.toContain("—");
    }
  });

  it("gerade Apostrophe und keine typografischen Anfuehrungszeichen im finnischen Text", () => {
    for (const s of [...KAIKKI_MALLIT, ...Object.values(FI_VIEW_TITLES), ...Object.values(FI_VIEW_DESCS)]) {
      expect(s, s.slice(0, 48)).not.toMatch(/[’‘“”„]/);
    }
    for (const [key, f] of RIVIT) {
      for (const s of [f.sijainti, f.oma, f.oma2]) expect(s, key).not.toMatch(/[’‘“”„—]/);
    }
  });

  it("kein geschuetztes Leerzeichen, nirgends", () => {
    // Die teuerste Falle des Hauses: TypeScript schluckt es, die Werkzeuge nicht.
    for (const s of [...KAIKKI_MALLIT, ...Object.values(FI_VIEW_TITLES), ...Object.values(FI_VIEW_DESCS)]) {
      expect(s, s.slice(0, 48)).not.toMatch(/ | /);
    }
    for (const [key, f] of RIVIT) {
      for (const s of [f.sijainti, f.oma, f.oma2, f.ssa, f.n]) expect(s, key).not.toMatch(/ | /);
    }
  });
});

describe("das FAQ", () => {
  it("schweigt in jeder anderen Sprache und jedem anderen Land", () => {
    for (const lang of ["en", "de", "sv", "et"]) expect(fiCityFaq(lang, paikka("fi/tampere")), lang).toEqual([]);
    for (const cc of ["SE", "EE", "AX"]) {
      expect(fiCityFaq("fi", { name: "Tampere", slug: "tampere", countryCode: cc }), cc).toEqual([]);
    }
    expect(fiCityFaq("fi", { name: "Utsjoki", slug: "utsjoki", countryCode: "FI" })).toEqual([]);
    expect(fiCityFaq("fi", { ...paikka("fi/hollola"), shadowed: true })).toEqual([]);
  });

  it("stellt die gemessene Frage und keine, die mit dem Schulkalender konkurriert", () => {
    for (const [key, f] of RIVIT) {
      const faq = fiCityFaq("fi", paikka(key));
      expect(faq.length, key).toBeGreaterThanOrEqual(2);
      // Die erste Frage ist die -ko-Entscheidungsfrage nach dem Regen: 10 von 10 gemessen.
      expect(faq[0].q, key).toMatch(/^Sataako /);
      for (const { q, a } of faq) {
        expect(q.endsWith("?"), `${key}: ${q}`).toBe(true);
        // `milloin` und `koska` bedienen in Finnland die Schulferien, `onko` die Geschaefte
        // und `paljonko` die Einwohnerzahlen — gemessen ueber zehn Orte. Keine Frage dieses
        // FAQ darf mit einer dieser Formen BEGINNEN; im Antworttext sind sie unbedenklich.
        expect(q, `${key}: ${q}`).not.toMatch(/^(Milloin|Koska|Onko|Kuinka paljon|Montako) /);
        expect(a.length, `${key}: ${q}`).toBeGreaterThan(160);
        expect(a, `${key}: ${q}`).not.toMatch(/[’‘“”„—]| /);
        expect(a, `${key}: ${q}`).not.toMatch(/\{\w+\}/);
      }
      // Der Ort kommt in jeder Antwort vor — im Inessiv, so wie die Frage ihn nennt.
      for (const { a } of faq) expect(a.includes(f.ssa) || a.includes(f.n), key).toBe(true);
    }
  });

  it("fragt nach dem Wasser nur dort, wo es eines gibt, und nach dem Schnee nur im Norden", () => {
    const NORD = new Set(["Lappi", "Kainuu", "Pohjois-Pohjanmaa", "Keski-Pohjanmaa", "Pohjois-Karjala"]);
    for (const [key, f] of RIVIT) {
      const fragen = fiCityFaq("fi", paikka(key)).map((x) => x.q).join(" | ");
      expect(/Kuinka lämmintä vesi/.test(fragen), `${key} Wasserfrage`).toBe(!!f.vesi);
      // UND SIE MUSS ZUM GEWAESSERTYP PASSEN. Ein Fluss hat keinen Auftrieb: die Antwort, die
      // vom Landwind und vom tieferen Wasser spricht, gehoert an einen See oder ans Meer. Die
      // Flussantwort spricht stattdessen vom Schmelzwasser und von der Wasserfuehrung.
      if (f.vesi) {
        const a = fiCityFaq("fi", paikka(key)).find((x) => x.q.startsWith("Kuinka lämmintä vesi"))!.a;
        if (/(joki|virta)$/i.test(f.vesi)) {
          expect(a, `${key}: Flussantwort`).toMatch(/sulamisvet|virtaama/);
          expect(a, `${key}: Auftrieb am Fluss`).not.toMatch(/syvemmän veden/);
        } else {
          expect(a, `${key}: Seeantwort`).toMatch(/syvemmän veden|laahaa ilman perässä/);
        }
      }
      expect(/on lunta\?/.test(fragen), `${key} Schneefrage`).toBe(NORD.has(f.maakunta));
    }
  });

  it("zwei Orte bekommen nicht dieselbe Antwort", () => {
    // Die Antworten sind FEST formuliert und variieren nur ueber die Karteikarte — genau das
    // Muster, das bei den Absaetzen 79 % geteilte Wortfolgen erzeugte. Hier ist es vertretbar
    // (ein FAQ ist eine Antwort auf eine feste Frage), aber woertlich gleich darf es nicht
    // sein, sonst steht unter 109 Orten 109-mal derselbe Satz.
    const erste = RIVIT.map(([k]) => fiCityFaq("fi", paikka(k))[0]?.a);
    expect(new Set(erste).size, "erste Antwort").toBe(RIVIT.length);
  });
});

describe("die Karteikarte selbst", () => {
  it("findet den Ort ueber den Slug und ueber den Namen", () => {
    expect(fiKaupunkiFakta({ name: "Tampere", countryCode: "FI" })).toBeTruthy();
    expect(fiKaupunkiFakta({ name: "Irgendwas", slug: "tampere", countryCode: "FI" })).toBeTruthy();
    // Und der Slug, der aus einem Namen mit Umlaut entsteht.
    expect(fiKaupunkiFakta({ name: "Jyväskylä", countryCode: "FI" })).toBeTruthy();
    expect(fiKaupunkiFakta({ name: "Hyvinkää", countryCode: "FI" })).toBeTruthy();
  });

  it("deckt die Orte ab, die ueberhaupt indexieren", () => {
    // Der Indexboden der Hauptseite ist 20.000 (plus Verwaltungssitz). Weniger als siebzig
    // Zeilen hiesse, dass die Kampagne die Haelfte ihrer eigenen Grundgesamtheit nicht trifft.
    expect(RIVIT.length).toBeGreaterThanOrEqual(70);
  });
});
