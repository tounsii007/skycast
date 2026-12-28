import { describe, it, expect, vi, beforeEach } from "vitest";

// Der gedeckelte Geocode-Weg (resolveCityGeocodeCapped), der NUR laeuft, wenn der Ortsspeicher
// bereits als unerreichbar feststeht — an einer Stelle also, an der heute ein HTTP 500 steht.
//
// Gemessen in der Nacht zum 08.10.2026: 1.181 x PlaceStoreUnavailableError in zehn Minuten, davon
// 775 als HTTP 500 auf Ortsseiten. Betreiberentscheidung vom 10.10.2026: lieber eine echte Seite
// aus schwaecherer Quelle als ein Serverfehler.
//
// WAS DIESE DATEI ZUSICHERT, und warum jede einzelne Zeile hier steht:
//
//   1. GENAU EINE Abfrage. Die erste, zurueckgenommene Fassung desselben Tages liess die
//      bestehenden Stufen weiterlaufen und verdreifachte die Versuchssaetze gegen den Dienst, der
//      gerade zusammenbrach. Eine Obergrenze, die niemand nachzaehlt, ist keine.
//   2. KEIN Ortsspeicher. Er ist der Grund, warum dieser Weg ueberhaupt laeuft.
//   3. KEIN landloser Treffer. Ohne Landsegment ist ein Welttreffer unbeschraenkt — genau so
//      landete "/weather/marburg" einmal in Australien.
//   4. KEIN unplausibler Treffer. Das Land allein reicht nicht; der Name muss im Slug
//      wiedererkennbar sein.
//   5. NIEMALS werfen. Ein Fehler hier muesste sonst vom Aufrufer zu einem 404 verarbeitet
//      werden — und ein 404 sagt Google, die Seite existiere nicht.

const geocodeDirect = vi.fn();
const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();

vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));
// Der Ortsspeicher wird mitgemockt, damit Zusage 2 BEWEISBAR ist: ein Aufruf hier waere ein
// Treffer auf dem Zaehler, nicht nur eine Behauptung im Kommentar.
vi.mock("@/lib/db/seo", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});

import { resolveCityGeocodeCapped } from "./resolve-city-server";

const hit = (over: Partial<{ name: string; countryCode: string; population: number }> = {}) => ({
  name: "Kielce", countryCode: "PL", latitude: 50.87, longitude: 20.63, population: 194_852, ...over,
});

beforeEach(() => {
  geocodeDirect.mockReset().mockResolvedValue([]);
  resolveCityDb.mockReset();
  topCitiesOf.mockReset().mockResolvedValue([]);
});

describe("resolveCityGeocodeCapped — eine Abfrage, kein Ortsspeicher, nie ein Wurf", () => {
  it("loest einen plausiblen Treffer im richtigen Land auf — mit GENAU EINER Abfrage", async () => {
    geocodeDirect.mockResolvedValue([hit()]);
    await expect(resolveCityGeocodeCapped(["poland", "kielce"])).resolves.toEqual({
      name: "Kielce", countryCode: "PL", lat: 50.87, lon: 20.63, pop: 194_852,
    });
    // DIE Zusage, um die es geht. resolveCityServer probiert bis zu sechs Schreibweisen in zwei
    // Sprachen; hier ist eine erlaubt, und zwar Englisch.
    expect(geocodeDirect).toHaveBeenCalledTimes(1);
    expect(geocodeDirect).toHaveBeenCalledWith("kielce", "en");
  });

  it("fasst den Ortsspeicher NICHT an — er ist der Grund, warum dieser Weg laeuft", async () => {
    geocodeDirect.mockResolvedValue([hit()]);
    await resolveCityGeocodeCapped(["poland", "kielce"]);
    expect(resolveCityDb).not.toHaveBeenCalled();
    expect(topCitiesOf).not.toHaveBeenCalled();
  });

  it("nimmt OHNE Landsegment gar keinen Treffer — und fragt dafuer auch nicht", async () => {
    geocodeDirect.mockResolvedValue([hit({ name: "Marburg", countryCode: "AU" })]);
    await expect(resolveCityGeocodeCapped(["marburg"])).resolves.toBeNull();
    // Der frueheste Ausstieg: kein Landsegment heisst, es gibt nichts zum Einschraenken, also
    // wird das Netz gar nicht erst beruehrt.
    expect(geocodeDirect).not.toHaveBeenCalled();
  });

  it("verwirft einen Treffer im FALSCHEN Land", async () => {
    geocodeDirect.mockResolvedValue([hit({ name: "Kielce", countryCode: "US" })]);
    await expect(resolveCityGeocodeCapped(["poland", "kielce"])).resolves.toBeNull();
  });

  it("verwirft einen Treffer, dessen Name im Slug nicht wiedererkennbar ist", async () => {
    // Richtiges Land, aber Open-Meteo antwortet mit etwas ganz anderem — die zweite Pruefung
    // (geocodeHitMatchesSlug) ist genau dafuer da und darf nicht wegoptimiert werden.
    geocodeDirect.mockResolvedValue([hit({ name: "Warszawa", countryCode: "PL" })]);
    await expect(resolveCityGeocodeCapped(["poland", "kielce"])).resolves.toBeNull();
  });

  it("gibt null zurueck, wenn der Geocode WIRFT — niemals einen Fehler nach oben", async () => {
    geocodeDirect.mockRejectedValue(new Error("open-meteo 429"));
    await expect(resolveCityGeocodeCapped(["poland", "kielce"])).resolves.toBeNull();
  });

  it("gibt null zurueck, wenn die Frist reisst — die Wanduhr deckelt, nicht die Netzfrist", async () => {
    // `geocodeDirect` wiederholt intern (GEOCODE_TRIES, Vorgabe 3, mit Backoff). Nur eine Uhr
    // UEBER dem ganzen Aufruf begrenzt die Summe — die Lehre aus „AbortSignal ist keine Wanduhr".
    geocodeDirect.mockImplementation(() => new Promise((r) => setTimeout(() => r([hit()]), 5_000)));
    const started = Date.now();
    await expect(resolveCityGeocodeCapped(["poland", "kielce"], 120)).resolves.toBeNull();
    expect(Date.now() - started).toBeLessThan(2_000);
  });

  it("gibt null zurueck, wenn der Geocode nichts findet", async () => {
    geocodeDirect.mockResolvedValue([]);
    await expect(resolveCityGeocodeCapped(["poland", "definitiv-kein-ort"])).resolves.toBeNull();
    expect(geocodeDirect).toHaveBeenCalledTimes(1);
  });

  it("nimmt auch die dreisegmentige Form (Land/Region/Ort) — der Ort ist das LETZTE Segment", async () => {
    geocodeDirect.mockResolvedValue([hit({ name: "Friedberg", countryCode: "DE" })]);
    await expect(resolveCityGeocodeCapped(["germany", "hesse", "friedberg"])).resolves.toMatchObject({
      name: "Friedberg", countryCode: "DE",
    });
    expect(geocodeDirect).toHaveBeenCalledWith("friedberg", "en");
  });
});
