// WÄCHTER für die niederländische Strandschicht (07.10.2026).
//
// Dieselben Zusagen wie bei nl-city-copy, nur auf zehn Zeilen statt 222 — und genau deshalb
// braucht sie einen eigenen Waechter: eine kleine Tabelle verleitet dazu, sie beim Lesen fuer
// geprueft zu halten.
//
// DER GRUND, WARUM ES DIESE SCHICHT GIBT, und er ist gemessen und nicht vermutet: die
// PLATZseiten von Zandvoort, Texel und Domburg sind `noindex, follow` (fuenfzehn von fuenfzehn
// unterhalb der 20.000er-Schranke geprueft), die STRANDseiten derselben Orte antworten mit 200
// und `index`. Die Nachfrage ist auf beiden dieselbe. Diese zehn Seiten sind also der einzige
// indexierbare Weg zu diesen Orten — und BeachView trug in KEINER Sprachschicht eine Zeile.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BEACHES } from "@/lib/travel-data";
import { SURF_SPOTS } from "@/lib/seo/surf-spots";
import {
  NL_STRANDEN,
  NL_STRAND_SJABLONEN,
  NL_SURFSPOTS,
  NL_SURF_SJABLONEN,
  isNlStrandPagina,
  nlBeachCopy,
  nlSurfSpotCopy,
} from "./nl-beach-copy";

const SRC = readFileSync(join(process.cwd(), "src/lib/seo/nl-beach-copy.ts"), "utf8");

/** Die Strand-Slugs, wie `curatedSlug` sie bildet: der Name, kleingeschrieben, Bindestriche. */
const slugify = (n: string) =>
  n.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();

const NL_BEACHES = BEACHES.filter((b) => b.countryCode === "NL");
const RIJEN = Object.entries(NL_STRANDEN);

describe("nl-beach-copy: das Tor", () => {
  it("greift in keiner anderen Sprache als Niederlaendisch", () => {
    for (const lang of ["de", "en", "fr", "es", "pt", "da"]) {
      expect(isNlStrandPagina(lang, "NL"), lang).toBe(false);
      expect(nlBeachCopy("zandvoort", lang, "NL", "Zandvoort"), lang).toBeUndefined();
    }
  });

  // Dieselbe Begruendung wie in der Ortsschicht: `nl` deckt laut lang-country.ts auch BE, SR,
  // AW, CW und SX. Ein Satz ueber die Waddenzee ueber einem Strand auf Curacao waere falsch.
  it("greift ausserhalb der Niederlande nicht, auch nicht auf Niederlaendisch", () => {
    for (const cc of ["BE", "SR", "AW", "CW", "SX", "DE", undefined]) {
      expect(isNlStrandPagina("nl", cc), String(cc)).toBe(false);
      expect(nlBeachCopy("zandvoort", "nl", cc, "Zandvoort"), String(cc)).toBeUndefined();
    }
  });

  it("gibt fuer ein Strand ohne Zeile nichts zurueck", () => {
    expect(nlBeachCopy("biarritz", "nl", "NL", "Biarritz")).toBeUndefined();
  });
});

