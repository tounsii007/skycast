import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// /api/location — coarse IP geolocation resolved SERVER-SIDE. The route's own
// job (the part it adds on top of resolveIpLocation, which is tested separately
// in lib/geo-ip.test.ts) is the SECURITY filter: derive the client IP from the
// proxy headers but NEVER forward a private / reserved / loopback address to the
// external providers. We assert that by inspecting the provider URL that the
// stubbed fetch is asked to call — a forwarded public IP appears in the path; a
// filtered one does not (the providers then geolocate the server's own IP).

// GeoJS (the first provider tried) shaped payload.
const geojs = (over: Record<string, unknown> = {}) => ({
  city: "Frankfurt am Main",
  country: "Germany",
  country_code: "DE",
  region: "Hesse",
  latitude: "50.1169",
  longitude: "8.6837",
  timezone: "Europe/Berlin",
  ...over,
});
const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });

function req(headers: Record<string, string> = {}): Request {
  return new Request("http://test/api/location", { headers });
}

/** Stub fetch, capture the first URL it is asked to call, return a GeoJS hit. */
function stubGeoFetch(): { firstUrl: () => string } {
  let first = "";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request) => {
      if (!first) first = String(input);
      return okJson(geojs());
    }),
  );
  return { firstUrl: () => first };
}

describe("GET /api/location — public IP forwarding", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("forwards a public IPv4 from x-forwarded-for to the provider", async () => {
    const cap = stubGeoFetch();
    const res = await GET(req({ "x-forwarded-for": "8.8.8.8" }));
    expect(res.status).toBe(200);
    // GeoJS path embeds the IP: /v1/ip/geo/<ip>.json
    expect(cap.firstUrl()).toContain("/8.8.8.8.json");
  });

  it("uses only the FIRST hop of a multi-value x-forwarded-for", async () => {
    const cap = stubGeoFetch();
    await GET(req({ "x-forwarded-for": "9.9.9.9, 10.0.0.5, 172.16.4.4" }));
    expect(cap.firstUrl()).toContain("/9.9.9.9.json");
    expect(cap.firstUrl()).not.toContain("10.0.0.5");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", async () => {
    const cap = stubGeoFetch();
    await GET(req({ "x-real-ip": "1.1.1.1" }));
    expect(cap.firstUrl()).toContain("/1.1.1.1.json");
  });

  it("forwards an IPv4-mapped IPv6 only when the embedded v4 is public", async () => {
    const cap = stubGeoFetch();
    await GET(req({ "x-forwarded-for": "203.0.113.7" }));
    expect(cap.firstUrl()).toContain("/203.0.113.7.json");
  });
});

describe("GET /api/location — private / reserved IP filtering (security)", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Each of these must be filtered: the provider is called WITHOUT an IP (so the
  // server's own IP is geolocated), and the private address never leaks upstream.
  const PRIVATE_OR_RESERVED = [
    "127.0.0.1", // loopback
    "0.0.0.0", // this-host
    "10.1.2.3", // 10.0.0.0/8
    "192.168.1.10", // 192.168.0.0/16
    "172.16.0.1", // 172.16.0.0/12 low edge
    "172.31.255.254", // 172.16.0.0/12 high edge
    "169.254.1.1", // link-local
    "::1", // IPv6 loopback
    "::", // IPv6 unspecified
    "fe80::1", // IPv6 link-local
    "fd12:3456::1", // IPv6 unique-local
    "::ffff:192.168.0.1", // IPv4-mapped private
  ];

  for (const ip of PRIVATE_OR_RESERVED) {
    it(`does not forward ${ip}`, async () => {
      const cap = stubGeoFetch();
      await GET(req({ "x-forwarded-for": ip }));
      // Provider called with the bare /geo.json form — no embedded IP.
      expect(cap.firstUrl()).toContain("/v1/ip/geo.json");
      expect(cap.firstUrl()).not.toContain(ip);
    });
  }

  it("forwards an address just OUTSIDE 172.16/12 (172.32.x is public)", async () => {
    const cap = stubGeoFetch();
    await GET(req({ "x-forwarded-for": "172.32.0.1" }));
    expect(cap.firstUrl()).toContain("/172.32.0.1.json");
  });

  it("treats a missing IP as private (no header → no IP forwarded)", async () => {
    const cap = stubGeoFetch();
    await GET(req());
    expect(cap.firstUrl()).toContain("/v1/ip/geo.json");
  });
});

describe("GET /api/location — provider fallback + failure", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns the resolved GeoPlace as JSON", async () => {
    stubGeoFetch();
    const res = await GET(req({ "x-forwarded-for": "8.8.8.8" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      name: "Frankfurt am Main",
      latitude: 50.1169,
      longitude: 8.6837,
      countryCode: "DE",
    });
  });

  it("falls through to the next provider when the first yields nothing", async () => {
    // GeoJS returns an empty body (no coords) → route's resolver tries ipapi.co.
    const ipapi = {
      city: "Paris",
      country_name: "France",
      country_code: "FR",
      region: "Île-de-France",
      latitude: 48.85,
      longitude: 2.35,
      timezone: "Europe/Paris",
    };
    let n = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        n += 1;
        return okJson(n === 1 ? {} : ipapi);
      }),
    );
    const res = await GET(req({ "x-forwarded-for": "8.8.8.8" }));
    expect((await res.json()).name).toBe("Paris");
    expect(n).toBe(2);
  });

  it("responds 502 { error: true } when every provider fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("network"))));
    const res = await GET(req({ "x-forwarded-for": "8.8.8.8" }));
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: true });
  });
});
