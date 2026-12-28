// EIN LAENDERNAME IST KEIN ORTSALIAS IN EINEM ANDEREN LAND — der Waechter dazu.
//
// Begruendung und Messung stehen an `isForeignCountryAlias` (scripts/lib/country-slug-alias.mjs).
// Kurz: `/weather/egypt` antwortete mit „Goodyear, United States", weil GeoNames „Egypt" als
// alternativen Namen von Goodyear/Arizona fuehrt und der Lader das nach `place_aliases` schreibt.
// Gemessen waren es NEUN solche Zeilen von achtzehn Laendernamen-Aliassen.
//
// Der Test prueft drei Dinge, und das dritte ist das, was still brechen kann: die Regel (an den
// achtzehn ECHTEN Zeilen), die Verdrahtung im Lader, und dass die Laender-Zuordnung dort
// ueberhaupt GEFUELLT wird — eine leere Map macht die Regel zu einer Nulloperation, und der Lader
// waere trotzdem gruen ([[schluessel-wird-null-regel-ist-abgeschaltet]]).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
// Reines ESM-Skriptmodul: die Typen kommen aus seinem JSDoc.
import { isForeignCountryAlias } from "../../../scripts/lib/country-slug-alias.mjs";

const LADER = resolve(process.cwd(), "scripts/load-geonames-db.mjs");

// Die Laender-Slugs: aus COUNTRIES_STATIC, dem Schnappschuss derselben `countries`-Tabelle, die
// der Lader aus countryInfo.txt schreibt. So braucht der Test keinen GeoNames-Dump.
function laenderSlugs(): Map<string, string> {
  const src = readFileSync(resolve(process.cwd(), "src/lib/seo/countries-static.ts"), "utf8");
  const m = new Map<string, string>();
  for (const t of src.matchAll(/\{ slug: "([^"]+)", name: "[^"]+", cc: "([A-Z]{2})"/g)) m.set(t[1], t[2]);
  return m;
}

// Die achtzehn Zeilen aus `place_aliases`, deren alias_slug ein Land bezeichnet (13.10.2026).
const UEBER_DIE_GRENZE: ReadonlyArray<readonly [string, string, string]> = [
  ["iraq", "IR", "Arak"],
  ["benin", "NG", "Benin City"],
  ["mali", "TM", "Mary"],
  ["laos", "VN", "Lao Cai"],
  ["albania", "US", "Albany"],
  ["egypt", "US", "Goodyear"],
  ["grenada", "ES", "Granada"],
  ["grenada", "NI", "Granada"],
  ["grenada", "CO", "Granada"],
];
const IM_EIGENEN_LAND: ReadonlyArray<readonly [string, string, string]> = [
  ["mexico", "MX", "Mexico City"],
  ["guatemala", "GT", "Guatemala City"],
  ["panama", "PA", "Panama City"],
  ["kuwait", "KW", "Kuwait City"],
  ["belize", "BZ", "Belize City"],
  ["brunei", "BN", "Bandar Seri Begawan"],
  ["macao", "MO", "Macau"],
  ["puerto-rico", "PR", "San Juan"],
  ["paraguay", "PY", "Asuncion"],
];

describe("ein Laendername ist kein Ortsalias in einem anderen Land", () => {
  it("verwirft genau die neun gemessenen Zeilen und behaelt die neun nuetzlichen", () => {
    const slugs = laenderSlugs();
    expect(slugs.size, "COUNTRIES_STATIC leer gelesen — der Schnitt prueft nichts").toBeGreaterThan(200);

    const durchgelassen: string[] = [];
    for (const [slug, cc, ort] of UEBER_DIE_GRENZE) {
      if (!isForeignCountryAlias(slug, cc, slugs)) durchgelassen.push(`${slug} -> ${ort}/${cc}`);
    }
    expect(durchgelassen, "zeigt ueber die Grenze, wurde aber nicht verworfen").toEqual([]);

    const verworfen: string[] = [];
    for (const [slug, cc, ort] of IM_EIGENEN_LAND) {
      if (isForeignCountryAlias(slug, cc, slugs)) verworfen.push(`${slug} -> ${ort}/${cc}`);
    }
    // Faellt, sobald die Regel nur noch „ist ein Land" fragt statt „ist ein ANDERES Land".
    expect(verworfen, "nuetzlicher Alias im eigenen Land, aber verworfen").toEqual([]);
  });

  it("laesst alles durch, was gar kein Land bezeichnet", () => {
    const slugs = laenderSlugs();
    // Der Normalfall: Exonyme und Schreibvarianten echter Orte.
    for (const slug of ["muenchen", "cologne", "firenze", "the-hague", "wien"]) {
      expect(isForeignCountryAlias(slug, "DE", slugs), slug).toBe(false);
    }
    // Und eine leere Zuordnung schaltet die Regel ab, statt alles zu verwerfen.
    expect(isForeignCountryAlias("egypt", "US", new Map())).toBe(false);
  });

  // ── Die Verdrahtung im Lader ───────────────────────────────────────────────────────────────
  it("fragt die Regel VOR dem Eintrag in aliasBest", () => {
    const src = readFileSync(LADER, "utf8");
    expect(src).toMatch(/import \{ isForeignCountryAlias \} from "\.\/lib\/country-slug-alias\.mjs";/);
    const frage = src.indexOf("isForeignCountryAlias(");
    const eintrag = src.indexOf("aliasBest.set(");
    expect(frage, "der Lader fragt die Regel nicht").toBeGreaterThan(0);
    expect(eintrag).toBeGreaterThan(0);
    // Nach dem `set` geprueft waere die Zeile schon geschrieben.
    expect(frage, "die Pruefung steht HINTER aliasBest.set — sie kommt zu spaet").toBeLessThan(eintrag);
    // Und sie muss die Schleife abbrechen, nicht bloss protokollieren. Der Schnitt reicht nur
    // bis zur NAECHSTEN Anweisung (`const key =`) — zwischen Regel und `aliasBest.set` steht
    // noch das `continue` der Bevoelkerungspruefung, und das wuerde die Zusicherung erfuellen,
    // ohne dass die Regel abbricht ([[das-mass-ist-die-naht-nicht-der-text]]).
    const bisNaechste = src.slice(frage, src.indexOf("const key =", frage));
    expect(bisNaechste, "die Regel protokolliert nur, sie bricht die Schleife nicht ab").toContain("continue;");
  });

  it("fuellt die Laender-Zuordnung im countryInfo-Block und warnt, wenn sie leer bleibt", () => {
    const src = readFileSync(LADER, "utf8");
    const von = src.indexOf("// ---- countries ----");
    const bis = src.indexOf("COPY countries (");
    expect(von).toBeGreaterThan(0);
    expect(bis).toBeGreaterThan(von);
    // Gefuellt wird dort, wo der Lader den Laender-Slug ohnehin bildet.
    expect(
      src.slice(von, bis),
      "countrySlugCc wird im countryInfo-Block NICHT gefuellt — die Regel ist dann eine Nulloperation",
    ).toContain("countrySlugCc.set(");
    // Fehlt die Datei, ist die Sperre still weg — das muss im Protokoll stehen.
    expect(src).toMatch(/if \(!countrySlugCc\.size\)[\s\S]{0,200}WARNUNG/);
  });
});
