// EIN LAENDER-SLUG, DER NICHTS TRIFFT, BEKOMMT EINEN AUSWEG — der Waechter dazu.
//
// Messung und Begruendung stehen an `countrySlugHint`. Kurz: 96 von 248 `/weather/<land>`-Pfaden
// antworten „location not found", weil der einsegmentige Pfad einen ORTSNAMEN sucht. Fuer den
// Index harmlos (noindex), fuer einen Menschen eine Sackgasse — obwohl `/country/<slug>` genau
// das zeigt, was er wollte.
//
// Der Test prueft die Regel UND ihre Verdrahtung an BEIDEN Routenbaeumen. Eine Regel, die je
// Aufrufstelle zu setzen ist, wird bei der naechsten vergessen ([[regel-je-zweig-wird-vergessen]]).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { countrySlugHint } from "./country-slug-hint";
import { COUNTRIES_STATIC } from "./countries-static";

const EN = resolve(process.cwd(), "src/app/(en)/weather/[...slug]/page.tsx");
const INTL = resolve(process.cwd(), "src/app/(intl)/[lang]/weather/[...slug]/page.tsx");

describe("der Laenderhinweis auf der Nicht-gefunden-Seite", () => {
  it("erkennt den Laender-Slug und gibt seinen Namen", () => {
    expect(countrySlugHint(["nigeria"])).toEqual({ slug: "nigeria", name: "Nigeria" });
    expect(countrySlugHint(["united-states"])?.name).toBe("United States");
    // Die gemessenen Sackgassen aus der Sonde vom 13.10.2026.
    for (const s of ["afghanistan", "bangladesh", "azerbaijan", "antarctica"]) {
      expect(countrySlugHint([s])?.slug, s).toBe(s);
    }
  });

  it("schweigt bei allem, was KEIN Land ist", () => {
    for (const s of ["berlin", "goodyear", "xyzqwertz", "", "16-day"]) {
      expect(countrySlugHint([s]), s).toBeUndefined();
    }
  });

  it("schweigt bei zwei oder mehr Segmenten", () => {
    // `/weather/germany/xyz` ist ein verunglueckter ORT in Deutschland. Dort auf das Land zu
    // verweisen wuerde die Suche nach dem Ort verdecken — und der Pfad ist ohnehin kein Soft-404
    // dieser Klasse.
    expect(countrySlugHint(["germany", "xyz"])).toBeUndefined();
    expect(countrySlugHint(["germany", "berlin", "mitte"])).toBeUndefined();
    expect(countrySlugHint([])).toBeUndefined();
  });

  it("deckt alle 248 Laender ab, ohne eines zu erfinden", () => {
    expect(COUNTRIES_STATIC.length).toBeGreaterThan(200);
    const fehlend = COUNTRIES_STATIC.filter((c) => countrySlugHint([c.slug])?.name !== c.name);
    expect(fehlend.map((c) => c.slug)).toEqual([]);
  });

  // ── Die Verdrahtung: BEIDE Routenbaeume fragen die Regel vor dem notFound() ────────────────
  it("wird in beiden Wetterbaeumen VOR dem notFound() gefragt", () => {
    for (const [name, file] of [["(en)", EN], ["(intl)", INTL]] as const) {
      const src = readFileSync(file, "utf8");
      expect(src, `${name}: Import fehlt`).toMatch(
        /import \{ countrySlugHint \} from "@\/lib\/seo\/country-slug-hint";/,
      );
      expect(src, `${name}: NotFoundView wird nicht gezeichnet`).toContain("<NotFoundView countryHint={hint} />");
      const frage = src.indexOf("countrySlugHint(");
      const wand = src.lastIndexOf("  notFound();");
      expect(frage, `${name}: die Regel wird nicht gefragt`).toBeGreaterThan(0);
      expect(wand, `${name}: die notFound()-Wand ist weg`).toBeGreaterThan(0);
      // Hinter dem notFound() gefragt waere die Zeile unerreichbar.
      expect(frage, `${name}: die Regel steht HINTER notFound() — unerreichbar`).toBeLessThan(wand);
    }
  });

  it("uebergibt die ORTSSEGMENTE, nicht den rohen Slug", () => {
    // Derselbe Schnitt wie bei `bareCityPathRobots`: `/weather/nigeria/tomorrow` soll greifen,
    // und das tut es nur, wenn die Variante vorher abgetrennt ist.
    const en = readFileSync(EN, "utf8");
    const intl = readFileSync(INTL, "utf8");
    expect(en).toContain("countrySlugHint(citySegs)");
    expect(intl).toContain("countrySlugHint(variant ? citySegs : slug)");
  });
});
