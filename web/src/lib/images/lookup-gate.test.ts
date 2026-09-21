/**
 * NUR MENSCHEN UND GROSSE ORTE LOESEN BILDSUCHEN AUS.
 *
 * Gemessen am 21.09.2026: Wikimedia-Stundenbudget (600) erschoepft, 7 von 20 Metropolen nie gesucht —
 * Crawler auf zufaelligen Dorfseiten hatten es verbraucht. Siehe lookup-gate.ts.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { isAutomatedAgent, lookupPolicy, LOOKUP_MIN_POP } from "./lookup-gate";
import type { ImageRequest } from "./types";

const suche = vi.hoisted(() => ({ n: 0 }));
vi.mock("./wikimedia", () => ({
  WikimediaProvider: { id: "wikimedia", available: () => true, search: async () => { suche.n++; return []; } },
}));
vi.mock("./pexels", () => ({
  PexelsProvider: { id: "pexels", available: () => false, search: async () => { suche.n++; return []; } },
}));
const kv = new Map<string, unknown>();
vi.mock("@/lib/server/kv-cache", () => ({
  cacheGet: async (k: string) => kv.get(k),
  cacheSet: async (k: string, v: unknown) => void kv.set(k, v),
}));

describe("isAutomatedAgent", () => {
  it.each([
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0)",
    "Mozilla/5.0 (Macintosh) Safari/605.1.15 (Applebot/0.1)",
    "python-requests/2.31",
    "curl/8.4.0",
    "",
  ])("Automat: %s", (ua) => expect(isAutomatedAgent(ua)).toBe(true));

  it.each([
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1",
  ])("Mensch: %s", (ua) => expect(isAutomatedAgent(ua)).toBe(false));
});

describe("lookupPolicy", () => {
  it("ein Mensch darf immer", () => {
    expect(lookupPolicy({ population: 800, automated: false })).toBe("allow");
  });
  it("ein Automat nur ab der Groessenschwelle", () => {
    expect(lookupPolicy({ population: LOOKUP_MIN_POP, automated: true })).toBe("allow");
    expect(lookupPolicy({ population: 5_000, automated: true })).toBe("never");
    expect(lookupPolicy({ automated: true })).toBe("never");
  });
  it("der serverseitige Render stellt kleine Orte zurueck, statt sie abzusagen", () => {
    expect(lookupPolicy({ population: 5_000, automated: null })).toBe("defer");
    expect(lookupPolicy({ population: 2_000_000, automated: null })).toBe("allow");
  });
});

describe("resolveLocationHero · Regel", () => {
  const REQ: ImageRequest = { placeKey: "xx:dorf", name: "Dorf", country: "Nowhere", countryCode: "XX", lat: 1, lon: 1 };
  beforeEach(() => {
    suche.n = 0;
    kv.clear();
  });
  async function frischerResolver() {
    vi.resetModules();
    const store = await import("./store");
    store.__clearHeroL1();
    return (await import("./resolver")).resolveLocationHero;
  }
  const warte = () => new Promise((r) => setTimeout(r, 20));

  it("defer: offen melden, aber NICHT suchen", async () => {
    const resolve = await frischerResolver();
    const h = await resolve({ ...REQ, lookup: "defer" });
    await warte();
    expect(h).toEqual({ type: "weather-fallback", pending: true });
    expect(suche.n).toBe(0);
  });

  it("never: Wetterverlauf ohne Nachfrageschleife, keine Suche", async () => {
    const resolve = await frischerResolver();
    const h = await resolve({ ...REQ, lookup: "never" });
    await warte();
    expect(h).toEqual({ type: "weather-fallback" });
    expect(suche.n).toBe(0);
  });

  it("allow (und ohne Angabe): sucht wie bisher", async () => {
    const resolve = await frischerResolver();
    const h = await resolve({ ...REQ });
    await warte();
    expect(h.pending).toBe(true);
    expect(suche.n).toBeGreaterThan(0);
  });
});
