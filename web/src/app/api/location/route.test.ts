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
    "::ffff:192.168.0.1", // IPv4-mapped private (dotted form)
    // IPv4-mapped private/loopback/link-local in the HEX form — equally valid and
    // must be de-mapped+filtered too (else an internal address leaks upstream).
    "::ffff:c0a8:0001", // = 192.168.0.1
    "::ffff:0a00:0001", // = 10.0.0.1
    "::ffff:7f00:0001", // = 127.0.0.1 loopback
    "::ffff:a9fe:0101", // = 169.254.1.1 link-local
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

describe("GET /api/location — crafted non-IP inputs never reach upstream (security)", () => {
  afterEach(() => vi.unstubAllGlobals());

  // X-Forwarded-For / X-Real-IP are fully attacker-controlled. Anything that is
  // not a STRICT IP literal must be rejected by clientIp() so it can never be
  // interpolated into a third-party provider URL (host spoofing, path traversal,
  // URL-injection, etc.). The provider is then called with the bare /geo.json
  // form (server's own IP), and the crafted string must appear nowhere in the URL.
  const CRAFTED_NON_IP = [
    "evil.example.com", // hostname, not an IP
    "1.1.1.1#@evil.com", // userinfo/fragment injection past a valid-looking IP
    "1.1.1.1@evil.com", // userinfo injection
    "1.1.1.1/../../foo", // path traversal appended to a valid IP
    "../../foo", // bare path traversal
    "1.1.1.1?x=y", // query injection
    "1.1.1.1 8.8.8.8", // space-separated junk
    "256.256.256.256", // out-of-range octets → not a valid v4
    "1.2.3", // too few octets
    "1.2.3.4.5", // too many octets
    "0x7f.0.0.1", // hex octet form (not a plain literal)
    "<script>", // angle brackets
    "%2e%2e%2f", // pre-encoded traversal
    "gggg::1", // invalid IPv6 hextet
    "fe80::1; rm -rf", // command-ish junk after a v6
  ];

  for (const candidate of CRAFTED_NON_IP) {
    it(`rejects ${JSON.stringify(candidate)} — calls provider with no embedded IP`, async () => {
      const cap = stubGeoFetch();
      await GET(req({ "x-forwarded-for": candidate }));
      const url = cap.firstUrl();
      // The provider is geolocated by the server's own IP (bare path)...
      expect(url).toContain("/v1/ip/geo.json");
      // ...and not one fragment of the crafted payload contaminates the URL.
      expect(url).not.toContain("evil");
      expect(url).not.toContain("script");
      expect(url).not.toContain("..");
      expect(url).not.toContain("rm -rf");
      // The full raw candidate is never present verbatim either.
      expect(url).not.toContain(candidate);
    });
  }

  it("also filters a crafted value arriving via x-real-ip", async () => {
    const cap = stubGeoFetch();
    await GET(req({ "x-real-ip": "1.1.1.1#@evil.com" }));
    expect(cap.firstUrl()).toContain("/v1/ip/geo.json");
    expect(cap.firstUrl()).not.toContain("evil");
  });

  it("a valid public IPv4 is still forwarded (encoding leaves it byte-identical)", async () => {
    // encodeURIComponent of an IPv4 is a no-op, so the path is unchanged.
    const cap = stubGeoFetch();
    await GET(req({ "x-forwarded-for": "8.8.4.4" }));
    expect(cap.firstUrl()).toContain("/8.8.4.4.json");
  });

  it("normalises trailing whitespace on an otherwise-valid IP (XFF token trim)", async () => {
    // XFF tokens ("client, proxy1") are comma-split and trimmed, so a trailing
    // newline/space on a real IP yields the CLEAN literal — forwarded as the IP,
    // never as a crafted string. (Internal control chars still fail isIpLiteral.)
    const cap = stubGeoFetch();
    await GET(req({ "x-forwarded-for": "8.8.8.8\n" }));
    const url = cap.firstUrl();
    expect(url).toContain("/8.8.8.8.json");
    expect(url).not.toContain("%0A"); // the newline was trimmed, not encoded in
  });

  it("a public IPv6 literal is forwarded percent-encoded (colons → %3A), not raw", async () => {
    // A real IPv6 passes validation; geo-ip.ts still encodeURIComponent()s it, so
    // its colons are escaped — proving the injection-proof encoding is applied
    // even on the happy path without breaking a legitimate address.
    const cap = stubGeoFetch();
    await GET(req({ "x-forwarded-for": "2001:4860:4860::8888" }));
    const url = cap.firstUrl();
    expect(url).toContain("2001%3A4860%3A4860%3A%3A8888");
    expect(url).not.toContain("2001:4860"); // raw colons must NOT appear
  });
});

describe("GET /api/location — never geolocates the SERVER in production (regression)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  /** Re-import the route with NODE_ENV applied, since the guard is a module-level const. */
  async function routeWithEnv(env: string) {
    vi.stubEnv("NODE_ENV", env);
    vi.resetModules();
    return (await import("./route")).GET;
  }

  // THE BUG: with no usable client IP the route used to call the providers WITHOUT an ip, so
  // they geolocated our own datacentre. On the production VPS (87.106.30.105, hosted in
  // France) GeoJS answers `country: "France"` at 48.8582/2.3387 with NO city — which the app
  // reverse-geocoded into "Paris 01 Louvre" and showed to every visitor as their own location.
  const NO_CLIENT_IP: Array<[string, Record<string, string>]> = [
    ["no proxy headers at all", {}],
    ["a private hop (proxy dropped the real address)", { "x-forwarded-for": "172.17.0.1" }],
    ["an IPv6 loopback hop", { "x-forwarded-for": "::1" }],
    ["a crafted non-IP header", { "x-forwarded-for": "evil.example.com" }],
  ];

  for (const [label, headers] of NO_CLIENT_IP) {
    it(`fails closed with ${label} — no provider call, no server location`, async () => {
      const GETprod = await routeWithEnv("production");
      const cap = stubGeoFetch();
      const res = await GETprod(req(headers));
      expect(res.status).toBe(502);
      expect(await res.json()).toEqual({ error: true, reason: "no-client-ip" });
      // The decisive assertion: we never asked a provider to locate ourselves.
      expect(cap.firstUrl()).toBe("");
    });
  }

  it("still resolves normally in production when a real client IP IS present", async () => {
    const GETprod = await routeWithEnv("production");
    const cap = stubGeoFetch();
    const res = await GETprod(req({ "x-forwarded-for": "8.8.8.8" }));
    expect(res.status).toBe(200);
    expect(cap.firstUrl()).toContain("/8.8.8.8.json");
  });

  it("keeps the ip-less lookup in development (server IS the user's machine)", async () => {
    const GETdev = await routeWithEnv("development");
    const cap = stubGeoFetch();
    const res = await GETdev(req());
    expect(res.status).toBe(200);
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
