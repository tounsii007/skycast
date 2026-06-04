import { describe, it, expect, vi } from "vitest";
import { getFlights, airwatchOnline, type Aircraft } from "@/lib/airwatch";

const ac = (over: Partial<Aircraft>): Aircraft => ({
  icao24: "abc123",
  latitude: 50,
  longitude: 8,
  ...over,
});

const okFetch = (json: unknown) =>
  vi.fn().mockResolvedValue({ ok: true, json: async () => json });

describe("getFlights", () => {
  it("parses the FlightList payload into aircraft", async () => {
    const f = okFetch({ count: 2, timestamp: 1, data: [ac({ icao24: "a" }), ac({ icao24: "b" })] });
    const out = await getFlights(undefined, 600, undefined, f);
    expect(out.map((a) => a.icao24)).toEqual(["a", "b"]);
    expect(String(f.mock.calls[0][0])).toContain("/api/flights");
  });

  it("drops aircraft with invalid coordinates", async () => {
    const f = okFetch({
      data: [ac({ icao24: "ok" }), ac({ icao24: "bad", latitude: NaN }), { icao24: "missing" }],
    });
    const out = await getFlights(undefined, 600, undefined, f);
    expect(out.map((a) => a.icao24)).toEqual(["ok"]);
  });

  it("filters to the viewport bounds", async () => {
    const f = okFetch({
      data: [
        ac({ icao24: "inside", latitude: 50, longitude: 8 }),
        ac({ icao24: "outside", latitude: 10, longitude: 100 }),
      ],
    });
    const out = await getFlights({ minLat: 45, maxLat: 55, minLon: 5, maxLon: 12 }, 600, undefined, f);
    expect(out.map((a) => a.icao24)).toEqual(["inside"]);
  });

  it("caps the result and prefers higher-altitude aircraft", async () => {
    const data = Array.from({ length: 10 }, (_, i) => ac({ icao24: `f${i}`, altitude: i * 1000 }));
    const f = okFetch({ data });
    const out = await getFlights(undefined, 3, undefined, f);
    expect(out).toHaveLength(3);
    expect(out[0].altitude).toBe(9000); // highest first
  });

  it("returns [] when the backend is down (fetch throws)", async () => {
    const f = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    expect(await getFlights(undefined, 600, undefined, f)).toEqual([]);
  });

  it("returns [] on a non-ok response", async () => {
    const f = vi.fn().mockResolvedValue({ ok: false });
    expect(await getFlights(undefined, 600, undefined, f)).toEqual([]);
  });

  it("returns [] on a malformed payload", async () => {
    const f = okFetch({ nope: true });
    expect(await getFlights(undefined, 600, undefined, f)).toEqual([]);
  });
});

describe("airwatchOnline", () => {
  it("true when health responds ok", async () => {
    expect(await airwatchOnline(undefined, okFetch({}))).toBe(true);
  });
  it("false when unreachable", async () => {
    expect(await airwatchOnline(undefined, vi.fn().mockRejectedValue(new Error("down")))).toBe(false);
  });
});
