import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { upstreamFor } from "./tile-allowlist";
import {
  BASEMAP_LIST,
  CANVAS_MAXZOOM,
  baseTilesFor,
  canvasBaseTiles,
  canvasLabelTiles,
  imageryLabelTiles,
} from "./map-styles";

/**
 * DIE RATSCHE GEGEN DAS WASSERZEICHEN.
 *
 * CARTO verlangt seit 2026 einen API-Schluessel und liefert ohne ihn eine Kachel mit dem
 * Aufdruck "API KEY REQUIRED" — mit **Status 200**. Kein Fehlerzaehler schlaegt aus, kein
 * Log-Eintrag entsteht; nur der Besucher sieht das Raster ueber der Karte. Genau deshalb
 * stand es am 21.09.2026 im Code als bekannt und lag am 27.09. immer noch live.
 *
 * Ein Test, der den Kachelabruf misst, wuerde das NICHT fangen: 200 und ein gueltiges PNG.
 * Dieser hier prueft stattdessen die einzige Eigenschaft, die zaehlt — dass keine Karte der
 * Seite eine CARTO-Adresse baut. Er liest die Quelldateien, weil eine Kacheladresse auch in
 * einem `<img src>` entstehen kann, das keine Funktion dieses Moduls je anfasst.
 */
const SRC = join(__dirname, "..");

function* tsFiles(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "node_modules") continue;
      yield* tsFiles(p);
    } else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) {
      yield p;
    }
  }
}

describe("keine Karte der Seite baut noch eine CARTO-Adresse", () => {
  it("nirgends in src/ steht /api/tiles/carto/", () => {
    const treffer: string[] = [];
    for (const f of tsFiles(SRC)) {
      // Die Allowlist selbst darf CARTO kennen (der Proxy bleibt rueckwaertskompatibel,
      // und der Java-Kachelstreamer spricht dieselben Pfade) — sie BAUT aber keine Karte.
      if (f.endsWith(join("lib", "tile-allowlist.ts"))) continue;
      if (f.endsWith(join("api", "tiles", "[...path]", "route.ts"))) continue;
      const s = readFileSync(f, "utf8");
      if (s.includes("/api/tiles/carto/")) treffer.push(f.slice(SRC.length + 1));
    }
    expect(treffer).toEqual([]);
  });

  it("jede Kacheladresse eines Basiskartenstils zeigt auf einen erlaubten Dienst", () => {
    for (const bm of BASEMAP_LIST) {
      for (const tpl of [...baseTilesFor(bm.key), ...(bm.labels ?? [])]) {
        expect(tpl, `${bm.key}: keine Proxy-Adresse`).toMatch(/^\/api\/tiles\//);
        // Platzhalter durch echte Zahlen ersetzen und durch die Allowlist schicken:
        // was dort null ergibt, wuerde in Produktion als 404 auf der Karte landen.
        const pfad = tpl
          .replace("{z}", "6")
          .replace("{x}", "33")
          .replace("{y}", "21")
          .replace(/^\/api\/tiles\//, "")
          .split("/");
        expect(upstreamFor(pfad), `${bm.key}: ${tpl} steht nicht auf der Allowlist`).not.toBeNull();
        expect(upstreamFor(pfad)).not.toContain("cartocdn.com");
      }
    }
  });

  it("die Helfer liefern Esri-Dienste, die auf der Allowlist stehen", () => {
    const alle = [
      ...canvasBaseTiles("dark"),
      ...canvasBaseTiles("light"),
      ...canvasLabelTiles("dark"),
      ...canvasLabelTiles("light"),
      ...imageryLabelTiles(),
    ];
    for (const tpl of alle) {
      const pfad = tpl.replace("{z}", "6").replace("{y}", "21").replace("{x}", "33").replace(/^\/api\/tiles\//, "").split("/");
      const up = upstreamFor(pfad);
      expect(up, tpl).toContain("server.arcgisonline.com");
    }
  });

  it("die Leinwand-Stile sind auf Esris echte Datentiefe gekappt", () => {
    // Esri meldet LODs bis z23, liefert ab z17 aber eine hellgraue "Map data not yet
    // available"-Kachel (gemessen ueber Berlin: z16 dunkel, 9.739 B; z17 zu 94 % #cccccc,
    // 2.521 B). Ohne die Kappung wuerde die Karte beim Hineinzoomen weiss.
    expect(CANVAS_MAXZOOM).toBe(16);
    for (const key of ["dark", "light"] as const) {
      const bm = BASEMAP_LIST.find((b) => b.key === key)!;
      expect(bm.maxzoom, key).toBe(CANVAS_MAXZOOM);
    }
  });
});
