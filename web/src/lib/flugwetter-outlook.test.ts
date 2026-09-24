import { describe, expect, it } from "vitest";
import { categoryRuns, holdsForHours, nextCategoryChange, worstAhead } from "./flugwetter-outlook";
import type { FlightCategory } from "./flugwetter";

const mk = (cats: FlightCategory[]) =>
  cats.map((category, i) => ({ time: `2026-09-24T${String(i).padStart(2, "0")}:00`, category }));

describe("nextCategoryChange", () => {
  it("findet den ersten Wechsel und nennt ihn eine Verschlechterung", () => {
    const c = nextCategoryChange(mk(["VFR", "VFR", "MVFR", "IFR"]));
    expect(c).toMatchObject({ index: 2, from: "VFR", to: "MVFR", worse: true });
  });

  it("erkennt eine Aufhellung", () => {
    const c = nextCategoryChange(mk(["IFR", "MVFR"]));
    expect(c).toMatchObject({ index: 1, worse: false });
  });

  it("gibt null zurueck, wenn die Kategorie haelt", () => {
    expect(nextCategoryChange(mk(["VFR", "VFR", "VFR"]))).toBeNull();
  });

  it("braucht mindestens zwei Stunden", () => {
    expect(nextCategoryChange(mk(["VFR"]))).toBeNull();
    expect(nextCategoryChange([])).toBeNull();
  });
});

describe("worstAhead", () => {
  it("nennt die schlechteste kommende Kategorie, nicht die naechste", () => {
    expect(worstAhead(mk(["VFR", "MVFR", "LIFR", "MVFR"]))).toMatchObject({ index: 2, category: "LIFR" });
  });

  it("schweigt, wenn es nicht schlechter wird", () => {
    expect(worstAhead(mk(["IFR", "VFR", "MVFR"]))).toBeNull();
  });
});

describe("holdsForHours", () => {
  it("zaehlt die Stunden bis zum Wechsel", () => {
    expect(holdsForHours(mk(["VFR", "VFR", "VFR", "IFR"]))).toBe(3);
  });

  it("gibt null zurueck, wenn nichts wechselt - das Fenster ist dann die Grenze, nicht das Wetter", () => {
    expect(holdsForHours(mk(["VFR", "VFR"]))).toBeNull();
  });
});

describe("categoryRuns", () => {
  it("fasst gleiche Stunden zu Abschnitten zusammen", () => {
    expect(categoryRuns(mk(["VFR", "VFR", "IFR", "VFR"]))).toEqual([
      { from: 0, to: 1, category: "VFR" },
      { from: 2, to: 2, category: "IFR" },
      { from: 3, to: 3, category: "VFR" },
    ]);
  });

  it("bleibt bei leerer Eingabe leer", () => {
    expect(categoryRuns([])).toEqual([]);
  });
});
