// Der englische Lagesatz — dass er WAHR bleibt und nirgends etwas behauptet.
//
// Diese Schicht ist die einzige im Repo, deren Saetze nicht faktengeprueft werden muessen,
// weil sie aus Koordinaten gerechnet sind. Genau deshalb muss der Waechter die Grenze
// bewachen: sobald hier ein Wort ueber das Wetter oder ueber Zugehoerigkeit steht, gilt
// [[blurb-factcheck-required]] wieder, und das weiss dann niemand mehr.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { enSituation, enSituationPhrase, EN_SITUATION_COUNT } from "./en-city-districts";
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
  it("sagt, wo der Ort liegt — und zwar richtig", () => {
    expect(enSituationPhrase("en", place("DE", "neukolln", "Neukölln")))
      .toBe("Neukölln lies about 5.4 km south of the centre of Berlin.");
    expect(enSituationPhrase("en", place("GB", "islington", "Islington")))
      .toBe("Islington lies about 3.5 km north-east of the centre of London.");
    expect(enSituationPhrase("en", place("JP", "setagaya", "Setagaya")))
      .toBe("Setagaya lies about 6.7 km south-west of the centre of Tokyo.");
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
    expect(enSituationPhrase("en", place("JP", "setagaya", "世田谷"), "Setagaya")).toContain("Setagaya lies");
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

describe("was der Satz NICHT sagen darf", () => {
  // Der ganze Wert dieser Schicht liegt darin, dass sie nichts behauptet. Faellt das, faellt
  // der Grund, warum sie ohne Faktenpruefung ausgeliefert werden darf.
  const WETTER = /\b(?:weather|rain|snow|wind|fog|sun|sunny|warm|cool|cold|hot|humid|frost|storm|shelter|microclimate|milder|wetter|drier)\b/i;
  const ZUGEHOERIG = /\b(?:district of|borough of|suburb of|part of|belongs|quarter of|within the city)\b/i;

  it("kein Wort ueber das Wetter in der Satzvorlage", () => {
    const fn = SRC.slice(SRC.indexOf("export function enSituationPhrase"));
    const literale = [...fn.matchAll(/`([^`]*)`/g)].map((m) => m[1]).join(" ");
    expect(literale, "die Vorlage spricht ueber das Wetter").not.toMatch(WETTER);
    expect(literale, "die Vorlage behauptet eine Zugehoerigkeit").not.toMatch(ZUGEHOERIG);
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
