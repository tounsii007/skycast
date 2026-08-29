import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// The place-store client used to flatten EVERY failure to null: timeout, connection refused, 502
// and "no such place" were the same value. Each per-city vertical turns a null resolve into
// notFound(), so a backend blip served Googlebot a HARD 404 on live URLs — 98 of them on
// 2026-08-18, every one a real place still present in the DB. 404 evicts a URL from the index;
// 5xx just books a re-crawl. This file pins the split: resolveCity must throw when the store did
// not ANSWER, and must still return null when the store answered "not found" (404).

const ORIGIN = "http://places.test";

async function loadPlaces() {
  vi.resetModules();
  vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", ORIGIN);
  vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "test-token");
  return import("./places");
}

beforeEach(() => vi.unstubAllEnvs());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("resolveCity — 'no answer' is not 'no such place'", () => {
  it("returns null when the store ANSWERS 404 (the endpoint's 'not found')", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["germany", "nowhere-at-all"])).resolves.toBeNull();
  });

  it("returns null when the store ANSWERS 400 (die Segmente ergeben keinen Ortspfad)", async () => {
    // Der Fall vom 29.08.2026: /weather/australia/sydney/_next/x.js. Der Store lehnt die Segmente
    // mit 400 ab — eine Aussage ueber die Anfrage, nicht ueber ihn selbst. Vorher wurde daraus ein
    // PlaceStoreUnavailableError und am Ende ein HTTP 500; Crawler lasen das als "Serverproblem,
    // komm wieder" und holten die URL erneut. Fuer einen Pfad, den es nie geben wird, ist 404 die
    // einzig richtige Antwort.
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 400 })));
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["australia", "sydney", "_next", "x.js"])).resolves.toBeNull();
  });

  it("fragt bei 400 NICHT ein zweites Mal nach", async () => {
    // Der Wiederholungsversuch existiert fuer Antworten, die beim naechsten Mal anders ausfallen
    // koennen (429, 5xx). Eine abgelehnte Anfrage faellt beim zweiten Mal genauso aus — der
    // Versuch waere ein zweiter Backend-Aufruf ohne jede Aussicht.
    const fetchMock = vi.fn(async () => new Response("", { status: 400 }));
    vi.stubGlobal("fetch", fetchMock);
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["australia", "sydney", "_next", "x.js"])).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns the place when the store answers 200", async () => {
    const place = { name: "Exton", countryCode: "GB", lat: 52.6, lon: -0.6, pop: 607 };
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(place)));
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["united-kingdom", "exton"])).resolves.toEqual(place);
  });

  it("THROWS on a timeout / transport error instead of reporting a miss", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("aborted", "TimeoutError"); }));
    const { resolveCity, PlaceStoreUnavailableError } = await loadPlaces();
    await expect(resolveCity(["romania", "vatra-dornei"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
  });

  it.each([500, 502, 503, 504])("THROWS on a %d from the store", async (status) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status })));
    const { resolveCity, PlaceStoreUnavailableError } = await loadPlaces();
    await expect(resolveCity(["philippines", "makilala"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
  });

  it("returns null (does NOT throw) when no backend is configured", async () => {
    // Local dev and the offline `docker build` run without WEATHERVIO_BACKEND_ORIGIN by design and
    // rely on the resolver's live-geocode fallback. Throwing here would 5xx every city page on a
    // laptop and break the build's prerender step — "unset" is a mode, not an outage.
    vi.resetModules();
    vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", "");
    vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "test-token");
    const { resolveCity } = await import("./places");
    await expect(resolveCity(["hungary", "dabas"])).resolves.toBeNull();
  });

  it("keeps the BEST-EFFORT null contract for the bulk/list callers a build depends on", async () => {
    // topCitiesOf and friends feed country hubs and the sitemap, and the Java tier is unreachable
    // at `docker build` time by design — those must keep degrading to null, never throw.
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("ECONNREFUSED"); }));
    const { topCitiesOf, primaryCityPerCountry, allCountriesDetailed } = await loadPlaces();
    await expect(topCitiesOf("TR", 300)).resolves.toBeNull();
    await expect(primaryCityPerCountry()).resolves.toBeNull();
    await expect(allCountriesDetailed()).resolves.toBeNull();
  });
});

// Next's Data Cache stores whatever the store answered — a 429 or 5xx included — and replays it
// for the whole revalidate window without asking again. A transient burst (the API's per-IP limit
// tripping while a fresh container warms up) therefore does NOT heal on its own. On 2026-08-24 that
// held every sitemap on HTTP 500 for ten hours after a deploy: 25 ms replies, not one request
// reaching the store, until both frontends were restarted. The client retries a failure once under
// a DIFFERENT cache key, so a cached failure can never outlive the outage that caused it.
//
// The retry used `cache: "no-store"` until 25.08.2026. It worked, and it silently opted every route
// that hit it into DYNAMIC rendering — measured live, /climate/<city> and /climate-risk/<city>
// answered `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` with no
// x-nextjs-cache header, so ISR was off for those families and, having no ETag, they could not be
// answered 304 either. A `_retry=1` query parameter (ignored by Spring) gets the same fresh answer
// without taking the route dynamic, which is what these cases now pin.
describe("a cached failure must not outlive the outage", () => {
  it("retries under a different cache key after a 429 and returns the fresh answer", async () => {
    const place = { name: "Daru", countryCode: "PG", lat: -9.07, lon: 143.2, pop: 15000 };
    const urls: string[] = [];
    const calls: Array<RequestInit | undefined> = [];
    const fetchMock = vi.fn(async (u: string, init?: RequestInit) => {
      urls.push(u);
      calls.push(init);
      return calls.length === 1 ? new Response("", { status: 429 }) : Response.json(place);
    });
    vi.stubGlobal("fetch", fetchMock);
    const { resolveCity } = await loadPlaces();

    await expect(resolveCity(["papua-new-guinea", "daru"])).resolves.toEqual(place);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    // The retry must not be able to read the failure back out of the Data Cache…
    expect(urls[1], "the retry needs its own cache key").not.toBe(urls[0]);
    expect(urls[1]).toMatch(/[?&]_retry=1$/);
    // …and it must NOT take the route dynamic, which `cache: "no-store"` would.
    expect((calls[1] as { cache?: string })?.cache, "no-store opts the whole route out of ISR").toBeUndefined();
    expect((calls[1] as { next?: { revalidate?: number } })?.next?.revalidate).toBeGreaterThan(0);
  });

  it.each([429, 500, 503])("retries once after a %d", async (status) => {
    const fetchMock = vi.fn(async () => new Response("", { status }));
    vi.stubGlobal("fetch", fetchMock);
    const { resolveCity, PlaceStoreUnavailableError } = await loadPlaces();
    // still throws when the store stays unwell — but only AFTER a fresh look
    await expect(resolveCity(["romania", "vatra-dornei"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does NOT retry a 404 — that is a real answer, not an outage", async () => {
    const fetchMock = vi.fn(async () => new Response("", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["germany", "nowhere-at-all"])).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
