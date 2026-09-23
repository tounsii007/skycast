import { describe, it, expect } from "vitest";
import { airTrend, type AirHourPoint } from "./air-trend";

const hours = (vals: Array<number | null>): AirHourPoint[] =>
  vals.map((v, i) => ({ t: `2026-09-23T${String(10 + i).padStart(2, "0")}:00`, usAqi: v }));

describe("airTrend", () => {
  it("meldet 'up', wenn die kommenden Stunden deutlich hoeher liegen", () => {
    const t = airTrend(40, hours([40, 60, 70, 80, 85, 90, 95]));
    expect(t.dir).toBe("up");
    expect(t.delta).toBeGreaterThan(0);
  });

  it("meldet 'down', wenn die Belastung abklingt", () => {
    const t = airTrend(120, hours([120, 100, 80, 70, 60, 55, 50]));
    expect(t.dir).toBe("down");
    expect(t.delta).toBeLessThan(0);
  });

  it("nennt einen flachen Tag flach — 3 Punkte Rauschen sind keine Tendenz", () => {
    expect(airTrend(42, hours([42, 43, 41, 44, 42, 40, 43]).map((h) => h)).dir).toBe("flat");
  });

  it("skaliert die Schwelle mit dem Niveau: +8 auf AQI 180 ist noch flach", () => {
    expect(airTrend(180, hours([180, 186, 188, 190, 186, 184, 188])).dir).toBe("flat");
    // dieselben +8 auf niedrigem Niveau sind eine echte Verschlechterung
    expect(airTrend(20, hours([20, 28, 30, 29, 28, 27, 30])).dir).toBe("up");
  });

  it("nennt die Spitzenstunde nur, wenn die Spitze noch kommt und lohnt", () => {
    const rising = airTrend(30, hours([30, 35, 50, 90, 70, 45, 35]));
    expect(rising.peakTime).toBe("13:00");
    expect(rising.peakValue).toBe(90);
    // flacher Tag: keine Spitze, die eine Erwaehnung wert waere
    expect(airTrend(40, hours([40, 41, 42, 40, 39, 41, 42])).peakTime).toBeNull();
  });

  it("uebergeht Luecken in der Reihe und bleibt bei zu wenigen Stunden stumm", () => {
    expect(airTrend(50, hours([50, null, null])).dir).toBe("flat");
    expect(airTrend(50, hours([50, null, 90, 95, 100, null, 98])).dir).toBe("up");
  });

  it("faellt bei unbrauchbarem Jetzt-Wert auf 'flat' zurueck", () => {
    expect(airTrend(Number.NaN, hours([10, 20, 30, 40, 50, 60, 70])).dir).toBe("flat");
  });
});
