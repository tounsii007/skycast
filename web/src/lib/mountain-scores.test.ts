import { describe, it, expect } from "vitest";
import {
  trap,
  ramp,
  fall,
  clamp01,
  scoreActivity,
  scoreAllActivities,
  hazardHour,
  peakHazard,
  moonPhase,
  interpToAltitude,
  type ScoreHour,
  type ScoreContext,
} from "./mountain-scores";

// A perfect summer summit hour: mild, calm, dry, clear-ish, good visibility, daylight.
function idealHour(over: Partial<ScoreHour> = {}): ScoreHour {
  return {
    time: "2026-07-15T10:00",
    isDay: true,
    tempC: 12,
    apparentC: 12,
    windKmh: 6,
    gustKmh: 12,
    precipMm: 0,
    precipProb: 0,
    snowfallCm: 0,
    cloudCover: 25,
    visibilityM: 30000,
    uvIndex: 4,
    humidity: 45,
    weatherCode: 1,
    ...over,
  };
}

const CTX: ScoreContext = { summitM: 2500, lat: 46, snowDepthCm: 0, recentSnowfallCm: 0, moonIllumination: 0 };

describe("membership helpers", () => {
  it("trap ramps and plateaus", () => {
    expect(trap(0, 0, 1, 2, 3)).toBe(0);
    expect(trap(1, 0, 1, 2, 3)).toBe(1);
    expect(trap(1.5, 0, 1, 2, 3)).toBe(1);
    expect(trap(0.5, 0, 1, 2, 3)).toBeCloseTo(0.5);
    expect(trap(2.5, 0, 1, 2, 3)).toBeCloseTo(0.5);
    expect(trap(3, 0, 1, 2, 3)).toBe(0);
  });
  it("ramp and fall are complementary", () => {
    expect(ramp(5, 0, 10)).toBeCloseTo(0.5);
    expect(fall(5, 0, 10)).toBeCloseTo(0.5);
    expect(ramp(-1, 0, 10)).toBe(0);
    expect(fall(11, 0, 10)).toBe(0);
  });
  it("clamp01 bounds", () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(0.3)).toBe(0.3);
  });
});

describe("hiking score", () => {
  it("scores an ideal day very high", () => {
    const hours = Array.from({ length: 12 }, (_, i) => idealHour({ time: `2026-07-15T${String(8 + i).padStart(2, "0")}:00` }));
    const s = scoreActivity("hiking", hours, CTX);
    expect(s.score).toBeGreaterThanOrEqual(85);
    expect(s.band).toBe(4);
    expect(s.best).not.toBeNull();
  });

  it("a gale destroys the hiking score even if warm and dry", () => {
    const hours = Array.from({ length: 12 }, () => idealHour({ windKmh: 70, gustKmh: 95 }));
    const s = scoreActivity("hiking", hours, CTX);
    expect(s.score).toBeLessThan(15);
    expect(s.band).toBeLessThanOrEqual(1);
  });

  it("a thunderstorm hour is near-zero", () => {
    const h = idealHour({ weatherCode: 95 });
    const s = scoreActivity("hiking", [h, h, h], CTX, 3);
    expect(s.score).toBeLessThan(15);
  });

  it("night hours are ineligible for a day sport (no window)", () => {
    const hours = Array.from({ length: 6 }, () => idealHour({ isDay: false }));
    const s = scoreActivity("hiking", hours, CTX);
    expect(s.best).toBeNull();
    expect(s.average).toBe(0);
  });

  it("picks the calm morning window over a stormy afternoon", () => {
    const morning = Array.from({ length: 4 }, (_, i) => idealHour({ time: `2026-07-15T0${8 + i}:00` }));
    const afternoon = Array.from({ length: 4 }, (_, i) => idealHour({ time: `2026-07-15T${13 + i}:00`, windKmh: 55, gustKmh: 80 }));
    const s = scoreActivity("hiking", [...morning, ...afternoon], CTX, 12);
    expect(s.best).not.toBeNull();
    expect(s.best!.start).toBe("08:00");
    // Das Ende ist EXKLUSIV (seit 03.10.2026): die vier ruhigen Morgenstunden 08-11 enden
    // um 12:00, nicht um 11:00. Die Aussage des Tests bleibt dieselbe - der Sturm ab 13 Uhr
    // liegt ausserhalb.
    expect(Number(s.best!.end.slice(0, 2))).toBeLessThanOrEqual(12);
  });
});

