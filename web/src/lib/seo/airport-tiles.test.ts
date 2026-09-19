// WAECHTER: eine Kachel zeigt keinen nackten Strich.
//
// Befund vom 19.09.2026 auf /de/airport-weather: bei einzelnen Flughaefen stand „Sicht —".
// Nachgemessen an der Quelle: sie HAT den Wert — Frankfurt 33 km, Muenchen 30 km, Wien 40 km,
// aus drei von fuenf Modellen (ECMWF und GEM fuehren keine Sicht). Er fehlt erst bei uns, und
// zwar genau dann, wenn die Ausweichquelle MET Norway geantwortet hat, deren Produkt keine
// Sicht kennt. Das ist voruebergehend und deshalb am Bildschirm nicht auf Zuruf zu zeigen —
// also steht es hier.
//
// Der zweite, schwerere Teil desselben Befunds: ohne Sichtwert rechnet die Kachel mit ZEHN
// MEILEN weiter (`visSm = … : 10`), und die Flugkategorie daneben beruht dann allein auf der
// Wolkenuntergrenze. Ein Leser sah einen Strich und ein rundes „VFR" und konnte nicht wissen,
// dass die zweite Angabe die erste gar nicht benutzt hat.
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Airport } from "./airports";

const getForecastCached = vi.hoisted(() => vi.fn());
const timezoneForCoords = vi.hoisted(() => vi.fn());
vi.mock("@/lib/seo/air-cached", () => ({ getForecastCached, timezoneForCoords }));

import { airportTiles } from "./airport-tiles";
import { apStr } from "./airport-locales";
import { SEO_LANGS } from "./i18n-seo";

const FRA = { iata: "FRA", name: "Frankfurt", countryCode: "DE", lat: 50.03, lon: 8.57 } as unknown as Airport;

/** Eine Vorhersage, wie der Mapper sie liefert — `visibility` ist der einzige Stellhebel. */
const forecast = (visibility: number) => ({
  current: {
    time: "2026-09-19T12:00", temperature: 18, apparentTemperature: 18, weatherCode: 0, isDay: true,
    windSpeed: 12, windDirection: 270, windGusts: 20, humidity: 60, pressure: 1015,
    precipitation: 0, cloudCover: 30, uvIndex: 3, visibility,
  },
  // hasForecastData() verlangt sechs brauchbare Stunden und drei Tage — weniger, und die
  // Kachel faellt heraus, bevor der Sichtwert ueberhaupt gelesen wird.
  hourly: Array.from({ length: 8 }, (_, i) => ({ time: `2026-09-19T${String(12 + i).padStart(2, "0")}:00`, temperature: 18, weatherCode: 0 })),
  daily: Array.from({ length: 4 }, (_, i) => ({ date: `2026-09-${19 + i}`, tempMax: 20, tempMin: 10, weatherCode: 0 })),
  timezone: "Europe/Berlin",
});

beforeEach(() => {
  timezoneForCoords.mockReset().mockResolvedValue("Europe/Berlin");
  getForecastCached.mockReset();
});

const visFact = (t: { facts: Array<{ label: string; value: string; note?: string; missing?: boolean }> }, lang: string) =>
  t.facts.find((f) => f.label === apStr(lang, "factVisibility"))!;

describe("airportTiles", () => {
  it("nennt die Sicht, wenn die Quelle sie liefert", async () => {
    getForecastCached.mockResolvedValue(forecast(33340));
    const [tile] = await airportTiles([FRA], "de", "");
    const f = visFact(tile, "de");
    expect(f.value).toContain("33");
    expect(f.missing).toBeFalsy();
    expect(f.note).toBeUndefined();
  });

  it("benennt die Luecke, statt einen Strich zu zeigen", async () => {
    getForecastCached.mockResolvedValue(forecast(0));
    const [tile] = await airportTiles([FRA], "de", "");
    const f = visFact(tile, "de");
    expect(f.value, "immer noch ein nackter Strich").not.toBe("—");
    expect(f.value).toBe(apStr("de", "factVisibilityNone"));
    expect(f.missing).toBe(true);
    // Und die Erklaerung haengt dran — ohne sie waere der Platzhalter nur ein hoeflicherer Strich.
    expect(f.note, "ohne Begruendung").toBe(apStr("de", "visibilityNoneNote"));
  });

  it("zeigt in KEINER Sprache und in keinem Feld einen nackten Strich", async () => {
    for (const vis of [0, 33340]) {
      getForecastCached.mockResolvedValue(forecast(vis));
      for (const lang of ["en", ...SEO_LANGS]) {
        const [tile] = await airportTiles([FRA], lang as never, "");
        for (const f of tile.facts) {
          expect(f.value.trim(), `${lang} ${f.label} (visibility=${vis})`).not.toMatch(/^[—–-]$/);
          expect(f.value.trim().length, `${lang} ${f.label} leer`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("uebersetzt Platzhalter und Begruendung in jede Sprache", async () => {
    for (const lang of SEO_LANGS) {
      const none = apStr(lang, "factVisibilityNone");
      const note = apStr(lang, "visibilityNoneNote");
      const gusts = apStr(lang, "gustsNone");
      for (const [k, v] of [["factVisibilityNone", none], ["visibilityNoneNote", note], ["gustsNone", gusts]]) {
        expect(v.length, `${lang}.${k} fehlt`).toBeGreaterThan(2);
        expect(v, `${lang}.${k} ist noch Englisch`).not.toBe(apStr("en", k as string));
      }
    }
  });
});
