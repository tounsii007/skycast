import { describe, it, expect, afterEach, vi } from "vitest";
import type { ImageRequest, LocationHeroImage } from "./types";

/**
 * EIN FEHLTREFFER DARF KEIN VORHANDENES BILD LOESCHEN.
 *
 * Der Fehltreffer ("fuer diesen Ort gibt es nichts") ist die wichtigere der beiden Ablagen: die
 * bildlosen Orte sind die Mehrheit, und ohne ihn frisst ihre Wiederholung das Anfragebudget.
 * Genau deshalb ist er gefaehrlich — er haelt MISS_TTL_S lang jede weitere Suche ab, macht sich
 * also selbst dauerhaft.
 *
 * Er entsteht aber auch bei einer NACHPRUEFUNG, und die kann aus Gruenden leer ausgehen, die mit
 * dem Ort nichts zu tun haben: Budget alle, Anbieter im Rueckzug, Netz weg. Gemessen am
 * 21.09.2026 an einem echten Fall: Marburg hatte ein gutes Bild (die Lahn im Winter), die
 * Erhoehung des Regelstands stiess eine Nachpruefung an, das Stundenbudget war von den Proben
 * aufgebraucht — und die Uebersicht zeigte danach den Wetterverlauf statt des Fotos.
 */

const kv = new Map<string, unknown>();
vi.mock("@/lib/server/kv-cache", () => ({
  cacheGet: async (key: string) => kv.get(key),
  cacheSet: async (key: string, value: unknown) => {
    kv.set(key, value);
  },
}));

const BILD: LocationHeroImage = {
  placeKey: "de:giessen",
  provider: "wikimedia",
  providerImageId: "Lahn.jpg",
  imageUrl: "https://upload.wikimedia.org/x/Lahn.jpg",
  photographer: "Jemand",
  photographerUrl: "https://commons.wikimedia.org/wiki/File:Lahn.jpg",
  providerUrl: "https://commons.wikimedia.org/wiki/File:Lahn.jpg",
  width: 3000,
  height: 1688,
  dominantColor: "",
  objectPosition: "center",
  queryUsed: "Giessen Germany old town",
  qualityScore: 0.8,
  rulesVersion: 6,
  verified: false,
  lastCheckedAt: new Date().toISOString(),
  place: "Giessen, Germany",
};

const REQ: ImageRequest = {
  placeKey: "de:giessen",
  name: "Giessen",
  country: "Germany",
  countryCode: "DE",
  lat: 50.8,
  lon: 8.77,
};

async function frisch(budget: number) {
  vi.resetModules();
  kv.clear();
  process.env.IMAGE_LOOKUP_HOURLY_BUDGET = String(budget);
  process.env.IMAGE_LOOKUP_HOURLY_BUDGET_WIKIMEDIA = String(budget);
  const budgetMod = await import("./budget");
  budgetMod.__clearLocalBudget();
  const store = await import("./store");
  store.__clearHeroL1();
  return { store, budgetMod };
}

describe("putHeroMiss", () => {
  const env = process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
  afterEach(() => {
    if (env === undefined) delete process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
    else process.env.IMAGE_LOOKUP_HOURLY_BUDGET = env;
  });

  it("laesst ein vorhandenes Bild stehen", async () => {
    const { store } = await frisch(60);
    await store.putHeroImage(BILD);
    await store.putHeroMiss("de:giessen");
    const nachher = await store.getHeroImage("de:giessen");
    expect(nachher.image?.providerImageId).toBe("Lahn.jpg");
  });

  it("merkt den Fehltreffer, wenn wirklich keiner da ist", async () => {
    const { store } = await frisch(60);
    await store.putHeroMiss("de:nirgendwo");
    const nachher = await store.getHeroImage("de:nirgendwo");
    expect(nachher.image).toBeNull();
    expect(nachher.known, "nachgesehen, es gibt keins — nicht erneut suchen").toBe(true);
  });
});

describe("lookup", () => {
  const env = process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
    if (env === undefined) delete process.env.IMAGE_LOOKUP_HOURLY_BUDGET;
    else process.env.IMAGE_LOOKUP_HOURLY_BUDGET = env;
  });

  it("schreibt KEINEN Fehltreffer, wenn das Budget gar keine Frage zuliess", async () => {
    const { store } = await frisch(0);
    const gerufen = vi.fn();
    globalThis.fetch = gerufen as unknown as typeof fetch;

    const { resolveNow } = await import("./resolver");
    const res = await resolveNow(REQ);

    expect(gerufen, "ohne Budget geht keine Anfrage hinaus").not.toHaveBeenCalled();
    expect(res.type).toBe("weather-fallback");
    const nachher = await store.getHeroImage("de:giessen");
    expect(nachher.known, "noch nie nachgesehen — beim naechsten Mal wieder dran").toBe(false);
  });

  it("schreibt einen Fehltreffer, wenn gesucht wurde und nichts taugte", async () => {
    const { store } = await frisch(30);
    globalThis.fetch = vi.fn(
      async () =>
        new Response(JSON.stringify({ query: { pages: [] } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
    ) as typeof fetch;

    const { resolveNow } = await import("./resolver");
    await resolveNow(REQ);

    const nachher = await store.getHeroImage("de:giessen");
    expect(nachher.image).toBeNull();
    expect(nachher.known).toBe(true);
  });
});
