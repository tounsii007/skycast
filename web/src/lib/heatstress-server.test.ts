import { describe, it, expect, vi, beforeEach } from "vitest";

// Auf der Hitzestress-Seite liefen zwei Leitern unter denselben Woertern: die Stunden stuften
// nach dem NASSTHERMOMETER ein (23/25/28/32 °C), die Tageszeilen nach der gefuehlten Temperatur
// allein (27/32/38/41 °C), weil es keinen Tages-Nassthermometerwert gibt. In Dubai zeigte der
// 5-Tage-Ausblick am 23.09.2026 deshalb fuenfmal "extrem", waehrend die Stundenachse desselben
// Tages bei "sehr hoch" endete und die Kachel "jetzt" auf "hoch" stand.
//
// Seitdem ist die Stufe eines Tages das Maximum SEINER Stunden. Dieser Test haelt das fest —
// samt der Ausnahme fuer eine Tageszeile ohne Stunden.

const ssrFetch = vi.fn();
// Der Mock muss JEDEN Export nennen, den das geprüfte Modul aus `upstream` liest — sonst
// scheitert nicht die Zusicherung, sondern der Import, und zwar mit „No \"X\" export is defined
// on the mock". heatstress-server liest seit v1.38.34 zusätzlich die Frist der EINZIGEN Quelle
// (sie hat nur Open-Meteo), und dieser Mock war seither unvollständig: main war drei Tests rot.
// Der Wert ist der Standardwert des echten Moduls; der Test misst ihn nicht, er braucht ihn nur.
vi.mock("@/lib/server/upstream", () => ({
  ssrFetch: (...a: unknown[]) => ssrFetch(...a),
  SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS: 8000,
}));

import { getHeatStressDirect, heatStressLevel } from "./heatstress-server";

/** Eine Antwort mit `n` Stunden am 16.07. plus zwei Tageszeilen. */
const body = (opts: { wetBulb: number[]; apparent: number[]; dailyApparentMax: number[]; dates: string[] }) => {
  const time = opts.wetBulb.map((_, i) => `2026-07-16T${String(i).padStart(2, "0")}:00`);
  return {
    ok: true,
    json: async () => ({
      timezone: "Asia/Dubai",
      current: { time: "2026-07-16T00:00", temperature_2m: 30, apparent_temperature: 37, relative_humidity_2m: 80, wind_speed_10m: 4, weather_code: 0, is_day: 1 },
      hourly: {
        time,
        temperature_2m: time.map(() => 30),
        apparent_temperature: opts.apparent,
        relative_humidity_2m: time.map(() => 80),
        dew_point_2m: time.map(() => 24),
        wet_bulb_temperature_2m: opts.wetBulb,
        uv_index: time.map(() => 8),
        is_day: time.map(() => 1),
        weather_code: time.map(() => 0),
      },
      daily: {
        time: opts.dates,
        apparent_temperature_max: opts.dailyApparentMax,
        temperature_2m_max: opts.dailyApparentMax.map((v) => v - 5),
        uv_index_max: opts.dailyApparentMax.map(() => 9),
      },
    }),
  };
};

beforeEach(() => ssrFetch.mockReset());

describe("getHeatStressDirect — eine Leiter fuer Stunden und Tage", () => {
  it("stuft den Tag nach dem Maximum seiner Stunden ein, nicht nach der gefuehlten Temperatur allein", async () => {
    // Genau der Dubai-Fall: gefuehlt 43 °C (Ersatzrechnung waere 4 = extrem),
    // Nassthermometer bis 29 °C (= 3, sehr hoch).
    ssrFetch.mockResolvedValue(body({
      wetBulb: [27, 27, 28, 29, 29, 28],
      apparent: [37, 38, 41, 43, 43, 40],
      dates: ["2026-07-16"],
      dailyApparentMax: [43],
    }));
    const d = await getHeatStressDirect(25.2, 55.3);
    expect(heatStressLevel(null, 43), "die alte Ersatzrechnung sagte hier 'extrem'").toBe(4);
    expect(Math.max(...d.hours.map((h) => h.level))).toBe(3);
    expect(d.days[0].level, "der Tag folgt seinen Stunden").toBe(3);
  });

  it("faellt auf die gefuehlte Temperatur zurueck, wo eine Tageszeile gar keine Stunden hat", async () => {
    ssrFetch.mockResolvedValue(body({
      wetBulb: [24, 24, 24],
      apparent: [30, 31, 30],
      dates: ["2026-07-16", "2026-07-20"],
      dailyApparentMax: [31, 42],
    }));
    const d = await getHeatStressDirect(25.2, 55.3);
    expect(d.days[0].level).toBe(1); // aus den Stunden (Nassthermometer 24 °C)
    expect(d.days[1].level).toBe(heatStressLevel(null, 42)); // keine Stunden → Ersatzrechnung
  });

  it("laesst die uebrigen Tageswerte unberuehrt", async () => {
    ssrFetch.mockResolvedValue(body({
      wetBulb: [26, 26], apparent: [35, 36], dates: ["2026-07-16"], dailyApparentMax: [36],
    }));
    const d = await getHeatStressDirect(25.2, 55.3);
    expect(d.days[0].apparentMaxC).toBe(36);
    expect(d.days[0].uvMax).toBe(9);
  });
});
