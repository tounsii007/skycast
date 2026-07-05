import { describe, it, expect, vi } from "vitest";
import { resolveIpLocation, detectIpLocation, IP_FALLBACK_NAME } from "@/lib/geo-ip";

const ok = (json: unknown) => ({ ok: true, json: async () => json });
const notOk = { ok: false, json: async () => ({}) };
const asFetch = (f: unknown) => f as unknown as typeof fetch;

// GeoJS — the primary provider; returns coordinates as strings.
const geojs = {
  city: "Frankfurt am Main",
  country: "Germany",
  country_code: "DE",
  region: "Hesse",
  latitude: "50.1169",
  longitude: "8.6837",
  timezone: "Europe/Berlin",
};
const ipapi = {
  city: "Paris",
  region: "Île-de-France",
  country_name: "France",
  country_code: "FR",
  latitude: 48.85,
  longitude: 2.35,
  timezone: "Europe/Paris",
};
const ipwhois = {
  success: true,
  city: "Madrid",
  country: "Spain",
  country_code: "ES",
  region: "Madrid",
  latitude: 40.41,
  longitude: -3.7,
  timezone: { id: "Europe/Madrid" },
};

describe("resolveIpLocation (server-side)", () => {
  it("maps a GeoJS response (string coords) to a GeoPlace", async () => {
    const f = vi.fn().mockResolvedValue(ok(geojs));
    expect(await resolveIpLocation(asFetch(f))).toMatchObject({
      name: "Frankfurt am Main",
      latitude: 50.1169,
      longitude: 8.6837,
      country: "Germany",
      countryCode: "DE",
      admin1: "Hesse",
      timezone: "Europe/Berlin",
    });
    expect(String(f.mock.calls[0][0])).toContain("geojs.io");
  });

  it("passes a specific IP into the provider URL", async () => {
    const f = vi.fn().mockResolvedValue(ok(geojs));
    await resolveIpLocation(asFetch(f), "8.8.8.8");
    expect(String(f.mock.calls[0][0])).toContain("/8.8.8.8.json");
  });

  it("falls back to ipapi.co when GeoJS yields nothing", async () => {
    const f = vi.fn().mockResolvedValueOnce(ok({})).mockResolvedValueOnce(ok(ipapi));
    expect((await resolveIpLocation(asFetch(f)))?.name).toBe("Paris");
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("falls back to ipwho.is (object timezone) when the first two fail", async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(notOk)
      .mockResolvedValueOnce(ok({ error: true }))
      .mockResolvedValueOnce(ok(ipwhois));
    expect(await resolveIpLocation(asFetch(f))).toMatchObject({ name: "Madrid", timezone: "Europe/Madrid" });
    expect(f).toHaveBeenCalledTimes(3);
  });

  it("returns null when every provider fails", async () => {
    const f = vi.fn().mockRejectedValue(new Error("network"));
    expect(await resolveIpLocation(asFetch(f))).toBeNull();
  });

  it("ignores a 0,0 null-island result and tries the next provider", async () => {
    const f = vi.fn().mockResolvedValueOnce(ok({ latitude: 0, longitude: 0 })).mockResolvedValueOnce(ok(ipapi));
    expect((await resolveIpLocation(asFetch(f)))?.name).toBe("Paris");
  });

  it("prefers a provider that NAMES the city over an earlier unnamed one", async () => {
    // GeoJS resolves coordinates but no city/region/country → the bare placeholder;
    // ipapi knows the city. The named result must win, not the first coarse hit.
    const geojsNoCity = { latitude: "50.11", longitude: "8.68", timezone: "Europe/Berlin" };
    const f = vi.fn().mockResolvedValueOnce(ok(geojsNoCity)).mockResolvedValueOnce(ok(ipapi));
    const r = await resolveIpLocation(asFetch(f));
    expect(r?.name).toBe("Paris");
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("falls back to the coarse (unnamed) fix only when NO provider names the place", async () => {
    const noName = { latitude: "50.11", longitude: "8.68", timezone: "Europe/Berlin" };
    const f = vi.fn().mockResolvedValue(ok(noName));
    const r = await resolveIpLocation(asFetch(f));
    expect(r).not.toBeNull();
    expect(r?.name).toBe(IP_FALLBACK_NAME);
    expect(r?.latitude).toBeCloseTo(50.11);
    expect(f).toHaveBeenCalledTimes(3); // tried all three before settling for coarse
  });
});

describe("detectIpLocation (client → /api/location)", () => {
  it("returns the GeoPlace served by the route", async () => {
    const place = {
      id: 1,
      name: "Berlin",
      latitude: 52.5,
      longitude: 13.4,
      country: "Germany",
      countryCode: "DE",
      timezone: "Europe/Berlin",
    };
    const f = vi.fn().mockResolvedValue(ok(place));
    expect(await detectIpLocation(undefined, asFetch(f))).toMatchObject({ name: "Berlin", latitude: 52.5 });
    expect(String(f.mock.calls[0][0])).toBe("/api/location");
  });

  it("returns null on an error payload", async () => {
    const f = vi.fn().mockResolvedValue(ok({ error: true }));
    expect(await detectIpLocation(undefined, asFetch(f))).toBeNull();
  });

  it("returns null on a non-ok response", async () => {
    const f = vi.fn().mockResolvedValue(notOk);
    expect(await detectIpLocation(undefined, asFetch(f))).toBeNull();
  });
});
