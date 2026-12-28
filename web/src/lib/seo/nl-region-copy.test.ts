// WÄCHTER für die niederländische Provinzschicht (07.10.2026).
//
// Acht Zeilen, und genau deshalb ein eigener Waechter: eine kleine Tabelle verleitet dazu, sie
// beim Lesen fuer geprueft zu halten.
//
// DIE SCHLUESSEL SIND ENGLISCH, und das ist hier die Hauptgefahr. Der Ortsspeicher fuehrt die
// Regionen als `north-holland`, `south-holland` und `north-brabant`; die Seite zeigt
// „Noord-Holland", weil localizedRegion seine Arbeit tut, aber der SCHLUESSEL ist Englisch.
// Wer die Tabelle auf Niederlaendisch schreibt, trifft keinen einzigen Ort — dieselbe Falle wie
// `the-hague` in der Ortsschicht und `Dunkirk` in der franzoesischen. Der erste Test unten legt
// die Schluessel darum gegen die ECHTEN Sitemap-Slugs.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  NL_LAND_ALINEA,
  NL_PROVINCIES,
  NL_PROVINCIE_SJABLONEN,
  isNlProvinciePagina,
  nlCountryCopy,
  nlRegionCopy,
} from "./nl-region-copy";

const SRC = readFileSync(join(process.cwd(), "src/lib/seo/nl-region-copy.ts"), "utf8");

/** Die acht Regions-Slugs, die /sitemaps/region-hubs-0.xml am 07.10.2026 unter
 *  `/weather/netherlands/` fuehrte. Datierte Momentaufnahme, wie nl-sitemap-slugs: sie kann nur
 *  in EINER Richtung veralten, und eine Provinz, die dazukommt, faellt beim naechsten Abgleich
 *  auf. Nachziehen:
 *    curl -s -H 'Cookie: wv_ok=1' https://weathervio.com/sitemaps/region-hubs-0.xml \
 *      | grep -o 'weather/netherlands/[a-z-]*<'
 */
const SITEMAP_REGIONS: readonly string[] = [
  "drenthe", "flevoland", "gelderland", "limburg",
  "north-brabant", "north-holland", "overijssel", "south-holland",
];

const RIJEN = Object.entries(NL_PROVINCIES);

describe("nl-region-copy: das Tor", () => {
  it("greift in keiner anderen Sprache als Niederlaendisch", () => {
    for (const lang of ["de", "en", "fr", "es", "pt"]) {
      expect(isNlProvinciePagina(lang, "NL"), lang).toBe(false);
      expect(nlRegionCopy("limburg", lang, "NL", "Limburg"), lang).toBeUndefined();
    }
  });

  // Limburg gibt es AUCH in Belgien, und Belgien laeuft unter `nl`. Ein Satz ueber die Maas aus
  // den Ardennen und das Zuid-Limburgse plateau waere ueber Belgisch-Limburg schlicht falsch.
  it("greift ausserhalb der Niederlande nicht, auch nicht auf Niederlaendisch", () => {
    for (const cc of ["BE", "SR", "AW", "CW", "SX", "DE", undefined]) {
      expect(isNlProvinciePagina("nl", cc), String(cc)).toBe(false);
      expect(nlRegionCopy("limburg", "nl", cc, "Limburg"), String(cc)).toBeUndefined();
    }
  });

  it("gibt fuer eine Region ohne Zeile nichts zurueck", () => {
    for (const s of ["zeeland", "utrecht", "friesland", "groningen", "bavaria"]) {
      expect(nlRegionCopy(s, "nl", "NL", s), s).toBeUndefined();
    }
  });
});

describe("nl-region-copy: die Tabelle", () => {
  it("hat keinen Schluessel, den die Sitemap nicht kennt", () => {
    const dood = RIJEN.map(([k]) => k).filter((k) => !SITEMAP_REGIONS.includes(k));
    expect(dood, `Schluessel ohne Sitemap-URL: ${dood.join(", ")}`).toEqual([]);
  });

  it("deckt jede Sitemap-Region ab", () => {
    const mist = SITEMAP_REGIONS.filter((s) => !NL_PROVINCIES[s]);
    expect(mist, `ohne Zeile: ${mist.join(", ")}`).toEqual([]);
    expect(RIJEN.length).toBe(SITEMAP_REGIONS.length);
  });

  // Die vier fehlenden Provinzen sind KEIN Versehen: ihr Name faellt mit dem einer Stadt
  // zusammen, und fuer diesen Slug bedient das System den ORT. Ein Schluessel, der nichts
  // erreicht, ist schlimmer als eine fehlende Zeile.
  it("fuehrt die vier namensgleichen Provinzen bewusst NICHT", () => {
    for (const s of ["groningen", "friesland", "utrecht", "zeeland"]) {
      expect(NL_PROVINCIES[s], s).toBeUndefined();
      expect(SITEMAP_REGIONS.includes(s), s).toBe(false);
    }
  });

  it("schreibt beide Felder als Hauptsatz mit Grossbuchstaben und ohne Schlusspunkt", () => {
    for (const [k, f] of RIJEN) {
      for (const [naam, zin] of [["spreiding", f.spreiding], ["tweede", f.tweede]] as const) {
        expect(zin[0], `${k}/${naam}`).toBe(zin[0]?.toUpperCase());
        expect(zin.endsWith("."), `${k}/${naam}`).toBe(false);
        expect(zin.length, `${k}/${naam}: "${zin}"`).toBeGreaterThan(60);
      }
      expect(f.spreiding, k).not.toBe(f.tweede);
    }
  });

  it("gibt keinen zwei Provinzen denselben Satz, auch nicht ueber Kreuz", () => {
    const gezien = new Map<string, string>();
    for (const [k, f] of RIJEN) {
      for (const zin of [f.spreiding, f.tweede]) {
        const eerder = gezien.get(zin);
        expect(eerder, `${k} === ${eerder}`).toBeUndefined();
        gezien.set(zin, k);
      }
    }
  });
});

