import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

/**
 * ── `TIMEOUT_MS = 6000` war keine Wanduhr ─────────────────────────────────────────────────────
 *
 * Jede SEO-Seite laeuft durch diesen Client: Ortsaufloesung, Top-N, Nachbarorte, Hub-Listen,
 * `looseCitySlug` ~16x je best-time-Render. Die 6 s standen ausschliesslich in einem
 * `AbortSignal`, das in ein `fetch` mit `next: { revalidate }` gereicht wurde — und dieses `fetch`
 * ist Nexts Ersatz, der erst auf `incrementalCache.lock` und `incrementalCache.get` wartet und die
 * Anfrage danach stellt (belegt in src/isr-path-wedge.test.ts). Der Deckel galt also fuer die
 * Netzzeit, nicht fuer den Aufruf.
 *
 * Hier steht ein `fetch`, das haengt und das Signal IGNORIERT — das ist genau Nexts Vorlauf. Am
 * alten Code lief `get()` dann unbegrenzt und nahm, ueber Nexts Batcher je Pfad, die ganze Route
 * dieser Replica mit. Jetzt faellt es in die Rueckfallebene, die es seit immer hat: `null` fuer
 * die Listen-Leser, `PlaceStoreUnavailableError` fuer die strikte Aufloesung.
 */

const ORIGIN = "http://places.test";

async function loadPlaces() {
  vi.resetModules();
  vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", ORIGIN);
  vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "test-token");
  return import("./places");
}

/** Haengt und reagiert NICHT auf das Signal — Nexts Cache-Vorlauf, nicht unser Socket. */
const hangsIgnoringSignal = () => new Promise<Response>(() => {});

beforeEach(() => vi.unstubAllEnvs());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("places.get — die Frist deckt den GANZEN Aufruf", () => {
  it("ein bester-Fall-Leser endet mit null statt zu haengen", async () => {
    vi.stubGlobal("fetch", vi.fn(hangsIgnoringSignal));
    const { topCitiesOf, TIMEOUT_MS } = await loadPlaces();
    const t0 = Date.now();
    await expect(topCitiesOf("GB", 30)).resolves.toBeNull();
    const dt = Date.now() - t0;
    // Am alten Code: nie. Jetzt: an der erklaerten Frist, mit Luft fuer den Testlauf.
    expect(dt).toBeLessThan(TIMEOUT_MS + 3000);
  }, 20_000);

  it("die strikte Aufloesung endet mit PlaceStoreUnavailableError, nicht mit einem 404", async () => {
    // Das ist der Grund, warum die Frist hier ueberhaupt greifen MUSS: haengt der Aufruf, kommt
    // nie eine Antwort; faellt er in null, baut die Ortsseite daraus ein hartes 404 auf eine
    // existierende Stadt. Nur der Fehler sagt dem Crawler "komm wieder".
    vi.stubGlobal("fetch", vi.fn(hangsIgnoringSignal));
    const { resolveCity, PlaceStoreUnavailableError, TIMEOUT_MS } = await loadPlaces();
    const t0 = Date.now();
    await expect(resolveCity(["united-kingdom", "london"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
    expect(Date.now() - t0).toBeLessThan(TIMEOUT_MS + 3000);
  }, 20_000);

  it("auch ein haengender RUMPF endet — er liegt bei einem revalidate-fetch an Nexts tee()", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({
      ok: true,
      status: 200,
      json: () => new Promise(() => {}), // Kopfzeilen da, Rumpf nie
    }) as unknown as Response));
    const { topCitiesOf, TIMEOUT_MS } = await loadPlaces();
    const t0 = Date.now();
    await expect(topCitiesOf("GB", 30)).resolves.toBeNull();
    expect(Date.now() - t0).toBeLessThan(TIMEOUT_MS + 3000);
  }, 20_000);

  it("eine rechtzeitige Antwort geht unveraendert durch", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([{ name: "London", countryCode: "GB", lat: 51.5, lon: -0.1, pop: 8_900_000 }]), { status: 200 })));
    const { topCitiesOf } = await loadPlaces();
    await expect(topCitiesOf("GB", 1)).resolves.toMatchObject([{ name: "London" }]);
  });
});
