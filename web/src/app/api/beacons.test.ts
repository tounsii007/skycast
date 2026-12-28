import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ recordView: vi.fn(), recordPage: vi.fn(), recordDim: vi.fn(), recordFeedback: vi.fn(), getFeedback: vi.fn() }));
vi.mock("@/lib/api-stats", () => ({ ...calls, withApiCounter: <T>(_name: string, _method: string, handler: T) => handler }));
vi.mock("@/lib/db/feedback", () => calls);
import { POST as view } from "./views/route";
import { GET as readFeedback, POST as vote } from "./feedback/route";

const request = (body: unknown, headers: Record<string, string> = {}) => new Request("https://weathervio.com/api/views", {
  method: "POST", headers: { "content-type": "application/json", "user-agent": "Mozilla/5.0 Chrome/130", ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body),
});
beforeEach(() => { vi.clearAllMocks(); calls.recordFeedback.mockResolvedValue(true); calls.getFeedback.mockResolvedValue({ accurate: 3, off: 1 }); });
afterEach(() => vi.unstubAllEnvs());

describe("anonymous page beacons", () => {
  it("normalizes paths and records session attribution only on entry", async () => {
    expect((await view(request({ view: " /WEATHER/// ", path: "/de/weather/germany/berlin?private=x", ref: "https://www.google.com/search?q=weather", entry: true },
      { origin: "https://weathervio.com", "cf-ipcountry": "DE" }))).status).toBe(204);
    expect(calls.recordView).toHaveBeenCalledWith("weather");
    expect(calls.recordPage).toHaveBeenCalledWith("/weather/germany/berlin", "weather");
    expect(calls.recordDim).toHaveBeenCalledWith("lang", "de");
    expect(calls.recordDim).toHaveBeenCalledWith("engine", "google");
    calls.recordDim.mockClear();
    await view(request({ path: "/de/weather/germany/berlin", entry: false }));
    expect(calls.recordDim).not.toHaveBeenCalled();
  });
  it("ignores bots and capped bodies, including chunked payloads", async () => {
    await view(request({ view: "weather" }, { "user-agent": "Googlebot" }));
    await view(request({ view: "weather" }, { "content-length": "9000" }));
    await view(request("x".repeat(9000)));
    expect(calls.recordView).not.toHaveBeenCalled();
  });
  it("supports legacy plain and JSON strings and tolerates malformed bodies", async () => {
    await view(request("weather"));
    await view(request('"map"'));
    await view(request("null"));
    expect(calls.recordView).toHaveBeenCalledWith("weather");
    expect(calls.recordView).toHaveBeenCalledWith("map");
  });
});

describe("community forecast feedback", () => {
  it("stores normalized votes and returns their aggregate accuracy", async () => {
    expect((await vote(request({ slug: "berlin", cc: "de", verdict: "accurate" }))).status).toBe(204);
    expect(calls.recordFeedback).toHaveBeenCalledWith("berlin", "DE", "accurate");
    expect(await (await readFeedback(new Request("https://weathervio.com/api/feedback?slug=berlin&cc=de"))).json())
      .toEqual({ accurate: 3, off: 1, total: 4, pct: 75 });
  });
  it("rejects invalid, unreadable and oversized votes", async () => {
    for (const body of ["{", "null", { slug: "../bad", verdict: "accurate" }, { slug: "berlin", verdict: "invalid" }, { slug: "berlin", verdict: {} }]) {
      expect((await vote(request(body))).status).toBe(400);
    }
    expect((await vote(request("x".repeat(5000)))).status).toBe(413);
    expect((await vote(request({}, { "content-length": "5000" }))).status).toBe(413);
    expect(calls.recordFeedback).not.toHaveBeenCalled();
  });
  it("distinguishes a limited vote from a recorded vote", async () => {
    vi.stubEnv("WEATHERVIO_TRUSTED_PROXY", "true");
    const submit = () => vote(request({ slug: "rate-test", verdict: "off" }, { "x-forwarded-for": "192.0.2.3" }));
    for (let index = 0; index < 5; index++) expect((await submit()).status).toBe(204);
    const limited = await submit();
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
    expect(calls.recordFeedback).toHaveBeenCalledTimes(5);
  });
  it("reports unavailable reads and failed writes as store outages", async () => {
    calls.recordFeedback.mockResolvedValueOnce(false);
    expect((await vote(request({ slug: "berlin", cc: "de", verdict: "accurate" }))).status).toBe(503);
    calls.getFeedback.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("offline"));
    const summary = () => readFeedback(new Request("https://weathervio.com/api/feedback?slug=berlin"));
    expect((await summary()).status).toBe(503);
    expect((await summary()).status).toBe(503);
    calls.getFeedback.mockResolvedValueOnce({ accurate: 0, off: 0 });
    expect(await (await summary()).json()).toEqual({ accurate: 0, off: 0, total: 0, pct: null });
  });
});
