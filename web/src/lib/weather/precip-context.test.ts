import { describe, expect, it } from "vitest";
import { precipContext, POP_SCHWELLE } from "./precip-context";
import type { Forecast } from "@/lib/types";

/** Eine Stunde mit den Feldern, die `precipContext` liest. */
const h = (offsetH: number, code: number, pop: number) =>
  ({
    time: new Date(Date.UTC(2026, 5, 18, 12 + offsetH)).toISOString(),
    weatherCode: code,
    precipitationProbability: pop,
    temperature: 18,
    isDay: true,
    windSpeed: 5,
    apparentTemperature: 18,
    windGusts: 6,
    humidity: 60,
    precipitation: 0,
    uvIndex: 3,
    cloudCover: 40,
  }) as Forecast["hourly"][number];

function fc(currentCode: number, hours: Forecast["hourly"]): Forecast {
  return {
    current: { time: new Date(Date.UTC(2026, 5, 18, 12)).toISOString(), weatherCode: currentCode },
    hourly: hours,
  } as unknown as Forecast;
}

describe("precipContext — wann das Niederschlagsmodul erscheint (§29)", () => {
  it("bleibt an einem klaren Tag still", () => {
    // "NICHT bei jedem sonnigen Tag ein riesiges Radar-Modul" — das ist die eigentliche
    // Vorgabe, und sie ist die, die man am leichtesten verletzt.
    const ctx = precipContext(fc(0, [h(0, 0, 0), h(1, 1, 5), h(2, 0, 0)]));
    expect(ctx.show).toBe(false);
  });

  it("erscheint, wenn es jetzt regnet", () => {
    const ctx = precipContext(fc(63, [h(0, 63, 80)]));
    expect(ctx.show).toBe(true);
    expect(ctx.reason).toBe("now");
  });

  it("erscheint bei Schnee — Niederschlag ist nicht nur Regen", () => {
    expect(precipContext(fc(73, [h(0, 73, 70)])).reason).toBe("now");
  });

  it("erscheint, wenn Regen in den naechsten Stunden angekuendigt ist", () => {
    const ctx = precipContext(fc(2, [h(0, 2, 10), h(2, 61, POP_SCHWELLE + 10)]));
    expect(ctx.show).toBe(true);
    expect(ctx.reason).toBe("soon");
    expect(ctx.peakPop).toBe(POP_SCHWELLE + 10);
  });

  it("bleibt unter der Schwelle still", () => {
    expect(precipContext(fc(2, [h(0, 2, 10), h(2, 61, POP_SCHWELLE - 1)])).show).toBe(false);
  });

  it("schaut nicht weiter als drei Stunden voraus", () => {
    // Regen heute Abend ist keine Antwort auf "kann ich jetzt los?".
    expect(precipContext(fc(0, [h(0, 0, 0), h(8, 65, 95)])).show).toBe(false);
  });

  it("Gewitter schlaegt alles — auch wenn es gerade trocken ist", () => {
    const ctx = precipContext(fc(2, [h(0, 2, 5), h(2, 95, 40)]));
    expect(ctx.show).toBe(true);
    expect(ctx.reason).toBe("thunder");
  });

  it("gibt bei fehlenden Daten nichts frei, statt zu raten", () => {
    expect(precipContext(null).show).toBe(false);
    expect(precipContext(undefined).show).toBe(false);
    expect(precipContext({ current: undefined, hourly: [] } as unknown as Forecast).show).toBe(false);
    expect(precipContext({ current: { time: "kaputt", weatherCode: 63 }, hourly: [] } as unknown as Forecast).show).toBe(false);
  });
});
