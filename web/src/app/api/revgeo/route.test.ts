import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// /api/revgeo?lat&lon&lang — reverse geocoding from OUR OWN place store.
//
// It used to proxy BigDataCloud's `reverse-geocode-client` endpoint. That endpoint is client-only
// by their terms; proxying it server-side got the IP banned and every lookup became a 502. The
// lookup is local now, so the tests that matter are: the response shape the client mappers read is
// unchanged, no request leaves the machine without an explicit key, and a missing/oceanic place
// degrades quietly instead of erroring.

const nearestNamedPlace = vi.hoisted(() => vi.fn());
const regionDisplayName = vi.hoisted(() => vi.fn());
const topCitiesOf = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/seo", () => ({ nearestNamedPlace, regionDisplayName, topCitiesOf }));

const { __clearKvMem } = await import("@/lib/server/kv-cache");
const { GET } = await import("./route");

function get(qs: string): Request {
  return new Request(`http://test/api/revgeo?${qs}`);
}

beforeEach(() => {
  // A resolved coordinate is Redis-cached for a week; with no REDIS_URL that is a per-process map.
  // Two cases below deliberately ask about the SAME coordinate and expect different answers, so
  // the cache has to be cleared between them or the second one reads the first one's result.
  __clearKvMem();
  nearestNamedPlace.mockReset();
  regionDisplayName.mockReset();
  topCitiesOf.mockReset();
  topCitiesOf.mockResolvedValue([]);
});
afterEach(() => vi.unstubAllGlobals());

