// Die Regeln der einklappbaren Gruppen — als reine Funktionen festgehalten.
//
// Das Board selbst laesst sich nicht sinnvoll im jsdom montieren (Ortskontext, Abruf,
// ResizeObserver, framer-motion), und ein Test, der das nachbaut, prueft am Ende die Attrappe.
// Was hier festgehalten wird, sind die drei Zusagen, deren Bruch man auf dem Schirm NICHT
// sieht — weil sie genau dann greifen, wenn jemand die Breite wechselt oder mit altem
// Speicherstand wiederkommt. Das Zusammenspiel im Browser ist getrennt gemessen (Schalter,
// aria-expanded gegen tatsaechliche Sichtbarkeit, Tastatur, Neuladen).
import { describe, expect, it } from "vitest";
import { SECTION_DEFAULT, mergeStoredSections, sectionIsOpen } from "./pro-sections";

describe("Vorgabe der Gruppen", () => {
  it("laesst genau die erste Gruppe offen", () => {
    // Alles offen hiesse, dass der Ausklapper beim ersten Besuch nichts tut — und genau der
    // lange erste Lauf war der Anlass. Alles zu hiesse, das Board sieht leer aus.
    const offen = Object.entries(SECTION_DEFAULT).filter(([, v]) => v);
    expect(offen).toEqual([["energy", true]]);
  });
});

describe("sectionIsOpen", () => {
  it("haelt ab sm JEDE Gruppe offen, egal was gespeichert ist", () => {
    // Die wichtigste Zusage. Ein Besucher klappt auf dem Telefon alles zu, dreht das Geraet
    // oder oeffnet dieselbe Seite am Schreibtisch — dort darf nichts fehlen, denn dort gibt es
    // keinen Schalter, der es zurueckholen koennte.
    const allesZu = { energy: false, hazards: false, garden: false, sky: false, marine: false };
    for (const id of Object.keys(allesZu)) {
      expect(sectionIsOpen(id, allesZu, false), id).toBe(true);
    }
  });

  it("folgt auf dem Telefon dem gespeicherten Zustand", () => {
    const zustand = { ...SECTION_DEFAULT, hazards: true, energy: false };
    expect(sectionIsOpen("energy", zustand, true)).toBe(false);
    expect(sectionIsOpen("hazards", zustand, true)).toBe(true);
    expect(sectionIsOpen("garden", zustand, true)).toBe(false);
  });

  it("behandelt eine unbekannte Gruppe als zu, nicht als undefined", () => {
    expect(sectionIsOpen("gibtsnicht", SECTION_DEFAULT, true)).toBe(false);
  });
});

describe("mergeStoredSections", () => {
  it("uebernimmt nur BEKANNTE Gruppen", () => {
    // Ein alter Eintrag soll keine Gruppe aufmachen, die es nicht mehr gibt, und keine
    // fehlende verschwinden lassen.
    const r = mergeStoredSections(SECTION_DEFAULT, { hazards: true, abgeschafft: true });
    expect(r.hazards).toBe(true);
    expect(Object.keys(r).sort()).toEqual(Object.keys(SECTION_DEFAULT).sort());
  });

  it("ignoriert Werte, die keine Wahrheitswerte sind", () => {
    // JSON aus fremder Hand: ein "true" als Zeichenkette darf nicht als wahr durchgehen.
    const r = mergeStoredSections(SECTION_DEFAULT, { energy: "false", hazards: 1, garden: null });
    expect(r.energy).toBe(true); // Vorgabe bleibt
    expect(r.hazards).toBe(false);
    expect(r.garden).toBe(false);
  });

  it("traegt die Vorgabe, wenn gar nichts gespeichert ist", () => {
    expect(mergeStoredSections(SECTION_DEFAULT, null)).toEqual(SECTION_DEFAULT);
    expect(mergeStoredSections(SECTION_DEFAULT, "kaputt")).toEqual(SECTION_DEFAULT);
    expect(mergeStoredSections(SECTION_DEFAULT, [])).toEqual(SECTION_DEFAULT);
  });

  it("aendert die uebergebene Vorgabe nicht", () => {
    const vorgabe = { ...SECTION_DEFAULT };
    mergeStoredSections(vorgabe, { hazards: true });
    expect(vorgabe).toEqual(SECTION_DEFAULT);
  });
});
