import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

// /api/warnings — official severe-weather warnings resolved SERVER-SIDE (the
// upstream feeds have no CORS headers). Two keyless sources, routed by country:
//   • US  → NWS api.weather.gov (point query, GeoJSON).
//   • EU  → Meteoalarm per-country Atom feed, matched by area NAME.
// This route is SECURITY-relevant (it brokers two untrusted upstream feeds and
// must degrade to an empty list, never throw, on any failure), so the contract
// asserted here is: correct parsing, correct country routing, and a [] fallback.

function req(params: Record<string, string>, init?: RequestInit): Request {
  const u = new URL("http://test/api/warnings");
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  return new Request(u, init);
}

const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const okText = (text: string) =>
  new Response(text, { status: 200, headers: { "content-type": "application/xml" } });

// A minimal NWS GeoJSON alert feature.
function nwsFeature(props: Record<string, string>) {
  return { properties: props };
}

// Build a Meteoalarm legacy Atom <entry> with the CAP fields the route parses.
function maEntry(fields: {
  area: string;
  event?: string;
  title?: string;
  severity?: string;
  identifier?: string;
  onset?: string;
  expires?: string;
}): string {
  const f = fields;
  return (
    `<entry>` +
    (f.identifier ? `<cap:identifier>${f.identifier}</cap:identifier>` : "") +
    `<title>${f.title ?? ""}</title>` +
    `<cap:event>${f.event ?? ""}</cap:event>` +
    `<cap:severity>${f.severity ?? ""}</cap:severity>` +
    (f.onset ? `<cap:onset>${f.onset}</cap:onset>` : "") +
    (f.expires ? `<cap:expires>${f.expires}</cap:expires>` : "") +
    `<cap:areaDesc>${f.area}</cap:areaDesc>` +
    `</entry>`
  );
}
const maFeed = (entries: string[]) => `<feed>${entries.join("")}</feed>`;

describe("GET /api/warnings — country routing", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("routes US + valid coords to NWS and forwards a point query", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return okJson({ features: [] });
      }),
    );
    const res = await GET(req({ country: "us", lat: "40.7128", lon: "-74.006" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [] });
    // NWS exact-point query, coords rounded to 4 decimals.
    expect(calledUrl).toContain("api.weather.gov/alerts/active?point=40.7128,-74.0060");
  });

  it("routes an EU country to its Meteoalarm feed slug", async () => {
    // Use BE (slug "belgium"): an empty feed here would be cached, so pick a
    // country NO parsing test below reuses, keeping the shared cache clean.
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return okText(maFeed([]));
      }),
    );
    await GET(req({ country: "BE", name: "Bruxelles", admin1: "Bruxelles" }));
    expect(calledUrl).toContain("feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-belgium");
  });

  it("returns [] without fetching for an unknown / non-member country", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const res = await GET(req({ country: "ZZ", name: "Nowhere" }));
    expect(await res.json()).toEqual({ warnings: [] });
    expect(f).not.toHaveBeenCalled();
  });

  it("does not call NWS when US coords are missing/non-finite", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const res = await GET(req({ country: "US", lat: "abc" }));
    expect(await res.json()).toEqual({ warnings: [] });
    expect(f).not.toHaveBeenCalled();
  });
});

describe("GET /api/warnings — NWS parsing", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("normalizes NWS features to the WeatherAlert shape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        okJson({
          features: [
            nwsFeature({
              id: "urn:nws:1",
              event: "Tornado Warning",
              severity: "Extreme",
              headline: "Tornado Warning issued for the area",
              areaDesc: "Some County",
            }),
            nwsFeature({
              id: "urn:nws:2",
              event: "Flood Watch",
              severity: "Moderate",
              headline: "Flooding possible",
              areaDesc: "River Basin",
            }),
          ],
        }),
      ),
    );
    const res = await GET(req({ country: "US", lat: "30", lon: "-90" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toMatchObject({
      id: "urn:nws:1",
      severity: "warning", // Extreme → warning
      title: "Tornado Warning",
      icon: "⚠️",
      source: "NWS",
    });
    // Moderate → watch; flood headline drives the wave/flood icon.
    expect(warnings[1]).toMatchObject({ severity: "watch", icon: "🌊", source: "NWS" });
  });

  it("caps NWS output at 6 alerts (CWE-770 unbounded-output guard)", async () => {
    const features = Array.from({ length: 12 }, (_, i) =>
      nwsFeature({ id: `a${i}`, event: "Heat Advisory", severity: "Minor", areaDesc: `Zone ${i}` }),
    );
    vi.stubGlobal("fetch", vi.fn(async () => okJson({ features })));
    const res = await GET(req({ country: "US", lat: "30", lon: "-90" }));
    const { warnings } = (await res.json()) as { warnings: unknown[] };
    expect(warnings).toHaveLength(6);
  });

  it("returns [] (never throws) when NWS responds non-ok", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    const res = await GET(req({ country: "US", lat: "30", lon: "-90" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [] });
  });
});

