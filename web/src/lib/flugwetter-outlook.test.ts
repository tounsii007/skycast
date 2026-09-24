import { describe, expect, it } from "vitest";
import { categoryRuns, firstRunAbove, holdsForHours, peakIndex, nextCategoryChange, worstAhead } from "./flugwetter-outlook";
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

describe("peakIndex", () => {
  it("nennt den groessten Wert", () => {
    expect(peakIndex([3, 9, 4])).toBe(1);
  });

  it("nimmt bei Gleichstand den ersten - die frueheste Stunde ist die, die man planen muss", () => {
    expect(peakIndex([5, 5, 2])).toBe(0);
  });

  it("ueberspringt Luecken und bleibt bei leerer Reihe null", () => {
    expect(peakIndex([Number.NaN, 2])).toBe(1);
    expect(peakIndex([])).toBeNull();
  });
});

describe("firstRunAbove", () => {
  it("findet den ersten Abschnitt an oder ueber der Grenze", () => {
    expect(firstRunAbove([2, 16, 17, 3, 20], 15)).toEqual({ from: 1, to: 2 });
  });

  it("laeuft bis ans Ende der Reihe", () => {
    expect(firstRunAbove([2, 20, 21], 15)).toEqual({ from: 1, to: 2 });
  });

  it("gibt null zurueck, wenn die Grenze nie erreicht wird", () => {
    expect(firstRunAbove([2, 3], 15)).toBeNull();
  });
});