describe("skiing & powder", () => {
  it("skiing needs snow on the ground", () => {
    const cold = idealHour({ tempC: -5, apparentC: -8, isDay: true });
    const noSnow = scoreActivity("skiing", [cold, cold, cold], { ...CTX, snowDepthCm: 0, recentSnowfallCm: 0 }, 3);
    const deepSnow = scoreActivity("skiing", [cold, cold, cold], { ...CTX, snowDepthCm: 120, recentSnowfallCm: 0 }, 3);
    expect(deepSnow.score).toBeGreaterThan(noSnow.score);
    expect(noSnow.score).toBeLessThan(25);
  });

  it("powder rewards recent cold snow and punishes wind", () => {
    const h = idealHour({ tempC: -8, apparentC: -10 });
    const calm = scoreActivity("powder", [h, h], { ...CTX, recentSnowfallCm: 40 }, 2);
    const windy = scoreActivity("powder", [{ ...h, gustKmh: 50 }, { ...h, gustKmh: 50 }], { ...CTX, recentSnowfallCm: 40 }, 2);
    expect(calm.score).toBeGreaterThan(windy.score);
    expect(calm.score).toBeGreaterThan(50);
  });
});

describe("stargazing", () => {
  it("clear dark night at a new moon scores high", () => {
    const night = idealHour({ isDay: false, cloudCover: 5, humidity: 35, weatherCode: 0 });
    const s = scoreActivity("stargazing", [night, night, night], { ...CTX, moonIllumination: 0 }, 3);
    expect(s.score).toBeGreaterThan(70);
  });
  it("full moon and cloud lower it", () => {
    const night = idealHour({ isDay: false, cloudCover: 80, humidity: 90, weatherCode: 3 });
    const s = scoreActivity("stargazing", [night, night], { ...CTX, moonIllumination: 1 }, 2);
    expect(s.score).toBeLessThan(30);
  });
});

describe("hazard index", () => {
  it("calm ideal hour is low hazard", () => {
    expect(hazardHour(idealHour()).index).toBeLessThan(15);
  });
  it("a gale flags wind and scores high", () => {
    const hz = hazardHour(idealHour({ windKmh: 90, gustKmh: 120 }));
    expect(hz.index).toBeGreaterThan(70);
    expect(hz.drivers).toContain("wind");
  });
  it("a thunderstorm flags thunder", () => {
    expect(hazardHour(idealHour({ weatherCode: 96 })).drivers).toContain("thunder");
  });
  it("peakHazard finds the worst hour", () => {
    const hours = [idealHour(), idealHour({ gustKmh: 115 }), idealHour()];
    expect(peakHazard(hours, 3).index).toBeGreaterThan(70);
  });
});

describe("discrimination & realism (iter 4)", () => {
  it("a briefly-good day scores below an all-good day (best+average blend)", () => {
    const allGood = Array.from({ length: 8 }, () => idealHour());
    const brieflyGood = [idealHour(), idealHour(), ...Array.from({ length: 6 }, () => idealHour({ windKmh: 50, gustKmh: 78 }))];
    const a = scoreActivity("hiking", allGood, CTX, 8).score;
    const b = scoreActivity("hiking", brieflyGood, CTX, 8).score;
    expect(a).toBeGreaterThan(b);
  });

  it("climbing is sensitive to humidity (damp rock), hiking far less so", () => {
    const dry = Array.from({ length: 6 }, () => idealHour({ humidity: 40 }));
    const humid = Array.from({ length: 6 }, () => idealHour({ humidity: 99 }));
    const climbDry = scoreActivity("climbing", dry, CTX, 6).score;
    const climbHumid = scoreActivity("climbing", humid, CTX, 6).score;
    expect(climbDry).toBeGreaterThan(climbHumid + 8); // meaningful gap
  });

  it("hiking rewards a clear panorama over a hazy one", () => {
    const clear = Array.from({ length: 6 }, () => idealHour({ visibilityM: 40000 }));
    const hazy = Array.from({ length: 6 }, () => idealHour({ visibilityM: 4000 }));
    expect(scoreActivity("hiking", clear, CTX, 6).score).toBeGreaterThan(scoreActivity("hiking", hazy, CTX, 6).score);
  });

  it("different day-sports diverge on the same mixed day", () => {
    // Warm, breezy, humid afternoon: hiking/climbing/trail should NOT all be identical.
    const hours = Array.from({ length: 8 }, (_, i) => idealHour({ time: `2026-07-15T${String(9 + i).padStart(2, "0")}:00`, apparentC: 20 + (i % 3), windKmh: 15 + i, gustKmh: 30 + 2 * i, humidity: 70 + i }));
    const s = scoreAllActivities(hours, CTX, 8);
    const set = new Set([s.hiking.score, s.climbing.score, s.trailRunning.score]);
    expect(set.size).toBeGreaterThan(1);
  });
});