describe("GET /api/warnings — upstream is bounded + abortable (A3)", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Capture the RequestInit.signal each upstream fetch is given.
  function captureSignal(body: () => Response) {
    let signal: AbortSignal | undefined;
    const fetchMock = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return body();
    });
    vi.stubGlobal("fetch", fetchMock);
    return { fetchMock, getSignal: () => signal };
  }

  it("NWS fetch carries an AbortSignal (timeout + forwarded client signal)", async () => {
    const cap = captureSignal(() => okJson({ features: [] }));
    await GET(req({ country: "US", lat: "30", lon: "-90" }));
    const sig = cap.getSignal();
    // A real signal is passed (so the upstream call is bounded/abortable), not undefined.
    expect(sig).toBeInstanceOf(AbortSignal);
    expect(sig!.aborted).toBe(false);
  });

  it("Meteoalarm feed fetch carries an AbortSignal", async () => {
    // Slug "slovenia" (SI) — distinct from cache keys used elsewhere.
    const cap = captureSignal(() => okText(maFeed([])));
    await GET(req({ country: "SI", name: "Ljubljana", admin1: "Ljubljana" }));
    const sig = cap.getSignal();
    expect(sig).toBeInstanceOf(AbortSignal);
  });

  it("forwards an already-aborted client signal so the upstream aborts too", async () => {
    // When the client has already disconnected, the composed signal is aborted
    // and the route still degrades to [] (never throws).
    const cap = captureSignal(() => okJson({ features: [] }));
    const ctrl = new AbortController();
    ctrl.abort();
    const res = await GET(req({ country: "US", lat: "30", lon: "-90" }, { signal: ctrl.signal }));
    // The signal handed to fetch reflects the client abort.
    expect(cap.getSignal()?.aborted).toBe(true);
    // Contract preserved: a clean empty-warnings JSON, no throw.
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [] });
  });
});

