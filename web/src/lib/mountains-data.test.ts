import { describe, it, expect } from "vitest";
import { MOUNTAINS, MOUNTAIN_COUNT } from "./mountains-data";
import { resolveMountain, mountainSlugs, nationalPeaks, mountainsByCountry } from "./seo/mountains";

// Integrity guard for the curated + researched dataset (core + extra). A bad slug, a duplicate,
// or an out-of-range coordinate would break routing or render a nonsensical page.
const ISO2 = /^[A-Z]{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CONTINENTS = new Set(["Europe", "Asia", "Africa", "North America", "South America", "Oceania", "Antarctica"]);

describe("mountains dataset integrity", () => {
  it("has a healthy size", () => {
    expect(MOUNTAIN_COUNT).toBeGreaterThanOrEqual(290);
    expect(MOUNTAINS.length).toBe(MOUNTAIN_COUNT);
  });

  it("every slug is unique and well-formed", () => {
    const seen = new Set<string>();
    for (const m of MOUNTAINS) {
      expect(SLUG.test(m.slug), `bad slug ${m.slug}`).toBe(true);
      expect(seen.has(m.slug), `duplicate slug ${m.slug}`).toBe(false);
      seen.add(m.slug);
    }
  });

  it("aliases are well-formed and never collide with a canonical slug", () => {
    const slugs = new Set(MOUNTAINS.map((m) => m.slug));
    const aliasSeen = new Set<string>();
    for (const m of MOUNTAINS) {
      for (const a of m.aliases ?? []) {
        expect(SLUG.test(a), `bad alias ${a}`).toBe(true);
        expect(slugs.has(a), `alias ${a} collides with a slug`).toBe(false);
        expect(aliasSeen.has(a), `duplicate alias ${a}`).toBe(false);
        aliasSeen.add(a);
      }
    }
  });

  it("every field is valid", () => {
    for (const m of MOUNTAINS) {
      expect(m.name.trim().length, m.slug).toBeGreaterThan(0);
      expect(m.name.includes('"'), `name has quote ${m.slug}`).toBe(false);
      expect(m.lat).toBeGreaterThanOrEqual(-90);
      expect(m.lat).toBeLessThanOrEqual(90);
      expect(m.lon).toBeGreaterThanOrEqual(-180);
      expect(m.lon).toBeLessThanOrEqual(180);
      expect(m.summitM, m.slug).toBeGreaterThanOrEqual(40);
      expect(m.summitM, m.slug).toBeLessThanOrEqual(9000);
      expect(ISO2.test(m.countryCode), `bad cc ${m.slug}`).toBe(true);
      expect(m.countryCode).not.toBe("IL");
      expect(CONTINENTS.has(m.continent), `bad continent ${m.slug}`).toBe(true);
      expect([1, 2, 3]).toContain(m.tier);
      // STRIKT darunter, und mit Abstand. Die Hoehenleiter der Gipfelseite setzt den Talboden
      // nur dann als eigene Zeile, wenn er mindestens 50 m unter dem Gipfel liegt
      // (FOOT_MIN_RELIEF_M in lib/seo/mountain-bands.ts); ein Tal AUF dem Gipfel waere eine
      // Zeile, die nichts sagt, und `< summitM + 1` hat Gleichheit durchgelassen. Gemessen am
      // 04.10.2026: kein einziger der 1.550 Gipfel verletzt die strengere Regel, sie kostet
      // also nichts und haelt die Annahme fest.
      if (m.valleyM != null) {
        expect(m.valleyM, `${m.slug}: Tal auf oder ueber dem Gipfel`).toBeLessThan(m.summitM);
        expect(m.summitM - m.valleyM, `${m.slug}: Relief unter 50 m`).toBeGreaterThanOrEqual(50);
        // UNTER Meereshoehe ist erlaubt und kommt vor: Telescope Peak blickt mit -85 m ins
        // Death Valley, den tiefsten Punkt Nordamerikas. Die Grenze ist deshalb der tiefste
        // Landpunkt der Erde (Totes Meer, rund -430 m) mit etwas Luft - sie faengt einen
        // Tippfehler, nicht die Geografie. (Meine erste Messung meldete hier null Faelle: der
        // Suchausdruck `valleyM: (\d+)` kann ein Minuszeichen gar nicht sehen. Der Test sah es
        // sofort.)
        expect(m.valleyM, `${m.slug}: Tal unplausibel tief`).toBeGreaterThanOrEqual(-500);
      }
      // Die Schartenhoehe kann die Gipfelhoehe ERREICHEN (ein Kontinent-Hochpunkt wie Everest
      // oder Aconcagua hat seine Schluesselscharte auf Meereshoehe), aber nicht uebersteigen.
      if (m.prominenceM != null) expect(m.prominenceM, `${m.slug}: Schartenhoehe ueber Gipfelhoehe`).toBeLessThanOrEqual(m.summitM);
    }
  });

  it("resolves a sample of new peaks and their aliases", () => {
    expect(resolveMountain("mount-fuji")?.slug).toBe("fuji");
    expect(resolveMountain("gangkhar-puensum")?.country).toBe("Bhutan");
    expect(resolveMountain("mount-cameroon")?.nationalPeak).toBe(true);
    expect(resolveMountain("jade-mountain")?.slug).toBe("yu-shan"); // alias
    expect(mountainSlugs().length).toBe(MOUNTAIN_COUNT);
  });

  it("at most one national peak per country", () => {
    const byCc = new Map<string, number>();
    for (const m of nationalPeaks()) byCc.set(m.countryCode, (byCc.get(m.countryCode) ?? 0) + 1);
    for (const [cc, n] of byCc) expect(n, `country ${cc} has ${n} national peaks`).toBe(1);
  });

  it("country queries work for a newly-added country", () => {
    expect(mountainsByCountry("JP").length).toBeGreaterThanOrEqual(2);
    expect(mountainsByCountry("NZ").length).toBeGreaterThanOrEqual(2);
  });
});
