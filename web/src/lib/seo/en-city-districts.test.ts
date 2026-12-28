// Der englische Lagesatz — dass er WAHR bleibt und nirgends etwas behauptet.
//
// Diese Schicht ist die einzige im Repo, deren Saetze nicht faktengeprueft werden muessen,
// weil sie aus Koordinaten gerechnet sind. Genau deshalb muss der Waechter die Grenze
// bewachen: sobald hier ein Wort ueber das Wetter oder ueber Zugehoerigkeit steht, gilt
// [[blurb-factcheck-required]] wieder, und das weiss dann niemand mehr.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  enSituation,
  enSituationForm,
  enSituationPhrase,
  EN_SITUATION_COUNT,
  EN_SITUATION_FORMS,
} from "./en-city-districts";
import { CITY_DESC_OVERRIDE_KEYS } from "./city-desc-overrides";

const FILE = resolve(process.cwd(), "src/lib/seo/en-city-districts.ts");
const SRC = readFileSync(FILE, "utf8");
const place = (cc: string, slug: string, name: string) => ({ countryCode: cc, slug, name });

describe("die Tabelle", () => {
  it("ist nicht leer und nicht heimlich geschrumpft", () => {
    expect(EN_SITUATION_COUNT).toBeGreaterThan(1500);
  });

  it("fuehrt keinen Ort, der schon ein handgeschriebenes Portraet hat", () => {
    // Der Lagesatz ist die LETZTE Stufe. Stuende ein Ort in beiden Tabellen, waere das kein
    // Fehler im Betrieb (die Kette nimmt das Portraet), aber die Tabelle wuerde behaupten,
    // etwas zu decken, was sie nicht deckt — und die naechste Messung liefe daneben.
    const ovr = new Set(CITY_DESC_OVERRIDE_KEYS.map((k) => k.toLowerCase()));
    const doppelt = [...SRC.matchAll(/^ {2}"([a-z]{2}\/[^"]+)":/gm)].map((m) => m[1]).filter((k) => ovr.has(k));
    expect(doppelt.slice(0, 10)).toEqual([]);
  });

  it("nennt nie einen Ort als seine eigene Bezugsstadt", () => {
    // „Mitte liegt 1 km noerdlich von Mitte" — der Fall ist beim Erzeugen ausgeschlossen,
    // aber eine spaetere Neuerzeugung mit anderer Regel koennte ihn wieder hereinlassen.
    const bad: string[] = [];
    for (const m of SRC.matchAll(/^ {2}"([a-z]{2})\/([^"]+)": \{ city: "([^"]+)"/gm)) {
      const slug = m[2].replace(/-/g, " ").toLowerCase();
      if (slug === m[3].toLowerCase()) bad.push(`${m[1]}/${m[2]} -> ${m[3]}`);
    }
    expect(bad.slice(0, 10)).toEqual([]);
  });

  it("haelt sich an die Grenzen, die im Kopf der Datei stehen", () => {
    // 20 km ist die weitere der beiden Bezugsregeln. Weiter draussen waere „X liegt bei Y"
    // keine Lageangabe mehr, sondern eine Behauptung ueber Zugehoerigkeit.
    for (const m of SRC.matchAll(/km: ([\d.]+) \}/g)) {
      const km = Number(m[1]);
      expect(km, `km=${km} ausserhalb 0,3…20`).toBeGreaterThanOrEqual(0.3);
      expect(km).toBeLessThanOrEqual(20);
    }
    const dirs = new Set([...SRC.matchAll(/dir: "([^"]+)"/g)].map((m) => m[1]));
    expect([...dirs].sort()).toEqual(
      ["east", "north", "north-east", "north-west", "south", "south-east", "south-west", "west"],
    );
  });
});

