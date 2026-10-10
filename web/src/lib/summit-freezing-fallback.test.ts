import { describe, it, expect, vi, beforeEach } from "vitest";

// Der Nachschlag fuer den Gefrierpunkt (summit-server.freezingLevelFallback, ueber
// getSummitDirect geprueft).
//
// WARUM ES IHN GIBT, gemessen am 10.10.2026 gegen die Open-Meteo-API: in Skandinavien waehlt
// `best_match` das MET-Norway-Modell, und das fuehrt `freezing_level_height` NICHT — es antwortet
// `null` mit der Einheit "undefined".
//
//     Norwegen, Schweden, Finnland     12 von 12 FEHLEN
//     Island                            3 von 3 vorhanden
//     Kontrollgruppe aus 12 Laendern   12 von 12 vorhanden
//
// `hasSummitData` verlangt einen endlichen freezingLevelM, also standen 36 von 1.550 Gipfeln
// dauerhaft auf noindex — 180 Sitemap-URLs ueber die fuenf Berg-Sitemaps, darunter Galdhoepiggen
// und Kebnekaise.
//
// DIE VIER ZUSAGEN, und die dritte ist die, um die es fachlich geht:
//   1. Liefert das Hauptmodell einen Wert, wird NICHT nachgeschlagen (keine unnoetige Last).
//   2. Liefert es keinen, wird genau EINE Zusatzabfrage gemacht — und nur fuer diese Variable.
//   3. Der Wert wird als aus einem ANDEREN Modell stammend AUSGEWIESEN (`freezingLevelModel`).
//      Ohne das waere es eine stille Vermischung der Datenherkunft.
//   4. Scheitert der Nachschlag, bleibt es beim alten Zustand — er darf die Seite nie mitnehmen.

const ssrFetch = vi.fn();
vi.mock("@/lib/server/upstream", () => ({ ssrFetch: (...a: unknown[]) => ssrFetch(...a) }));
vi.mock("@/app/api/_upstream", () => ({
  OM: { forecast: "https://api.open-meteo.com/v1/forecast" },
  applyOpenMeteoKey: (u: string) => u,
}));

import { getSummitDirect } from "./summit-server";

const MT = { lat: 61.6361, lon: 8.3126, summitM: 2469, tier: 2 as const };

/** Eine Hauptantwort in der Form, die getSummitDirect erwartet — mit oder ohne Gefrierpunkt. */
function mainPayload(freezing: number | null) {
  const times = Array.from({ length: 48 }, (_, i) => `2026-10-10T${String(i % 24).padStart(2, "0")}:00`);
  const num = (v: number) => times.map(() => v);
  return {
    elevation: 2387,
    timezone: "GMT",
    current: { time: times[0], freezing_level_height: freezing, temperature_2m: -3 },
    hourly: {
      time: times,
      temperature_2m: num(-3), wind_speed_10m: num(20), wind_gusts_10m: num(30),
      precipitation: num(0), precipitation_probability: num(10), snowfall: num(0),
      cloud_cover: num(40), visibility: num(30000), uv_index: num(1),
      relative_humidity_2m: num(70), weather_code: num(1), is_day: num(1),
      freezing_level_height: times.map(() => freezing),
      snow_depth: num(0.5), apparent_temperature: num(-6),
    },
    daily: {
      time: ["2026-10-10", "2026-10-11", "2026-10-12", "2026-10-13"],
      sunrise: ["2026-10-10T06:00", "2026-10-11T06:00", "2026-10-12T06:00", "2026-10-13T06:00"],
      sunset: ["2026-10-10T18:00", "2026-10-11T18:00", "2026-10-12T18:00", "2026-10-13T18:00"],
      temperature_2m_max: [1, 1, 1, 1], temperature_2m_min: [-5, -5, -5, -5],
      apparent_temperature_max: [0, 0, 0, 0], apparent_temperature_min: [-8, -8, -8, -8],
      precipitation_sum: [0, 0, 0, 0], precipitation_probability_max: [10, 10, 10, 10],
      snowfall_sum: [0, 0, 0, 0], weather_code: [1, 1, 1, 1],
      wind_gusts_10m_max: [30, 30, 30, 30], uv_index_max: [1, 1, 1, 1],
    },
  };
}

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

