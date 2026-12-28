import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { rankBackendGeo } from "./backend-rank";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/geocode?q&lang — same-origin proxy for Open-Meteo geocoding search. The
// query is length-validated (2..120) and the lang is sanitised before any
// upstream work; the upstream JSON is returned verbatim.

const GEO_URL = "geocoding-api.open-meteo.com";

function get(qs: string): Request {
  return new Request(`http://test/api/geocode?${qs}`);
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("GET /api/geocode", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("proxies the upstream search JSON verbatim with a 1h cache", async () => {
    // A name no alias table and no big-city index knows, so nothing is added to the upstream rows.
    // ("Vienna" used to be the example; with lang=de the route now ALSO asks for "Wien" and adds
    // the Austrian capital — the exact gap measured live on 12.09.2026.)
    const upstream = { results: [{ id: 1, name: "Zwackelsdorf", latitude: 48.2, longitude: 16.37 }] };
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await GET(get("q=Zwackelsdorf&lang=de"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=3600");
    expect(calledUrl).toContain(GEO_URL);
    expect(calledUrl).toContain("name=Zwackelsdorf");
    expect(calledUrl).toContain("language=de");
    // The browser must never see the upstream URL.
    const body = await GET(get("q=Zwackelsdorf")).then((r) => r.text());
    expect(body).not.toContain(GEO_URL);
  });

  it("URL-encodes the query so it can't break out of the upstream param", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson({});
      }),
    );
    await GET(get("q=" + encodeURIComponent("São Paulo&count=999")));
    expect(calledUrl).toContain("name=S%C3%A3o%20Paulo%26count%3D999");
    // The injected count param is encoded into the name value, not a real param.
    // 40 statt 10: die Route holt sich seit dem 31.08.2026 ein groesseres Kandidatenfenster
    // (RANK_POOL) und schneidet nach dem Sortieren auf die gewuenschte Trefferzahl zurueck.
    // Der Punkt dieses Tests bleibt derselbe — es gibt GENAU EINEN count-Parameter, und den
    // setzt die Route, nicht der Aufrufer.
    expect(calledUrl).toContain("&count=40&");
    expect(calledUrl).not.toContain("count=999");
    expect(calledUrl.match(/[?&]count=/g)).toHaveLength(1);
  });

  it("returns 400 query_too_short for a < 2-char query", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("q=a"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_short" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 query_too_short when q is missing", async () => {
    vi.stubGlobal("fetch", vi.fn());
    const res = await GET(get("lang=de"));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_short" });
  });

  it("returns 400 query_too_long beyond the 120-char cap (CWE-1284)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await GET(get("q=" + "x".repeat(121)));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "query_too_long" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ranks the FALLBACK rows too, so a backend outage cannot resurrect the Marburg bug", async () => {
    // Open-Meteo orders by its own relevance, so the 885-person Queensland hamlet led and the
    // German Kreisstadt (stored with population 0, feature_code PPLA3) trailed. Before this the
    // fallback handed that order straight through — the ranking existed only on the backend path.
    const upstream = {
      generationtime_ms: 0.4,
      results: [
        { id: 2, name: "Marburg", latitude: -27.56, longitude: 152.6, country_code: "AU", population: 885, feature_code: "PPL" },
        { id: 1, name: "Marburg", latitude: 50.8, longitude: 8.77, country_code: "DE", population: 0, feature_code: "PPLA3" },
      ],
    };
    vi.stubGlobal("fetch", vi.fn(async () => upstreamJson(upstream)));

    const body = (await GET(get("q=Marburg")).then((r) => r.json())) as typeof upstream;
    expect(body.results.map((r) => r.country_code)).toEqual(["DE", "AU"]);
    // Everything else about the payload is preserved field for field.
    expect(body.generationtime_ms).toBe(0.4);
  });

  it("passes a 429 through and maps a 5xx to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await GET(get("q=Vienna"))).status).toBe(429);

    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await GET(get("q=Vienna"))).status).toBe(502);
  });
});

describe("rankBackendGeo (population-0 admin-seat re-rank)", () => {
  const marburgDE = { name: "Marburg", latitude: 50.8, longitude: 8.77, countryCode: "DE", population: 0, featureCode: "PPLA3" };
  const marburgAU = { name: "Marburg", latitude: -27.56, longitude: 152.6, countryCode: "AU", population: 885, featureCode: "PPL" };

  it("lifts a population-0 administrative seat above a same-named hamlet that carries a number", () => {
    // Backend order is population-first, so the 885-person Queensland hamlet leads and the German
    // Kreisstadt (stored as population 0) trails — the exact Marburg bug.
    const ranked = rankBackendGeo([marburgAU, marburgDE]);
    expect(ranked.map((p) => p.countryCode)).toEqual(["DE", "AU"]);
  });

  it("never demotes a row that carries a real population", () => {
    // A genuine 40k town must still beat a population-0 third-order seat (floor 8k).
    const town = { name: "Foo", latitude: 0, longitude: 0, countryCode: "XX", population: 40_000, featureCode: "PPL" };
    const seat = { name: "Foo", latitude: 1, longitude: 1, countryCode: "YY", population: 0, featureCode: "PPLA3" };
    expect(rankBackendGeo([seat, town]).map((p) => p.population)).toEqual([40_000, 0]);
  });

  it("is a stable no-op when every row carries a real population", () => {
    const rows = [
      { name: "A", latitude: 0, longitude: 0, population: 900_000, featureCode: "PPL" },
      { name: "B", latitude: 0, longitude: 0, population: 500_000, featureCode: "PPLC" },
      { name: "C", latitude: 0, longitude: 0, population: 100_000, featureCode: "PPL" },
    ];
    expect(rankBackendGeo(rows)).toEqual(rows);
  });

  it("ranks admin seats by their tier when several have no population", () => {
    const ppla3 = { name: "X", latitude: 0, longitude: 0, population: 0, featureCode: "PPLA3" };
    const pplc = { name: "X", latitude: 0, longitude: 0, population: 0, featureCode: "PPLC" };
    const ppl0 = { name: "X", latitude: 0, longitude: 0, population: 0, featureCode: "PPL" };
    expect(rankBackendGeo([ppl0, ppla3, pplc]).map((p) => p.featureCode)).toEqual(["PPLC", "PPLA3", "PPL"]);
  });
});
