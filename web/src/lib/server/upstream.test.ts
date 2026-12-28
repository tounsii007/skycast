import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ssrFetch, UpstreamUnavailableError, __resetUpstreamState, __setUpstreamClock } from "./upstream";

vi.mock("./weather-egress", () => ({ legacyWeatherProxy: () => false }));

// Exercises the audit-critical hardening: the circuit breaker (repeated upstream failures
// short-circuit to a fast throw instead of each paying the timeout) and the success/reset path.
// Concurrency + timeout are env-tuned module constants; here we drive the breaker via a mocked
// fetch and an injectable clock.

const OK = () => new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
const R429 = () => new Response("rate", { status: 429 });

describe("ssrFetch — upstream hardening", () => {
  it("stops repeating invalid credentials across coordinates and recovers after cooldown", async () => {
    vi.useFakeTimers();
    try {
      const mock = vi.fn(async () => Response.json({ reason: "The supplied API key is invalid." }, { status: 400 }));
      vi.stubGlobal("fetch", mock);
      const url = "https://satellite-api.open-meteo.com/v1/archive";
      expect((await ssrFetch(url + "?latitude=1")).status).toBe(503);
      expect((await ssrFetch(url + "?latitude=2")).status).toBe(503);
      expect(mock).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(300_000);
      mock.mockImplementation(async () => Response.json({ current: {} }));
      expect((await ssrFetch(url + "?latitude=2")).status).toBe(200);
      expect(mock).toHaveBeenCalledTimes(2);
    } finally { vi.useRealTimers(); }
  });
  let now = 1_000_000;
  beforeEach(() => {
    now = 1_000_000;
    __setUpstreamClock(() => now);
    __resetUpstreamState();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    __setUpstreamClock(null);
    __resetUpstreamState();
  });

  it("preserves an unrelated 400 response body for its caller", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("latitude is invalid", { status: 400 })));
    const response = await ssrFetch("https://marine-api.open-meteo.com/v1/marine?bad-coordinate");
    expect(response.status).toBe(400);
    expect(await response.text()).toBe("latitude is invalid");
  });

  it("passes a successful response straight through", async () => {
    vi.stubGlobal("fetch", vi.fn(OK));
    const res = await ssrFetch("https://api.open-meteo.com/v1/forecast?x=1");
    expect(res.status).toBe(200);
  });

  it("opens the circuit after repeated failures, then short-circuits without hitting the network", async () => {
    const fetchMock = vi.fn(R429);
    vi.stubGlobal("fetch", fetchMock);
    const url = "https://api.open-meteo.com/v1/forecast?y=2";
    // 5 consecutive 429s (default BREAKER_FAILS) — each returns a 429 Response (not a throw).
    for (let i = 0; i < 5; i++) {
      const res = await ssrFetch(url);
      expect(res.status).toBe(429);
    }
    const callsBefore = fetchMock.mock.calls.length;
    // 6th call: breaker is open → refused immediately, no new network call.
    await expect(ssrFetch(url)).rejects.toBeInstanceOf(UpstreamUnavailableError);
    expect(fetchMock.mock.calls.length).toBe(callsBefore);
  });

  it("half-opens after the cooldown and recovers on success", async () => {
    const fetchMock = vi.fn(R429);
    vi.stubGlobal("fetch", fetchMock);
    const url = "https://archive-api.open-meteo.com/v1/archive?z=3";
    for (let i = 0; i < 5; i++) await ssrFetch(url);
    await expect(ssrFetch(url)).rejects.toBeInstanceOf(UpstreamUnavailableError);
    // Advance past the 10 s cooldown → breaker half-opens, the call reaches the network again.
    now += 10_001;
    fetchMock.mockImplementation(OK);
    const res = await ssrFetch(url);
    expect(res.status).toBe(200);
    // A subsequent failure count is reset (success cleared it), so one more 429 does not re-open.
    fetchMock.mockImplementation(R429);
    const res2 = await ssrFetch(url);
    expect(res2.status).toBe(429);
  });

  it("keeps separate breakers per endpoint (forecast vs archive)", async () => {
    const fetchMock = vi.fn((u: string | URL) => (String(u).includes("archive") ? R429() : OK()));
    vi.stubGlobal("fetch", fetchMock);
    for (let i = 0; i < 5; i++) await ssrFetch("https://archive-api.open-meteo.com/v1/archive?a=1");
    // Archive breaker is open…
    await expect(ssrFetch("https://archive-api.open-meteo.com/v1/archive?a=1")).rejects.toBeInstanceOf(UpstreamUnavailableError);
    // …but forecast (a different endpoint key) is unaffected.
    const res = await ssrFetch("https://api.open-meteo.com/v1/forecast?a=1");
    expect(res.status).toBe(200);
  });

  it("gives an optional pull its own breaker bucket via breakerKey (travel vs climate brief)", async () => {
    const fetchMock = vi.fn(R429);
    vi.stubGlobal("fetch", fetchMock);
    const travel = "http://api:8080/api/v1/om/archive?daily=wind_speed_10m_max";
    for (let i = 0; i < 5; i++) await ssrFetch(travel, { breakerKey: "travel" });
    // The travel bucket is open…
    await expect(ssrFetch(travel, { breakerKey: "travel" })).rejects.toBeInstanceOf(UpstreamUnavailableError);
    // …but the plain /archive bucket the climate brief uses never saw those failures.
    fetchMock.mockImplementation(OK);
    const res = await ssrFetch("http://api:8080/api/v1/om/archive?daily=temperature_2m_mean");
    expect(res.status).toBe(200);
  });

  it("records a network throw as a failure and rethrows it", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("timed out", "TimeoutError"); }));
    await expect(ssrFetch("https://api.open-meteo.com/v1/forecast?t=1")).rejects.toBeTruthy();
  });
});