describe("der Satz", () => {
  it("sagt, wo der Ort liegt — und zwar richtig, in jeder der drei Formen", () => {
    // Je Form ein woertlicher Beleg. Die drei Wiener Eintraege liegen in ihrem Haufen so, dass
    // sie die Formen 0, 1 und 2 ziehen; eine Neuerzeugung der Tabelle kann das verschieben, und
    // dann ist dieser Test die richtige Stelle, es zu bemerken — die Zuordnung ist eine
    // ZUSAGE der Reihum-Vergabe, keine Zufallsbeobachtung.
    expect(enSituationPhrase("en", place("AT", "alsergrund", "Alsergrund")))
      .toBe("Alsergrund lies about 2.1 km north-west of the centre of Vienna.");
    expect(enSituationPhrase("en", place("AT", "aspern", "Aspern")))
      .toBe("Measured from the centre of Vienna, Aspern sits about 8.3 km to the east.");
    expect(enSituationPhrase("en", place("AT", "dobling", "Döbling")))
      .toBe("The coordinates this page uses for Döbling are about 5.4 km north-west of the centre of Vienna.");
  });

  it("nennt in JEDER Form Name, Entfernung, Richtung und Bezugsstadt", () => {
    // Die Form darf die Auskunft nicht verkuerzen: was in der Tabelle steht, muss im Satz
    // stehen — sonst waere Formvielfalt ein Verlust an Inhalt statt ein Gewinn an Vielfalt.
    const proben = [["DE", "neukolln", "Neukölln"], ["GB", "islington", "Islington"], ["JP", "setagaya", "Setagaya"]] as const;
    for (const [cc, slug, name] of proben) {
      const s = enSituation(cc, slug)!;
      const satz = enSituationPhrase("en", place(cc, slug, name))!;
      expect(satz, `${cc}/${slug}`).toContain(name);
      expect(satz, `${cc}/${slug}`).toContain(s.city);
      expect(satz, `${cc}/${slug}`).toContain(s.dir);
      expect(satz, `${cc}/${slug}`).toMatch(new RegExp(`\\b${s.km.toFixed(s.km < 10 ? 1 : 0)} km\\b`));
      expect(satz, `${cc}/${slug}: ungefuellter Platzhalter`).not.toMatch(/\$\{|undefined|NaN/);
      expect(satz).toMatch(/\.$/);
    }
  });

  it("rundet ab zehn Kilometern auf ganze und schreibt unter einem keine Zahl", () => {
    const s = enSituation("us", "woodhaven")!;
    expect(s.km).toBeGreaterThan(10);
    expect(enSituationPhrase("en", place("US", "woodhaven", "Woodhaven"))).toMatch(/about 13 km /);
    // Scheingenauigkeit unter einem Kilometer: dort steht ein Wort statt einer Zahl.
    const nah = [...SRC.matchAll(/^ {2}"([a-z]{2})\/([^"]+)": \{ city: "[^"]+", dir: "[^"]+", km: (0\.\d) \}/gm)][0];
    if (nah) {
      const got = enSituationPhrase("en", place(nah[1], nah[2], "X"))!;
      expect(got).toContain("less than a kilometre");
      expect(got).not.toMatch(/\d\.\d/);
    }
  });

  it("nimmt den lokalisierten Namen, wenn die Seite einen hat", () => {
    // FORMUNABHAENGIG geprueft: die frueherer Fassung verlangte „Setagaya lies" und haing damit
    // an Form 0. Sie wurde bei jeder Mutation der Formvergabe rot — ein Test, der bei einem
    // Defekt rot wird, den er nicht behauptet zu pruefen, verschleiert beide.
    const s = enSituationPhrase("en", place("JP", "setagaya", "世田谷"), "Setagaya")!;
    expect(s).toContain("Setagaya");
    expect(s, "der nicht lokalisierte Name steht im Satz").not.toContain("世田谷");
  });

  // ── Die Grenzen der Schicht ───────────────────────────────────────────────────────────────
  it("schweigt ausserhalb des englischen Baums", () => {
    for (const lang of ["de", "fr", "es", "ja", "ar"]) {
      expect(enSituationPhrase(lang, place("DE", "neukolln", "Neukölln")), lang).toBeUndefined();
    }
  });

  it("schweigt fuer einen gleichnamigen Zwilling und fuer Unbekannte", () => {
    expect(enSituationPhrase("en", { ...place("DE", "neukolln", "Neukölln"), shadowed: true })).toBeUndefined();
    expect(enSituationPhrase("en", place("DE", "gibtesnicht", "X"))).toBeUndefined();
    expect(enSituationPhrase("en", { countryCode: "DE", name: "X" })).toBeUndefined();
  });
});

describe("die Reihum-Vergabe der Formen", () => {
  // WARUM DAS GEWAECHTERT GEHOERT: die Berliner Bezirke waren am 12.10.2026 mit 42,2 %
  // bereinigter Aehnlichkeit die schwaechste von fuenf gemessenen Ortsgruppen, und der Grund
  // war diese Datei — EINE Satzform fuer 157 Pariser, 111 Madrider, 59 Berliner Zeilen. Die
  // Ordnung (Richtung, dann Entfernung, dann Slug) ist der Kern der Loesung: die zwei
  // aehnlichsten Zeilen eines Haufens liegen in derselben Richtung und etwa gleich weit
  // draussen, stehen damit NEBENEINANDER und bekommen garantiert verschiedene Formen.
  // Gemessen: die 1.759 aehnlichsten Paare teilten danach in 12,3 % der Faelle eine Form statt
  // in 33,3 % wie beim Zufall, und ihre Satzaehnlichkeit fiel von 35,7 % auf 8,0 % (Median).
  const ROWS = [...SRC.matchAll(/^ {2}"([a-z]{2})\/([^"]+)": \{ city: "([^"]+)", dir: "([^"]+)", km: ([\d.]+) \}/gm)]
    .map((m) => ({ key: `${m[1]}/${m[2]}`, cc: m[1], city: m[3], dir: m[4], km: Number(m[5]) }));

  it("liest jede Zeile der Tabelle — sonst prueft dieser Block eine Teilmenge", () => {
    // Die Regex oben ist die Grundgesamtheit dieses Blocks. Weicht die Schreibweise der
    // Tabelle ab, faellt sie still auf wenige Zeilen zurueck und alles darunter wird gruen.
    expect(ROWS.length).toBe(EN_SITUATION_COUNT);
  });

  it("verteilt die Formen ueber alle Zeilen annaehernd gleich", () => {
    const n = new Map<number, number>();
    for (const r of ROWS) n.set(enSituationForm(r.key), (n.get(enSituationForm(r.key)) ?? 0) + 1);
    expect([...n.keys()].sort()).toEqual([...Array(EN_SITUATION_FORMS).keys()]);
    for (const [f, c] of n) {
      const anteil = c / ROWS.length;
      expect(anteil, `Form ${f} traegt ${(anteil * 100).toFixed(1)} % der Zeilen`).toBeGreaterThan(0.28);
      expect(anteil, `Form ${f} traegt ${(anteil * 100).toFixed(1)} % der Zeilen`).toBeLessThan(0.39);
    }
  });

  it("gibt bei jedem Aufruf dieselbe Form — die Seite ist statisch erzeugt", () => {
    // Zwei verschiedene Formen fuer dieselbe Seite heissen: ISR friert eine davon ein und
    // welche, entscheidet der Zufall des ersten Abrufs.
    for (const r of ROWS.slice(0, 200)) expect(enSituationForm(r.key)).toBe(enSituationForm(r.key));
  });

  it("gibt zwei in der Ordnung benachbarten Zeilen eines Haufens NIE dieselbe Form", () => {
    // Das ist die Zusage der Reihum-Vergabe, und sie gilt ausnahmslos: Nachbarn in der
    // Ordnung unterscheiden sich um genau eins modulo der Formzahl.
    const haufen = new Map<string, typeof ROWS>();
    for (const r of ROWS) {
      const hk = `${r.cc}|${r.city}`;
      const l = haufen.get(hk);
      if (l) l.push(r);
      else haufen.set(hk, [r]);
    }
    const bad: string[] = [];
    for (const [hk, rs] of haufen) {
      rs.sort((a, b) => (a.dir < b.dir ? -1 : a.dir > b.dir ? 1 : 0) || a.km - b.km || (a.key < b.key ? -1 : 1));
      for (let i = 1; i < rs.length; i++) {
        if (enSituationForm(rs[i].key) === enSituationForm(rs[i - 1].key)) {
          bad.push(`${hk}: ${rs[i - 1].key} und ${rs[i].key} beide Form ${enSituationForm(rs[i].key)}`);
        }
      }
    }
    expect(bad.slice(0, 10)).toEqual([]);
  });

  it("senkt die Satzaehnlichkeit der AEHNLICHSTEN Paare deutlich", () => {
    // Dieselbe Messung wie im Bericht, hier als Zusage: gleiche Richtung, Entfernung innerhalb
    // von 2 km. Verglichen wird gegen die Vorversion, also gegen Form 0 fuer alle.
    const alt = (r: (typeof ROWS)[number]) =>
      `X lies ${r.km < 1 ? "less than a kilometre" : `about ${r.km.toFixed(r.km < 10 ? 1 : 0)} km`} ${r.dir} of the centre of ${r.city}.`;
    const drei = (s: string) => {
      const w = s.split(/\s+/);
      return new Set(Array.from({ length: Math.max(0, w.length - 2) }, (_, i) => w.slice(i, i + 3).join(" ")));
    };
    const jac = (a: Set<string>, b: Set<string>) =>
      [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;
    const haufen = new Map<string, typeof ROWS>();
    for (const r of ROWS) {
      const hk = `${r.cc}|${r.city}`;
      const l = haufen.get(hk);
      if (l) l.push(r);
      else haufen.set(hk, [r]);
    }
    const a: number[] = [];
    const n: number[] = [];
    let gleich = 0;
    for (const rs of haufen.values()) {
      for (let i = 0; i < rs.length; i++) {
        for (let j = i + 1; j < rs.length; j++) {
          if (rs[i].dir !== rs[j].dir || Math.abs(rs[i].km - rs[j].km) > 2) continue;
          if (enSituationForm(rs[i].key) === enSituationForm(rs[j].key)) gleich++;
          a.push(jac(drei(alt(rs[i])), drei(alt(rs[j]))));
          const p = (r: (typeof ROWS)[number]) =>
            enSituationPhrase("en", place(r.cc.toUpperCase(), r.key.slice(3), "X"))!;
          n.push(jac(drei(p(rs[i])), drei(p(rs[j]))));
        }
      }
    }
    expect(a.length, "keine aehnlichen Paare gefunden — die Messung prueft nichts").toBeGreaterThan(500);
    const med = (xs: number[]) => {
      const s = [...xs].sort((x, y) => x - y);
      return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
    };
    // Gemessen 35,7 % → 8,0 %. Gepinnt wird die AUSSAGE: mindestens halbiert.
    expect(med(n), `Median alt ${(med(a) * 100).toFixed(1)} %, neu ${(med(n) * 100).toFixed(1)} %`)
      .toBeLessThan(med(a) / 2);
    // Und die Formgleichheit unter den aehnlichsten Paaren liegt deutlich unter dem Zufall.
    expect(gleich / a.length, "Formgleichheit nicht besser als Zufall").toBeLessThan(0.75 / EN_SITUATION_FORMS);
  });
});

describe("was der Satz NICHT sagen darf", () => {
  // Der ganze Wert dieser Schicht liegt darin, dass sie nichts behauptet. Faellt das, faellt
  // der Grund, warum sie ohne Faktenpruefung ausgeliefert werden darf.
  const WETTER = /\b(?:weather|rain|snow|wind|fog|sun|sunny|warm|cool|cold|hot|humid|frost|storm|shelter|microclimate|milder|wetter|drier)\b/i;
  const ZUGEHOERIG = /\b(?:district of|borough of|suburb of|part of|belongs|quarter of|within the city)\b/i;

  it("kein Wort ueber das Wetter in den Satzvorlagen", () => {
    // AB `const FORMS`, nicht ab `enSituationPhrase`: am 12.10.2026 wanderten die Satzliterale
    // aus der Funktion in die FORMS-Liste, die DAVOR steht. Der Schnitt ab der Funktion hat
    // danach nur noch „less than a kilometre" und „about … km" gesehen — der Waechter war
    // gruen, weil er die Vorlagen nicht mehr fand. Ein Schnitt, der die Grundgesamtheit
    // verliert, prueft nichts, und das sieht man ihm nicht an.
    const von = SRC.indexOf("const FORMS:");
    expect(von, "FORMS nicht gefunden — der Schnitt zeigt ins Leere").toBeGreaterThan(0);
    const literale = [...SRC.slice(von).matchAll(/`([^`]*)`/g)].map((m) => m[1]).join(" ");
    // Die drei Formen MUESSEN hier drin sein, sonst schneidet der Test an der falschen Stelle.
    expect(literale, "die drei Formen stehen nicht im geprueften Abschnitt").toContain("of the centre of");
    expect(literale).toContain("Measured from the centre of");
    expect(literale).toContain("The coordinates this page uses for");
    expect(literale, "eine Vorlage spricht ueber das Wetter").not.toMatch(WETTER);
    expect(literale, "eine Vorlage behauptet eine Zugehoerigkeit").not.toMatch(ZUGEHOERIG);
  });

  it("und auch nicht in einem gezeichneten Satz", () => {
    const proben = [["DE", "neukolln"], ["GB", "islington"], ["JP", "setagaya"], ["ES", "latina"], ["IT", "vomero"]] as const;
    for (const [cc, slug] of proben) {
      const s = enSituationPhrase("en", place(cc, slug, slug))!;
      expect(s, `${cc}/${slug}`).toBeTruthy();
      expect(s, `${cc}/${slug}: ${s}`).not.toMatch(WETTER);
      expect(s, `${cc}/${slug}: ${s}`).not.toMatch(ZUGEHOERIG);
    }
  });
});
