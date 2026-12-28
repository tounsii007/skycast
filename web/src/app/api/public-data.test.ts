import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const data = vi.hoisted(() => ({ air: vi.fn(), climate: vi.fn(), trend: vi.fn(), places: vi.fn(), anchors: vi.fn(), nearest: vi.fn(), region: vi.fn(), submit: vi.fn(), configured: vi.fn(), dictionary: vi.fn(), nearby: vi.fn() }));
vi.mock("@/lib/api-stats", () => ({ withApiCounter: <T>(_name: string, _method: string, handler: T) => handler }));
vi.mock("@/lib/forecast-server", () => ({ getAirBriefs: data.air }));
vi.mock("@/lib/climate-server", () => ({ getClimateBriefDirect: data.climate, getClimateTrendBriefDirect: data.trend }));
vi.mock("@/lib/db/places", () => ({ selectPlacesInView: data.places, countryAnchors: data.anchors }));
vi.mock("@/lib/db/seo", () => ({ nearestNamedPlace: data.nearest, regionDisplayName: data.region }));
vi.mock("@/lib/seo/place-format", () => ({ cityPath: () => "/weather/germany/berlin" }));
vi.mock("@/lib/seo/indexnow", () => ({ submitIndexNow: data.submit, indexNowConfigured: data.configured }));
vi.mock("@/lib/i18n-dict", () => ({ DICT_LOCALES: ["en", "de", "ar"], mergedDict: data.dictionary }));
vi.mock("@/lib/nearby", () => ({ nearbyCandidates: data.nearby }));
vi.mock("@/lib/paid-guard", async original => ({ ...await original<typeof import("@/lib/paid-guard")>(), guardPaidRoute: vi.fn(async () => null) }));
import { POST as air } from "./air-briefs/route";
import { GET as climate } from "./climate-brief/route";
import { GET as places } from "./map/places/route";
import { GET as anchors } from "./map/anchors/route";
import { GET as nearest } from "./place/route";
import { POST as indexnow } from "./indexnow/route";
import { GET as dictionary, generateStaticParams } from "./i18n/[locale]/route";
import { GET as nearby } from "./travel/nearby/route";