beforeEach(() => ssrFetch.mockReset());

describe("Gefrierpunkt-Nachschlag — nur im Ausfall, und immer ausgewiesen", () => {
  it("schlaegt NICHT nach, wenn das Hauptmodell einen Wert liefert", async () => {
    ssrFetch.mockResolvedValueOnce(ok(mainPayload(1450)));
    const d = await getSummitDirect(MT);
    expect(d.now.freezingLevelM).toBe(1450);
    // Die Herkunft bleibt leer: der Wert kam aus demselben Modell wie der Rest der Seite.
    expect(d.now.freezingLevelModel).toBeNull();
    expect(ssrFetch).toHaveBeenCalledTimes(1);
  });

  it("schlaegt bei null GENAU EINMAL nach und weist das Modell aus", async () => {
    ssrFetch
      .mockResolvedValueOnce(ok(mainPayload(null)))
      .mockResolvedValueOnce(ok({ current: { freezing_level_height: 1450 } }));
    const d = await getSummitDirect(MT);
    expect(d.now.freezingLevelM).toBe(1450);
    // DIE Zusage, um die es fachlich geht.
    expect(d.now.freezingLevelModel).toBe("icon_seamless");
    expect(ssrFetch).toHaveBeenCalledTimes(2);
    const url = String(ssrFetch.mock.calls[1][0]);
    expect(url).toContain("models=icon_seamless");
    // Nur DIESE eine Variable — kein zweiter voller Satz.
    expect(url).toContain("current=freezing_level_height");
    expect(url).not.toContain("hourly=");
    expect(url).not.toContain("daily=");
  });

  it("liest auch die mit dem Modellnamen suffixierte Schreibweise", async () => {
    // Open-Meteo haengt bei explizitem `models=` den Namen an das Feld an — je nach
    // Endpunktfassung mit oder ohne. Nur eine Schreibweise zu lesen liesse den Nachschlag
    // still auf null fallen, und der Defekt saehe aus wie vorher.
    ssrFetch
      .mockResolvedValueOnce(ok(mainPayload(null)))
      .mockResolvedValueOnce(ok({ current: { freezing_level_height_icon_seamless: 1380 } }));
    const d = await getSummitDirect(MT);
    expect(d.now.freezingLevelM).toBe(1380);
    expect(d.now.freezingLevelModel).toBe("icon_seamless");
  });

  it("nimmt die Seite nicht mit, wenn der Nachschlag scheitert", async () => {
    ssrFetch
      .mockResolvedValueOnce(ok(mainPayload(null)))
      .mockRejectedValueOnce(new Error("open-meteo 429"));
    const d = await getSummitDirect(MT);
    // Zustand wie vorher: kein Wert, keine Herkunft, kein Wurf.
    expect(d.now.freezingLevelM).toBeNull();
    expect(d.now.freezingLevelModel).toBeNull();
    expect(d.now.summitTempC).not.toBeNull();
  });

  it("nimmt die Seite auch bei einer non-ok-Antwort nicht mit", async () => {
    ssrFetch
      .mockResolvedValueOnce(ok(mainPayload(null)))
      .mockResolvedValueOnce({ ok: false, status: 503, json: async () => ({}) });
    const d = await getSummitDirect(MT);
    expect(d.now.freezingLevelM).toBeNull();
    expect(d.now.freezingLevelModel).toBeNull();
  });

  it("die Schneefallgrenze folgt dem nachgeschlagenen Wert", async () => {
    // snowLineM wird aus freezingLevelM abgeleitet — ohne diese Zusage koennte der Nachschlag
    // den einen Wert fuellen und den davon abhaengigen leer lassen.
    ssrFetch
      .mockResolvedValueOnce(ok(mainPayload(null)))
      .mockResolvedValueOnce(ok({ current: { freezing_level_height: 1450 } }));
    const d = await getSummitDirect(MT);
    expect(d.now.snowLineM).toBe(1250);
  });
});
