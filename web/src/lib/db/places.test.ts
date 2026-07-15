import { describe, it, expect, vi, beforeEach } from "vitest";
import type { MapBBox } from "@/lib/map-common";

// Java-only: map selection reads exclusively through the Java places client (no node-postgres).
vi.mock("@/lib/api/places", () => ({
  placesInView: vi.fn(async () => null),
  countryAnchors: vi.fn(async () => null),
}));
import { placesInView, countryAnchors as countryAnchorsApi } from "@/lib/api/places";
import { selectPlacesInView, countryAnchors } from "./places";

const inView = vi.mocked(placesInView);
const anchorsApi = vi.mocked(countryAnchorsApi);

beforeEach(() => {
  inView.mockReset();
  inView.mockResolvedValue(null);
  anchorsApi.mockReset();
  anchorsApi.mockResolvedValue(null);
});

describe("selectPlacesInView", () => {
  const bbox: MapBBox = { w: 10, s: 50, e: 15, n: 55 };

  it("short-circuits to [] for cap <= 0 without calling the backend", async () => {
    expect(await selectPlacesInView(bbox, 5, 0)).toEqual([]);
    expect(await selectPlacesInView(bbox, 5, -3)).toEqual([]);
    expect(inView).not.toHaveBeenCalled();
  });

  it("passes the bbox (s, n, w, e), population floor and cap to the Java client", async () => {
    await selectPlacesInView(bbox, 6, 100);
    // client signature: (s, n, w, e, minPop, cap)
    const args = inView.mock.calls[0];
    expect([args[0], args[1], args[2], args[3], args[5]]).toEqual([50, 55, 10, 15, 100]);
    expect(typeof args[4]).toBe("number"); // population floor from popFloor(zoom)
  });

  it("maps the client's places to City objects", async () => {
    inView.mockResolvedValue([
      { name: "Berlin", countryCode: "DE", lat: 52.5, lon: 13.4, pop: 3600000, region: undefined },
    ]);
    const [city] = await selectPlacesInView(bbox, 6, 10);
    expect(city).toEqual({ name: "Berlin", countryCode: "DE", lat: 52.5, lon: 13.4, pop: 3600000, region: undefined });
  });

  it("returns [] when the backend is unavailable", async () => {
    inView.mockResolvedValue(null);
    expect(await selectPlacesInView(bbox, 6, 10)).toEqual([]);
  });
});

describe("countryAnchors — memoized, outage not cached", () => {
  it("returns [] on an outage without caching, then memoizes a successful load", async () => {
    anchorsApi.mockResolvedValueOnce(null); // backend unavailable this round
    expect(await countryAnchors()).toEqual([]); // outage → empty, NOT cached
    anchorsApi.mockResolvedValue([{ cc: "DE", lat: 51, lon: 10, pop: 80000000 }]);
    const p1 = countryAnchors();
    await p1;
    const p2 = countryAnchors();
    expect(p2).toBe(p1); // same memoized promise → no second fetch
    expect(await p2).toEqual([{ cc: "DE", lat: 51, lon: 10, pop: 80000000 }]);
  });
});
