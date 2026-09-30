import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __clearWarnCache } from "@/lib/warnings/http";
import { __resetWmoCache } from "@/lib/warnings/sources/wmo";

// /api/warnings — official severe-weather warnings resolved SERVER-SIDE (the upstream
// feeds have no CORS headers), keyless, routed by country:
//   US→NWS · DE→DWD · CA→ECCC · NZ→MetService · JP→JMA · AU→BOM · EU→Meteoalarm · else→WMO.
// This route is SECURITY-relevant (it brokers untrusted upstream feeds and must degrade
// to an empty list, never throw). These tests assert COUNTRY ROUTING, the bounded/abortable
// upstream contract, and the [] fallback. Per-source PARSING is covered in the adapters'
// own *.test.ts files.

function req(params: Record<string, string>, init?: RequestInit): Request {
  const u = new URL("http://test/api/warnings");
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  return new Request(u, init);
}
const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const okText = (text: string) =>
  new Response(text, { status: 200, headers: { "content-type": "application/xml" } });

/** Stub fetch, returning a body chosen by URL substring; records every URL hit. */
function routeStub(routes: Array<[RegExp, () => Response]>) {
  const urls: string[] = [];
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    void init;
    const url = String(input);
    urls.push(url);
    for (const [re, body] of routes) if (re.test(url)) return body();
    return okJson({}); // default benign body
  });
  vi.stubGlobal("fetch", fetchMock);
  return { urls, fetchMock, lastInit: () => fetchMock.mock.calls.at(-1)?.[1] as RequestInit | undefined };
}

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
  __resetWmoCache();
});