describe("GET /api/warnings — Meteoalarm parsing + matching", () => {
  afterEach(() => vi.unstubAllGlobals());

  // NOTE: the route holds a module-level per-slug feed cache (5-min TTL) that
  // persists across tests, so each case below uses a DISTINCT country/slug to
  // stay fully isolated from the others' cached feeds.
  const future = new Date(Date.now() + 6 * 3600_000).toISOString();
  const longFuture = new Date(Date.now() + 12 * 3600_000).toISOString();

  it("matches a warning whose areaDesc contains the city name", async () => {
    const xml = maFeed([
      maEntry({
        identifier: "ma-1",
        area: "Kreis Marburg-Biedenkopf",
        event: "Severe Thunderstorm",
        title: "Red Warning issued for thunderstorms",
        severity: "Severe",
        expires: future,
      }),
      // A non-matching area must be silently dropped (no false positives).
      maEntry({ area: "Hamburg", event: "Wind", title: "Yellow Warning", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const res = await GET(req({ country: "DE", name: "Marburg", admin1: "Hesse" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toMatchObject({
      id: "ma-1",
      severity: "warning", // "Red" in the title wins over the severity word
      icon: "⛈️",
      source: "Meteoalarm",
      detail: "Kreis Marburg-Biedenkopf — Severe Thunderstorm",
    });
    // The "...issued for..." tail is stripped from the title.
    expect(warnings[0].title).toBe("Red Warning");
  });

  it("derives severity from the title color (red/orange/yellow)", async () => {
    // country AT → slug "austria" (distinct cache key).
    const xml = maFeed([
      maEntry({ area: "Salzburg", title: "Orange Warning", event: "Wind", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const res = await GET(req({ country: "AT", name: "Salzburg" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    expect(warnings[0].severity).toBe("watch"); // orange → watch
    expect(warnings[0].icon).toBe("🌬️"); // wind icon
  });

  it("drops already-expired and far-future warnings", async () => {
    // country IT → slug "italy" (distinct cache key).
    const past = new Date(Date.now() - 3600_000).toISOString();
    const veryFar = new Date(Date.now() + 48 * 3600_000).toISOString();
    const xml = maFeed([
      maEntry({ area: "Milano", title: "Yellow", event: "Fog", expires: past }),
      maEntry({ area: "Milano", title: "Yellow", event: "Snow", onset: veryFar, expires: longFuture }),
      maEntry({ area: "Milano", title: "Yellow", event: "Heat", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const res = await GET(req({ country: "IT", name: "Milano" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    // Only the active Heat warning survives.
    expect(warnings).toHaveLength(1);
    expect(warnings[0].detail).toContain("Heat");
  });

  it("de-duplicates identical area|event pairs", async () => {
    const xml = maFeed([
      maEntry({ area: "Lyon", title: "Yellow", event: "Wind", expires: future }),
      maEntry({ area: "Lyon", title: "Yellow", event: "Wind", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const res = await GET(req({ country: "FR", name: "Lyon" }));
    const { warnings } = (await res.json()) as { warnings: unknown[] };
    expect(warnings).toHaveLength(1);
  });

  it("does not cross-contaminate like-named cities (Frankfurt am Main vs Oder)", async () => {
    // country LU → slug "luxembourg" (distinct cache key). Feed carries BOTH
    // Frankfurts; whole-word ALL-city-words matching must keep them separate.
    const xml = maFeed([
      maEntry({ identifier: "fo", area: "Stadt Frankfurt (Oder)", event: "Wind", title: "Yellow", expires: future }),
      maEntry({ identifier: "fm", area: "Stadt Frankfurt am Main", event: "Thunderstorm", title: "Orange", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const res = await GET(req({ country: "LU", name: "Frankfurt am Main", admin1: "Hesse" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    expect(warnings).toHaveLength(1);
    expect(warnings[0].detail).toContain("Frankfurt am Main");
    expect(warnings[0].detail).not.toContain("(Oder)");
  });

  it("matches Frankfurt (Oder) to its own area, not am Main", async () => {
    // country MT → slug "malta" (distinct cache key).
    const xml = maFeed([
      maEntry({ identifier: "fo", area: "Stadt Frankfurt (Oder)", event: "Wind", title: "Yellow", expires: future }),
      maEntry({ identifier: "fm", area: "Stadt Frankfurt am Main", event: "Thunderstorm", title: "Orange", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const res = await GET(req({ country: "MT", name: "Frankfurt (Oder)", admin1: "Brandenburg" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    expect(warnings).toHaveLength(1);
    expect(warnings[0].detail).toContain("(Oder)");
    expect(warnings[0].detail).not.toContain("am Main");
  });

  it("returns [] when the place name is too short to match safely", async () => {
    const xml = maFeed([maEntry({ area: "Oslo", title: "Yellow", event: "Snow", expires: future })]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    // 3-char name + no admin1 → no needle ≥ 4 chars → empty, no false hits.
    const res = await GET(req({ country: "NO", name: "Ås" }));
    expect(await res.json()).toEqual({ warnings: [] });
  });

  it("falls back to [] when the Meteoalarm feed throws (non-ok status)", async () => {
    // country ES → slug "spain"; a non-ok feed is never cached, so fetch runs.
    const f = vi.fn(async () => new Response("down", { status: 503 }));
    vi.stubGlobal("fetch", f);
    const res = await GET(req({ country: "ES", name: "Madrid", admin1: "Madrid" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [] });
    expect(f).toHaveBeenCalled();
  });

  it("falls back to [] when fetch rejects (network error)", async () => {
    // country PT → slug "portugal".
    const f = vi.fn(async () => Promise.reject(new Error("ECONNRESET")));
    vi.stubGlobal("fetch", f);
    const res = await GET(req({ country: "PT", name: "Lisboa", admin1: "Lisboa" }));
    expect(await res.json()).toEqual({ warnings: [] });
    expect(f).toHaveBeenCalled();
  });
});
