import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { lkgGet, lkgSet, fetchWithLkg } from "./lkg";

// In-memory Storage stub (the default node env has no localStorage).
function makeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, String(v)),
  } as Storage;
}

beforeEach(() => {
  vi.stubGlobal("localStorage", makeStorage());
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("lkg (last-known-good store)", () => {
  it("round-trips data and stamps a numeric timestamp", () => {
    lkgSet("aviation:1,2", { marker: 7 });
    const got = lkgGet<{ marker: number }>("aviation:1,2");
    expect(got?.data.marker).toBe(7);
    expect(typeof got?.ts).toBe("number");
  });

  it("namespaces keys with the weathervio.lkg: prefix", () => {
    lkgSet("k", 1);
    expect(localStorage.getItem("weathervio.lkg:k")).not.toBeNull();
    expect(localStorage.getItem("k")).toBeNull();
  });

  it("returns null for a missing key", () => {
    expect(lkgGet("absent")).toBeNull();
  });

  it("round-trips a nested Outlook-style bundle (per-layer field matrices + shape)", () => {
    const bundle = {
      shape: { frame: { minLat: 0, maxLat: 1, minLon: 0, maxLon: 1 } },
      grid: [{ temperature: 20 }],
      gridSize: 4,
      dayFields: { temp: [[1, 2], [3, 4]], precip: [[0]], clouds: [[]], wind: [[5]] },
      cityVals: { temp: [[10]], precip: [[]], clouds: [[]], wind: [[]] },
      cityField: [[{ temperature: 21, weatherCode: 1, isDay: true }]],
      outlook: [{ date: "2026-06-26", tempMin: 10, tempMax: 20 }],
    };
    lkgSet("outlook:DE", bundle);
    const got = lkgGet<typeof bundle>("outlook:DE");
    expect(got?.data.dayFields.temp).toEqual([[1, 2], [3, 4]]);
    expect(got?.data.outlook[0].tempMax).toBe(20);
    expect(got?.data.shape?.frame.maxLon).toBe(1);
  });

  it("returns null once the entry is older than the 24h TTL", () => {
    localStorage.setItem("weathervio.lkg:old", JSON.stringify({ data: { x: 1 }, ts: Date.now() - 25 * 60 * 60 * 1000 }));
    expect(lkgGet("old")).toBeNull();
  });

  it("rejects stored observations from the future", () => {
    localStorage.setItem("weathervio.lkg:future", JSON.stringify({ data: { x: 1 }, ts: Date.now() + 120_000 }));
    expect(lkgGet("future")).toBeNull();
  });

  it("serves an entry that is still within the TTL", () => {
    localStorage.setItem("weathervio.lkg:fresh", JSON.stringify({ data: { x: 9 }, ts: Date.now() - 60_000 }));
    expect(lkgGet<{ x: number }>("fresh")?.data.x).toBe(9);
  });

  it("swallows malformed JSON and an entry without a numeric ts", () => {
    localStorage.setItem("weathervio.lkg:bad", "{ not json");
    expect(lkgGet("bad")).toBeNull();
    localStorage.setItem("weathervio.lkg:nots", JSON.stringify({ data: 1 }));
    expect(lkgGet("nots")).toBeNull();
  });

  it("is a no-op (never throws, reads null) when localStorage is unavailable", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(() => lkgSet("k", 1)).not.toThrow();
    expect(lkgGet("k")).toBeNull();
  });

  it("never throws when a write exceeds quota", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => null,
      setItem: () => {
        throw new DOMException("QuotaExceededError");
      },
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    } as unknown as Storage);
    expect(() => lkgSet("k", { big: "x".repeat(10) })).not.toThrow();
  });
});

describe("fetchWithLkg (stale-while-error)", () => {
  it("on success, caches the payload and reports fresh (staleTs null)", async () => {
    const res = await fetchWithLkg("pro:1,2", async () => ({ marker: 7 }));
    expect(res).toEqual({ data: { marker: 7 }, staleTs: null });
    expect(lkgGet<{ marker: number }>("pro:1,2")?.data.marker).toBe(7);
  });

  it("on failure WITH a cached entry, serves the stale payload + its timestamp", async () => {
    const ts = Date.now() - 60_000;
    localStorage.setItem("weathervio.lkg:pro:3,4", JSON.stringify({ data: { marker: 42 }, ts }));
    const res = await fetchWithLkg<{ marker: number }>("pro:3,4", async () => {
      throw new Error("429");
    });
    expect(res).toEqual({ data: { marker: 42 }, staleTs: ts });
  });

  it("on failure WITHOUT a cached entry, re-throws so the caller shows an error", async () => {
    await expect(
      fetchWithLkg("pro:5,6", async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
  });

  it("re-throws an AbortError without falling back to stale data", async () => {
    localStorage.setItem("weathervio.lkg:pro:7,8", JSON.stringify({ data: { marker: 1 }, ts: Date.now() }));
    const abort = Object.assign(new Error("aborted"), { name: "AbortError" });
    await expect(
      fetchWithLkg("pro:7,8", async () => {
        throw abort;
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
