import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * DIE WIEDERHOLUNG MUSS AUCH EINE SEIN.
 *
 * `ssrFetch` reicht `next: { revalidate }` an Next durch, und Next legt damit AUCH eine
 * Fehlantwort ab: eine 429 wird fuer das ganze Fenster ausgeliefert, ohne dass noch eine
 * Anfrage hinausgeht. Bei `geocodeDirect` sind das 86.400 Sekunden.
 *
 * Die drei Versuche in der Schleife trafen bisher alle DIESELBE Adresse — also denselben
 * Eintrag. Nach dem ersten 429 holte keiner von ihnen mehr Daten; `geocodeDirect` gab einen
 * Tag lang [] zurueck, die Ortsseiten riefen notFound(), und die ISR legte diese 404
 * ihrerseits ab. Gemessen am 20.09.2026: /api/geocode?q=marburg antwortete 200, waehrend
 * /de/weather/germany/marburg ueber Stunden 404 blieb.
 *
 * Dieser Waechter haelt beide Haelften der Korrektur: eine eigene Adresse je Versuch UND eine
 * kurze Frist fuer die Wiederholung.
 */

const ssrFetch = vi.fn();
vi.mock("@/lib/server/upstream", () => ({ ssrFetch: (...a: unknown[]) => ssrFetch(...a) }));
vi.mock("@/app/api/_metno", () => ({
  fetchMetNoForecast: vi.fn(), fetchMetNoBriefs: vi.fn(), fetchMetNoBriefsSparse: vi.fn(),
}));

import { geocodeDirect } from "./forecast-server";

const okGeo = () => ({
  ok: true,
  headers: new Headers(),
  json: async () => ({
    results: [
      { id: 1, name: "Marburg", latitude: 50.8, longitude: 8.77, country: "Germany", country_code: "DE" },
    ],
  }),
});

beforeEach(() => ssrFetch.mockReset());

describe("geocodeDirect — jede Wiederholung holt wirklich neu", () => {
  it("fragt beim sauberen ersten Versuch genau einmal", async () => {
    ssrFetch.mockResolvedValue(okGeo());
    const r = await geocodeDirect("marburg");
    expect(r).toHaveLength(1);
    expect(ssrFetch).toHaveBeenCalledTimes(1);
  });

  it("gibt jedem Versuch nach einem 429 eine EIGENE Adresse", async () => {
    ssrFetch.mockResolvedValueOnce({ ok: false, status: 429, headers: new Headers() }).mockResolvedValueOnce(okGeo());
    const r = await geocodeDirect("marburg");
    expect(r).toHaveLength(1);

    const [ersteUrl] = ssrFetch.mock.calls[0] as [string, unknown];
    const [zweiteUrl] = ssrFetch.mock.calls[1] as [string, unknown];
    // Gleiche Adresse hiesse: gleicher Eintrag in Nexts Zwischenspeicher, also dieselbe
    // gespeicherte 429 noch einmal — eine Wiederholung, die nichts wiederholt.
    expect(zweiteUrl).not.toBe(ersteUrl);
    expect(zweiteUrl).toContain("_retry=1");
    // Und die Abfrage selbst muss dieselbe bleiben, sonst sucht der zweite Versuch etwas
    // anderes als der erste.
    expect(zweiteUrl).toContain("name=marburg");
  });

  it("schreibt die Antwort eines Wiederholversuchs nicht fuer einen Tag fest", async () => {
    ssrFetch.mockResolvedValueOnce({ ok: false, status: 429, headers: new Headers() }).mockResolvedValueOnce(okGeo());
    await geocodeDirect("marburg");

    const ersteOpts = (ssrFetch.mock.calls[0] as [string, { revalidate: number }])[1];
    const zweiteOpts = (ssrFetch.mock.calls[1] as [string, { revalidate: number }])[1];
    expect(ersteOpts.revalidate).toBe(86400);
    // Die Wiederholung existiert, WEIL die erste Antwort ein Fehler war — nichts daran soll
    // haften bleiben.
    expect(zweiteOpts.revalidate).toBeLessThanOrEqual(300);
  });

  it("wiederholt auch einen Wurf (offener Schalter / Zeitueberschreitung)", async () => {
    ssrFetch.mockRejectedValueOnce(new Error("circuit_open")).mockResolvedValueOnce(okGeo());
    const r = await geocodeDirect("marburg");
    expect(r).toHaveLength(1);
    expect(ssrFetch).toHaveBeenCalledTimes(2);
  });

  it("gibt eine saubere 200 ohne Treffer SOFORT zurueck — das ist keine Stoerung", async () => {
    // Ein unbekannter Ort ist eine Antwort, kein Fehler. Ihn zu wiederholen kostet nur Zeit,
    // und die echten 404er sollen schnell bleiben.
    ssrFetch.mockResolvedValue({ ok: true, headers: new Headers(), json: async () => ({ results: [] }) });
    const r = await geocodeDirect("gibtesnicht");
    expect(r).toEqual([]);
    expect(ssrFetch).toHaveBeenCalledTimes(1);
  });
});