describe("GET /api/revgeo", () => {
  it("answers from the local place store in BigDataCloud's shape", async () => {
    nearestNamedPlace.mockResolvedValue({
      name: "Marburg", region: "HE", countryCode: "DE", lat: 50.8, lon: 8.77,
    });
    regionDisplayName.mockResolvedValue("Hesse");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const res = await GET(get("lat=50.81&lon=8.77&lang=de"));
    expect(res.status).toBe(200);
    const j = (await res.json()) as Record<string, string>;

    // These five field names are the contract reverseLocalizePlace and CommandSearch read.
    expect(Object.keys(j).sort()).toEqual(
      ["city", "countryCode", "countryName", "locality", "principalSubdivision"].sort(),
    );
    expect(j.city).toBe("Marburg");
    expect(j.locality).toBe("Marburg"); // one name per row → both fields carry it
    expect(j.countryCode).toBe("DE");
    expect(j.principalSubdivision).toBeTruthy();
    expect(j.countryName).toBeTruthy();

    // The whole point: nothing goes out over the network.
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("localises the country name to the requested language", async () => {
    nearestNamedPlace.mockResolvedValue({ name: "Marburg", region: null, countryCode: "DE", lat: 0, lon: 0 });
    const de = (await (await GET(get("lat=1&lon=2&lang=de"))).json()) as { countryName: string };
    const fr = (await (await GET(get("lat=1&lon=2&lang=fr"))).json()) as { countryName: string };
    expect(de.countryName).not.toBe(fr.countryName);
  });

  it("returns 400 bad_coords for missing coordinates, without touching the store", async () => {
    const res = await GET(get("lang=de"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "bad_coords" });
    expect(nearestNamedPlace).not.toHaveBeenCalled();
  });

  it("coarsens full-precision coordinates before the lookup", async () => {
    nearestNamedPlace.mockResolvedValue(null);
    await GET(get("lat=50.8113891&lon=8.7781007&lang=de"));
    // Full GPS precision must not reach the query, the logs, or the cache key.
    expect(nearestNamedPlace).toHaveBeenCalledWith(50.811, 8.778);
  });

  it("clamps out-of-range coordinates", async () => {
    nearestNamedPlace.mockResolvedValue(null);
    await GET(get("lat=999&lon=-999&lang=en"));
    expect(nearestNamedPlace).toHaveBeenCalledWith(90, -180);
  });

  it("degrades to empty fields when nothing is nearby — never a 502", async () => {
    nearestNamedPlace.mockResolvedValue(null); // mid-ocean
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const res = await GET(get("lat=0&lon=-140"));
    expect(res.status).toBe(200);
    // Callers treat a missing name as "keep what you had"; a 502 here is what filled the logs.
    expect(await res.json()).toEqual({
      city: "", locality: "", principalSubdivision: "", countryName: "", countryCode: "",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("survives a store outage without erroring", async () => {
    nearestNamedPlace.mockRejectedValue(new Error("db down"));
    vi.stubGlobal("fetch", vi.fn());
    const res = await GET(get("lat=50&lon=8"));
    expect(res.status).toBe(200);
    expect((await res.json()).city).toBe("");
  });

  it("never contacts the banned client-only endpoint", async () => {
    const seen: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
      seen.push(String(input));
      return new Response("{}", { headers: { "content-type": "application/json" } });
    }));
    nearestNamedPlace.mockResolvedValue(null);
    await GET(get("lat=1&lon=2"));
    expect(seen.some((u) => u.includes("reverse-geocode-client"))).toBe(false);
  });
});

describe("naming a coordinate the way a person would", () => {
  // The store holds city DISTRICTS as places, and in a metropolis one is always closer to the
  // coordinate than the city's own centroid: the middle of Berlin resolves to "Mitte", the middle
  // of Tokyo to "Eifuku". A reverse geocode is supposed to say Berlin and Tokyo.
  const berlinMitte = { name: "Mitte", region: "be", countryCode: "DE", lat: 52.52, lon: 13.405, pop: 340_000 };
  const berlin = { name: "Berlin", region: "be", countryCode: "DE", lat: 52.52, lon: 13.405, pop: 3_600_000 };

  it("prefers the dominant nearby city over the district", async () => {
    nearestNamedPlace.mockResolvedValue(berlinMitte);
    topCitiesOf.mockResolvedValue([berlin]);
    const j = (await (await GET(get("lat=52.52&lon=13.405"))).json()) as { city: string };
    expect(j.city).toBe("Berlin");
  });

  it("keeps a town's own name when the larger city is far away", async () => {
    // A village 40 km from a city must not be renamed after it.
    nearestNamedPlace.mockResolvedValue({ name: "Kleinort", region: "he", countryCode: "DE", lat: 50.0, lon: 8.0, pop: 900 });
    topCitiesOf.mockResolvedValue([
      { name: "Frankfurt am Main", region: "he", countryCode: "DE", lat: 50.36, lon: 8.0, pop: 750_000 },
    ]);
    const j = (await (await GET(get("lat=50&lon=8"))).json()) as { city: string };
    expect(j.city).toBe("Kleinort");
  });

  it("keeps its own name when the neighbour is merely somewhat larger", async () => {
    // Two comparable towns side by side: neither swallows the other.
    nearestNamedPlace.mockResolvedValue({ name: "Offenbach", region: "he", countryCode: "DE", lat: 50.1, lon: 8.77, pop: 130_000 });
    topCitiesOf.mockResolvedValue([
      { name: "Hanau", region: "he", countryCode: "DE", lat: 50.13, lon: 8.92, pop: 100_000 },
      { name: "Neu-Isenburg", region: "he", countryCode: "DE", lat: 50.05, lon: 8.7, pop: 38_000 },
    ]);
    const j = (await (await GET(get("lat=50.1&lon=8.77"))).json()) as { city: string };
    expect(j.city).toBe("Offenbach");
  });

  it("falls back to the nearest place when the candidate lookup fails", async () => {
    nearestNamedPlace.mockResolvedValue(berlinMitte);
    topCitiesOf.mockRejectedValue(new Error("db down"));
    const j = (await (await GET(get("lat=52.52&lon=13.405"))).json()) as { city: string };
    expect(j.city).toBe("Mitte");
  });
});
