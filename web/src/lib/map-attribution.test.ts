import { describe, expect, it } from "vitest";
import { BASEMAPS, baseTilesFor, type BasemapKey } from "./map-styles";
import { CANVAS_TILE_CREDIT, POWERED_BY_ESRI, TILE_SERVICE_CREDITS, tileCredit } from "./map-attribution";

/**
 * ── Der Nachweis muss der Kachelquelle folgen, nicht hinter ihr herlaufen ────────────────────
 *
 * Der Fehler, den diese Tests festnageln, war kein Tippfehler: mit v1.35.27 wechselte die
 * Kachelquelle aller vier Karten von CARTO auf Esri, und der Nachweis blieb stehen. Er nannte
 * monatelang einen Anbieter, dessen Kacheln die Seite nicht mehr ausliefert, und liess den
 * tatsaechlichen unbenannt — ein Lizenzfehler, den keine Sichtpruefung findet, weil die Karte
 * dabei richtig aussieht.
 *
 * Darum prueft der erste Test nicht den Text, sondern die BEZIEHUNG: fuer jeden Stil werden die
 * Dienste aus den Kacheladressen gelesen, die er wirklich anfragt, und jeder Lieferantenname
 * dieser Dienste muss in seinem Nachweis vorkommen. Ein Anbieterwechsel wird damit rot, sobald
 * er die Adresse aendert — und nicht erst, wenn jemand hinsieht.
 *
 * Die Namen selbst stammen aus dem `copyrightText` der Dienste (siehe map-attribution.ts).
 */

/** Liest die internen Dienstnamen aus den Kacheladressen eines Stils. */
function servicesOf(key: BasemapKey): string[] {
  const templates = [...baseTilesFor(key), ...(BASEMAPS[key].labels ?? [])];
  return templates.map((t) => {
    const esri = t.match(/^\/api\/tiles\/arcgis\/([a-z]+)\//);
    if (esri) return esri[1];
    const other = t.match(/^\/api\/tiles\/([a-z]+)\//);
    if (!other) throw new Error(`unerwartete Kacheladresse in "${key}": ${t}`);
    return other[1];
  });
}

describe("Kartennachweis", () => {
  it("nennt fuer JEDEN Stil die Lieferanten JEDES Dienstes, den er anfragt", () => {
    for (const key of Object.keys(BASEMAPS) as BasemapKey[]) {
      const attribution = BASEMAPS[key].attribution;
      for (const service of servicesOf(key)) {
        const credit = TILE_SERVICE_CREDITS[service];
        expect(credit, `Stil "${key}" laedt "${service}", fuer den kein Nachweis hinterlegt ist`).toBeDefined();
        for (const name of credit.names) {
          expect(attribution, `Stil "${key}": "${name}" (aus "${service}") fehlt im Nachweis`).toContain(name);
        }
      }
    }
  });

  it("traegt die Esri-Nennung, sobald eine Ebene von Esri kommt", () => {
    // "Powered by Esri" ist eine eigene Pflicht neben den Lieferantennamen und fehlte bisher auf
    // allen vier Karten. Der Satellitenstil von NASA faellt ausdruecklich MIT darunter: seine
    // Beschriftungsebene ist eine Esri-Kachel.
    for (const key of Object.keys(BASEMAPS) as BasemapKey[]) {
      const laedtEsri = servicesOf(key).some((s) => s !== "gibs");
      expect(BASEMAPS[key].attribution.includes(POWERED_BY_ESRI), `Stil "${key}"`).toBe(laedtEsri);
    }
  });

  it("nennt CARTO nirgends mehr", () => {
    // Das Gegenstueck zu basemap-no-carto.test.ts: dort sind es die Adressen, hier die Namen.
    for (const key of Object.keys(BASEMAPS) as BasemapKey[]) {
      expect(BASEMAPS[key].attribution).not.toMatch(/carto/i);
    }
    expect(CANVAS_TILE_CREDIT).not.toMatch(/carto/i);
  });

  it("setzt fuer die Canvas-Karte genau den Wortlaut, den der Dienst meldet", () => {
    // Woertlich der `copyrightText` von Canvas/World_Light_Gray_Base, abgerufen am 27.09.2026 —
    // mit "©" statt "(c)", wie Esris eigene Doku ihr Beispiel setzt. Drei der vier Karten der
    // Seite haengen an diesem einen Wert.
    expect(CANVAS_TILE_CREDIT).toBe(
      "Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS user community · Powered by Esri",
    );
  });

  it("legt zwei Ebenen zusammen, ohne einen Namen zweimal zu nennen", () => {
    // Der Satellitenstil laedt Esris Bildkacheln und darueber Esris Beschriftung: zwei Dienste,
    // zwei Listen, ein Nachweis. "Esri" steht in beiden und darf nur einmal erscheinen, die
    // Sammelformel auch — sie unterscheidet sich zwischen den Diensten nur in der
    // Gross-/Kleinschreibung.
    const zusammen = tileCredit(["imagery", "places"]);
    expect(zusammen.match(/Esri,/g)?.length).toBe(1);
    expect(zusammen.match(/GIS User Community/gi)?.length).toBe(1);
    expect(zusammen).toContain("Vantor"); // aus der Bildebene
    expect(zusammen).toContain("HERE"); // aus der Beschriftungsebene
    // OSM steht hinter den Firmen und vor der Sammelformel, auch nach dem Zusammenlegen.
    expect(zusammen).toMatch(/© OpenStreetMap contributors, and the GIS User Community/);
  });

  it("wirft bei einem Dienst ohne Nachweis, statt einen falschen zu zeigen", () => {
    expect(() => tileCredit(["gibt-es-nicht"])).toThrow(/gibt-es-nicht/);
  });
});