const get = (query: string, signal?: AbortSignal) => new Request(`https://weathervio.com/api/data?${query}`, { signal });
const post = (body: unknown, headers: Record<string, string> = {}) => new Request("https://weathervio.com/api/data", {
  method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body),
});
beforeEach(() => {
  vi.clearAllMocks(); vi.spyOn(console, "error").mockImplementation(() => {});
  data.air.mockResolvedValue([{ aqi: 12 }]); data.climate.mockResolvedValue({ computedAt: "now" }); data.trend.mockResolvedValue({ trend: null });
  data.places.mockResolvedValue([]); data.anchors.mockResolvedValue([]); data.nearest.mockResolvedValue(null); data.region.mockResolvedValue("Berlin");
  data.configured.mockReturnValue(true); data.submit.mockResolvedValue({ ok: true });
  data.dictionary.mockReturnValue({ weather: "Wetter" }); data.nearby.mockReturnValue([]);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

describe("bounded batch air data", () => {
  it("caps body size, coordinate count and malformed coordinates", async () => {
    expect((await air(post({}, { "content-length": "20000" }))).status).toBe(413);
    expect((await air(post("x".repeat(20000)))).status).toBe(413);
    for (const body of ["{", null, {}, { lats: [], lons: [] }, { lats: [1], lons: [1, 2] }, { lats: ["bad"], lons: [1] }, { lats: [null], lons: [1] }])
      expect((await air(post(body))).status).toBe(400);
    expect((await air(post({ lats: Array(101).fill(1), lons: Array(101).fill(1) }))).status).toBe(400);
    expect(data.air).not.toHaveBeenCalled();
  });
  it("normalizes finite input, returns aligned results and handles provider failure", async () => {
    const response = await air(post({ lats: [100, "0"], lons: [-200, 0] }));
    expect(data.air).toHaveBeenCalledWith([{ lat: 90, lon: -180 }, { lat: 0, lon: 0 }]);
    expect(await response.json()).toEqual([{ aqi: 12 }]);
    expect(response.headers.get("cache-control")).toContain("max-age=300");
    data.air.mockRejectedValueOnce(new Error("offline"));
    expect((await air(post({ lats: [1], lons: [1] }))).status).toBe(502);
  });
});

describe("climate reference data", () => {
  it("validates coordinates and reference years", async () => {
    for (const query of ["", "lat=bad&lon=1&year=2020", "lat=1&lon=1&year=1900", "lat=1&lon=1&year=9999", "lat=1&lon=1&year=2020.5"])
      expect((await climate(get(query))).status).toBe(400);
    expect(data.climate).not.toHaveBeenCalled();
  });
  it("gives historical, current, forced and trend results their appropriate cache policies", async () => {
    const base = "lat=52&lon=13";
    expect((await climate(get(`${base}&year=2020`))).headers.get("cache-control")).toContain("immutable");
    expect((await climate(get(`${base}&year=${new Date().getUTCFullYear()}`))).headers.get("cache-control")).toContain("max-age=120");
    expect((await climate(get(`${base}&year=2020&part=core&refresh=1`))).headers.get("cache-control")).toBe("no-store");
    expect(data.climate.mock.calls.at(-1)?.at(-1)).toBe(true);
    expect((await climate(get(`${base}&part=trend`))).headers.get("cache-control")).toContain("s-maxage=604800");
    expect((await climate(get(`${base}&part=trend&refresh=1`))).headers.get("cache-control")).toBe("no-store");
  });
  it("distinguishes failed providers and cancelled requests", async () => {
    data.climate.mockRejectedValue(new Error("offline")); data.trend.mockRejectedValue(new Error("offline"));
    expect((await climate(get("lat=1&lon=1&year=2020"))).status).toBe(502);
    expect((await climate(get("lat=1&lon=1&part=trend"))).status).toBe(502);
    const controller = new AbortController(); controller.abort();
    expect((await climate(get("lat=1&lon=1&year=2020", controller.signal))).status).toBe(499);
    expect((await climate(get("lat=1&lon=1&part=trend", controller.signal))).status).toBe(499);
  });
});

describe("place-store map reads", () => {
  it("requires a finite bounding box and bounds city selection", async () => {
    expect((await places(get("w=bad"))).status).toBe(400);
    expect((await places(get("w=0&s=0&e=10&n=10&z=5&cap=9999"))).status).toBe(200);
    expect(data.places).toHaveBeenCalledWith({ w: 0, s: 0, e: 10, n: 10 }, 5, 200);
    await places(get("w=0&s=0&e=10&n=10&z=5"));
    expect(data.places).toHaveBeenLastCalledWith({ w: 0, s: 0, e: 10, n: 10 }, 5, 60);
    data.places.mockRejectedValueOnce(new Error("offline"));
    expect((await places(get("w=0&s=0&e=10&n=10&z=5"))).status).toBe(503);
  });
  it("does not cache a database outage as an empty map", async () => {
    expect((await anchors()).headers.get("cache-control")).toContain("max-age=86400");
    data.anchors.mockRejectedValueOnce(new Error("offline"));
    const response = await anchors();
    expect(await response.json()).toEqual({ anchors: [] });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it("does not interpret missing coordinates as zero and preserves canonical place metadata", async () => {
    expect((await nearest(get(""))).status).toBe(400);
    expect((await nearest(get("lat=91&lon=0"))).status).toBe(400);
    expect(await (await nearest(get("lat=0&lon=0"))).json()).toEqual({ place: null });
    data.nearest.mockResolvedValueOnce({ name: "Berlin", countryCode: "DE", region: "16", lat: 52, lon: 13, timezone: "Europe/Berlin" });
    expect(await (await nearest(get("lat=52&lon=13"))).json()).toEqual({ place: { name: "Berlin", admin1: "Berlin", countryCode: "DE", lat: 52, lon: 13, timezone: "Europe/Berlin", path: "/weather/germany/berlin" } });
    data.nearest.mockRejectedValueOnce(new Error("offline"));
    expect((await nearest(get("lat=52&lon=13"))).status).toBe(503);
  });
});

describe("operator IndexNow submissions", () => {
  it("checks authorization and configuration before parsing or submission", async () => {
    vi.stubEnv("STATS_TOKEN", "fixture-stats");
    expect((await indexnow(post({ urls: [] }))).status).toBe(401);
    data.configured.mockReturnValue(false);
    expect((await indexnow(post({}, { authorization: "Bearer fixture-stats" }))).status).toBe(503);
    expect(data.submit).not.toHaveBeenCalled();
  });
  it("validates input and preserves failed-submission semantics", async () => {
    vi.stubEnv("STATS_TOKEN", "fixture-stats");
    const headers = { authorization: "Bearer fixture-stats" };
    for (const body of ["{", {}, { urls: [1] }]) expect((await indexnow(post(body, headers))).status).toBe(400);
    expect((await indexnow(post({ urls: ["https://weathervio.com/"] }, headers))).status).toBe(200);
    data.submit.mockResolvedValueOnce({ ok: false });
    expect((await indexnow(post({ urls: [] }, headers))).status).toBe(502);
    data.submit.mockRejectedValueOnce(new Error("private"));
    expect(await (await indexnow(post({ urls: [] }, headers))).json()).toEqual({ error: "submit failed" });
  });

  it("rejects oversize submissions before invoking IndexNow", async () => {
    vi.stubEnv("STATS_TOKEN", "fixture-stats");
    const headers = { authorization: "Bearer fixture-stats" };
    const declared = await indexnow(post({}, { ...headers, "content-length": String(2 * 1024 * 1024) }));
    const streamed = await indexnow(post({ urls: [], padding: "x".repeat(1024 * 1024) }, headers));
    for (const response of [declared, streamed]) {
      expect(response.status).toBe(413);
      expect(response.headers.get("cache-control")).toBe("no-store");
    }
    expect(data.submit).not.toHaveBeenCalled();
  });
});

it("serves only published dictionaries and handles regional locale aliases", async () => {
  expect(generateStaticParams()).toEqual([{ locale: "en" }, { locale: "de" }, { locale: "ar" }]);
  const response = await dictionary(get(""), { params: Promise.resolve({ locale: "de-AT" }) });
  expect(await response.json()).toEqual({ weather: "Wetter" });
  expect(data.dictionary).toHaveBeenCalledWith("de-AT");
  expect(response.headers.get("cache-control")).toContain("immutable");
  const unknown = await dictionary(get(""), { params: Promise.resolve({ locale: "xx-XX" }) });
  expect(unknown.status).toBe(404);
  expect(unknown.headers.get("cache-control")).toBe("no-store");
});

it("rejects missing or out-of-range nearby coordinates before scanning destinations", async () => {
  for (const query of ["", "lat=NaN&lon=1", "lat=91&lon=0", "lat=0&lon=181"])
    expect((await nearby(get(query))).status).toBe(400);
  expect(data.nearby).not.toHaveBeenCalled();
  const response = await nearby(get("lat=0&lon=0"));
  expect(data.nearby).toHaveBeenCalledWith(0, 0);
  expect(await response.json()).toEqual({ candidates: [] });
  expect(response.headers.get("cache-control")).toContain("s-maxage=86400");
});