describe("scoreAllActivities", () => {
  it("returns every activity key", () => {
    const all = scoreAllActivities([idealHour(), idealHour()], CTX, 2);
    for (const k of ["hiking", "climbing", "trailRunning", "skiing", "powder", "photography", "stargazing"] as const) {
      expect(all[k]).toBeDefined();
      expect(all[k].score).toBeGreaterThanOrEqual(0);
      expect(all[k].score).toBeLessThanOrEqual(100);
    }
  });
});

describe("moonPhase", () => {
  it("is near-new around a known new moon (2000-01-06)", () => {
    const m = moonPhase("2000-01-06");
    expect(m.illumination).toBeLessThan(0.05);
    expect(m.phaseIndex).toBe(0);
  });
  it("is near-full about two weeks later", () => {
    const m = moonPhase("2000-01-21");
    expect(m.illumination).toBeGreaterThan(0.9);
  });
  it("illumination stays within 0..1", () => {
    for (const d of ["2026-01-01", "2026-03-15", "2026-07-04", "2026-11-30"]) {
      const m = moonPhase(d);
      expect(m.illumination).toBeGreaterThanOrEqual(0);
      expect(m.illumination).toBeLessThanOrEqual(1);
    }
  });
});

describe("interpToAltitude", () => {
  it("interpolates linearly between surface and one level", () => {
    // surface 1000 m @ 10 °C, level 3000 m @ -3 °C → 2000 m ≈ 3.5 °C
    const v = interpToAltitude(1000, 10, [{ altM: 3000, val: -3 }], 2000);
    expect(v).toBeCloseTo(3.5, 1);
  });
  it("extrapolates above the highest sample with the top gradient", () => {
    // 2000→4000 gradient -6.5 °C/km; extend to 5000 m
    const v = interpToAltitude(2000, 0, [{ altM: 4000, val: -13 }], 5000);
    expect(v).toBeCloseTo(-19.5, 1);
  });
  it("returns the single value when only one sample is usable", () => {
    expect(interpToAltitude(1000, null, [{ altM: 3000, val: -3 }], 5000)).toBe(-3);
  });
  it("returns null with no usable samples", () => {
    expect(interpToAltitude(1000, null, [{ altM: null, val: null }], 2000)).toBeNull();
  });
});

// ── Die Ursache und das ehrliche Fenster (03.10.2026) ────────────────────────
describe("limiting factor", () => {
  it("nennt den Sturm, wenn alles andere stimmt", () => {
    const gale = idealHour({ windKmh: 70, gustKmh: 95 });
    const s = scoreActivity("hiking", [gale, gale, gale], CTX, 3);
    expect(s.limiting).not.toBeNull();
    expect(["wind", "gust"]).toContain(s.limiting!.key);
    expect(s.limiting!.factor).toBeLessThan(0.3);
  });

  it("nennt die Kaelte am Gipfel, nicht den Wind", () => {
    // Der gemessene Mont-Blanc-Fall: -8 Grad, 2 km/h, klar. Wandern 5 von 100 - und die Ursache
    // ist die Temperatur, nicht der Wind, der an diesem Tag gar keiner war.
    const cold = idealHour({ tempC: -8, apparentC: -8, windKmh: 2, gustKmh: 12 });
    const s = scoreActivity("hiking", [cold, cold, cold], CTX, 3);
    expect(s.limiting?.key).toBe("cold");
  });

  it("nennt die Hitze auf der anderen Seite desselben Bandes", () => {
    const hot = idealHour({ tempC: 36, apparentC: 38 });
    const s = scoreActivity("trailRunning", [hot, hot, hot], CTX, 3);
    expect(s.limiting?.key).toBe("heat");
  });

  it("nennt die fehlende Schneedecke beim Skifahren", () => {
    const cold = idealHour({ tempC: -5, apparentC: -8 });
    const s = scoreActivity("skiing", [cold, cold, cold], { ...CTX, snowDepthCm: 0, recentSnowfallCm: 0 }, 3);
    expect(s.limiting?.key).toBe("snowBase");
  });

  it("nennt den fehlenden Neuschnee beim Powder", () => {
    const cold = idealHour({ tempC: -8, apparentC: -10 });
    const s = scoreActivity("powder", [cold, cold], { ...CTX, recentSnowfallCm: 0 }, 2);
    expect(s.limiting?.key).toBe("freshSnow");
  });

  it("nennt an einem guten Tag gar keine Ursache", () => {
    const h = idealHour();
    const s = scoreActivity("hiking", [h, h, h, h], CTX, 4);
    expect(s.band).toBeGreaterThanOrEqual(3);
    expect(s.limiting).toBeNull();
  });

  it("nennt NIE einen Bonusfaktor als Ursache", () => {
    // Die Hoehenlage beim Sternehimmel endet bei 0,85 und die Fernsicht beim Wandern bei 0,78:
    // sie koennen den Tag nicht ruinieren, also sind sie keine Erklaerung fuer ihn.
    const night = idealHour({ isDay: false, cloudCover: 0, humidity: 30, weatherCode: 0 });
    const s = scoreActivity("stargazing", [night, night], { ...CTX, summitM: 800, moonIllumination: 0 }, 2);
    expect(s.limiting).toBeNull();
    const low = scoreActivity("hiking", [idealHour({ visibilityM: 30000 })], { ...CTX, summitM: 400 }, 1);
    expect(low.limiting).toBeNull();
  });
});

