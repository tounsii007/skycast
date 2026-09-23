import { describe, it, expect } from "vitest";
import { heatPeakRelief, type HeatHour } from "./heat-relief";
import type { HeatStressLevel } from "@/lib/heatstress-server";

const h = (hour: number, apparentC: number | null, level: number): HeatHour => ({
  time: `2026-07-16T${String(hour).padStart(2, "0")}:00`,
  apparentC,
  level: level as HeatStressLevel,
});

describe("heatPeakRelief", () => {
  it("findet die heisseste Stunde und ihre Stufe", () => {
    const r = heatPeakRelief([h(12, 38, 2), h(13, 41, 3), h(14, 43, 4), h(15, 40, 3)]);
    expect(r.peak?.time).toBe("2026-07-16T14:00");
    expect(r.peak?.apparentC).toBe(43);
    expect(r.peak?.level).toBe(4);
  });

  it("meldet als Entspannung die erste Stunde eine STUFE tiefer, nicht ein Grad tiefer", () => {
    // 43 → 42 → 41 aendert nichts an der Lage; erst 39 faellt eine Stufe.
    const r = heatPeakRelief([h(14, 43, 4), h(15, 42, 4), h(16, 41, 4), h(17, 39, 3)]);
    expect(r.relief?.time).toBe("2026-07-16T17:00");
    expect(r.relief?.level).toBe(3);
  });

  it("schweigt, wenn es im Fenster nicht mehr nachlaesst", () => {
    expect(heatPeakRelief([h(14, 43, 4), h(15, 43, 4), h(16, 42, 4)]).relief).toBeNull();
  });

  it("sucht die Entspannung nur NACH der Spitze", () => {
    // Die kuehle Stunde davor ist keine Entspannung — sie liegt hinter dem Leser.
    const r = heatPeakRelief([h(6, 26, 1), h(13, 41, 3), h(14, 43, 4)]);
    expect(r.peak?.time).toBe("2026-07-16T14:00");
    expect(r.relief).toBeNull();
  });

  it("haelt sich an kuehlen Tagen heraus", () => {
    const r = heatPeakRelief([h(12, 19, 0), h(13, 21, 0), h(14, 20, 0)]);
    expect(r.peak?.apparentC).toBe(21);
    expect(r.relief, "bei Stufe 0 gibt es nichts zu entspannen").toBeNull();
  });

  it("uebergeht Luecken und bleibt bei leerer Reihe stumm", () => {
    expect(heatPeakRelief([]).peak).toBeNull();
    expect(heatPeakRelief([h(12, null, 0), h(13, null, 0)]).peak).toBeNull();
    expect(heatPeakRelief([h(12, null, 0), h(13, 30, 2), h(14, null, 2)]).peak?.apparentC).toBe(30);
  });
});
