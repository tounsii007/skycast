// @vitest-environment jsdom
/**
 * DIE UEBERSICHT FRIERT NICHT AUF DEM VERLAUF EIN.
 *
 * Der gemeldete Fall (21.09.2026, Tunis/Rabat): beim ersten Besuch eines Ortes antwortet die
 * Bildroute sofort mit dem Wetterverlauf und sucht im Hintergrund. Der Haken fragte genau
 * EINMAL — das Foto, das Sekunden spaeter bereitlag, kam nie an. Gemessen: nach 54 s
 * antwortete die Route mit `photo`, die Seite zeigte weiter den Verlauf.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act, cleanup } from "@testing-library/react";
import { useHeroImage, type HeroPlace } from "./use-hero";

const ORT: HeroPlace = { countryCode: "MA", slug: "rabat", name: "Rabat", country: "Marokko", lat: 34.02, lon: -6.84 };
const FOTO = { type: "photo", src: "/api/photo/ma/rabat?w=1280", srcSet: "", place: "Rabat" };

function antworten(folge: object[]) {
  let i = 0;
  const f = vi.fn(async () => {
    const body = folge[Math.min(i++, folge.length - 1)];
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  });
  globalThis.fetch = f as unknown as typeof fetch;
  return f;
}

/** Laesst die Promise-Kette eines Abrufs (fetch → json → setState) durchlaufen. */
async function abwarten() {
  for (let k = 0; k < 5; k++) await Promise.resolve();
}

describe("useHeroImage", () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    globalThis.fetch = realFetch;
  });

  it("fragt nach, solange gesucht wird — und nimmt das Foto, sobald es da ist", async () => {
    const f = antworten([
      { type: "weather-fallback", pending: true },
      { type: "weather-fallback", pending: true },
      FOTO,
    ]);
    const { result } = renderHook(() => useHeroImage(ORT));
    await act(abwarten);
    expect(result.current.type).toBe("weather-fallback");
    expect(f).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(2_000);
      await abwarten();
    });
    expect(f).toHaveBeenCalledTimes(2);

    await act(async () => {
      vi.advanceTimersByTime(4_000);
      await abwarten();
    });
    expect(f).toHaveBeenCalledTimes(3);
    expect(result.current.type).toBe("photo");
  });

  it("fragt NICHT nach, wenn die Antwort endgueltig ist", async () => {
    const f = antworten([{ type: "weather-fallback" }]);
    renderHook(() => useHeroImage(ORT));
    await act(abwarten);
    await act(async () => {
      vi.advanceTimersByTime(120_000);
      await abwarten();
    });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("wiederholt nach einem Netzfehler mit Backoff statt endgueltig aufzugeben", async () => {
    let i = 0;
    const f = vi.fn(async () => {
      if (i++ === 0) throw new Error("network down");
      return new Response(JSON.stringify(FOTO), { status: 200, headers: { "content-type": "application/json" } });
    });
    globalThis.fetch = f as unknown as typeof fetch;
    const { result } = renderHook(() => useHeroImage(ORT));
    await act(abwarten);
    // Sofort der Verlauf, aber der zweite Versuch ist schon eingeplant (2 s).
    expect(result.current.type).toBe("weather-fallback");
    expect(f).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.advanceTimersByTime(2_000);
      await abwarten();
    });
    expect(f).toHaveBeenCalledTimes(2);
    expect(result.current.type).toBe("photo");
  });

  it("wiederholt auch nach einer 5xx-Antwort der Route", async () => {
    let i = 0;
    const f = vi.fn(async () =>
      i++ === 0
        ? new Response("kaputt", { status: 502 })
        : new Response(JSON.stringify(FOTO), { status: 200, headers: { "content-type": "application/json" } }),
    );
    globalThis.fetch = f as unknown as typeof fetch;
    const { result } = renderHook(() => useHeroImage(ORT));
    await act(abwarten);
    expect(result.current.type).toBe("weather-fallback");
    await act(async () => {
      vi.advanceTimersByTime(2_000);
      await abwarten();
    });
    expect(f).toHaveBeenCalledTimes(2);
    expect(result.current.type).toBe("photo");
  });

  it("gibt nach dem Backoff-Budget auch bei Dauerfehler auf", async () => {
    const f = vi.fn(async () => {
      throw new Error("network down");
    });
    globalThis.fetch = f as unknown as typeof fetch;
    renderHook(() => useHeroImage(ORT));
    await act(abwarten);
    for (let k = 0; k < 10; k++) {
      await act(async () => {
        vi.advanceTimersByTime(30_000);
        await abwarten();
      });
    }
    // Erster Abruf plus fuenf Wiederholungen (2, 4, 8, 15, 30 s) — dann ist Schluss.
    expect(f).toHaveBeenCalledTimes(6);
  });

  it("hoert nach gut einer Minute auf — dann ist der Verlauf die richtige Antwort", async () => {
    const f = antworten([{ type: "weather-fallback", pending: true }]);
    renderHook(() => useHeroImage(ORT));
    await act(abwarten);
    for (let k = 0; k < 10; k++) {
      await act(async () => {
        vi.advanceTimersByTime(30_000);
        await abwarten();
      });
    }
    // Ein erster Abruf plus fuenf Nachfragen (2, 4, 8, 15, 30 s) — dann ist Schluss.
    expect(f).toHaveBeenCalledTimes(6);
  });

});
