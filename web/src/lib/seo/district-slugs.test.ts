import { describe, it, expect } from "vitest";
import { cityIndexRobots, isCompassDistrictSlug, isGenericDistrictName, isNumberedDistrictSlug } from "./robots";
import { PRIMARY_CITY_MIN_POP } from "./place-format";

/**
 * "Stadtteile als Städte" — der gemeldete Befund vom 27.09.2026: /de/weather/germany/gallus,
 * /mitte, /wandsbek, /hamburg-nord, /marienthal antworteten alle mit 200, ohne noindex, und
 * trugen die Überschrift "Wetter in <Stadtteil>, Deutschland".
 *
 * DIE GRENZE DIESER BEHEBUNG steht im zweiten Block und ist wichtiger als der erste: ein
 * pauschales Tor auf den Merkmalscode PPLX wäre der naheliegende Griff und richtet Schaden
 * an. In der eigenen Ortsdatenbank sind Hollywood (167.664), Kreuzberg (153.135), Harlem
 * (116.345), Soho (19.634), Chelsea (60.000), Altona (250.192) und Neukölln (164.636)
 * allesamt PPLX — Namen, die Menschen suchen.
 *
 * Deshalb greift hier nur, was sich AM NAMEN sicher erkennen lässt: eine positionale
 * Bezeichnung ("Mitte"), eine Nummer ("Sector 3") oder Stadt-plus-Himmelsrichtung
 * ("Hamburg-Nord"). "Gallus", "Wandsbek" und "Marienthal" bleiben deshalb indexierbar — sie
 * sind mit dieser Methode nicht von einem Ortsnamen zu unterscheiden. Siehe den Bericht.
 */

// Ohne `pop`: die Praedikate nehmen nur Slug und Merkmalscode, und ein Objektliteral mit
// einem Feld zuviel lehnt TypeScript an der Aufrufstelle ab.
const pplx = (slug: string) => ({ slug, featureCode: "PPLX" });

describe("positionale Bezirksnamen", () => {
  it("'Mitte' wird erkannt — es fehlte, obwohl 'Stadtmitte' und 'Zentrum' immer drinstanden", () => {
    // Gemessen: der Name existiert in Deutschland zweimal, beide Male PPLX
    // (Berlin 102.338, Niedersachsen 10.687). Kein echter Ort heisst so.
    expect(isGenericDistrictName(pplx("mitte"))).toBe(true);
    expect(cityIndexRobots({ ...pplx("mitte"), pop: 100_000 })).toEqual({ index: false, follow: true });
  });

  it("die fremdsprachigen Entsprechungen ebenso", () => {
    for (const s of ["centre", "center", "centro", "centrum", "midtown"]) {
      expect(isGenericDistrictName(pplx(s)), s).toBe(true);
    }
  });

  it("ohne PPLX bleibt der Name in Ruhe — ein echter Ort behaelt seine Seite", () => {
    // "Centro" ist in mehreren Laendern eine richtige Gemeinde.
    expect(isGenericDistrictName({ slug: "centro", featureCode: "PPL" })).toBe(false);
    expect(cityIndexRobots({ slug: "centro", featureCode: "PPL", pop: 80_000 })).toBeUndefined();
  });
});

describe("Stadt + Himmelsrichtung", () => {
  it("erkennt die gemeldeten Hamburger Bezirke", () => {
    for (const s of ["hamburg-nord", "hamburg-mitte"]) {
      expect(isCompassDistrictSlug(pplx(s)), s).toBe(true);
      expect(cityIndexRobots({ ...pplx(s), pop: 300_000 }), s).toEqual({ index: false, follow: true });
    }
  });

  it("erkennt dieselbe Form in anderen Sprachen", () => {
    for (const s of ["koeln-sued", "lyon-nord-est", "milano-centrale-west", "madrid-sur-west"]) {
      expect(isCompassDistrictSlug(pplx(s)), s).toBe(true);
    }
  });

  it("laesst zusammengesetzte Ortsnamen ohne Himmelsrichtung in Ruhe", () => {
    for (const s of ["frankfurt-am-main", "baden-baden", "bergisch-gladbach", "frankfurt-oder", "castrop-rauxel"]) {
      expect(isCompassDistrictSlug(pplx(s)), s).toBe(false);
    }
  });

  it("verlangt PPLX — ein echter Ort mit solchem Namen behaelt seine Seite", () => {
    expect(isCompassDistrictSlug({ slug: "hamburg-nord", featureCode: "PPL" })).toBe(false);
  });
});

describe("DIE GRENZE: bekannte Stadtteile mit eigener Nachfrage bleiben indexierbar", () => {
  it("Hollywood, Kreuzberg, Harlem, Soho, Chelsea, Altona, Neukoelln — alle PPLX, alle bleiben", () => {
    // Genau diese Zeile ist der Grund, warum kein pauschales PPLX-Tor gebaut wurde. Faellt
    // sie eines Tages rot aus, hat jemand das Tor verbreitert und nimmt echte Suchanfragen
    // aus dem Index.
    const bekannt = [
      { slug: "hollywood", pop: 167_664 },
      { slug: "kreuzberg", pop: 153_135 },
      { slug: "harlem", pop: 116_345 },
      { slug: "soho", pop: 19_634 },
      { slug: "chelsea", pop: 60_000 },
      { slug: "altona", pop: 250_192 },
      { slug: "neukoelln", pop: 164_636 },
    ];
    for (const b of bekannt) {
      const city = { slug: b.slug, featureCode: "PPLX", pop: b.pop };
      expect(isGenericDistrictName(city), b.slug).toBe(false);
      expect(isCompassDistrictSlug(city), b.slug).toBe(false);
      expect(isNumberedDistrictSlug(b.slug), b.slug).toBe(false);
    }
  });

  it("und das Tor gibt sie auch als Ganzes frei, soweit die Einwohnerregel es zulaesst", () => {
    // Getrennt vom Test darueber, weil hier eine ZWEITE Regel mitspielt: die Einwohnerzahl.
    // Soho (19.634) liegt 366 Einwohner unter PRIMARY_CITY_MIN_POP (20.000) und ist damit
    // auch ohne jedes Bezirkstor noindex — das ist bestehendes, gewolltes Verhalten und
    // gehoert nicht hierher. Geprueft wird deshalb an den Orten ueber der Schwelle.
    for (const b of [
      { slug: "hollywood", pop: 167_664 },
      { slug: "kreuzberg", pop: 153_135 },
      { slug: "harlem", pop: 116_345 },
      { slug: "altona", pop: 250_192 },
      { slug: "neukoelln", pop: 164_636 },
      { slug: "chelsea", pop: 60_000 },
    ]) {
      const robots = cityIndexRobots({ slug: b.slug, featureCode: "PPLX", pop: b.pop }, PRIMARY_CITY_MIN_POP);
      expect(robots, `${b.slug} sollte indexierbar bleiben`).toBeUndefined();
    }
  });

  it("die schon vorher erkannten Formen bleiben erkannt", () => {
    expect(isGenericDistrictName(pplx("innenstadt"))).toBe(true);
    expect(isNumberedDistrictSlug("sector-3")).toBe(true);
    expect(isNumberedDistrictSlug("13e-arrondissement")).toBe(true);
    // Ein Ort, der wirklich "Sector" heisst (Indien), braucht die Ziffer nicht zu fuerchten.
    expect(isNumberedDistrictSlug("sector")).toBe(false);
  });
});
