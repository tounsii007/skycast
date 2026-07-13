import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./pool", () => ({ query: vi.fn() }));
import { query } from "./pool";
import { selectPlacesInView, countryAnchors } from "./places";
import type { MapBBox } from "@/lib/map-common";

const q = vi.mocked(query);
const placeRow = { name: "Berlin", country_code: "DE", latitude: 52.5, longitude: 13.4, population: "3600000", region_slug: null };

beforeEach(() => {
  q.mockReset();
  q.mockResolvedValue([] as never);
});

describe("selectPlacesInView", () => {
  const bbox: MapBBox = { w: 10, s: 50, e: 15, n: 55 };

  it("short-circuits to [] for cap <= 0 without querying", async () => {
    expect(await selectPlacesInView(bbox, 5, 0)).toEqual([]);
    expect(await selectPlacesInView(bbox, 5, -3)).toEqual([]);
    expect(q).not.toHaveBeenCalled();
  });

  it("builds an AND longitude condition for a normal bbox and passes params in order", async () => {
    await selectPlacesInView(bbox, 6, 100);
    const [sql, params] = q.mock.calls[0] as [string, unknown[]];
    expect(sql).toContain("longitude >= $3 AND longitude <= $4");
    expect([params[0], params[1], params[2], params[3], params[5]]).toEqual([50, 55, 10, 15, 100]);
    expect(typeof params[4]).toBe("number"); // population floor from popFloor(zoom)
  });

  it("uses an OR longitude condition when the view straddles the antimeridian (e < w)", async () => {
    await selectPlacesInView({ w: 170, s: -10, e: -170, n: 10 }, 4, 50);
    expect(String(q.mock.calls[0][0])).toContain("longitude >= $3 OR longitude <= $4");
  });

  it("maps rows to City, parsing the BIGINT population string to a number", async () => {
    q.mockResolvedValue([placeRow] as never);
    const [city] = await selectPlacesInView(bbox, 6, 10);
    expect(city).toEqual({ name: "Berlin", countryCode: "DE", lat: 52.5, lon: 13.4, pop: 3600000, region: undefined });
    expect(typeof city.pop).toBe("number");
  });
});

describe("countryAnchors — memoized, error not cached", () => {
  it("retries after a failed load, then memoizes the successful result", async () => {
    q.mockRejectedValueOnce(new Error("view missing"));
    await expect(countryAnchors()).rejects.toThrow(); // failure must NOT be cached
    q.mockResolvedValue([{ cc: "DE", lat: 51, lon: 10, pop: "80000000" }] as never);
    const p1 = countryAnchors();
    await p1;
    const p2 = countryAnchors();
    expect(p2).toBe(p1); // same memoized promise → no second query
    expect(await p2).toEqual([{ cc: "DE", lat: 51, lon: 10, pop: 80000000 }]);
  });
});
