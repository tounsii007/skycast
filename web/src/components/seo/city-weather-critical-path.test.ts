/**
 * RATSCHE: die /weather-Ansicht darf die SUMME ihrer Datenstufen nicht zahlen.
 *
 * Gemessen am 08.10.2026 auf einer frischen Replica, je EIN kalter Render ohne Fremdlast, direkt
 * am Container (ohne nginx dazwischen):
 *
 *     /weather/portugal/braga     200   506 KB   23,82 s
 *     /uv-index/chile/arica       200   254 KB    1,90 s
 *
 * Dieselbe Stadtklasse, dieselbe Maschine — und `/weather` ist die Ansicht, die Bing zu 46,9 %
 * holt. Der Unterschied lag nicht an der Datenmenge, sondern an der KETTE: `comparePartnersOf`
 * wurde allein abgewartet und blockierte damit die drei unabhaengigen Ortspool-Abfragen direkt
 * darunter, auf deren Ergebnis dann `getBriefsDirect` wartet. Vier Stufen hintereinander, obwohl
 * das Ergebnis erst ~1.100 Zeilen spaeter im JSX gelesen wird.
 *
 * WAS DIESER TEST LEISTET UND WAS NICHT — damit niemand mehr hineinliest, als drinsteht: er prueft
 * die FORM der Quelle, nicht die Laufzeit. Eine echte Laufzeitprobe braeuchte den Ortsspeicher,
 * zwei Wetter-Upstreams, Redis und Postgres; im Testlauf waeren das Attrappen, und gerade die
 * Nebenlaeufigkeit, um die es geht, wuerde sie nicht pruefen. Die Form IST hier die Ursache: ein
 * `await` auf einen Aufruf, dessen Ergebnis tausend Zeilen spaeter gebraucht wird, ist unabhaengig
 * von jeder Messung eine verschenkte Stufe.
 *
 * Verwandt: lib/seo/resolve-request-cached.ts (dieselbe Seite loeste zweimal auf) und die Lehre
 * aus v1.38.33 — `Promise.all([...])` parallelisiert nur, was beim Aufbau des Arrays schon
 * gestartet ist.
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = readFileSync(join(__dirname, "CityWeather.tsx"), "utf8");
const START = SRC.indexOf("const comparePartnersP");
const PROMISE_END = SRC.indexOf("})()", START);
const POOL = SRC.indexOf("await Promise.all([");
const ASSIGN = SRC.indexOf("const comparePartners = await comparePartnersP");

describe("CityWeather: die kritische Kette", () => {
  it("die Bausteine sind ueberhaupt da", () => {
    expect(START, "comparePartnersP fehlt").toBeGreaterThan(-1);
    expect(PROMISE_END, "das Versprechen ist nicht geschlossen").toBeGreaterThan(START);
    expect(POOL, "die Ortspool-Abfragen fehlen").toBeGreaterThan(-1);
    expect(ASSIGN, "comparePartnersP wird nie abgewartet").toBeGreaterThan(-1);
  });

  it("jedes await auf comparePartnersOf liegt INNERHALB des Versprechens", () => {
    // Nicht das `await` an sich ist der Fehler — innerhalb des Versprechens ist es richtig und
    // noetig. Der Fehler waere ein `await comparePartnersOf(...)` im Rumpf der Komponente, denn
    // DAS haelt die Ortspool-Abfragen auf. Geprueft wird die LAGE, nicht das Vorkommen.
    const treffer = [...SRC.matchAll(/await\s+comparePartnersOf\s*\(/g)];
    expect(treffer.length, "kein Aufruf von comparePartnersOf mehr vorhanden").toBeGreaterThan(0);
    for (const m of treffer) {
      const i = m.index ?? -1;
      expect(
        i > START && i < PROMISE_END,
        `await comparePartnersOf an Position ${i} liegt AUSSERHALB des Versprechens ` +
          `(${START}..${PROMISE_END}) — das blockiert die Ortspool-Abfragen darunter.`,
      ).toBe(true);
    }
  });

  it("startet VOR den Ortspool-Abfragen und wartet NACH ihnen ab", () => {
    expect(START, "das Versprechen startet erst nach den Ortspool-Abfragen — dann bringt es nichts")
      .toBeLessThan(POOL);
    expect(ASSIGN, "abgewartet wird vor den Ortspool-Abfragen — dann ist es wieder eine eigene Stufe")
      .toBeGreaterThan(POOL);
  });

  it("das Versprechen traegt einen eigenen catch", () => {
    // Zwischen Start und `await` liegen die Ortspool-Abfragen und getBriefsDirect. Lehnt das
    // Versprechen in dieser Zeit ab, gibt es noch keinen Haendler: Node meldet unhandledRejection.
    // Dieselbe Vorsichtsmassnahme steht oben bei fcP/airP, und zwar aus demselben Grund.
    const block = SRC.slice(START, POOL);
    expect(block, "comparePartnersP ohne .catch — eine Ablehnung waere unbehandelt").toMatch(/\.catch\(/);
  });

  it("die Fallback-Kette liegt IM Versprechen, nicht dahinter", () => {
    // Der zweite Versuch mit `city.slug` lief vorher als eigenes await. Bleibt er draussen, ist nur
    // die erste Haelfte ausgehangen und die Ersparnis entfaellt fuer genau die Orte, die ihn
    // brauchen — die mit abweichendem Slug.
    const block = SRC.slice(START, PROMISE_END);
    expect(block, "der zweite comparePartnersOf-Versuch fehlt im Versprechen").toContain("city.slug");
    expect(
      (block.match(/comparePartnersOf\s*\(/g) ?? []).length,
      "beide Versuche gehoeren in dasselbe Versprechen",
    ).toBe(2);
  });

  // ── Seitengewicht: die Stundenreihen gehen in den RSC-Flight-Strom ─────────────────────────
  // Gemessen an der AUSGELIEFERTEN /weather/germany/berlin am 08.10.2026 (Cache-Treffer, also
  // ohne Renderkosten): 599.034 Bytes, davon 324.019 (54,1 %) RSC-Flight. Darin standen 1.617
  // Zahlen mit drei und mehr Nachkommastellen fuer 22.731 Bytes — gerundet 6.457, also 16 KB
  // weniger je Seite. Der Vorlauf mittelt, daher die Perioden (`8.033333333333333`).
  it("die fuenf Stundenreihen werden gerundet in die Props gelegt", () => {
    // Ohne Regex: die Klammern von `push(` sind in einer gebauten Regex zweimal zu maskieren,
    // und ein Escaping-Fehler macht aus dieser Zusage eine, die etwas anderes prueft.
    for (const reihe of ["temps", "feels", "precipProb", "humidity", "cloud"]) {
      const marke = `slot.${reihe}.push(`;
      const at = SRC.indexOf(marke);
      expect(at, `${marke} fehlt`).toBeGreaterThan(-1);
      const arg = SRC.slice(at + marke.length, SRC.indexOf(")", at + marke.length) + 1);
      expect(
        arg,
        `slot.${reihe} wird ungerundet in die Props gelegt (Argument: "${arg}") — diese Reihe ` +
          "ist Prop einer Client-Komponente und steht damit in voller Gleitkommabreite im " +
          "Flight-Strom.",
      ).toContain("r2(");
    }
  });

  it("der Rundungshelfer steht AUSSERHALB der Stundenschleife", () => {
    // Die Schleife laeuft ueber alle ~400 Stundenwerte; eine Pfeilfunktion je Durchgang waere
    // 400 Allokationen fuer nichts.
    const decl = SRC.indexOf("const r2 = ");
    const loop = SRC.indexOf("for (const hr of fc.hourly)");
    expect(decl, "r2 fehlt").toBeGreaterThan(-1);
    expect(loop, "die Stundenschleife fehlt").toBeGreaterThan(-1);
    expect(decl, "r2 wird in der Schleife angelegt").toBeLessThan(loop);
  });

  it("comparePartners wird erst nach der Zuweisung gelesen", () => {
    // Jedes LESEN von `comparePartners` (ohne das P) muss hinter der Zuweisung liegen; die
    // Zuweisung selbst traegt den Namen natuerlich auch und ist die Grenze, nicht ein Verstoss.
    for (const m of SRC.matchAll(/comparePartners(?!P)\b/g)) {
      const i = m.index ?? -1;
      if (i >= ASSIGN) continue;
      expect.fail(
        `comparePartners wird an Position ${i} gelesen, vor der Zuweisung an ${ASSIGN} — ` +
          "zur Laufzeit waere das ein ReferenceError.",
      );
    }
  });
});
