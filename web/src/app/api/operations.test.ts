import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const data = vi.hoisted(() => ({ getStats: vi.fn(), getViewStats: vi.fn(), getPageStats: vi.fn(), getCategoryStats: vi.fn(), getDimStats: vi.fn() }));
vi.mock("@/lib/api-stats", () => data);
import { GET as apiStats } from "./stats/route";
import { GET as viewStats } from "./views/stats/route";
import { GET as pageStats } from "./views/pages/route";

const stamp = "2026-11-22T12:00:00Z";
const request = (query = "", auth = true) => new Request(`https://weathervio.com/api/stats${query}`, {
  headers: auth ? { authorization: "Bearer fixture-stats" } : {},
});
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("STATS_TOKEN", "fixture-stats");
  vi.spyOn(console, "error").mockImplementation(() => {});
  data.getStats.mockResolvedValue({ generatedAt: stamp, totals: { calls: "10", errors: "1", endpoints: 1 },
    endpoints: [{ endpoint: '<img src=x onerror="x">', method: "GET", calls: "10", errors: "1", errorRate: .1, avgMs: 12, lastCalled: stamp, firstCalled: stamp }] });
  data.getViewStats.mockResolvedValue({ generatedAt: stamp, totals: { hits: "3", views: 1 },
    views: [{ view: "<script>", hits: "3", share: 1, firstSeen: stamp, lastSeen: stamp }] });
  data.getPageStats.mockResolvedValue({ generatedAt: stamp, totals: { hits: "3", pages: 1 },
    pages: [{ path: "/weather/<script>", category: "weather", hits: "3", share: 1, firstSeen: stamp, lastSeen: stamp }] });
  data.getCategoryStats.mockResolvedValue({ totals: { hits: "3", pages: 1 }, categories: [{ category: "weather", hits: "3", share: 1, pages: 1 }] });
  data.getDimStats.mockResolvedValue({ dims: [{ dim: "source", value: "<script>", hits: "3", share: 1 }] });
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe.each([
  ["API", apiStats, data.getStats], ["views", viewStats, data.getViewStats], ["pages", pageStats, data.getPageStats],
] as const)("%s operations report", (_name, handler, read) => {
  it("requires the operator token before any data read", async () => {
    expect((await handler(request("", false))).status).toBe(401);
    expect(read).not.toHaveBeenCalled();
    vi.stubEnv("STATS_TOKEN", "");
    expect((await handler(request())).status).toBe(404);
    expect(read).not.toHaveBeenCalled();
  });
  it("serves uncached JSON and escapes database labels in HTML", async () => {
    const json = await handler(request());
    expect(json.status).toBe(200);
    expect(json.headers.get("cache-control")).toBe("no-store");
    expect(await json.json()).toBeTruthy();
    const html = await handler(request("?format=html"));
    expect(html.headers.get("content-type")).toContain("text/html");
    const text = await html.text();
    expect(text).toContain("&lt;");
    expect(text).not.toMatch(/<script>|<img src=x/);
  });
  it("degrades to 503 without exposing database errors", async () => {
    read.mockRejectedValueOnce(new Error("private database connection"));
    const response = await handler(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).not.toContain("private database");
  });
});

it("bounds page-list size before querying the store", async () => {
  await pageStats(request("?limit=999999"));
  expect(data.getPageStats).toHaveBeenCalledWith(5000);
  await pageStats(request("?limit=-4"));
  expect(data.getPageStats).toHaveBeenCalledWith(1);
  await pageStats(request("?limit=bad"));
  expect(data.getPageStats).toHaveBeenCalledWith(200);
});

it("renders empty reports without NaN rates or missing-table failures", async () => {
  data.getStats.mockResolvedValue({ generatedAt: stamp, totals: { calls: "0", errors: "0", endpoints: 0 }, endpoints: [] });
  data.getViewStats.mockResolvedValue({ generatedAt: stamp, totals: { hits: "0", views: 0 }, views: [] });
  data.getPageStats.mockResolvedValue({ generatedAt: stamp, totals: { hits: "0", pages: 0 }, pages: [] });
  data.getCategoryStats.mockResolvedValue({ totals: { hits: "0", pages: 0 }, categories: [] });
  data.getDimStats.mockResolvedValue({ dims: [] });
  for (const handler of [apiStats, viewStats, pageStats]) {
    const response = await handler(request("?format=html"));
    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain("NaN");
  }
});