describe("nl-beach-copy: die Tabelle", () => {
  // DER TEST, DEN DIE FRANZOESISCHE KAMPAGNE VIER TOTE SCHLUESSEL GEKOSTET HAT, hier auf die
  // Strandliste uebertragen: ein Schluessel, den `BEACHES` nicht kennt, zeigt ins Leere, und
  // beim LESEN sieht er tadellos aus.
  it("hat keinen Schluessel, den die Strandliste nicht kennt", () => {
    const bekend = new Set(NL_BEACHES.map((b) => slugify(b.name)));
    const dood = RIJEN.map(([k]) => k).filter((k) => !bekend.has(k));
    expect(dood, `Schluessel ohne Strand: ${dood.join(", ")}`).toEqual([]);
  });

  // Und die Gegenrichtung: jeder niederlaendische Strand der Liste soll eine Zeile haben. Das
  // ist hier eine VOLLSTAENDIGE Zusage und keine Ratsche — es sind zehn.
  it("deckt jeden niederlaendischen Strand der Liste ab", () => {
    const mist = NL_BEACHES.map((b) => slugify(b.name)).filter((s) => !NL_STRANDEN[s]);
    expect(mist, `ohne Zeile: ${mist.join(", ")}`).toEqual([]);
    expect(RIJEN.length).toBe(NL_BEACHES.length);
  });

  it("gibt jeder Zeile eine Ligging, die den Strand wirklich verortet", () => {
    for (const [k, f] of RIJEN) {
      expect(f.ligging.length, `${k}: "${f.ligging}"`).toBeGreaterThanOrEqual(25);
      expect(f.ligging, k).not.toMatch(/\.$/);
      expect(f.ligging[0], k).toBe(f.ligging[0]?.toLowerCase());
      // Keine Selbstnennung: ein Strand, der mit seinem eigenen Namen verortet wird, sagt nichts.
      const kern = k.split("-").filter((t) => t.length > 4)[0];
      if (kern) expect(new RegExp(`\\b${kern}`, "i").test(f.ligging), `${k}: "${f.ligging}"`).toBe(false);
    }
  });

  it("schreibt jedes eigen als Hauptsatz mit Grossbuchstaben und ohne Schlusspunkt", () => {
    for (const [k, f] of RIJEN) {
      expect(f.eigen[0], k).toBe(f.eigen[0]?.toUpperCase());
      expect(f.eigen.endsWith("."), k).toBe(false);
      expect(f.eigen.length, `${k}: "${f.eigen}"`).toBeGreaterThan(60);
    }
  });

  it("gibt keinen zwei Straenden dieselbe Ligging oder dasselbe eigen", () => {
    for (const veld of ["ligging", "eigen"] as const) {
      const gezien = new Map<string, string>();
      for (const [k, f] of RIJEN) {
        const eerder = gezien.get(f[veld]);
        expect(eerder, `${veld}: ${k} === ${eerder}`).toBeUndefined();
        gezien.set(f[veld], k);
      }
    }
  });
});

describe("nl-beach-copy: der gerenderte Satz", () => {
  const alles = RIJEN.map(([k]) => ({ k, zin: nlBeachCopy(k, "nl", "NL", k)! }));

  it("rendert fuer jeden Strand", () => {
    expect(alles.length).toBe(RIJEN.length);
    for (const { k, zin } of alles) expect(zin, k).toBeTruthy();
  });

  it("laesst keine Fuge stehen und bleibt ein Absatz", () => {
    for (const { k, zin } of alles) {
      expect(zin, k).not.toMatch(/\{\w+\}/);
      expect(zin, k).not.toMatch(/\n| {2}| [,.]/);
      expect(zin.endsWith("."), k).toBe(true);
    }
  });

  // Der Typografie-Waechter sieht diese Datei NICHT als niederlaendisch — seine
  // Spracherkennung haengt an einem `nl: {`-Block oder an einem Dateinamen auf `nl.ts`.
  it("schreibt niederlaendische Typografie", () => {
    for (const { k, zin } of alles) {
      expect(zin, k).not.toMatch(/—/);
      expect(zin, k).not.toMatch(/’/);
      expect(zin, k).not.toMatch(/ /);
    }
    expect(SRC.includes(" "), "geschuetztes Leerzeichen in der Quelle").toBe(false);
  });

  it("gibt keinen zwei Straenden denselben Satz", () => {
    expect(new Set(alles.map((a) => a.zin)).size).toBe(alles.length);
  });

  // Die strukturelle Zusage gegen gleiche Absaetze: ohne {ligging} wuerden zehn Straende, die
  // sich sechs Sjablonen teilen, einander paarweise wiederholen.
  it("traegt {ligging} und {eigen} in JEDEM Sjabloon", () => {
    expect(NL_STRAND_SJABLONEN.length).toBeGreaterThanOrEqual(6);
    for (const t of NL_STRAND_SJABLONEN) {
      expect(t.includes("{ligging}"), t).toBe(true);
      expect(t.includes("{eigen}"), t).toBe(true);
      expect(t.includes("{beach}"), t).toBe(true);
    }
  });

  it("nennt in jedem Satz den Strand und seine Ligging", () => {
    for (const [k, f] of RIJEN) {
      const zin = nlBeachCopy(k, "nl", "NL", "TESTNAAM")!;
      expect(zin, k).toContain("TESTNAAM");
      expect(zin, k).toContain(f.ligging);
      expect(zin, k).toContain(f.eigen);
    }
  });

  // Keine Zahl, die altern kann: die Seite wird gecachet und von Robots zu unvorhersehbaren
  // Zeiten gelesen.
  it("nennt in keinem Satz einen Messwert", () => {
    for (const { k, zin } of alles) {
      expect(zin, k).not.toMatch(/\d+\s*(°C|graden|km\/h|%|meter)/);
    }
  });
});