describe("GET /api/warnings — country routing", () => {
  it("US → NWS exact-point query (coords to 4 dp)", async () => {
    const s = routeStub([[/api\.weather\.gov/, () => okJson({ features: [] })]]);
    const res = await GET(req({ country: "us", lat: "40.7128", lon: "-74.006" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [], status: "ok", checkedAt: expect.any(String) });
    expect(s.urls.some((u) => u.includes("api.weather.gov/alerts/active?point=40.7128,-74.0060"))).toBe(true);
  });

  it("DE → DWD GeoServer WFS point-in-polygon query", async () => {
    const s = routeStub([[/maps\.dwd\.de/, () => okJson({ features: [] })]]);
    await GET(req({ country: "DE", lat: "50.8", lon: "8.77", name: "Marburg" }));
    const dwdUrl = s.urls.find((u) => u.includes("maps.dwd.de"));
    expect(dwdUrl).toBeTruthy();
    expect(dwdUrl).toContain("Warnungen_Gemeinden");
    expect(dwdUrl).toContain("CONTAINS(THE_GEOM,POINT(8.7700%2050.8000))");
  });

  it("CA → ECCC GeoMet Current-Alerts GetFeatureInfo", async () => {
    const s = routeStub([[/geo\.weather\.gc\.ca/, () => okJson({ features: [] })]]);
    await GET(req({ country: "CA", lat: "45.42", lon: "-75.7" }));
    const u = s.urls.find((x) => x.includes("geo.weather.gc.ca/geomet"));
    expect(u).toBeTruthy();
    expect(u).toContain("query_layers=Current-Alerts");
    expect(u).toContain("info_format=application/json");
  });

  it("NZ → MetService CAP atom feed", async () => {
    const s = routeStub([[/metservice/, () => okText("<feed></feed>")]]);
    await GET(req({ country: "NZ", lat: "-41.3", lon: "174.78", name: "Wellington" }));
    expect(s.urls.some((u) => u.includes("alerts.metservice.com/cap/atom"))).toBe(true);
  });

  it("JP → JMA office feed (admin1 prefecture → office code)", async () => {
    const s = routeStub([[/jma\.go\.jp/, () => okJson({ areaTypes: [{ areas: [] }] })]]);
    await GET(req({ country: "JP", lat: "35.68", lon: "139.76", name: "Tokyo", admin1: "Tokyo" }));
    expect(s.urls.some((u) => u.includes("warning/data/warning/130000.json"))).toBe(true);
  });

  it("AU → BOM location→geohash→warnings chain", async () => {
    const s = routeStub([
      [/locations\?search=/, () => okJson({ data: [{ geohash: "r1f94", state: "NSW" }] })],
      [/locations\/r1f94\/warnings/, () => okJson({ data: [] })],
    ]);
    await GET(req({ country: "AU", lat: "-33.87", lon: "151.21", name: "Sydney" }));
    expect(s.urls.some((u) => u.includes("api.weather.bom.gov.au/v1/locations?search=-33.870000,151.210000"))).toBe(true);
    expect(s.urls.some((u) => u.includes("/locations/r1f94/warnings"))).toBe(true);
  });

  it("EU member → its Meteoalarm feed slug", async () => {
    const s = routeStub([[/meteoalarm/, () => okText("<feed></feed>")]]);
    await GET(req({ country: "BE", lat: "50.85", lon: "4.35", name: "Bruxelles", admin1: "Bruxelles" }));
    expect(s.urls.some((u) => u.includes("meteoalarm-legacy-atom-belgium"))).toBe(true);
  });

  it("unknown/other country → WMO SWIC aggregator, und ohne Treffer heisst das UNSUPPORTED", async () => {
    // Der Unterschied, um den es geht: die WMO-Sammelliste ist der weltweite Auffang hinter
    // allen nationalen Quellen. Steht ein Land nicht darin, ist das keine misslungene
    // Abfrage, sondern die Auskunft, dass es fuer den Ort ueberhaupt keinen amtlichen
    // Warndienst gibt. Bis v1.35.83 kam beides als "unavailable" heraus — und die
    // Oberflaeche bot einen Knopf „erneut versuchen" an, der nichts bewirken konnte.
    const s = routeStub([[/severeweather\.wmo\.int\/json\/sources\.json/, () => okJson([])]]);
    const res = await GET(req({ country: "ZZ", lat: "0", lon: "0", name: "Nowhere" }));
    expect(await res.json()).toEqual({ warnings: [], status: "unsupported", checkedAt: null });
    expect(s.urls.some((u) => u.includes("severeweather.wmo.int/json/sources.json"))).toBe(true);
  });

  it("ohne Laenderkuerzel gar nicht erst abrufen — auch das ist UNSUPPORTED", async () => {
    // Ohne Land gibt es keine Quelle, zu der sich routen liesse. Kein Netzweg, kein Fehler,
    // den man wiederholen koennte.
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const res = await GET(req({ country: "", lat: "0", lon: "0", name: "Nowhere" }));
    expect(await res.json()).toEqual({ warnings: [], status: "unsupported", checkedAt: null });
    expect(f).not.toHaveBeenCalled();
  });

  it("trennt fehlende Deckung von fehlgeschlagenem Abruf — dasselbe Land, zwei Zustaende", async () => {
    // Die Gegenprobe zu den beiden oben: GIBT es eine Quelle und scheitert nur ihr Abruf,
    // bleibt es "unavailable". Sonst waere die Unterscheidung nur ein umbenannter Fehlschlag.
    routeStub([
      [/severeweather\.wmo\.int\/json\/sources\.json/, () => okJson({
        sources: [{ source: { sourceId: "zz-met-en", authorityCountry: "ZZ", authorityAbbrev: "ZZMET", capAlertFeedStatus: "operating" } }],
      })],
      [/.*/, () => new Response("nope", { status: 500 })],
    ]);
    const res = await GET(req({ country: "ZZ", lat: "0", lon: "0", name: "Nowhere" }));
    expect(await res.json()).toEqual({ warnings: [], status: "unavailable", checkedAt: null });
  });

  it("localizes title/detail server-side when lang is given (kind+severity)", async () => {
    routeStub([[/maps\.dwd\.de/, () => okJson({ features: [{ properties: {
      IDENTIFIER: "d1", EVENT: "STARKES GEWITTER", EC_GROUP: "THUNDERSTORM", SEVERITY: "Severe",
      HEADLINE: "Amtliche UNWETTERWARNUNG", AREADESC: "Kreis X", EXPIRES: new Date(Date.now() + 3.6e6).toISOString(),
    } }] })]]);
    const res = await GET(req({ country: "DE", lat: "50.8", lon: "8.77", name: "Marburg", lang: "de" }));
    const { warnings } = (await res.json()) as { warnings: Array<Record<string, string>> };
    expect(warnings).toHaveLength(1);
    // thunderstorm + warning(red) → German "Gewitter · Rot"; detail = the area.
    expect(warnings[0].title).toBe("Gewitter · Rot");
    expect(warnings[0].detail).toBe("Kreis X");
  });

  it("does not call NWS when US coords are missing/non-finite", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const res = await GET(req({ country: "US", lat: "abc" }));
    expect(await res.json()).toEqual({ warnings: [], status: "unavailable", checkedAt: null });
    expect(f).not.toHaveBeenCalled();
  });
});

describe("GET /api/warnings — bounded + abortable + never throws", () => {
  function captureSignal(body: () => Response) {
    let signal: AbortSignal | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_i: string | URL | Request, init?: RequestInit) => {
        signal = init?.signal ?? undefined;
        return body();
      }),
    );
    return () => signal;
  }

  it("the dispatched upstream fetch carries an AbortSignal (timeout + client signal)", async () => {
    const getSignal = captureSignal(() => okJson({ features: [] }));
    await GET(req({ country: "US", lat: "30", lon: "-90" }));
    const sig = getSignal();
    expect(sig).toBeInstanceOf(AbortSignal);
    expect(sig!.aborted).toBe(false);
  });

  it("forwards an already-aborted client signal so the upstream aborts too", async () => {
    const getSignal = captureSignal(() => okJson({ features: [] }));
    const ctrl = new AbortController();
    ctrl.abort();
    const res = await GET(req({ country: "US", lat: "30", lon: "-90" }, { signal: ctrl.signal }));
    expect(getSignal()?.aborted).toBe(true);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [], status: "unavailable", checkedAt: null });
  });

  it("degrades to [] (never throws) when the upstream errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    const res = await GET(req({ country: "US", lat: "30", lon: "-90" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ warnings: [], status: "unavailable", checkedAt: null });
  });
});