describe("kein Fenster auf einem schlechten Tag", () => {
  it("laesst das beste Fenster weg, sobald das Band 0 ist", () => {
    // Gemessen: "Powder 0/100 - Poor - Best 12:00-13:00" und "Photography 0/100 - Poor -
    // Best 08:00-08:00". Eine Empfehlung fuer eine Null, die zweite als Spanne mit zwei
    // gleichen Enden.
    const h = idealHour({ tempC: -8, apparentC: -10 });
    const s = scoreActivity("powder", [h, h, h], { ...CTX, recentSnowfallCm: 0 }, 3);
    expect(s.band).toBe(0);
    expect(s.best).toBeNull();
  });

  it("behaelt es, sobald der Tag ueberhaupt etwas hergibt", () => {
    const hrs = [10, 11, 12, 13].map((hh) => idealHour({ time: `2026-07-15T${hh}:00` }));
    const s = scoreActivity("hiking", hrs, CTX, 4);
    expect(s.band).toBeGreaterThan(0);
    expect(s.best).not.toBeNull();
    expect(s.best!.start).toBe("10:00");
    // Vier Stunden ab 10:00 enden um 14:00 — exklusiv gelesen.
    expect(s.best!.end).toBe("14:00");
  });

  it("ein Fenster von einer Stunde ist keine Spanne mit zwei gleichen Enden", () => {
    // Fotografie darf ein Fenster von einer Stunde haben (minLen 1). Gemessen stand dort
    // "Best 08:00-08:00".
    const good = idealHour({ time: "2026-07-15T08:00", cloudCover: 30, visibilityM: 40000 });
    const flat = idealHour({ time: "2026-07-15T09:00", cloudCover: 100, visibilityM: 800 });
    const s = scoreActivity("photography", [good, flat, flat], CTX, 3);
    expect(s.best).not.toBeNull();
    expect(s.best!.hours).toBe(1);
    expect(s.best!.start).toBe("08:00");
    expect(s.best!.end).toBe("09:00");
  });

  it("rechnet ueber Mitternacht weiter, ohne eine Zeitzone zu brauchen", () => {
    const night = (hh: number) => idealHour({ time: `2026-07-15T${String(hh).padStart(2, "0")}:00`, isDay: false, cloudCover: 0, humidity: 30, weatherCode: 0 });
    const s = scoreActivity("stargazing", [night(22), night(23)], { ...CTX, moonIllumination: 0 }, 2);
    expect(s.best?.start).toBe("22:00");
    expect(s.best?.end).toBe("00:00");
  });

  it("nimmt unter gleich guten Fenstern das laengste", () => {
    // Ein gleichmaessig guter Tag: eine fuenfte gute Stunde verbessert den Mittelwert nicht,
    // also blieb das Fenster vorher bei der Mindestlaenge von zwei Stunden stehen.
    const hrs = [10, 11, 12, 13].map((hh) => idealHour({ time: `2026-07-15T${hh}:00` }));
    const s = scoreActivity("hiking", hrs, CTX, 4);
    expect(s.best!.hours).toBe(4);
    expect(s.best!.start).toBe("10:00");
    expect(s.best!.end).toBe("14:00");
  });

  it("nimmt NICHT das laengste, wenn es wirklich schlechter ist", () => {
    const good = (hh: number) => idealHour({ time: `2026-07-15T${hh}:00` });
    const bad = (hh: number) => idealHour({ time: `2026-07-15T${hh}:00`, windKmh: 55, gustKmh: 75 });
    const s = scoreActivity("hiking", [good(10), good(11), bad(12), bad(13)], CTX, 4);
    expect(s.best!.hours).toBe(2);
    expect(s.best!.end).toBe("12:00");
  });

  it("der Wert selbst bleibt unberuehrt - nur die Empfehlung faellt weg", () => {
    const h = idealHour({ tempC: -8, apparentC: -10 });
    const bad = scoreActivity("powder", [h, h, h], { ...CTX, recentSnowfallCm: 0 }, 3);
    const good = scoreActivity("powder", [h, h, h], { ...CTX, recentSnowfallCm: 40 }, 3);
    expect(bad.score).toBe(0);
    expect(good.score).toBeGreaterThan(40);
    expect(good.best).not.toBeNull();
  });
});

