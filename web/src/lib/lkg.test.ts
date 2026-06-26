import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { lkgGet, lkgSet } from "./lkg";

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

  it("namespaces keys with the skycast.lkg: prefix", () => {
    lkgSet("k", 1);
    expect(localStorage.getItem("skycast.lkg:k")).not.toBeNull();
    expect(localStorage.getItem("k")).toBeNull();
  });

  it("returns null for a missing key", () => {
    expect(lkgGet("absent")).toBeNull();
  });

  it("returns null once the entry is older than the 24h TTL", () => {
    localStorage.setItem("skycast.lkg:old", JSON.stringify({ data: { x: 1 }, ts: Date.now() - 25 * 60 * 60 * 1000 }));
    expect(lkgGet("old")).toBeNull();
  });

  it("serves an entry that is still within the TTL", () => {
    localStorage.setItem("skycast.lkg:fresh", JSON.stringify({ data: { x: 9 }, ts: Date.now() - 60_000 }));
    expect(lkgGet<{ x: number }>("fresh")?.data.x).toBe(9);
  });

  it("swallows malformed JSON and an entry without a numeric ts", () => {
    localStorage.setItem("skycast.lkg:bad", "{ not json");
    expect(lkgGet("bad")).toBeNull();
    localStorage.setItem("skycast.lkg:nots", JSON.stringify({ data: 1 }));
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
