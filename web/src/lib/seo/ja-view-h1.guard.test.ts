// ── DIE H1 DER NEBENANSICHTEN TRUG DAS LAND, NICHT DIE PRAEFEKTUR ─────────────────────────────
//
// `jaCityH1` hat die Hauptseite geheilt (v1.40.58). Die Nebenansichten bauen ihre H1 aus der
// gemeinsamen Vorlage 「{city}（{country}）の…」, und `{country}` ist das LAND:
// 「姫路（日本）の紫外線指数」 sagt dasselbe Nichts wie das 「清水町（日本）の天気」, mit dem der
// Befund angefangen hat. Die Praefektur ist die SORTIEREBENE der japanischen Suche —
// 「愛媛 松山 天気」, 「香川 高松 天気」, 「沖縄 那覇 天気」 stehen je auf Platz 1 der verwandten
// Anfragen (Messung im Kopf von ja-city-copy).
//
// ── ERST MESSEN, WELCHE ANSICHT ES UEBERHAUPT WERT IST (10.10.2026) ───────────────────────────
//
// 15 der 23 Ansichts-H1 tragen auf Japanisch 「（日本）」. Davon:
//
//     VIER auf STILLGELEGTEN Ansichten   confidence · mountain · windenergy · outdoor
//                                        (retired-views.ts — `noindex, follow` in JEDER Sprache;
//                                        die drei Mikronischen haben in Japanisch NULL
//                                        indexierbare Orte)
//     EINE fuer Japan datenlos           pollen (ausserhalb des CAMS-Europa-Gebiets)
//     ZEHN LEBENDE                       aqi · nowcast · uv · fire · heatstress · farming ·
//                                        solar · surf · flood · river
//
// Und die zehn sind indexierbar: der Boden einer Nebenansicht in der Sprache VOR ORT liegt bei
// 50.000 (`SECONDARY_CITY_MIN_POP`), und alle 200 japanischen Orte in `outlook-cities` liegen
// darueber — der kleinste bei 142.145.
//
// ── WAS DIESER WAECHTER SICHERT, UND WAS NICHT ────────────────────────────────────────────────
//
// Geaendert wurde NUR der Wert in der Klammer, nicht die Vorlage: die Substantive (大気質,
// 紫外線指数, 雨雲レーダー, 火災気象 …) stehen muttersprachlich abgenommen in `locales/ja.ts`, und
// sie zu verdoppeln hiesse, sie auseinanderlaufen zu lassen. Darum kann `jaViewH1Klammer` die
// Klammer auch nicht WEGLASSEN — die Vorlage schreibt sie fest. Wo die Praefektur nichts
// beitraegt, gibt sie `undefined` zurueck und der Aufrufer bleibt beim Land: kein Rueckschritt,
// aber auch keine Verbesserung. Das sind die Faelle, die `praefekturLohnt` ablehnt (東京,
// 北茨城, 東大阪) und die mit einer Traegerklammer aus der Route.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { jaViewH1Klammer } from "./ja-city-copy";
import { JA_STAEDTE, JA_ORTSTEILE } from "./ja-city-facts";
import { LOCALES } from "@/lib/i18n";
import { localizedCity } from "@/lib/place-i18n";
import { cityLabelWithRegion } from "./place-disambiguation";

const jp = (slug: string) => ({ countryCode: "JP", slug, name: slug });

/** Die lebenden Ansichten, deren H1 die Klammer traegt — und die vier stillgelegten daneben. */
const LEBENDE_KOMPONENTEN = [
  "AirQuality", "RainNowcast", "UvIndex", "FireWeather", "HeatStress",
  "FarmingWeather", "SolarWeather", "SurfWeather", "RiverFlood",
];
const STILLGELEGTE_KOMPONENTEN = [
  "ForecastConfidence", "MountainWeather", "WindEnergy", "OutdoorWeatherView", "SoaringWeather",
];
// `SoaringWeather` fehlte in der ersten Fassung dieser Liste, und die letzte Zusage dieser Datei
// hat es gemeldet — genau dafuer ist sie da: die Liste wird gegen das VERZEICHNIS geprueft, nicht
// gegen die Erinnerung des Autors.

const KOMP_DIR = new URL("../../components/seo/", import.meta.url);