describe("das Fenster traegt seinen Tag", () => {
  it("nennt den Kalendertag des Fensterbeginns", () => {
    // Wer um 22 Uhr auf die Seite kommt, bekommt fuer einen Tagessport zwangslaeufig MORGEN -
    // und die Uhrzeit allein sah aus wie heute.
    const hrs = [
      idealHour({ time: "2026-07-15T22:00", isDay: false }),
      idealHour({ time: "2026-07-15T23:00", isDay: false }),
      idealHour({ time: "2026-07-16T08:00" }),
      idealHour({ time: "2026-07-16T09:00" }),
      idealHour({ time: "2026-07-16T10:00" }),
    ];
    const s = scoreActivity("hiking", hrs, CTX, 5);
    expect(s.best!.startDate).toBe("2026-07-16");
    expect(s.best!.start).toBe("08:00");
  });

  it("nennt heute, wenn es heute ist", () => {
    const hrs = [10, 11, 12].map((hh) => idealHour({ time: `2026-07-15T${hh}:00` }));
    expect(scoreActivity("hiking", hrs, CTX, 3).best!.startDate).toBe("2026-07-15");
  });
});

describe("der Gefahrenindex saettigt nicht mehr", () => {
  it("eine einzelne Groesse am Anschlag erreicht die 100 NICHT", () => {
    // Nebel allein: 200 m Sicht, sonst mild und windstill. Vorher 100 von 100 - und damit
    // nicht zu unterscheiden von einem Achttausender im Sturm.
    const fog = hazardHour(idealHour({ visibilityM: 150, tempC: 8, apparentC: 8, windKmh: 4, gustKmh: 8 }));
    expect(fog.drivers).toContain("whiteout");
    expect(fog.index).toBeGreaterThan(60);
    expect(fog.index).toBeLessThan(90);
  });

  it("mehrere Gefahren zugleich erreichen sie", () => {
    const everest = hazardHour(idealHour({ visibilityM: 100, tempC: -40, apparentC: -55, windKmh: 95, gustKmh: 130, cloudCover: 100 }));
    expect(everest.index).toBe(100);
    expect(everest.drivers.length).toBeGreaterThanOrEqual(3);
  });

  it("unterscheidet den Nebel im Flachland vom Sturm am Achttausender", () => {
    const fog = hazardHour(idealHour({ visibilityM: 150, tempC: 8, apparentC: 8, windKmh: 4, gustKmh: 8 }));
    const storm = hazardHour(idealHour({ visibilityM: 150, tempC: -30, apparentC: -45, windKmh: 90, gustKmh: 120 }));
    expect(storm.index).toBeGreaterThanOrEqual(fog.index + 20);
  });

  it("die gefuehlte Kaelte saettigt erst unter -45 Grad", () => {
    const minus34 = hazardHour(idealHour({ tempC: -30, apparentC: -34, windKmh: 10, gustKmh: 15, visibilityM: 30000 }));
    const minus50 = hazardHour(idealHour({ tempC: -45, apparentC: -50, windKmh: 10, gustKmh: 15, visibilityM: 30000 }));
    expect(minus50.index).toBeGreaterThan(minus34.index);
    expect(minus34.index).toBeLessThan(80);
  });

  it("ein ruhiger, klarer, milder Tag bleibt bei null", () => {
    expect(hazardHour(idealHour()).index).toBe(0);
  });
});
