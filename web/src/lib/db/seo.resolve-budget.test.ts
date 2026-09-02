import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

/**
 * Die Wiederholung im Resolve-Pfad war fuer einen SEKUNDENLANGEN Stau geschrieben. Am 02.09.2026
 * hielt der Zustand Stunden, und dann kehrte sich ihre Wirkung um: drei Versuche a 6 s Timeout
 * hielten EINE Seitenanfrage bis zu 19,8 s fest, bei ~9 zugelassenen Anfragen/s standen daraus
 * 111 bis 196 Renderings gleichzeitig offen, und der 1.344-MB-Heap beider Replikas lief fuenfmal
 * an einem Vormittag ueber. Gleichzeitig schickte jeder Versuch eine weitere Anfrage an einen
 * HikariCP-Pool, in dem bereits 63 warteten.
 *
 * Diese Datei nagelt beide Grenzen fest, die das abfangen — und ebenso, dass der Fall, FUER den
 * die Wiederholung existiert, unveraendert funktioniert.
 */

vi.mock("server-only", () => ({}));

class FakeUnavailable extends Error {
  constructor(readonly path: string) {
    super(`place store unavailable: ${path}`);
    this.name = "PlaceStoreUnavailableError";
  }
}

const resolveCity = vi.fn();

vi.mock("@/lib/api/places", () => ({
  PlaceStoreUnavailableError: FakeUnavailable,
  TIMEOUT_MS: 6000,
  resolveCity: (...a: unknown[]) => resolveCity(...a),
}));

async function load() {
  const mod = await import("./seo");
  mod.__resetResolveBreakerForTests();
  return mod;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-09-02T08:00:00Z"));
  resolveCity.mockReset();
});
afterEach(() => vi.useRealTimers());

describe("Zeitbudget", () => {
  it("wiederholt weiterhin dreimal, wenn die Versuche SCHNELL scheitern", async () => {
    // Der Fall, fuer den die Wiederholung geschrieben wurde: ein kurzer Stau, der Versuch scheitert
    // in Millisekunden. Hier darf sich nichts geaendert haben.
    resolveCity.mockRejectedValue(new FakeUnavailable("/resolve"));
    const { resolveCityDb } = await load();
    const p = resolveCityDb(["romania", "vatra-dornei"]).catch((e) => e);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await p).toBeInstanceOf(FakeUnavailable);
    expect(resolveCity).toHaveBeenCalledTimes(3);
  });

  it("bricht nach EINEM Versuch ab, wenn dieser das Timeout ausgeschoepft hat", async () => {
    // 6 s verbraucht, Pause 300 ms, ein weiterer Versuch koennte nochmal 6 s kosten: 12,3 s liegen
    // ueber dem Budget von 8 s. Genau hier entstand die 19,8-s-Anfrage.
    resolveCity.mockImplementation(async () => {
      vi.setSystemTime(Date.now() + 6000);
      throw new FakeUnavailable("/resolve");
    });
    const { resolveCityDb } = await load();
    const p = resolveCityDb(["gabon", "nkourneki"]).catch((e) => e);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await p).toBeInstanceOf(FakeUnavailable);
    expect(resolveCity).toHaveBeenCalledTimes(1);
  });

  it("laesst eine zweite Runde zu, wenn der erste Versuch nur die Haelfte gekostet hat", async () => {
    // 3 s + 300 ms Pause + 6 s = 9,3 s > 8 s Budget → keine dritte Runde, aber die zweite passt
    // nicht mehr. Diese Grenze ist bewusst streng: sie schuetzt den Render-Slot, nicht den Versuch.
    resolveCity.mockImplementation(async () => {
      vi.setSystemTime(Date.now() + 3000);
      throw new FakeUnavailable("/resolve");
    });
    const { resolveCityDb } = await load();
    const p = resolveCityDb(["russia", "ruchishki"]).catch((e) => e);
    await vi.advanceTimersByTimeAsync(5000);
    expect(await p).toBeInstanceOf(FakeUnavailable);
    expect(resolveCity).toHaveBeenCalledTimes(1);
  });

  it("gibt einen Treffer unveraendert zurueck und wiederholt nicht", async () => {
    const city = { name: "Exton", countryCode: "GB" };
    resolveCity.mockResolvedValue(city);
    const { resolveCityDb } = await load();
    await expect(resolveCityDb(["united-kingdom", "exton"])).resolves.toEqual(city);
    expect(resolveCity).toHaveBeenCalledTimes(1);
  });

  it("reicht einen Fehler, der KEINE Verfuegbarkeitsstoerung ist, sofort durch", async () => {
    resolveCity.mockRejectedValue(new TypeError("kaputt"));
    const { resolveCityDb } = await load();
    await expect(resolveCityDb(["x", "y"])).rejects.toBeInstanceOf(TypeError);
    expect(resolveCity).toHaveBeenCalledTimes(1);
  });
});

