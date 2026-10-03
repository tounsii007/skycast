import { describe, expect, it } from "vitest";
import { tideExtrema, tideTrendAt } from "./SeaTideChart";

/**
 * Der Hoch-/Niedrigwasser-Finder.
 *
 * Befund vom 03.10.2026 auf /de/beach-weather/scheveningen, woertlich in der Legende:
 *
 *     Niedrig 02:00 · −0,7 m      Hoch 03:00 · −0,7 m
 *
 * Ein „Hochwasser" eine Stunde nach dem Niedrigwasser, auf demselben Pegel. Ursache war der
 * Punktvergleich `b >= a && b > c` auf einer auf 0,1 m gerundeten Reihe: jedes Plateau wurde zu
 * einem Treffer. Die Karte zeichnete sieben Punkte, die Liste zeigte vier — die Deckelung
 * `slice(0, 4)` versteckte, wie viele es wirklich waren.
 */
const typesOf = (a: ReturnType<typeof tideExtrema>) => a.map((e) => e.type).join(",");

describe("tideExtrema", () => {
  it("findet die vier Extrema eines halbtaegigen Tidenhubs", () => {
    // Zwei volle Zyklen ueber 24 Stunden, Amplitude 1 m.
    const v = Array.from({ length: 25 }, (_, i) => Math.round(Math.sin((i / 6.2) * Math.PI) * 10) / 10);
    const e = tideExtrema(v);
    expect(e.length).toBe(4);
    expect(typesOf(e)).toBe("high,low,high,low");
  });

  it("macht aus einem Plateau EIN Ereignis, nicht zwei", () => {
    //            0    1    2    3    3    3    2    1    0
    const e = tideExtrema([0, 1, 2, 3, 3, 3, 2, 1, 0]);
    expect(e.length).toBe(1);
    expect(e[0].type).toBe("high");
    expect(e[0].v).toBe(3);
    // Die Mitte des Plateaus, nicht sein Anfang oder Ende.
    expect(e[0].i).toBe(4);
  });

  it("erfindet kein Hochwasser auf demselben Pegel wie das Niedrigwasser davor", () => {
    // Der gemessene Fall: ein langer Abstieg mit Rundungsrauschen auf -0,7.
    const v = [0.9, 0.6, 0.2, -0.2, -0.5, -0.7, -0.7, -0.7, -0.8, -1.0, -0.6, 0.1, 0.7, 0.9];
    const e = tideExtrema(v);
    // Ein Hoch am Anfang, ein Tief bei -1,0, ein Hoch am Ende — und NICHTS auf dem Plateau.
    expect(e.filter((x) => x.type === "high" && x.v < 0)).toEqual([]);
    expect(e.some((x) => x.type === "low" && x.v === -1)).toBe(true);
    expect(e.length).toBeLessThanOrEqual(3);
  });

  it("verwirft einen Hub unter der Aufloesung, in der die Zahl angezeigt wird", () => {
    // 0,05 m Zappeln auf einer 2-m-Reihe ist kein Gezeitenwechsel.
    const v = [0, 1, 2, 1.95, 2, 1.95, 2, 1, 0];
    const e = tideExtrema(v);
    expect(e.length).toBe(1);
    expect(e[0].type).toBe("high");
  });

  it("behaelt den kleinen Hub des Mittelmeers (gemessen 0,2 m)", () => {
    // Tulum am 03.10.2026: +0,2 / +0,1 / +0,3. Die Schwelle ist dort 0,1 m — der Hub genau 0,1.
    const v = [0.0, 0.1, 0.2, 0.2, 0.1, 0.1, 0.2, 0.3, 0.3, 0.2, 0.1];
    const e = tideExtrema(v);
    expect(e.length).toBeGreaterThanOrEqual(2);
    expect(typesOf(e)).toMatch(/high,low/);
  });

  it("wechselt sich immer ab — nie zwei gleiche hintereinander", () => {
    for (const v of [
      [0, 1, 0, 1, 0, 1, 0],
      [5, 5, 5, 4, 3, 4, 5, 5, 4],
      Array.from({ length: 30 }, (_, i) => Math.round(Math.cos(i / 3) * 15) / 10),
    ]) {
      const e = tideExtrema(v);
      for (let k = 1; k < e.length; k++) expect(e[k].type).not.toBe(e[k - 1].type);
    }
  });

  it("steigt bei einer monotonen Reihe aus statt die Enden zu melden", () => {
    expect(tideExtrema([0, 1, 2, 3, 4, 5])).toEqual([]);
    expect(tideExtrema([5, 4, 3, 2, 1, 0])).toEqual([]);
  });

  it("vertraegt Luecken und zu kurze Reihen", () => {
    expect(tideExtrema([])).toEqual([]);
    expect(tideExtrema([null, null])).toEqual([]);
    expect(tideExtrema([1, null, 2])).toEqual([]);
    // Luecken verschieben den Index NICHT: der gemeldete i zeigt in die Originalreihe.
    const e = tideExtrema([0, null, 1, 2, 3, null, 2, 1, 0]);
    if (e.length) expect([0, 2, 3, 4, 6, 7, 8]).toContain(e[0].i);
  });

  it("vertraegt NaN wie eine Luecke", () => {
    expect(() => tideExtrema([0, NaN, 1, 2, 1, 0])).not.toThrow();
    expect(tideExtrema([0, NaN, 1, 2, 1, 0]).every((e) => Number.isFinite(e.v))).toBe(true);
  });
});

describe("tideTrendAt", () => {
  it("liest den naechsten Wert, der sich UNTERSCHEIDET — ein Plateau ist keine Richtung", () => {
    //                       0  1  2  3  4
    expect(tideTrendAt([1, 1, 1, 2, 3], 0)).toBe("rising");
    expect(tideTrendAt([3, 3, 3, 2, 1], 0)).toBe("falling");
  });

  it("liest rueckwaerts, wenn die Jetzt-Marke am Ende steht", () => {
    expect(tideTrendAt([1, 2, 3], 2)).toBe("rising");
    expect(tideTrendAt([3, 2, 1], 2)).toBe("falling");
  });

  it("steigt bei einer durchweg flachen Reihe aus", () => {
    expect(tideTrendAt([2, 2, 2, 2], 1)).toBeNull();
  });

  it("vertraegt Luecken, NaN und einen Index daneben", () => {
    expect(tideTrendAt([1, null, 2], 0)).toBe("rising");
    expect(tideTrendAt([1, NaN, 0], 0)).toBe("falling");
    expect(tideTrendAt([], 0)).toBeNull();
    expect(tideTrendAt([1, 2], -1)).toBeNull();
    expect(tideTrendAt([1, 2], 9)).toBeNull();
    expect(tideTrendAt([null, null], 0)).toBeNull();
  });

  it("stimmt mit dem naechsten Extremum ueberein", () => {
    // Steigt die Reihe auf ein Hochwasser zu, muss die Richtung „rising" sein.
    const v = [0, 0.3, 0.7, 1, 0.7, 0.3, 0];
    const e = tideExtrema(v);
    expect(e[0].type).toBe("high");
    expect(tideTrendAt(v, 0)).toBe("rising");
    expect(tideTrendAt(v, 5)).toBe("falling");
  });
});