describe("nl-beach-copy: de surfplekken", () => {
  const NL_SPOTS = SURF_SPOTS.filter((x) => x.countryCode === "NL");
  const SPOT_RIJEN = Object.entries(NL_SURFSPOTS);

  it("dekt elke Nederlandse surfplek van de lijst, en geen andere", () => {
    const bekend = new Set(NL_SPOTS.map((x) => slugify(x.name)));
    expect(SPOT_RIJEN.map(([k]) => k).filter((k) => !bekend.has(k)), "sleutel zonder plek").toEqual([]);
    expect([...bekend].filter((s) => !NL_SURFSPOTS[s]), "plek zonder regel").toEqual([]);
  });

  it("antwoordt alleen op Nederlands en alleen voor Nederland", () => {
    expect(nlSurfSpotCopy("domburg", "nl", "NL", "Domburg")).toBeTruthy();
    expect(nlSurfSpotCopy("domburg", "de", "NL", "Domburg")).toBeUndefined();
    expect(nlSurfSpotCopy("domburg", "nl", "BE", "Domburg")).toBeUndefined();
    expect(nlSurfSpotCopy("biarritz", "nl", "NL", "Biarritz")).toBeUndefined();
  });

  // DE EIGENLIJKE ZORG. Scheveningen en Domburg staan in BEIDE tabellen, en hun twee
  // pagina's staan één klik uit elkaar. Zeggen zij hetzelfde, dan heeft deze laag twee
  // bijna-duplicaten gemaakt in plaats van één alinea toegevoegd.
  it("laat de strandalinea en de surfalinea van dezelfde plek niets delen", () => {
    for (const [k] of SPOT_RIJEN) {
      const strand = nlBeachCopy(k, "nl", "NL", "X");
      const surf = nlSurfSpotCopy(k, "nl", "NL", "X")!;
      expect(surf, k).toBeTruthy();
      if (!strand) continue;
      expect(surf, k).not.toBe(strand);
      expect(NL_STRANDEN[k].ligging, k).not.toBe(NL_SURFSPOTS[k].ligging);
      expect(NL_STRANDEN[k].eigen, k).not.toBe(NL_SURFSPOTS[k].eigen);
      // Geen gedeelde zes-woord-reeks: dezelfde maat als in de plaatslaag, alleen hier als
      // harde nul — het gaat om twee alinea's en niet om duizenden paren.
      const runs = (t: string) => {
        const w = t.toLowerCase().replace(/[^a-zà-ÿ0-9 ]/g, " ").split(/\s+/).filter(Boolean);
        return new Set(Array.from({ length: Math.max(0, w.length - 5) }, (_, i) => w.slice(i, i + 6).join(" ")));
      };
      const a = runs(strand), b = runs(surf);
      const gedeeld = [...a].filter((r) => b.has(r));
      expect(gedeeld, `${k} deelt: ${gedeeld.slice(0, 3).join(" | ")}`).toEqual([]);
    }
  });

  it("schrijft Nederlandse typografie en noemt geen meetwaarde", () => {
    for (const [k] of SPOT_RIJEN) {
      const zin = nlSurfSpotCopy(k, "nl", "NL", k)!;
      expect(zin, k).not.toMatch(/—|’| /);
      expect(zin, k).not.toMatch(/\{\w+\}/);
      expect(zin, k).not.toMatch(/\d+\s*(°C|graden|km\/h|%|meter)/);
      expect(zin.endsWith("."), k).toBe(true);
    }
    for (const t of NL_SURF_SJABLONEN) {
      expect(t.includes("{ligging}"), t).toBe(true);
      expect(t.includes("{eigen}"), t).toBe(true);
      expect(t.includes("{beach}"), t).toBe(true);
    }
  });
});
