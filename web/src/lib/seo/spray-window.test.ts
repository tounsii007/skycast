import { describe, it, expect } from "vitest";
import { sprayVerdict, nextSprayWindow } from "./spray-window";

const h = (time: string, windKmh: number, precipMm = 0, tempC = 18, humidity = 70) => ({ time, windKmh, precipMm, tempC, humidity });

describe("sprayVerdict", () => {
  it("trennt an den Auflagengrenzen der Abdrift", () => {
    expect(sprayVerdict(h("t", 8))).toBe("good");
    expect(sprayVerdict(h("t", 15))).toBe("marginal");
    expect(sprayVerdict(h("t", 20))).toBe("poor");
  });

  it("schliesst das Fenster, sobald es in dieser Stunde regnet", () => {
    expect(sprayVerdict(h("t", 5, 0.2))).toBe("poor");
    expect(sprayVerdict(h("t", 5, 0.1)), "Spuren sind kein Abwaschen").toBe("good");
  });

  it("erkennt die Verdunstungsgrenze nur, wenn heiss UND trocken", () => {
    expect(sprayVerdict(h("t", 5, 0, 28, 35))).toBe("marginal");
    expect(sprayVerdict(h("t", 5, 0, 28, 60)), "heiss allein reicht nicht").toBe("good");
    expect(sprayVerdict(h("t", 5, 0, 18, 35)), "trocken allein reicht nicht").toBe("good");
  });

  it("schweigt ohne Wind", () => {
    expect(sprayVerdict({ windKmh: null, precipMm: 0, tempC: 18, humidity: 70 })).toBeNull();
  });
});

describe("nextSprayWindow", () => {
  it("findet das erste zusammenhaengende Fenster", () => {
    const hours = [h("06:00", 25), h("07:00", 8), h("08:00", 9), h("09:00", 10), h("10:00", 24)];
    expect(nextSprayWindow(hours)).toEqual({ from: "07:00", to: "09:00", hours: 3 });
  });

  it("verwirft ein Fenster, das zu kurz ist", () => {
    const hours = [h("06:00", 25), h("07:00", 8), h("08:00", 25), h("09:00", 25)];
    expect(nextSprayWindow(hours, 2)).toBeNull();
    expect(nextSprayWindow(hours, 1)).toEqual({ from: "07:00", to: "07:00", hours: 1 });
  });

  it("laesst eine Grenzstunde das Fenster nicht abbrechen", () => {
    const hours = [h("07:00", 8), h("08:00", 16), h("09:00", 9)];
    expect(nextSprayWindow(hours)).toEqual({ from: "07:00", to: "09:00", hours: 2 });
  });

  it("meldet nichts, wenn der ganze Zeitraum unbrauchbar ist", () => {
    expect(nextSprayWindow([h("06:00", 30), h("07:00", 28)])).toBeNull();
  });
});