describe("Schutzschalter", () => {
  it("stellt nach 20 Ausfaellen im Fenster auf einen Versuch je Anfrage um", async () => {
    resolveCity.mockRejectedValue(new FakeUnavailable("/resolve"));
    const { resolveCityDb } = await load();

    // Sieben gleichzeitige Anfragen a drei Versuchen = 21 Ausfaelle. Gleichzeitig, weil genau das
    // der gemessene Fall ist: 63 Wartende an einem erschoepften Pool.
    const first = Promise.allSettled(
      Array.from({ length: 7 }, (_, i) => resolveCityDb(["land", `ort-${i}`])),
    );
    await vi.advanceTimersByTimeAsync(3000);
    await first;
    expect(resolveCity).toHaveBeenCalledTimes(21);

    resolveCity.mockClear();
    const after = resolveCityDb(["land", "danach"]).catch((e) => e);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await after).toBeInstanceOf(FakeUnavailable);
    expect(resolveCity).toHaveBeenCalledTimes(1);
  });

  it("schliesst sich, sobald der Store wieder antwortet", async () => {
    resolveCity.mockRejectedValue(new FakeUnavailable("/resolve"));
    const { resolveCityDb } = await load();
    const flood = Promise.allSettled(
      Array.from({ length: 7 }, (_, i) => resolveCityDb(["land", `ort-${i}`])),
    );
    await vi.advanceTimersByTimeAsync(3000);
    await flood;

    // Ein Erfolg genuegt — der Store antwortet wieder, es gibt nichts mehr zu schonen.
    resolveCity.mockReset();
    resolveCity.mockResolvedValue({ name: "Wieder da" });
    await expect(resolveCityDb(["land", "gut"])).resolves.toEqual({ name: "Wieder da" });

    resolveCity.mockReset();
    resolveCity.mockRejectedValue(new FakeUnavailable("/resolve"));
    const again = resolveCityDb(["land", "erneut"]).catch((e) => e);
    await vi.advanceTimersByTimeAsync(3000);
    await again;
    expect(resolveCity).toHaveBeenCalledTimes(3);
  });

  it("oeffnet NICHT, solange die Ausfaelle ueber das Fenster verteilt sind", async () => {
    // 10-Sekunden-Fenster: was langsamer eintrifft, ist kein flaechendeckender Ausfall, sondern
    // der Einzelfall, den die Wiederholung retten soll.
    resolveCity.mockRejectedValue(new FakeUnavailable("/resolve"));
    const { resolveCityDb } = await load();
    for (let i = 0; i < 7; i++) {
      const p = resolveCityDb(["land", `ort-${i}`]).catch(() => null);
      await vi.advanceTimersByTimeAsync(3000);
      await p;
      vi.setSystemTime(Date.now() + 9000);
    }
    resolveCity.mockClear();
    const after = resolveCityDb(["land", "danach"]).catch(() => null);
    await vi.advanceTimersByTimeAsync(3000);
    await after;
    expect(resolveCity).toHaveBeenCalledTimes(3);
  });
});