describe("die H1 der japanischen Nebenansichten traegt die Praefektur", () => {
  it("setzt die Praefektur, wo sie etwas beitraegt", () => {
    expect(jaViewH1Klammer("姫路", "ja", jp("himeji"))).toBe("兵庫県");
    expect(jaViewH1Klammer("松山", "ja", jp("matsuyama"))).toBe("愛媛県");
    expect(jaViewH1Klammer("那覇", "ja", jp("naha"))).toBe("沖縄県");
  });

  it("das Tor: undefined fuer jede andere Sprache und jedes andere Land", () => {
    // /ja/uv-index/italy/rome behaelt 「ローマ（イタリア）の紫外線指数」 — richtig, und eine
    // gemeinsame Vorlage kann keine Praefektur kennen, die es nur in Japan gibt.
    for (const l of LOCALES.map((x) => x.code).filter((x) => x !== "ja")) {
      expect(jaViewH1Klammer("姫路", l, jp("himeji")), l).toBeUndefined();
    }
    for (const cc of ["IT", "US", "DE", "CN", "KR"]) {
      expect(jaViewH1Klammer("ローマ", "ja", { countryCode: cc, slug: "rome" }), cc).toBeUndefined();
    }
    expect(jaViewH1Klammer("どこか", "ja", jp("gibt-es-nicht"))).toBeUndefined();
  });

  it("KEINE zweite Klammer, und kein Rueckschritt, wo die Praefektur nichts beitraegt", () => {
    // Eine Traegerklammer aus der Route sagt mehr als die Praefektur — dann bleibt es beim Land.
    expect(jaViewH1Klammer("甘木（朝倉市）", "ja", jp("amagi"))).toBeUndefined();
    expect(jaViewH1Klammer("甘木（朝倉市）（福岡）", "ja", jp("amagi"))).toBeUndefined();
    // Und der Name nennt die Praefektur schon oder heisst wie sie.
    expect(jaViewH1Klammer("東京", "ja", jp("tokyo"))).toBeUndefined();
    expect(jaViewH1Klammer("北茨城", "ja", jp("kitaibaraki"))).toBeUndefined();
  });

  it("ueber ALLE Orte: nie zwei Klammerpaare, und die Quote ist nicht eingebrochen", () => {
    const alle = [...Object.keys(JA_STAEDTE), ...Object.keys(JA_ORTSTEILE)];
    let mit = 0;
    const doppelt: string[] = [];
    for (const slug of alle) {
      const roh = localizedCity(slug, "ja", "JP");
      const stadt = { ...jp(slug), name: roh, regionName: "" } as unknown as Parameters<typeof cityLabelWithRegion>[1];
      const label = cityLabelWithRegion(roh, stadt, "ja");
      const k = jaViewH1Klammer(label, "ja", jp(slug));
      if (!k) continue;
      mit++;
      // Die Vorlage setzt 「（{country}）」 — traegt das Etikett schon eine Klammer, waeren es zwei.
      if (label.includes("（")) doppelt.push(`${slug}: ${label} + （${k}）`);
    }
    expect(doppelt, `${doppelt.length} Orte bekaemen ZWEI Klammerpaare`).toEqual([]);
    // DER ABSTAND: ohne diese Zusage waere alles oben auch gruen, wenn die Funktion ueberall
    // `undefined` liefert — also gar nichts mehr tut.
    expect(mit, `nur ${mit} von ${alle.length} Orten bekommen ihre Praefektur`)
      .toBeGreaterThan(alle.length * 0.8);
  });

  it("die zehn LEBENDEN Ansichten sind verdrahtet — die Komponenten selbst abgesucht", () => {
    // Keine Pflegeliste der Aufrufstellen: das Verzeichnis wird abgesucht. Wer eine Komponente
    // umbaut und `h1Land` verliert, macht hier rot.
    const fehlt: string[] = [];
    for (const k of LEBENDE_KOMPONENTEN) {
      const src = readFileSync(new URL(`${k}.tsx`, KOMP_DIR), "utf8");
      if (!src.includes("jaViewH1Klammer")) { fehlt.push(`${k}: ruft jaViewH1Klammer nicht`); continue; }
      if (!/country: h1Land/.test(src)) fehlt.push(`${k}: h1Land wird an keiner H1 benutzt`);
      // Und die BESCHREIBUNG muss beim Land bleiben — die Praefektur dort waere ein neuer Defekt.
      if (/"(?:[a-z]+\.)?metaDesc", \{ city: [a-zA-Z]+, country: h1Land \}/.test(src)) {
        fehlt.push(`${k}: h1Land steht in der metaDesc`);
      }
    }
    expect(fehlt, fehlt.join("\n")).toEqual([]);
  });

  it("die STILLGELEGTEN Ansichten bleiben unangetastet — dort lohnt es nicht", () => {
    // Sie antworten `noindex, follow` in jeder Sprache. Sie anzufassen waere nicht falsch, aber
    // es waere Arbeit an totem Code, und der Bericht soll die Trennung zeigen.
    const angefasst = STILLGELEGTE_KOMPONENTEN.filter((k) => {
      try { return readFileSync(new URL(`${k}.tsx`, KOMP_DIR), "utf8").includes("jaViewH1Klammer"); }
      catch { return false; }
    });
    expect(angefasst, "eine stillgelegte Ansicht wurde mitverdrahtet").toEqual([]);
  });

  it("die Komponentenliste deckt die Wirklichkeit — sonst pflegt sie sich selbst blind", () => {
    // Strukturell: welche Komponente ruft eine H1 mit `{ city, country }`? Steht eine davon
    // weder unter den lebenden noch unter den stillgelegten, ist diese Datei veraltet.
    const dateien = readdirSync(KOMP_DIR).filter((f) => f.endsWith(".tsx"));
    const mitH1 = dateien.filter((f) => {
      const s = readFileSync(new URL(f, KOMP_DIR), "utf8");
      return /\("h1"\), \{ city: [a-zA-Z]+, country/.test(s) || /\("h1", \{ city: [a-zA-Z]+, country/.test(s)
        || /ps\(lang, "(aqi|pollen|solar)\.h1", \{ city: [a-zA-Z]+, country/.test(s);
    }).map((f) => f.replace(/\.tsx$/, ""));
    const bekannt = new Set([...LEBENDE_KOMPONENTEN, ...STILLGELEGTE_KOMPONENTEN, "Pollen"]);
    const unbekannt = mitH1.filter((k) => !bekannt.has(k));
    expect(unbekannt, `nicht eingeordnete Ansichts-H1: ${unbekannt.join(", ")}`).toEqual([]);
    expect(mitH1.length, "keine Komponente mehr mit dieser H1-Form gefunden").toBeGreaterThan(8);
  });
});