describe("nl-region-copy: der gerenderte Satz", () => {
  const alles = RIJEN.map(([k]) => ({ k, zin: nlRegionCopy(k, "nl", "NL", "PROV")! }));

  it("rendert fuer jede Provinz und laesst keine Fuge stehen", () => {
    expect(alles.length).toBe(RIJEN.length);
    for (const { k, zin } of alles) {
      expect(zin, k).toBeTruthy();
      expect(zin, k).not.toMatch(/\{\w+\}/);
      expect(zin, k).not.toMatch(/\n| {2}| [,.]/);
      expect(zin.endsWith("."), k).toBe(true);
      expect(zin, k).toContain("PROV");
    }
  });

  it("gibt keinen zwei Provinzen denselben Absatz", () => {
    expect(new Set(alles.map((a) => a.zin)).size).toBe(alles.length);
  });

  it("traegt {spreiding} und {tweede} in JEDEM Sjabloon", () => {
    expect(NL_PROVINCIE_SJABLONEN.length).toBeGreaterThanOrEqual(4);
    for (const t of NL_PROVINCIE_SJABLONEN) {
      expect(t.includes("{spreiding}"), t).toBe(true);
      expect(t.includes("{tweede}"), t).toBe(true);
      expect(t.includes("{prov}"), t).toBe(true);
    }
  });

  it("schreibt niederlaendische Typografie und nennt keinen Messwert", () => {
    for (const { k, zin } of alles) {
      expect(zin, k).not.toMatch(/—|’| /);
      expect(zin, k).not.toMatch(/\d+\s*(°C|graden|km\/h|%)/);
    }
    expect(SRC.includes(" "), "geschuetztes Leerzeichen in der Quelle").toBe(false);
  });
});

describe("nl-region-copy: die Landpagina", () => {
  it("antwoordt alleen op Nederlands en alleen voor Nederland", () => {
    expect(nlCountryCopy("NL", "nl")).toBeTruthy();
    for (const lang of ["de", "en", "fr", "pt"]) expect(nlCountryCopy("NL", lang), lang).toBeUndefined();
    for (const cc of ["BE", "SR", "AW", "CW", "DE", undefined]) {
      expect(nlCountryCopy(cc, "nl"), String(cc)).toBeUndefined();
    }
  });

  // Deze alinea staat op de ingang van het hele land en wordt dus vaker gelezen dan welke
  // andere ook. Geen getal dat kan verouderen, geen meting van vandaag.
  it("noemt geen meetwaarde en schrijft Nederlandse typografie", () => {
    expect(NL_LAND_ALINEA).not.toMatch(/—|’| /);
    expect(NL_LAND_ALINEA).not.toMatch(/\{\w+\}/);
    expect(NL_LAND_ALINEA).not.toMatch(/\d+\s*(°C|graden|km\/h|%)/);
    expect(NL_LAND_ALINEA.endsWith(".")).toBe(true);
    expect(NL_LAND_ALINEA.length).toBeGreaterThan(300);
  });

  // Zij moet iets ANDERS zeggen dan de provinciepagina's eronder: die staan één klik verder, en
  // acht keer dezelfde gedachte maakt van één alinea negen bijna-duplicaten.
  it("deelt geen zes-woord-reeks met een provinciealinea", () => {
    const runs = (t: string) => {
      const w = t.toLowerCase().replace(/[^a-zà-ÿ0-9 ]/g, " ").split(/\s+/).filter(Boolean);
      return new Set(Array.from({ length: Math.max(0, w.length - 5) }, (_, i) => w.slice(i, i + 6).join(" ")));
    };
    const land = runs(NL_LAND_ALINEA);
    for (const k of Object.keys(NL_PROVINCIES)) {
      const prov = runs(nlRegionCopy(k, "nl", "NL", "PROV")!);
      const gedeeld = [...land].filter((r) => prov.has(r));
      expect(gedeeld, `${k} deelt: ${gedeeld.slice(0, 2).join(" | ")}`).toEqual([]);
    }
  });
});
